import { NextResponse } from 'next/server';
import crypto from 'crypto';
import { supabaseAdmin } from '@/lib/supabase/admin';

export async function POST(req: Request) {
    try {
        const text = await req.text();
        const secret = process.env.LEMON_SQUEEZY_WEBHOOK_SECRET;

        // 1. Validate Secret Existence
        if (!secret) {
            console.error('LEMON_SQUEEZY_WEBHOOK_SECRET is missing');
            return new NextResponse('Server configuration error', { status: 500 });
        }

        // 2. Verify Signature
        const hmac = crypto.createHmac('sha256', secret);
        const digest = Buffer.from(hmac.update(text).digest('hex'), 'utf8');
        const signatureHeader = req.headers.get('x-signature');

        if (!signatureHeader) {
            console.error('Missing X-Signature header');
            return new NextResponse('Missing signature', { status: 400 });
        }

        const signature = Buffer.from(signatureHeader, 'utf8');

        if (digest.length !== signature.length || !crypto.timingSafeEqual(digest, signature)) {
            console.error('Invalid signature');
            return new NextResponse('Invalid signature', { status: 400 });
        }

        // 3. Parse Payload
        const payload = JSON.parse(text);
        const { meta, data } = payload;
        const eventName = meta.event_name;

        console.log(`[Webhook] Processing event: ${eventName}, ID: ${data.id}`);

        // 4. Handle Subscription Events
        if (eventName === 'subscription_created' || eventName === 'subscription_updated' || eventName === 'subscription_payment_success') {
            const attributes = data.attributes;
            const customerId = attributes.customer_id.toString();
            const userEmail = attributes.user_email;
            const status = attributes.status; // active, past_due, unpaid, cancelled, expired, on_trial

            // Determine Plan Status
            let planStatus = 'free';
            if (status === 'active' || status === 'on_trial') {
                planStatus = 'pro';
            } else if (status === 'cancelled' || status === 'expired') {
                planStatus = 'free';
            }

            // 5. Update Database
            // We prioritize user_id from custom_data, then fallback to email
            let profileToUpdate = null;
            const customUserId = meta.custom_data ? meta.custom_data.user_id : null;

            console.log(`[Webhook] Looking for user with ID: ${customUserId} or Email: ${userEmail}`);

            if (customUserId) {
                const { data: userById, error: idError } = await supabaseAdmin
                    .from('profiles')
                    .select('id, email')
                    .eq('id', customUserId)
                    .single();

                if (userById) {
                    profileToUpdate = userById;
                    console.log(`[Webhook] User found by ID: ${profileToUpdate.id}`);
                } else {
                    console.warn(`[Webhook] provided user_id ${customUserId} not found, falling back to email`);
                }
            }

            if (!profileToUpdate) {
                const { data: userByEmail, error: emailError } = await supabaseAdmin
                    .from('profiles')
                    .select('id, email')
                    .eq('email', userEmail)
                    .single();

                if (userByEmail) profileToUpdate = userByEmail;
            }

            if (!profileToUpdate) {
                console.error(`[Webhook] User NOT found for email: ${userEmail} or ID: ${customUserId}`);
                // Return 200 so LemonSqueezy doesn't keep retrying if it's a non-existent user error
                return new NextResponse('User not found', { status: 200 });
            }

            const { error: updateError } = await supabaseAdmin
                .from('profiles')
                .update({
                    plan_status: planStatus,
                    lemon_customer_id: customerId,
                    updated_at: new Date().toISOString(),
                })
                .eq('id', profileToUpdate.id);

            if (updateError) {
                console.error('[Webhook] Database update failed:', updateError.message);
                return new NextResponse('Database error', { status: 500 });
            }

            console.log(`[Webhook] SUCCESS: Updated plan to ${planStatus} for user ${profileToUpdate.email} (${profileToUpdate.id})`);
        } else {
            console.log(`[Webhook] Unhandled event type: ${eventName}`);
        }

        return new NextResponse('Webhook processed', { status: 200 });

    } catch (err: any) {
        console.error('[Webhook] System Error:', err);
        return new NextResponse(`Server Error: ${err.message}`, { status: 500 });
    }
}
