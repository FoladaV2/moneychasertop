'use server'

import { createClient } from '@/lib/supabase/server'
import { encrypt } from '@/lib/encryption'
import { revalidatePath } from 'next/cache'
import { logger } from '@/lib/logger'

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
            logger.error('Database error saving credentials', { user_id: user.id }, error)
            return { error: 'Failed to save credentials' }
        }

        revalidatePath('/dashboard')
        return { success: true }
    } catch (error) {
        logger.error('Encryption error', { user_id: user.id }, error)
        return { error: 'Failed to encrypt credentials' }
    }
}

export async function killSubscription(id: string | number) {
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
        return { error: 'Not authenticated' }
    }

    try {
        const { error } = await supabase
            .from('subscriptions')
            .delete()
            .eq('id', id)
            .eq('user_id', user.id)

        if (error) {
            logger.error('Database error killing subscription', { user_id: user.id, subscription_id: id }, error)
            return { error: 'Failed to delete subscription' }
        }

        revalidatePath('/dashboard')
        return { success: true }
    } catch (error) {
        logger.error('Error killing subscription', { user_id: user.id, subscription_id: id }, error)
        return { error: 'Internal server error' }
    }
}
