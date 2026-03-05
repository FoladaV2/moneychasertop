export async function register() {
    if (process.env.NEXT_RUNTIME === 'nodejs') {
        const requiredEnvVars = [
            'NEXT_PUBLIC_SUPABASE_URL',
            'NEXT_PUBLIC_SUPABASE_ANON_KEY',
            'NEXT_PUBLIC_GEMINI_API_KEY',
            'LEMON_SQUEEZY_WEBHOOK_SECRET',
            'ENCRYPTION_KEY',
            'SUPABASE_SERVICE_ROLE_KEY'
        ];

        const missing = requiredEnvVars.filter(v => !process.env[v]);

        if (missing.length > 0) {
            console.error(`\x1b[31m[CRITICAL] Missing required environment variables:\x1b[0m\n${missing.join('\n')}`);
            if (process.env.NODE_ENV === 'production') {
                throw new Error(`Missing environment variables: ${missing.join(', ')}`);
            }
        } else {
            console.log('\x1b[32m[OK] Environment variables validated.\x1b[0m');
        }
    }
}
