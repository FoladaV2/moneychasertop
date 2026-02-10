'use server'

import { createClient } from '@/lib/supabase/server'
import { decrypt } from '@/lib/encryption'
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

export async function scanImap() {
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
        return { error: 'Not authenticated' }
    }

    // 1. Fetch credentials
    const { data: credentials, error: credError } = await supabase
        .from('credentials')
        .select('imap_email, encrypted_password, iv')
        .eq('user_id', user.id)
        .single()

    if (credError || !credentials) {
        console.error('Error fetching credentials:', credError)
        return { error: 'No IMAP credentials found. Please link your Gmail account first.' }
    }

    // 2. Decrypt password
    let password = ''
    try {
        password = decrypt({
            encryptedData: credentials.encrypted_password,
            iv: credentials.iv
        })
    } catch (e) {
        console.error('Decryption error:', e)
        return { error: 'Failed to decrypt credentials. Please reconnect your account.' }
    }

    let client: ImapFlow | null = null
    const emailData: EmailData[] = []

    try {
        // 3. Scan IMAP
        client = new ImapFlow({
            host: 'imap.gmail.com',
            port: 993,
            secure: true,
            auth: {
                user: credentials.imap_email,
                pass: password
            },
            logger: false
        })

        await client.connect()

        const lock = await client.getMailboxLock('INBOX')

        try {
            // Calculate date 180 days ago
            const date180DaysAgo = new Date()
            date180DaysAgo.setDate(date180DaysAgo.getDate() - 180)
            const formattedDate = date180DaysAgo.toISOString().split('T')[0].replace(/-/g, '/')

            // Search criteria
            const searchCriteria = {
                gmraw: `subject:(receipt OR invoice OR subscription OR "renewal") after:${formattedDate}`
            }

            // Fetch generic info first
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
                    console.error(`Error parsing message ${message.seq}:`, parseError)
                }
            }

        } finally {
            lock.release()
        }

        await client.logout()

    } catch (error) {
        console.error('IMAP scan error:', error)
        return { error: 'Failed to scan emails. Please check your connection and try again.' }
    }

    // 4. Gemini Classification
    if (emailData.length === 0) {
        return { success: true, count: 0, message: 'No relevant emails found in the last 90 days.' }
    }

    const subscriptions = await auditEmails(emailData)

    if (subscriptions.length === 0) {
        return { success: true, count: 0, message: 'No subscriptions detected.' }
    }

    // 5. Save to DB
    // Map Gemini result to DB schema
    const subscriptionsToInsert = subscriptions.map(sub => ({
        user_id: user.id,
        name: sub.serviceName,
        amount: sub.amount,
        frequency: sub.frequency,
        last_billed_date: sub.lastBilled,
        cancellation_link: sub.cancellationLink,
        is_ghost: sub.isGhost,
        logo: '', // Default or fetch later
        color: '#333333' // Default color
    }))

    const { error: insertError } = await supabase
        .from('subscriptions')
        .insert(subscriptionsToInsert)

    if (insertError) {
        console.error('Error saving subscriptions:', insertError)
        return { error: 'Failed to save detected subscriptions.' }
    }

    // 6. Revalidate
    revalidatePath('/dashboard')
    revalidatePath('/')

    return {
        success: true,
        count: subscriptions.length,
        subscriptions: subscriptions
    }
}
