/// <reference path="../shims.d.ts" />
// @ts-ignore: URL imports are supported by Deno
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.39.3';

const RESEND_API_KEY = Deno.env.get('RESEND_API_KEY');
const SUPABASE_URL = Deno.env.get('SUPABASE_URL')!;
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;

Deno.serve(async (req: Request) => {
    if (!RESEND_API_KEY) {
        return new Response(JSON.stringify({ error: 'RESEND_API_KEY is not set' }), { status: 500 });
    }

    const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

    // 1. Fetch users who have not received a report in 15 days
    const { data: users, error: usersError } = await supabase
        .from('profiles')
        .select('id, email, last_report_sent_at')
        .or(`last_report_sent_at.is.null,last_report_sent_at.lt.${new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString()}`);

    if (usersError) {
        return new Response(JSON.stringify({ error: usersError.message }), { status: 500 });
    }

    const results = [];

    for (const user of users) {
        // 2. Fetch active subscriptions for this user
        const { data: subscriptions, error: subError } = await supabase
            .from('subscriptions')
            .select('service_name, monthly_price')
            .eq('user_id', user.id)
            .eq('status', 'active');

        if (subError) continue;

        // 3. Prepare Email Content
        const totalSpend = subscriptions.reduce((sum: number, sub: any) => sum + Number(sub.monthly_price || 0), 0);
        const subList = subscriptions.map((s: any) => `<li><strong>${s.service_name}</strong>: $${s.monthly_price}/mo</li>`).join('');

        const emailHtml = `
      <div style="font-family: sans-serif; background-color: #050505; color: #ffffff; padding: 40px; border-radius: 10px;">
        <h1 style="color: #00FF85; margin-bottom: 20px;">Your Bi-Weekly Financial Report</h1>
        <p style="font-size: 16px; color: #a1a1aa;">Here is the current state of your "zombie" subscriptions detected by MoneyChaser.</p>
        
        <div style="background-color: #111; padding: 20px; border-radius: 8px; border: 1px solid #333; margin: 25px 0;">
          <h2 style="margin: 0; font-size: 14px; text-transform: uppercase; color: #71717a;">Total Monthly Bleeding</h2>
          <p style="font-size: 32px; font-weight: bold; margin: 10px 0; color: #ffffff;">$${totalSpend.toFixed(2)}</p>
        </div>

        <h3 style="font-size: 18px; border-bottom: 1px solid #333; padding-bottom: 10px;">Active Subscriptions</h3>
        <ul style="list-style: none; padding: 0;">
          ${subList || '<li style="color: #71717a;">No active subscriptions found. Great job!</li>'}
        </ul>

        <div style="margin-top: 40px; text-align: center;">
          <a href="${SUPABASE_URL.replace('.supabase.co', '')}.vercel.app/dashboard" 
             style="background-color: #00FF85; color: #000; padding: 12px 24px; text-decoration: none; font-weight: bold; border-radius: 6px;">
             Kill More Subscriptions
          </a>
        </div>

        <p style="font-size: 12px; color: #52525b; margin-top: 40px; text-align: center;">
          You receive this report every 15 days because you are a registered user of MoneyChaser.
        </p>
      </div>
    `;

        // 4. Send Email via Resend
        const res = await fetch('https://api.resend.com/emails', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${RESEND_API_KEY}`,
            },
            body: JSON.stringify({
                from: 'onboarding@resend.dev',
                to: user.email,
                subject: `Your Financial Report: You are spending $${totalSpend.toFixed(2)}/mo`,
                html: emailHtml,
            }),
        });

        if (res.ok) {
            // 5. Update last_report_sent_at
            await supabase
                .from('profiles')
                .update({ last_report_sent_at: new Date().toISOString() })
                .eq('id', user.id);

            results.push({ email: user.email, status: 'sent' });
        } else {
            const errData = await res.json();
            results.push({ email: user.email, status: 'failed', error: errData });
        }
    }

    return new Response(JSON.stringify({ processed: users.length, results }), { status: 200 });
});
