'use client';
export const dynamic = 'force-dynamic';

import { useState, useEffect, useMemo } from 'react';
import { Sidebar } from "@/components/Sidebar";
import { GlassCard } from "@/components/GlassCard";
import { Activity, ShieldAlert, TrendingDown, ArrowUpRight, Lock, Mail, Key } from "lucide-react";
import { ShatterCard, Subscription } from "@/components/ShatterCard";
import { createClient } from '@/lib/supabase/client';
import { motion, AnimatePresence } from 'framer-motion';
import { performAudit } from '@/actions/performAudit';
import { useRouter, useSearchParams } from 'next/navigation';
import { cn } from '@/lib/utils';
import { CheckCircle2 } from 'lucide-react';

import { Suspense } from 'react';

function DashboardContent() {
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([]);
  const [isScanning, setIsScanning] = useState(false);
  const [hasScanned, setHasScanned] = useState(false);
  const [showScanner, setShowScanner] = useState(false);

  // Credentials Input
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [scanError, setScanError] = useState('');

  const [killedAmount, setKilledAmount] = useState(0);
  const [isPro, setIsPro] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [, setIsAuthenticated] = useState(false);

  const supabase = createClient();
  const router = useRouter();
  const searchParams = useSearchParams();
  const [showSuccess, setShowSuccess] = useState(false);

  useEffect(() => {
    if (searchParams.get('payment') === 'success') {
      setShowSuccess(true);
      // Clean up URL
      window.history.replaceState({}, '', '/dashboard');
      const timer = setTimeout(() => setShowSuccess(false), 5000);
      return () => clearTimeout(timer);
    }
  }, [searchParams]);

  useEffect(() => {
    const init = async () => {
      try {
        const { data: { user } } = await supabase.auth.getUser();

        if (!user) {
          router.push('/login');
          return;
        }

        setIsAuthenticated(true);

        // Check Plan and Last Scan
        const { data: profile } = await supabase
          .from('profiles')
          .select('plan_status, last_scanned_at')
          .eq('id', user.id)
          .single();
        if (profile && (profile.plan_status === 'pro' || profile.plan_status === 'enterprise')) {
          setIsPro(true);
        }

        if (profile?.last_scanned_at) {
          setHasScanned(true);
        }
        // Check for existing subscriptions
        const { data: subs } = await supabase
          .from('subscriptions')
          .select('*')
          .eq('user_id', user.id);

        if (subs && subs.length > 0) {
          setSubscriptions(subs);
        }
      } catch {
        console.error('Error initializing dashboard');
      } finally {
        // Always set loading to false, regardless of outcome
        setIsLoading(false);
      }
    };
    init();
  }, [supabase, router]);

  const totalLeak = useMemo(() => {
    return subscriptions.reduce((acc, sub) => acc + sub.amount, 0);
  }, [subscriptions]);

  const handleKill = (id: number | string, amount: number) => {
    if (!isPro) {
      router.push('/purchase'); // Redirect to purchase page
      return;
    }

    // Optimistic update
    setSubscriptions(prev => prev.filter(sub => sub.id !== id));
    setKilledAmount(prev => prev + amount);

    // Also delete from DB (optional, but good for persistence)
    const deleteSub = async () => {
      await supabase.from('subscriptions').delete().eq('id', id);
    };
    deleteSub();
  };

  const handleScan = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsScanning(true);
    setScanError('');

    try {
      const result = await performAudit(email, password);

      if (result.error) {
        setScanError(result.error);
      } else {
        setHasScanned(true);
        setShowScanner(false);
        // Refresh local state
        const { data: { user } } = await supabase.auth.getUser();
        if (user) {
          const { data: subs } = await supabase.from('subscriptions').select('*').eq('user_id', user.id);
          if (subs) setSubscriptions(subs);
        }
      }
    } catch {
      setScanError('An unexpected error occurred.');
    } finally {
      setIsScanning(false);
    }
  };

  if (isLoading) return (
    <div className="min-h-screen bg-background flex">
      {/* Sidebar Skeleton */}
      <div className="hidden md:flex h-screen w-72 flex-col border-r border-white/10 bg-black/60 backdrop-blur-xl">
        <div className="flex h-16 items-center border-b border-white/10 px-6">
          <div className="h-8 w-8 rounded-lg bg-white/5 animate-pulse" />
          <div className="ml-2 h-5 w-24 rounded bg-white/5 animate-pulse" />
        </div>
        <div className="flex-1 py-6 px-4 space-y-2">
          <div className="h-10 rounded-lg bg-white/5 animate-pulse" />
          <div className="h-10 rounded-lg bg-white/5 animate-pulse" />
        </div>
      </div>
      {/* Main Skeleton */}
      <main className="flex-1 flex flex-col items-center justify-center p-8">
        <div className="space-y-6 w-full max-w-md">
          <div className="flex flex-col items-center gap-4">
            <div className="h-20 w-20 rounded-full bg-white/5 animate-pulse" />
            <div className="h-6 w-48 rounded bg-white/5 animate-pulse" />
            <div className="h-4 w-64 rounded bg-white/5 animate-pulse" />
          </div>
          <div className="grid grid-cols-3 gap-4">
            <div className="h-24 rounded-xl bg-white/5 animate-pulse" />
            <div className="h-24 rounded-xl bg-white/5 animate-pulse" />
            <div className="h-24 rounded-xl bg-white/5 animate-pulse" />
          </div>
        </div>
      </main>
    </div>
  );

  return (
    <div className="min-h-screen bg-background text-foreground flex font-sans">

      {/* Sidebar */}
      <Sidebar />

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-h-screen relative overflow-hidden bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-neutral-900 via-background to-background">

        {/* Background Gradients */}
        <div
          className="absolute top-[-10%] left-[-10%] w-[500px] h-[500px] bg-primary/20 blur-[120px] rounded-full pointer-events-none mix-blend-screen animate-pulse"
          style={{ animationDuration: '5000ms' }}
        />

        {/* Content with mobile header padding */}
        <div className="flex-1 overflow-y-auto pt-20 md:pt-0 p-4 md:p-8 z-10 custom-scrollbar flex flex-col">

          <AnimatePresence>
            {showSuccess && (
              <motion.div
                initial={{ opacity: 0, y: -20, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.2 } }}
                className="mb-8 p-4 bg-primary/10 border border-primary/20 rounded-xl flex items-center gap-4 backdrop-blur-md"
              >
                <div className="h-10 w-10 rounded-full bg-primary/20 flex items-center justify-center text-primary">
                  <CheckCircle2 className="h-6 w-6" />
                </div>
                <div>
                  <h3 className="text-white font-bold">Protocol Activated</h3>
                  <p className="text-neutral-400 text-sm">Your Pro features are now live. All subscription locks have been removed.</p>
                </div>
                <button
                  onClick={() => setShowSuccess(false)}
                  className="ml-auto text-neutral-500 hover:text-white transition-colors"
                >
                  <Key className="h-4 w-4" />
                </button>
              </motion.div>
            )}
          </AnimatePresence>

          {/* HEADER */}
          <header className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4 mb-8 md:mb-12">
            <div>
              <h1 className="text-2xl md:text-3xl font-bold text-white tracking-tight flex items-center gap-3">
                <ShieldAlert className="h-6 md:h-8 w-6 md:w-8 text-primary" />
                Audit My Subscriptions
              </h1>
              <p className="text-neutral-400 mt-1 text-sm md:text-base">Find hidden charges in seconds</p>
            </div>
            {hasScanned && (
              <button
                onClick={() => {
                  setHasScanned(false);
                  setShowScanner(true);
                }}
                className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-neutral-400 bg-white/5 border border-white/10 rounded-lg hover:bg-white/10 hover:text-white transition-all"
              >
                <ShieldAlert className="h-4 w-4" />
                Run New Scan
              </button>
            )}
          </header>

          {/* EMPTY STATE */}
          {!hasScanned && (
            <div className="flex-1 flex flex-col items-center justify-center min-h-[400px]">
              <AnimatePresence mode="wait">
                {!showScanner ? (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    className="text-center space-y-8"
                  >
                    <div className="relative mx-auto w-32 h-32 flex items-center justify-center">
                      <div className="absolute inset-0 bg-primary/20 blur-3xl animate-pulse" />
                      <ShieldAlert className="h-20 w-20 text-neutral-700 relative z-10" />
                    </div>
                    <div>
                      <h2 className="text-2xl font-bold text-white mb-2">Find your hidden subscriptions</h2>
                      <p className="text-neutral-400 max-w-md mx-auto">
                        Connect your email to find every trial, price hike, and forgotten charge. Most users save over $500/year.
                      </p>
                    </div>
                    <button
                      onClick={() => setShowScanner(true)}
                      className="px-8 py-3 bg-primary text-black font-bold rounded-lg hover:bg-white transition-all shadow-lg hover:shadow-primary/50"
                    >
                      Find My Subscriptions
                    </button>
                  </motion.div>
                ) : (
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    className="w-full max-w-md"
                  >
                    <GlassCard className="p-8 border-primary/20">
                      <div className="flex items-center gap-2 mb-6 text-primary">
                        <Lock className="h-5 w-5" />
                        <span className="font-bold tracking-wider">SECURE INBOX CONNECTION</span>
                      </div>

                      <form onSubmit={handleScan} className="space-y-4">
                        <div>
                          <label className="block text-xs uppercase text-neutral-500 mb-1">Email Address</label>
                          <div className="relative">
                            <Mail className="absolute left-3 top-3 h-4 w-4 text-neutral-500" />
                            <input
                              type="email"
                              required
                              value={email}
                              onChange={(e) => setEmail(e.target.value)}
                              className="w-full bg-black/50 border border-white/10 rounded-md py-2.5 pl-10 px-4 text-white focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all"
                              placeholder="your@gmail.com"
                            />
                          </div>
                        </div>
                        <div>
                          <label className="block text-xs uppercase text-neutral-500 mb-1">Gmail App Password</label>
                          <div className="relative">
                            <Key className="absolute left-3 top-3 h-4 w-4 text-neutral-500" />
                            <input
                              type="password"
                              required
                              value={password}
                              onChange={(e) => setPassword(e.target.value)}
                              className="w-full bg-black/50 border border-white/10 rounded-md py-2.5 pl-10 px-4 text-white focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all"
                              placeholder="xxxx xxxx xxxx xxxx"
                            />
                          </div>
                          <div className="flex justify-between items-center mt-1">
                            <p className="text-[10px] text-neutral-500">
                              AES-256 Encrypted. Used only for immediate scan.
                            </p>
                            <a
                              href="https://myaccount.google.com/apppasswords"
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-[10px] text-primary hover:underline"
                            >
                              How do I get an App Password?
                            </a>
                          </div>
                        </div>

                        {scanError && (
                          <div className="text-red-500 text-sm bg-red-500/10 p-2 rounded border border-red-500/20">
                            {scanError}
                          </div>
                        )}

                        <div className="pt-4 flex gap-3">
                          <button
                            type="button"
                            onClick={() => setShowScanner(false)}
                            className="flex-1 py-3 text-neutral-400 hover:text-white transition-colors"
                          >
                            Cancel
                          </button>
                          <button
                            type="submit"
                            disabled={isScanning}
                            className="flex-1 py-3 bg-gradient-to-r from-primary to-emerald-400 text-black font-bold rounded-md hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                          >
                            {isScanning ? (
                              <>
                                <span className="w-4 h-4 border-2 border-black/30 border-t-black rounded-full animate-spin" />
                                Scanning...
                              </>
                            ) : (
                              'Find My Subscriptions'
                            )}
                          </button>
                        </div>
                      </form>
                    </GlassCard>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          )}

          {/* RESULTS STATE */}
          {hasScanned && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="space-y-8"
            >
              {/* Stats Row */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <GlassCard className="p-6 flex items-center justify-between">
                  <div>
                    <p className="text-sm text-neutral-500 uppercase">Monthly Burn</p>
                    <p className="text-3xl font-bold text-white">${totalLeak.toFixed(2)}</p>
                  </div>
                  <TrendingDown className="h-8 w-8 text-neutral-700" />
                </GlassCard>
                <GlassCard className={cn(
                  "p-6 flex items-center justify-between",
                  killedAmount > 0 ? "border-green-500/30 bg-green-900/10" : ""
                )}>
                  <div>
                    <p className="text-sm text-neutral-500 uppercase">Annual Savings</p>
                    <p className={cn("text-3xl font-bold transition-all", killedAmount > 0 ? "text-green-400" : "text-white")}>
                      ${(killedAmount * 12).toFixed(2)}
                    </p>
                  </div>
                  <ArrowUpRight className={cn("h-8 w-8", killedAmount > 0 ? "text-green-500" : "text-neutral-700")} />
                </GlassCard>
                <GlassCard className="p-6 flex items-center justify-between">
                  <div>
                    <p className="text-sm text-neutral-500 uppercase">Active Subs</p>
                    <p className="text-3xl font-bold text-white">{subscriptions.length}</p>
                  </div>
                  <Activity className="h-8 w-8 text-neutral-700" />
                </GlassCard>
              </div>

              {/* Grid */}
              <div>
                <h2 className="text-xl font-semibold text-white mb-6 flex items-center gap-2">
                  <Activity className="h-5 w-5 text-primary" />
                  Identified Targets
                </h2>
                <div className="relative">
                  <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                    <AnimatePresence>
                      {subscriptions.map((sub) => (
                        <motion.div
                          key={sub.id}
                          layout
                          initial={{ opacity: 0, scale: 0.9 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={{ opacity: 0, scale: 0.5 }}
                        >
                          <ShatterCard
                            subscription={sub}
                            onKill={handleKill}
                            isPro={isPro}
                            onUpgradeRequest={() => router.push('/purchase')}
                          />
                        </motion.div>
                      ))}
                    </AnimatePresence>
                  </div>

                  {!isPro && (
                    <div className="absolute inset-0 z-20 flex items-center justify-center bg-black/40 backdrop-blur-[2px] rounded-2xl">
                      <div className="text-center p-8 bg-neutral-900/90 border border-white/10 rounded-2xl shadow-2xl max-w-sm mx-auto">
                        <Lock className="h-10 w-10 text-primary mx-auto mb-4" />
                        <h3 className="text-xl font-bold text-white mb-2">Forensic Audit Locked</h3>
                        <p className="text-neutral-400 text-sm mb-6">Upgrade to Pro to identify these services and shatter the leaks.</p>
                        <button
                          onClick={() => router.push('/purchase')}
                          className="w-full py-3 bg-primary text-black font-bold rounded-lg hover:bg-white transition-all shadow-lg shadow-primary/20"
                        >
                          Unlock Subscriptions
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          )}

        </div>
      </main >
    </div >
  );
}

export default function Dashboard() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-t-2 border-b-2 border-primary"></div>
      </div>
    }>
      <DashboardContent />
    </Suspense>
  );
}
