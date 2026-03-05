'use client';

import { useEffect } from 'react';
import { GlassCard } from '@/components/GlassCard';
import { AlertTriangle, RefreshCcw, Home } from 'lucide-react';
import { logger } from '@/lib/logger';
import Link from 'next/link';

export default function Error({
    error,
    reset,
}: {
    error: Error & { digest?: string };
    reset: () => void;
}) {
    useEffect(() => {
        logger.error('Dashboard Runtime Error', { digest: error.digest }, error);
    }, [error]);

    return (
        <div className="min-h-screen bg-black text-white flex items-center justify-center p-4">
            <div className="max-w-md w-full">
                <GlassCard className="p-8 border-red-500/20 text-center space-y-6">
                    <div className="h-20 w-20 rounded-full bg-red-500/10 flex items-center justify-center mx-auto ring-1 ring-red-500/50">
                        <AlertTriangle className="h-10 w-10 text-red-500" />
                    </div>

                    <div>
                        <h2 className="text-2xl font-bold mb-2">Protocol Disrupted</h2>
                        <p className="text-neutral-400">
                            An unexpected error occurred during your subscription audit. We&apos;ve logged the incident and our engineers will investigate.
                        </p>
                    </div>

                    <div className="flex flex-col gap-3">
                        <button
                            onClick={() => reset()}
                            className="w-full py-3 bg-white text-black font-bold rounded-lg hover:bg-neutral-200 transition-all flex items-center justify-center gap-2"
                        >
                            <RefreshCcw className="h-4 w-4" />
                            Attempt Recalibration
                        </button>
                        <Link
                            href="/"
                            className="w-full py-3 bg-white/5 text-white border border-white/10 rounded-lg hover:bg-white/10 transition-all flex items-center justify-center gap-2"
                        >
                            <Home className="h-4 w-4" />
                            Return to Base
                        </Link>
                    </div>
                </GlassCard>
            </div>
        </div>
    );
}
