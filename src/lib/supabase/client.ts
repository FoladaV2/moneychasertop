import { createBrowserClient } from '@supabase/ssr'
import { type SupabaseClient } from '@supabase/supabase-js'

export const createClient = () => {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

    if (!url || !key) {
        // During build-time static generation on Vercel, env vars might be missing.
        // Returning a dummy object prevents the @supabase/ssr factory from throwing.
        return {
            auth: {
                onAuthStateChange: () => ({ data: { subscription: { unsubscribe: () => { } } } }),
                getUser: async () => ({ data: { user: null }, error: null }),
                signInWithPassword: async () => ({ data: { user: null, session: null }, error: null }),
                signUp: async () => ({ data: { user: null, session: null }, error: null }),
                signOut: async () => ({ error: null }),
            },
            from: () => ({
                select: () => ({
                    eq: () => ({
                        single: async () => ({ data: null, error: null }),
                        order: () => ({ limit: async () => ({ data: [], error: null }) }),
                    }),
                    order: () => ({ limit: async () => ({ data: [], error: null }) }),
                }),
                delete: () => ({ eq: async () => ({ error: null }) }),
                update: () => ({ eq: async () => ({ error: null }) }),
                insert: async () => ({ error: null }),
            }),
        } as unknown as SupabaseClient;
    }

    return createBrowserClient(url, key)
}
