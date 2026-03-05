'use client';
export const dynamic = 'force-dynamic';

import React, { useState, useEffect } from 'react';
import { Sidebar } from "@/components/Sidebar";
import { GlassCard } from "@/components/GlassCard";
import { Settings, User, Bell, Shield, CreditCard, ChevronRight } from "lucide-react";
import { createClient } from '@/lib/supabase/client';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';

export default function SettingsPage() {
    const [userEmail, setUserEmail] = useState<string | null>(null);
    const [planStatus, setPlanStatus] = useState<string>('free');
    const [isLoading, setIsLoading] = useState(true);
    const supabase = createClient();

    useEffect(() => {
        const init = async () => {
            try {
                const { data: { user } } = await supabase.auth.getUser();
                if (user) {
                    setUserEmail(user.email || null);
                    const { data: profile } = await supabase
                        .from('profiles')
                        .select('plan_status')
                        .eq('id', user.id)
                        .single();
                    if (profile) {
                        setPlanStatus(profile.plan_status || 'free');
                    }
                }
            } catch (error) {
                console.error('Error:', error);
            } finally {
                setIsLoading(false);
            }
        };
        init();
    }, [supabase]);
    interface SettingsItem {
        label: string;
        value: string;
        action: string | null;
        highlight?: boolean;
    }

    interface SettingsSection {
        title: string;
        icon: React.ElementType;
        items: SettingsItem[];
    }

    const settingsSections: SettingsSection[] = [
        {
            title: 'Account',
            icon: User,
            items: [
                { label: 'Email', value: userEmail || 'Not logged in', action: null },
                { label: 'Password', value: '••••••••', action: 'Change' },
            ]
        },
        {
            title: 'Subscription',
            icon: CreditCard,
            items: [
                {
                    label: 'Current Plan',
                    value: planStatus.charAt(0).toUpperCase() + planStatus.slice(1),
                    action: planStatus === 'free' ? 'Upgrade' : 'Manage',
                    highlight: planStatus !== 'free'
                },
            ]
        },
        {
            title: 'Notifications',
            icon: Bell,
            items: [
                { label: 'Email Alerts', value: 'Enabled', action: 'Configure' },
                { label: 'Weekly Report', value: 'Disabled', action: 'Enable' },
            ]
        },
        {
            title: 'Security',
            icon: Shield,
            items: [
                { label: 'Two-Factor Auth', value: 'Disabled', action: 'Enable' },
                { label: 'Connected Accounts', value: '1 account', action: 'Manage' },
            ]
        },
    ];

    if (isLoading) {
        return (
            <div className="min-h-screen bg-background flex">
                <div className="hidden md:flex h-screen w-72 flex-col border-r border-white/10 bg-black/60 backdrop-blur-xl">
                    <div className="flex h-16 items-center border-b border-white/10 px-6">
                        <div className="h-8 w-8 rounded-lg bg-white/5 animate-pulse" />
                        <div className="ml-2 h-5 w-24 rounded bg-white/5 animate-pulse" />
                    </div>
                </div>
                <main className="flex-1 flex flex-col items-center justify-center p-8">
                    <div className="h-6 w-32 rounded bg-white/5 animate-pulse" />
                </main>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-background text-foreground flex font-sans">
            <Sidebar />

            <main className="flex-1 flex flex-col min-h-screen relative overflow-hidden bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-neutral-900 via-background to-background">
                <div
                    className="absolute top-[-10%] left-[-10%] w-[500px] h-[500px] bg-primary/20 blur-[120px] rounded-full pointer-events-none mix-blend-screen animate-pulse"
                    style={{ animationDuration: '5000ms' }}
                />

                <div className="flex-1 overflow-y-auto pt-20 md:pt-0 p-4 md:p-8 z-10 custom-scrollbar flex flex-col">
                    <header className="mb-8 md:mb-12">
                        <h1 className="text-2xl md:text-3xl font-bold text-white tracking-tight flex items-center gap-3">
                            <Settings className="h-6 md:h-8 w-6 md:w-8 text-primary" />
                            Settings
                        </h1>
                        <p className="text-neutral-400 mt-1 text-sm md:text-base">Manage your account and preferences</p>
                    </header>

                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="space-y-6 max-w-2xl"
                    >
                        {settingsSections.map((section) => (
                            <GlassCard key={section.title} className="p-6" hover>
                                <div className="flex items-center gap-3 mb-4">
                                    <div className="h-9 w-9 rounded-lg bg-primary/10 flex items-center justify-center border border-primary/20">
                                        <section.icon className="h-4 w-4 text-primary" />
                                    </div>
                                    <h2 className="font-semibold text-white">{section.title}</h2>
                                </div>

                                <div className="space-y-4">
                                    {section.items.map((item) => (
                                        <div
                                            key={item.label}
                                            className="flex items-center justify-between py-3 border-b border-white/5 last:border-0"
                                        >
                                            <div>
                                                <p className="text-sm text-neutral-400">{item.label}</p>
                                                <p className={cn(
                                                    "font-medium text-white",
                                                    item.highlight && "text-primary"
                                                )}>
                                                    {item.value}
                                                </p>
                                            </div>
                                            {item.action && (
                                                <button className="flex items-center gap-1 text-sm text-neutral-400 hover:text-primary transition-colors group">
                                                    {item.action}
                                                    <ChevronRight className="h-4 w-4 group-hover:translate-x-0.5 transition-transform" />
                                                </button>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            </GlassCard>
                        ))}

                        {/* Danger Zone */}
                        <GlassCard className="p-6 border-red-500/20" hover>
                            <div className="flex items-center gap-3 mb-4">
                                <div className="h-9 w-9 rounded-lg bg-red-500/10 flex items-center justify-center border border-red-500/20">
                                    <Shield className="h-4 w-4 text-red-400" />
                                </div>
                                <h2 className="font-semibold text-white">Danger Zone</h2>
                            </div>

                            <div className="flex items-center justify-between py-3">
                                <div>
                                    <p className="text-sm text-neutral-400">Delete Account</p>
                                    <p className="text-sm text-red-400">This action cannot be undone</p>
                                </div>
                                <button className="px-4 py-2 text-sm font-medium text-red-400 bg-red-500/10 border border-red-500/20 rounded-lg hover:bg-red-500/20 transition-colors">
                                    Delete
                                </button>
                            </div>
                        </GlassCard>
                    </motion.div>
                </div>
            </main>
        </div>
    );
}
