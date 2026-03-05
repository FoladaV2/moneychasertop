import { NextResponse } from 'next/server';
export const dynamic = 'force-dynamic';
import crypto from 'crypto';
import { supabaseAdmin } from '@/lib/supabase/admin';
import { logger } from '@/lib/logger';

export async function POST(req: Request) {
    try {
        const text = await req.text();
        const secret = process.env.LEMON_SQUEEZY_WEBHOOK_SECRET;

        // 1. Validate Secret Existence
        if (!secret) {
            logger.error('LEMON_SQUEEZY_WEBHOOK_SECRET is missing')
            return new NextResponse('Server configuration error', { status: 500 });
        }

        // 2. Verify Signature
        const hmac = crypto.createHmac('sha256', secret);
        const digest = Buffer.from(hmac.update(text).digest('hex'), 'utf8');
        const signatureHeader = req.headers.get('x-signature');

        if (!signatureHeader) {
            logger.warn('Missing X-Signature header')
            return new NextResponse('Missing signature', { status: 400 });
        }

        const signature = Buffer.from(signatureHeader, 'utf8');

        if (digest.length !== signature.length || !crypto.timingSafeEqual(digest, signature)) {
            logger.warn('Invalid signature for Lemon Squeezy webhook')
            return new NextResponse('Invalid signature', { status: 400 });
        }

        // 3. Parse Payload
        const payload = JSON.parse(text);
        const { meta, data } = payload;
        const eventName = meta.event_name;

        console.log(`[Webhook] Processing event: ${eventName}, ID: ${data.id}`);

        // 4. Handle Subscription Events
        const subscriptionEvents = [
            'subscription_created',
            'subscription_updated',
            'subscription_cancelled',
            'subscription_expired',
            'subscription_payment_success'
        ];

        if (subscriptionEvents.includes(eventName)) {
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

            logger.info(`[Webhook] Processing subscription event`, { eventName, customerId, userEmail, status, planStatus });

            // 5. Update Database
            // We prioritize user_id from custom_data, then fallback to email
            let profileToUpdate = null;
            const customUserId = meta.custom_data ? meta.custom_data.user_id : null;

            console.log(`[Webhook] Looking for user with ID: ${customUserId} or Email: ${userEmail}`);

            if (customUserId) {
                const { data: userById } = await supabaseAdmin
                    .from('profiles')
                    .select('id, email')
                    .eq('id', customUserId)
                    .single();

                if (userById) {
                    profileToUpdate = userById;
                    logger.debug(`[Webhook] User found by ID`, { user_id: profileToUpdate.id });
                } else {
                    logger.warn(`[Webhook] provided user_id not found, falling back to email`, { customUserId });
                }
            }

            if (!profileToUpdate) {
                const { data: userByEmail } = await supabaseAdmin
                    .from('profiles')
                    .select('id, email')
                    .eq('email', userEmail)
                    .single();

                if (userByEmail) profileToUpdate = userByEmail;
            }

            if (!profileToUpdate) {
                logger.error(`[Webhook] User NOT found`, { userEmail, customUserId });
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
                logger.error('[Webhook] Database update failed', { user_id: profileToUpdate.id }, updateError);
                return new NextResponse('Database error', { status: 500 });
            }

            logger.info(`[Webhook] SUCCESS: Updated plan`, { planStatus, email: profileToUpdate.email, user_id: profileToUpdate.id });
        } else {
            logger.debug(`[Webhook] Unhandled event type: ${eventName}`);
        }

        return new NextResponse('Webhook processed', { status: 200 });

    } catch (err: unknown) {
        const error = err as Error;
        console.error('[Webhook] System Error:', error);
        return new NextResponse(`Server Error: ${error.message}`, { status: 500 });
    }
}
