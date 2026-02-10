'use client';

import { Check, Zap, ArrowRight } from 'lucide-react';
import { GlassCard } from './GlassCard';
import { motion } from 'framer-motion';
import Link from 'next/link';

export function Pricing() {
    const plans = [
        {
            name: 'Basic Plan',
            price: '14',
            period: '/mo',
            description: 'Find and cancel subscriptions manually. Perfect for a one-time cleanup.',
            features: [
                'Instant Inbox Scan',
                'Identify "Zombie" Subscriptions',
                'Detect Price Hikes',
                'Secure Data Protection',
                '24/7 Monitoring'
            ],
            cta: 'Try it Monthly',
            highlight: false
        },
        {
            name: 'Pro Plan',
            price: '99',
            period: '/yr',
            description: 'Full automated protection. Let our system save you money while you sleep.',
            features: [
                'Everything in Basic',
                'Save 40% (Only $8.25/mo)',
                'Priority AI Detection',
                'Automated Cancellation Support',
                'Money-Back Guarantee'
            ],
            cta: 'Get the Pro Plan',
            highlight: true
        }
    ];

    return (
        <section id="pricing" className="py-24 relative overflow-hidden bg-background">
            {/* Background Glows */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-primary/5 blur-[120px] rounded-full pointer-events-none" />

            <div className="container max-w-6xl mx-auto px-4 relative z-10">
                <div className="text-center mb-16 space-y-4">
                    <h2 className="text-3xl md:text-5xl font-bold text-white tracking-tight">
                        Simple, <span className="text-primary">transparent</span> pricing
                    </h2>
                    <p className="text-lg text-neutral-400 max-w-2xl mx-auto">
                        Join 10,000+ users saving an average of $512 every year.
                    </p>
                </div>

                <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
                    {plans.map((plan, index) => (
                        <motion.div
                            key={plan.name}
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ delay: index * 0.1 }}
                        >
                            <GlassCard
                                className={`p-8 h-full flex flex-col relative overflow-hidden group hover:border-primary/30 transition-colors ${plan.highlight ? 'border-primary/40 bg-primary/[0.02]' : ''
                                    }`}
                            >
                                {plan.highlight && (
                                    <div className="absolute top-0 right-0 bg-primary text-black text-[10px] font-bold px-3 py-1 rounded-bl-lg uppercase tracking-widest">
                                        Best Value
                                    </div>
                                )}

                                <div className="mb-8">
                                    <h3 className="text-2xl font-bold text-white mb-2">{plan.name}</h3>
                                    <p className="text-neutral-400 text-sm">{plan.description}</p>
                                </div>

                                <div className="mb-8 flex items-baseline gap-1">
                                    <span className="text-5xl font-bold text-white">${plan.price}</span>
                                    <span className="text-neutral-500 font-medium">{plan.period}</span>
                                </div>

                                <ul className="space-y-4 mb-10 flex-1">
                                    {plan.features.map((feature) => (
                                        <li key={feature} className="flex items-start gap-3 text-sm text-neutral-300">
                                            <div className="mt-1 h-4 w-4 rounded-full bg-primary/20 flex items-center justify-center text-primary shrink-0">
                                                <Check className="h-2.5 w-2.5" />
                                            </div>
                                            {feature}
                                        </li>
                                    ))}
                                </ul>

                                <Link
                                    href="/dashboard"
                                    className={`w-full py-4 px-6 rounded-xl font-bold text-center flex items-center justify-center gap-2 transition-all hover:scale-[1.02] active:scale-[0.98] ${plan.highlight
                                        ? 'bg-primary text-black shadow-[0_0_20px_rgba(0,255,133,0.3)] hover:shadow-[0_0_30px_rgba(0,255,133,0.5)]'
                                        : 'bg-white/5 border border-white/10 text-white hover:bg-white/10'
                                        }`}
                                >
                                    {plan.cta}
                                    <ArrowRight className="h-4 w-4" />
                                </Link>


                            </GlassCard>
                        </motion.div>
                    ))}
                </div>

                {/* Optional: Add a small comparison text or refund policy */}
                <div className="mt-16 text-center">
                    <div className="inline-flex items-center gap-2 px-4 py-2 bg-white/5 border border-white/10 rounded-full text-xs text-neutral-400">
                        <Zap className="h-3.5 w-3.5 text-primary" />
                        <span>Instant access to forensic tools after payment.</span>
                    </div>
                </div>
            </div>
        </section>
    );
}
