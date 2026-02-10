'use server'

import { createClient } from '@/lib/supabase/server'
import { encrypt } from '@/lib/encryption'
import { revalidatePath } from 'next/cache'

export async function saveCredentials(email: string, appPassword: string) {
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
        return { error: 'Not authenticated' }
    }

    try {
        const { encryptedData, iv } = encrypt(appPassword)

        const { error } = await supabase
            .from('credentials')
            .upsert({
                user_id: user.id,
                imap_email: email,
                encrypted_password: encryptedData,
                iv: iv,
                updated_at: new Date().toISOString()
            }, { onConflict: 'user_id, imap_email' })

        if (error) {
            console.error('Database error:', error)
            return { error: 'Failed to save credentials' }
        }

        revalidatePath('/')
        return { success: true }
    } catch (error) {
        console.error('Encryption error:', error)
        return { error: 'Failed to encrypt credentials' }
    }
}
