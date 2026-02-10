const crypto = require('crypto');

// --- CONFIGURATION ---
// 1. Set this to the secret in your .env.local
const WEBHOOK_SECRET = 'moneychaser_1337'; // Matched from your .env.local

// 2. Set this to the user ID you want to upgrade (get this from Supabase 'profiles' table)
// If you don't have one handy, the script will use a placeholder, but the database update will fail (safely).
const TEST_USER_ID = process.argv[2] || 'THE_USER_ID_FROM_SUPABASE';
const TEST_USER_EMAIL = 'test@example.com';

// ---------------------

const payload = {
    meta: {
        event_name: 'subscription_created',
        custom_data: {
            user_id: TEST_USER_ID
        }
    },
    data: {
        id: '12345',
        type: 'subscriptions',
        attributes: {
            customer_id: 999999,
            user_email: TEST_USER_EMAIL,
            status: 'active', // This should trigger 'pro' status
            variant_id: 55555,
            card_brand: 'visa',
            card_last_four: '4242',
            renews_at: '2026-02-09T00:00:00Z'
        }
    }
};

const payloadString = JSON.stringify(payload);

// Generate Signature
const hmac = crypto.createHmac('sha256', WEBHOOK_SECRET);
const digest = hmac.update(payloadString).digest('hex');

console.log('--- Lemon Squeezy Webhook Simulation ---');
console.log(`Target URL: http://localhost:3000/api/webhook/lemonsqueezy`);
console.log(`User ID: ${TEST_USER_ID}`);
console.log(`Signature: ${digest}`);
console.log('Sending request...');

fetch('http://localhost:3000/api/webhook/lemonsqueezy', {
    method: 'POST',
    headers: {
        'Content-Type': 'application/json',
        'X-Signature': digest
    },
    body: payloadString
})
    .then(async (res) => {
        console.log(`Response Status: ${res.status}`);
        const text = await res.text();
        console.log(`Response Body: ${text}`);

        if (res.status === 200) {
            console.log('\n✅ Webhook delivered successfully!');
            console.log('Check your Supabase "profiles" table. The user should now have plan_status = "pro".');
        } else {
            console.log('\n❌ Webhook failed.');
        }
    })
    .catch(err => {
        console.error('Network Error:', err);
        console.log('Make sure your Next.js server is running on localhost:3000');
    });
