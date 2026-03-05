'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { GlassCard } from '@/components/GlassCard';
import { X, Lock, Check } from 'lucide-react';
import { useState } from 'react';

// Placeholder URL - You should replace this with your actual Lemon Squeezy product URL
const LEMONSQUEEZY_CHECKOUT_URL = "https://moneychaser.lemonsqueezy.com/checkout/buy/variant_123456";

interface UpgradeModalProps {
    isOpen: boolean;
    onClose: () => void;
}

export function UpgradeModal({ isOpen, onClose }: UpgradeModalProps) {
    const [loading, setLoading] = useState(false);

    const handleUpgrade = () => {
        setLoading(true);
        // Redirect to Lemon Squeezy Checkout
        // In production, you might want to create a checkout session via API first to pass user_id/email
        // For now, simpler redirect
        window.location.href = LEMONSQUEEZY_CHECKOUT_URL;
    }

    return (
        <AnimatePresence>
            {isOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    {/* Backdrop */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                        className="absolute inset-0 bg-black/80 backdrop-blur-sm"
                    />

                    {/* Modal */}
                    <motion.div
                        initial={{ scale: 0.9, opacity: 0, y: 20 }}
                        animate={{ scale: 1, opacity: 1, y: 0 }}
                        exit={{ scale: 0.9, opacity: 0, y: 20 }}
                        className="relative w-full max-w-md z-50"
                    >
                        <GlassCard className="p-8 border-primary/20 bg-black/90 shadow-[0_0_80px_-20px_rgba(0,255,133,0.3)]">
                            <button
                                onClick={onClose}
                                className="absolute top-4 right-4 text-neutral-500 hover:text-white transition-colors p-1"
                            >
                                <X className="h-5 w-5" />
                            </button>

                            <div className="flex flex-col items-center text-center">
                                <div className="h-16 w-16 bg-primary/10 rounded-full flex items-center justify-center mb-6 ring-1 ring-primary/40 shadow-[0_0_20px_rgba(0,255,133,0.2)]">
                                    <Lock className="h-8 w-8 text-primary" />
                                </div>

                                <h2 className="text-2xl font-bold text-white mb-2">Upgrade to Save</h2>
                                <p className="text-neutral-400 mb-8">
                                    The functionality to &quot;Kill&quot; subscriptions and terminate ghost charges is locked for Free users. Stop the leak now.
                                </p>

                                <div className="w-full space-y-3 mb-8 text-left bg-white/5 p-4 rounded-xl border border-white/5">
                                    {['One-Click Cancellation', 'Ghost Charge Detection', 'Priority Email Scanning', 'Encrypted Vault Storage'].map((feature, i) => (
                                        <div key={i} className="flex items-center gap-3 text-sm text-neutral-300">
                                            <div className="h-5 w-5 rounded-full bg-green-500/20 flex items-center justify-center shrink-0">
                                                <Check className="h-3 w-3 text-green-500" />
                                            </div>
                                            {feature}
                                        </div>
                                    ))}
                                </div>

                                <button
                                    onClick={handleUpgrade}
                                    disabled={loading}
                                    className="w-full py-4 bg-primary hover:bg-primary/90 text-black font-bold text-lg rounded-xl transition-all shadow-[0_0_20px_rgba(0,255,133,0.4)] hover:shadow-[0_0_30px_rgba(0,255,133,0.6)] transform hover:scale-[1.02] active:scale-[0.98]"
                                >
                                    {loading ? 'Redirecting...' : 'Upgrade Now - $9.99/mo'}
                                </button>


                            </div>
                        </GlassCard>

                        {/* Background flashy effect */}
                        <div className="absolute -inset-[1px] bg-gradient-to-r from-primary to-blue-500 rounded-xl blur opacity-20 -z-10 animate-pulse" />
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );
}
