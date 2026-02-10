'use server'

import { createClient } from '@/lib/supabase/server'
import { encrypt } from '@/lib/encryption'
import { revalidatePath } from 'next/cache'

export async function saveImapCredentials(email: string, appPassword: string) {
    // Validate inputs
    if (!email || !appPassword) {
        return { error: 'Email and App Password are required' }
    }

    const supabase = createClient()

    // Check authentication
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
        return { error: 'Unauthorized' }
    }

    try {
        // Encrypt the password - NEVER log the raw password
        const { iv, encryptedData } = encrypt(appPassword)

        // Store in Supabase 'credentials' table
        // Assuming table structure: user_id (PK), imap_email, encrypted_password, iv
        const { error: dbError } = await supabase
            .from('credentials')
            .upsert({
                user_id: user.id,
                imap_email: email,
                encrypted_password: encryptedData,
                iv: iv,
                updated_at: new Date().toISOString()
            }, {
                onConflict: 'user_id', // Adjust constraint as needed (e.g. user_id unique or user_id + email)
            })

        if (dbError) {
            console.error('Database error saving credentials:', dbError.message)
            return { error: 'Failed to save credentials' }
        }

        revalidatePath('/dashboard')
        return { success: true }

    } catch (err) {
        console.error('Error in saveImapCredentials:', err instanceof Error ? err.message : 'Unknown error')
        return { error: 'Internal server error processing credentials' }
    }
}
