'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { GlassCard } from '@/components/GlassCard';
import { Trash2 } from 'lucide-react';
import Image from 'next/image';
import { cn } from '@/lib/utils';

// Define the subscription type locally or import if shared
export interface Subscription {
    id: number | string;
    name: string;
    amount: number;
    frequency?: string;
    logo?: string;
    color?: string;
    last_billed_date?: string;
    cancellation_link?: string;
    is_ghost?: boolean;
}

interface ShatterCardProps {
    subscription: Subscription;
    isPro: boolean;
    onUpgradeRequest: () => void;
    onKill: (id: number | string, amount: number) => void;
}

export function ShatterCard({ subscription, isPro, onUpgradeRequest, onKill }: ShatterCardProps) {
    const [isExploding, setIsExploding] = useState(false);

    // Fragments for the shatter effect
    const fragments = Array.from({ length: 12 }).map((_, i) => ({
        id: i,
        x: (Math.random() - 0.5) * 200,
        y: (Math.random() - 0.5) * 200,
        rotate: (Math.random() - 0.5) * 720,
        scale: Math.random() * 0.5 + 0.2,
        delay: Math.random() * 0.1,
    }));

    const handleKill = (e: React.MouseEvent) => {
        e.stopPropagation();
        if (!isPro) {
            onUpgradeRequest();
            return;
        }

        // Open cancellation link if it exists - actual "Kill" action
        if (subscription.cancellation_link) {
            window.open(subscription.cancellation_link, '_blank');
        }

        setIsExploding(true);
        setTimeout(() => {
            onKill(subscription.id, subscription.amount);
        }, 600);
    };

    const formatDate = (dateStr?: string) => {
        if (!dateStr) return 'Active';
        try {
            const date = new Date(dateStr);
            return `Billed ${date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}`;
        } catch {
            return 'Active';
        }
    };

    return (
        <div className="relative h-[220px] w-full">
            <AnimatePresence mode="wait">
                {!isExploding ? (
                    <motion.div
                        key="card"
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.95, transition: { duration: 0.1 } }}
                        className="h-full w-full"
                        layout
                    >
                        <GlassCard className="h-full flex flex-col justify-between p-6 bg-white/5 backdrop-blur-lg border-white/10 hover:border-red-500/30 transition-all duration-300 group relative overflow-hidden shadow-lg hover:shadow-red-900/10">
                            {/* Background Glow on Hover */}
                            <div className="absolute inset-0 bg-gradient-to-br from-red-500/0 via-transparent to-transparent group-hover:from-red-500/10 transition-colors duration-500 pointer-events-none" />

                            {/* Kill Button */}
                            <div className="absolute top-4 right-4 z-20 opacity-100 md:opacity-0 md:group-hover:opacity-100 transition-all duration-300 transform md:translate-y-2 md:group-hover:translate-y-0">
                                <button
                                    onClick={handleKill}
                                    className={cn(
                                        "flex items-center gap-2 px-3 py-2 md:py-1.5 text-xs font-bold uppercase tracking-wider rounded-md shadow-lg transition-all active:scale-95",
                                        !isPro
                                            ? "bg-neutral-800 text-neutral-400 hover:bg-neutral-700"
                                            : "bg-red-500 hover:bg-red-600 text-white hover:shadow-red-500/40"
                                    )}
                                >
                                    {!isPro && (
                                        <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-lock mr-1"><rect width="18" height="11" x="3" y="11" rx="2" ry="2" /><path d="M7 11V7a5 5 0 0 1 10 0v4" /></svg>
                                    )}
                                    {isPro && <Trash2 className="h-3 w-3" />}
                                    Kill
                                </button>
                            </div>

                            {/* Header */}
                            <div className={cn("flex items-start justify-between relative z-10", !isPro && "filter blur-md transition-all group-hover:blur-sm")}>
                                <div className="flex items-center gap-3">
                                    <div
                                        className="h-10 w-10 rounded-lg flex items-center justify-center text-lg font-bold text-white shadow-inner"
                                        style={{ backgroundColor: subscription.color || '#333333' }}
                                    >
                                        {subscription.logo ? (
                                            subscription.logo.startsWith('http') ? (
                                                <div className="relative h-6 w-6">
                                                    <Image src={subscription.logo} alt={subscription.name} fill className="object-contain" />
                                                </div>
                                            ) : (
                                                <span className="text-xl">{subscription.logo}</span>
                                            )
                                        ) : (
                                            subscription.name.charAt(0)
                                        )}
                                    </div>
                                    <div>
                                        <div className="flex items-center gap-2">
                                            <h3 className="font-semibold text-white leading-tight">{subscription.name}</h3>
                                            {subscription.is_ghost && (
                                                <span className="bg-primary/20 text-primary text-[8px] px-1.5 py-0.5 rounded border border-primary/30 uppercase font-black tracking-tighter">GHOST</span>
                                            )}
                                        </div>
                                        <p className="text-xs text-neutral-400 capitalize">{subscription.frequency || 'Monthly'}</p>
                                    </div>
                                </div>
                            </div>

                            {/* Amount */}
                            <div className={cn("relative z-10 mt-4", !isPro && "filter blur-md transition-all group-hover:blur-sm")}>
                                <div className="flex items-baseline gap-1">
                                    <span className="text-2xl font-bold text-white tracking-tight">
                                        ${Number(subscription.amount).toFixed(2)}
                                    </span>
                                    <span className="text-xs text-neutral-500">/mo</span>
                                </div>

                                {subscription.cancellation_link && isPro && (
                                    <a
                                        href={subscription.cancellation_link}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex items-center gap-1.5 mt-2 text-[10px] text-neutral-400 hover:text-white transition-colors"
                                    >
                                        Manage Subscription
                                        <svg xmlns="http://www.w3.org/2000/svg" width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M15 3h6v6" /><path d="M10 14 21 3" /><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" /></svg>
                                    </a>
                                )}
                            </div>

                            {/* Footer / Status */}
                            <div className="mt-auto relative z-10 pt-4 border-t border-white/5 flex justify-between items-center text-xs text-neutral-500">
                                <span>{formatDate(subscription.last_billed_date)}</span>
                                <span className="flex items-center gap-1.5">
                                    <span className="relative flex h-2 w-2">
                                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-500 opacity-75"></span>
                                        <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
                                    </span>
                                    Live
                                </span>
                            </div>
                        </GlassCard>
                    </motion.div>
                ) : (
                    <div className="absolute inset-0 pointer-events-none z-50">
                        {fragments.map((fragment) => (
                            <motion.div
                                key={fragment.id}
                                initial={{ opacity: 1, x: 0, y: 0, scale: 1, rotate: 0 }}
                                animate={{
                                    opacity: 0,
                                    x: fragment.x,
                                    y: fragment.y,
                                    rotate: fragment.rotate,
                                    scale: fragment.scale
                                }}
                                transition={{ duration: 0.5, ease: "easeOut", delay: fragment.delay }}
                                className="absolute left-1/2 top-1/2 h-8 w-8 bg-white/10 backdrop-blur-md rounded-sm border border-white/20 shadow-xl"
                                style={{ marginLeft: -16, marginTop: -16 }} // Center anchor
                            />
                        ))}
                        {/* Flash Effect */}
                        <motion.div
                            initial={{ opacity: 0.5, scale: 0.8 }}
                            animate={{ opacity: 0, scale: 1.5 }}
                            transition={{ duration: 0.3 }}
                            className="absolute inset-0 bg-red-500 rounded-xl blur-xl"
                        />
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
}
