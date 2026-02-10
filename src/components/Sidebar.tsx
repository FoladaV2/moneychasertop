'use client';

import { useState, useEffect } from 'react';
import Link from "next/link"
import { usePathname, useRouter } from 'next/navigation';
import { ShieldAlert, Settings, LogOut, Menu, X, Crown, User } from "lucide-react"
import { cn } from "@/lib/utils"
import { createClient } from '@/lib/supabase/client';
import { motion, AnimatePresence } from 'framer-motion';

const navigation = [
    { name: "Audit", href: "/dashboard", icon: ShieldAlert },
    { name: "Settings", href: "/settings", icon: Settings },
]

interface SidebarProps {
    className?: string;
}

export function Sidebar({ className }: SidebarProps) {
    const [isMobileOpen, setIsMobileOpen] = useState(false);
    const [userEmail, setUserEmail] = useState<string | null>(null);
    const [planStatus, setPlanStatus] = useState<string>('free');
    const pathname = usePathname();
    const router = useRouter();
    const supabase = createClient();

    useEffect(() => {
        const fetchUserData = async () => {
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
        };
        fetchUserData();
    }, [supabase]);

    const handleLogout = async () => {
        await supabase.auth.signOut();
        router.push('/');
        setIsMobileOpen(false);
    };

    const NavContent = () => (
        <>
            {/* Logo */}
            <div className="flex h-16 items-center border-b border-white/10 px-6">
                <Link href="/" className="flex items-center gap-2 font-bold text-xl tracking-tight text-white hover:opacity-80 transition-opacity">
                    <div className="h-8 w-8 rounded-lg bg-primary/20 flex items-center justify-center border border-primary/50">
                        <div className="h-3 w-3 rounded-full bg-primary animate-pulse" />
                    </div>
                    <span>MoneyChaser</span>
                </Link>
            </div>

            {/* Navigation */}
            <div className="flex-1 overflow-y-auto py-6 px-4">
                <nav className="space-y-1">
                    {navigation.map((item) => {
                        const isActive = pathname === item.href;
                        return (
                            <Link
                                key={item.name}
                                href={item.href}
                                onClick={() => setIsMobileOpen(false)}
                                className={cn(
                                    "group flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all duration-200 relative overflow-hidden",
                                    isActive
                                        ? "bg-white/5 text-primary border border-white/5 shadow-inner"
                                        : "text-neutral-400 hover:bg-white/5 hover:text-white"
                                )}
                            >
                                {isActive && (
                                    <motion.div
                                        layoutId="activeNav"
                                        className="absolute left-0 w-1 h-full bg-primary rounded-r"
                                        transition={{ type: "spring", stiffness: 500, damping: 30 }}
                                    />
                                )}
                                <item.icon
                                    className={cn(
                                        "h-5 w-5 shrink-0 transition-colors",
                                        isActive ? "text-primary" : "text-neutral-500 group-hover:text-white"
                                    )}
                                />
                                {item.name}
                            </Link>
                        );
                    })}
                </nav>
            </div>

            {/* User Profile & Plan Section */}
            <div className="border-t border-white/10 p-4 space-y-4">
                {userEmail && (
                    <div className="flex items-center gap-3 px-3 py-2 bg-white/5 rounded-lg">
                        <div className="h-8 w-8 rounded-full bg-gradient-to-br from-primary/30 to-primary/10 flex items-center justify-center border border-primary/20">
                            <User className="h-4 w-4 text-primary" />
                        </div>
                        <div className="flex-1 min-w-0">
                            <p className="text-xs text-neutral-500 truncate">{userEmail}</p>
                            <div className={cn(
                                "flex items-center gap-1 text-xs font-medium mt-0.5",
                                planStatus === 'pro' || planStatus === 'enterprise' ? "text-amber-400" : "text-neutral-400"
                            )}>
                                {(planStatus === 'pro' || planStatus === 'enterprise') && <Crown className="h-3 w-3" />}
                                <span className="capitalize">{planStatus} Plan</span>
                            </div>
                        </div>
                    </div>
                )}

                <button
                    onClick={handleLogout}
                    className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-neutral-400 hover:bg-red-500/10 hover:text-red-400 transition-all group"
                >
                    <LogOut className="h-5 w-5 text-neutral-500 group-hover:text-red-400 transition-colors" />
                    Sign Out
                </button>
            </div>
        </>
    );

    return (
        <>
            {/* Mobile Header */}
            <div className="fixed top-0 left-0 right-0 h-16 bg-black/80 backdrop-blur-xl border-b border-white/10 flex items-center justify-between px-4 z-50 md:hidden">
                <Link href="/" className="flex items-center gap-2 font-bold text-lg tracking-tight text-white">
                    <div className="h-7 w-7 rounded-lg bg-primary/20 flex items-center justify-center border border-primary/50">
                        <div className="h-2.5 w-2.5 rounded-full bg-primary" />
                    </div>
                    <span>MoneyChaser</span>
                </Link>
                <button
                    onClick={() => setIsMobileOpen(!isMobileOpen)}
                    className="h-10 w-10 flex items-center justify-center rounded-lg bg-white/5 hover:bg-white/10 transition-colors"
                >
                    {isMobileOpen ? (
                        <X className="h-5 w-5 text-white" />
                    ) : (
                        <Menu className="h-5 w-5 text-white" />
                    )}
                </button>
            </div>

            {/* Mobile Drawer Backdrop */}
            <AnimatePresence>
                {isMobileOpen && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={() => setIsMobileOpen(false)}
                        className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 md:hidden"
                    />
                )}
            </AnimatePresence>

            {/* Mobile Drawer */}
            <AnimatePresence>
                {isMobileOpen && (
                    <motion.div
                        initial={{ x: '-100%' }}
                        animate={{ x: 0 }}
                        exit={{ x: '-100%' }}
                        transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                        className="fixed top-16 left-0 bottom-0 w-72 bg-black/95 backdrop-blur-xl border-r border-white/10 z-50 flex flex-col md:hidden"
                    >
                        <NavContent />
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Desktop Sidebar */}
            <div className={cn("hidden h-screen w-72 flex-col border-r border-white/10 bg-black/60 backdrop-blur-xl md:flex", className)}>
                <NavContent />
            </div>
        </>
    );
}
