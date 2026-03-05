'use client';
export const dynamic = 'force-dynamic';

import { createClient } from '@/lib/supabase/client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { GlassCard } from '@/components/GlassCard';
import { ArrowLeft, Check, Zap } from 'lucide-react';

export default function PurchasePage() {
    const [userId, setUserId] = useState<string | null>(null);
    const [loading, setLoading] = useState(true);

    const PLANS = [
        {
            name: 'Monthly Protocol',
            price: '14',
            period: '/mo',
            variantId: '1287241',
            description: 'Perfect for a deep forensic cleaning.',
            features: [
                'Unlimited Subscription Kills',
                'Real-time Waste Analytics',
                'Priority Support',
                'No Hidden Fees'
            ]
        },
        {
            name: 'Annual Guardian',
            price: '99',
            period: '/year',
            variantId: '1287264',
            description: 'Ongoing protection for your wealth.',
            highlight: 'Best Value',
            features: [
                'All Monthly Features',
                '40% Savings vs Monthly',
                'Bi-annual Cleanup Reminders',
                'Exclusive "Ghost Mode" Access'
            ]
        }
    ];

    useEffect(() => {
        const getUserId = async () => {
            const supabase = createClient();
            const { data: { user } } = await supabase.auth.getUser();
            if (user) setUserId(user.id);
            setLoading(false);
        };
        getUserId();
    }, []);

    const handleCheckout = (variantId: string) => {
        if (!userId) return;
        const baseUrl = window.location.origin;
        const redirectUrl = `${baseUrl}/dashboard?payment=success`;
        const checkoutUrl = `https://store.lemonsqueezy.com/checkout/buy/${variantId}?checkout[custom][user_id]=${userId}&checkout[receipt_button_url]=${redirectUrl}&checkout[receipt_link_url]=${redirectUrl}`;
        window.location.href = checkoutUrl;
    };

    if (loading) return <div className="min-h-screen bg-black text-white flex items-center justify-center">Loading...</div>;

    return (
        <div className="min-h-screen bg-black text-white flex flex-col items-center justify-center p-4 py-20">
            <Link href="/dashboard" className="absolute top-8 left-8 text-neutral-500 hover:text-white flex items-center gap-2 transition-colors">
                <ArrowLeft className="h-4 w-4" />
                Back to Dashboard
            </Link>

            <div className="max-w-4xl w-full">
                <div className="text-center mb-16">
                    <div className="inline-flex items-center justify-center h-16 w-16 rounded-2xl bg-primary/10 text-primary mb-6 ring-1 ring-primary/50">
                        <Zap className="h-8 w-8" />
                    </div>
                    <h1 className="text-4xl md:text-5xl font-bold tracking-tight mb-4">Choose Your Firepower</h1>
                    <p className="text-neutral-400 text-lg">Select the plan that fits your financial exorcism needs.</p>
                </div>

                <div className="grid md:grid-cols-2 gap-8">
                    {PLANS.map((plan) => (
                        <GlassCard
                            key={plan.variantId}
                            className={`p-8 border-primary/20 relative overflow-hidden group flex flex-col h-full ${plan.highlight ? 'border-primary/50' : ''}`}
                        >
                            {plan.highlight && (
                                <div className="absolute top-0 right-0 bg-primary text-black text-[10px] font-bold px-3 py-1 rounded-bl-lg uppercase tracking-widest z-10">
                                    {plan.highlight}
                                </div>
                            )}

                            <div className="absolute inset-0 bg-primary/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

                            <div className="mb-8">
                                <h3 className="text-xl font-bold text-white mb-2">{plan.name}</h3>
                                <p className="text-sm text-neutral-400">{plan.description}</p>
                            </div>

                            <div className="mb-8">
                                <span className="text-5xl font-bold text-white">${plan.price}</span>
                                <span className="text-neutral-500">{plan.period}</span>
                            </div>

                            <ul className="space-y-4 mb-10 flex-1">
                                {plan.features.map((item) => (
                                    <li key={item} className="flex items-center gap-3 text-sm text-neutral-300">
                                        <div className="h-5 w-5 rounded-full bg-primary/20 flex items-center justify-center text-primary shrink-0">
                                            <Check className="h-3 w-3" />
                                        </div>
                                        {item}
                                    </li>
                                ))}
                            </ul>

                            <button
                                onClick={() => handleCheckout(plan.variantId)}
                                disabled={!userId}
                                className={`w-full py-4 font-bold text-lg rounded-xl transition-all shadow-[0_0_20px_rgba(0,255,133,0.2)] hover:shadow-[0_0_30px_rgba(0,255,133,0.4)] disabled:opacity-50 disabled:cursor-not-allowed ${plan.highlight
                                    ? 'bg-primary text-black hover:bg-white'
                                    : 'bg-white/10 text-white hover:bg-white/20 border border-white/10'
                                    }`}
                            >
                                {userId ? 'Activate Protocol' : 'Please Login First'}
                            </button>


                        </GlassCard>
                    ))}
                </div>

                <p className="text-center text-neutral-500 text-sm mt-12">
                    Not sure? Start with Monthly and upgrade your security tier later.
                </p>
            </div>
        </div>
    );
}
