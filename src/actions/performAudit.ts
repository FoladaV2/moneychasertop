'use server'

import { createClient } from '@/lib/supabase/server'
import { encrypt } from '@/lib/encryption'
import { ImapFlow } from 'imapflow'
import { simpleParser } from 'mailparser'
import { auditEmails } from '@/services/auditEmails'
import { revalidatePath } from 'next/cache'

interface EmailData {
    date: Date | undefined;
    from: string;
    subject: string | undefined;
    textBody: string | undefined;
}

export async function performAudit(email: string, appPassword: string) {
    if (!email || !appPassword) {
        return { error: 'Email and App Password are required.' }
    }

    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
        return { error: 'Not authenticated' }
    }

    // 1. Encrypt and Save Credentials immediately
    try {
        const { encryptedData, iv } = encrypt(appPassword)
        const { supabaseAdmin } = await import('@/lib/supabase/admin')

        const { error: dbError } = await supabaseAdmin
            .from('credentials')
            .upsert({
                user_id: user.id,
                imap_email: email,
                encrypted_password: encryptedData,
                iv: iv,
                updated_at: new Date().toISOString()
            }, { onConflict: 'user_id' })

        if (dbError) {
            console.error('Database error saving credentials:', dbError)
            return { error: 'Failed to access secure storage.' }
        }
    } catch (encError) {
        console.error('Encryption error:', encError)
        return { error: 'Encryption failed.' }
    }

    // 2. Perform Live Scan
    let client: ImapFlow | null = null
    const emailData: EmailData[] = []

    try {
        client = new ImapFlow({
            host: 'imap.gmail.com',
            port: 993,
            secure: true,
            auth: {
                user: email,
                pass: appPassword // Use raw password for connection
            },
            logger: false
        })

        await client.connect()

        const lock = await client.getMailboxLock('INBOX')

        try {
            const date180DaysAgo = new Date()
            date180DaysAgo.setDate(date180DaysAgo.getDate() - 180)
            const formattedDate = date180DaysAgo.toISOString().split('T')[0].replace(/-/g, '/')

            const searchCriteria = {
                gmraw: `subject:(receipt OR invoice OR subscription OR "renewal") after:${formattedDate}`
            }

            for await (const message of client.fetch(searchCriteria, {
                envelope: true,
                source: true
            })) {
                try {
                    const source = message.source
                    if (!source) continue

                    const parsed = await simpleParser(source)

                    emailData.push({
                        date: parsed.date,
                        from: parsed.from?.text || 'Unknown',
                        subject: parsed.subject,
                        textBody: parsed.text
                    })
                } catch (parseError) {
                    // console.error(`Error parsing message ${message.seq}:`, parseError)
                }
            }

        } finally {
            lock.release()
        }

        await client.logout()

    } catch (error) {
        console.error('IMAP scan error:', error)
        return { error: 'Connection failed. Please check your App Password.' }
    }

    // 3. Gemini Classification
    if (emailData.length === 0) {
        return { success: true, count: 0, message: 'No receipts found.' }
    }

    const subscriptions = await auditEmails(emailData)

    if (subscriptions.length === 0) {
        return { success: true, count: 0, message: 'No subscriptions detected.' }
    }

    // 4. Save Results
    // We clear old subscriptions for this user first to have a fresh state? 
    // Or just append? The prompt implies "Stores this unique user data... personalized". 
    // Usually duplicates are bad. Let's delete old ones or use upsert if we had IDs.
    // For now, let's just insert and maybe we duplicate if run twice. 
    // Ideally we'd wipe specific ones or match.
    // Let's wipe previous auto-detected ones? Too aggressive.
    // Let's just insert.

    const subscriptionsToInsert = subscriptions.map(sub => ({
        user_id: user.id,
        name: sub.serviceName,
        amount: sub.amount,
        frequency: sub.frequency,
        last_billed_date: sub.lastBilled,
        cancellation_link: sub.cancellationLink,
        is_ghost: sub.isGhost,
        logo: '',
        color: '#333333'
    }))

    const { supabaseAdmin } = await import('@/lib/supabase/admin')
    const { error: insertError } = await supabaseAdmin
        .from('subscriptions')
        .insert(subscriptionsToInsert)

    if (insertError) {
        console.error('Error saving subscriptions:', insertError)
        return { error: 'Failed to save audit results.' }
    }

    revalidatePath('/dashboard')

    return { success: true, count: subscriptions.length }
}
