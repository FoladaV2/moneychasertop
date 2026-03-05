'use client';
export const dynamic = 'force-dynamic';

import { useState } from 'react';

interface EmailData {
    date: string;
    from: string;
    subject: string;
    textBody: string;
}


interface Subscription {
    serviceName: string;
    amount: number;
    frequency: 'monthly' | 'yearly' | 'weekly';
    lastBilled: string;
    cancellationLink: string;
    isGhost: boolean;
}

interface ScanResult {
    success: boolean;
    count?: number;
    emails?: EmailData[];
    subscriptionCount?: number;
    subscriptions?: Subscription[];
    error?: string;
}

export default function TestImapPage() {
    const [email, setEmail] = useState('');
    const [appPassword, setAppPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [result, setResult] = useState<ScanResult | null>(null);

    const handleScan = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setResult(null);

        try {
            const response = await fetch('/api/scan/imap', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    email,
                    appPassword,
                }),
            });

            const data: ScanResult = await response.json();
            setResult(data);
        } catch (error) {
            setResult({
                success: false,
                error: error instanceof Error ? error.message : 'Unknown error occurred',
            });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-8">
            <div className="max-w-4xl mx-auto">
                <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-2xl p-8 shadow-2xl">
                    <h1 className="text-3xl font-bold text-white mb-2">
                        Gmail IMAP Scanner Test
                    </h1>
                    <p className="text-slate-400 mb-8">
                        Test the /api/scan/imap endpoint to fetch receipts and invoices from Gmail
                    </p>

                    {/* Instructions */}
                    <div className="bg-blue-500/10 border border-blue-500/30 rounded-lg p-4 mb-6">
                        <h2 className="text-blue-400 font-semibold mb-2">📋 Setup Instructions:</h2>
                        <ol className="text-sm text-slate-300 space-y-1 list-decimal list-inside">
                            <li>Enable 2-Factor Authentication on your Gmail account</li>
                            <li>
                                Generate an App Password at{' '}
                                <a
                                    href="https://myaccount.google.com/apppasswords"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-blue-400 hover:underline"
                                >
                                    Google App Passwords
                                </a>
                            </li>
                            <li>Use the 16-character App Password below (not your regular password)</li>
                        </ol>
                    </div>

                    {/* Form */}
                    <form onSubmit={handleScan} className="space-y-4 mb-8">
                        <div>
                            <label htmlFor="email" className="block text-sm font-medium text-slate-300 mb-2">
                                Gmail Address
                            </label>
                            <input
                                type="email"
                                id="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder="your-email@gmail.com"
                                required
                                className="w-full px-4 py-3 bg-slate-900/50 border border-slate-600 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            />
                        </div>

                        <div>
                            <label htmlFor="appPassword" className="block text-sm font-medium text-slate-300 mb-2">
                                App Password (16 characters)
                            </label>
                            <input
                                type="password"
                                id="appPassword"
                                value={appPassword}
                                onChange={(e) => setAppPassword(e.target.value)}
                                placeholder="xxxx xxxx xxxx xxxx"
                                required
                                className="w-full px-4 py-3 bg-slate-900/50 border border-slate-600 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent font-mono"
                            />
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full px-6 py-3 bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-700 hover:to-blue-600 disabled:from-slate-600 disabled:to-slate-600 text-white font-semibold rounded-lg transition-all duration-200 shadow-lg hover:shadow-xl disabled:cursor-not-allowed"
                        >
                            {loading ? (
                                <span className="flex items-center justify-center gap-2">
                                    <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                                        <circle
                                            className="opacity-25"
                                            cx="12"
                                            cy="12"
                                            r="10"
                                            stroke="currentColor"
                                            strokeWidth="4"
                                            fill="none"
                                        />
                                        <path
                                            className="opacity-75"
                                            fill="currentColor"
                                            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                                        />
                                    </svg>
                                    Scanning emails & Auditing...
                                </span>
                            ) : (
                                'Scan Gmail for Receipts & Invoices'
                            )}
                        </button>
                    </form>

                    {/* Results */}
                    {result && (
                        <div className="space-y-4">
                            {result.success ? (
                                <div className="space-y-6">
                                    {/* Subscription Audit Results */}
                                    <div className="bg-purple-500/10 border border-purple-500/30 rounded-lg p-4">
                                        <h3 className="text-purple-400 font-semibold mb-2 flex items-center gap-2">
                                            <span>🕵️‍♂️ Subscription Audit Results</span>
                                            <span className="text-xs bg-purple-500/20 px-2 py-0.5 rounded-full">
                                                {result.subscriptionCount || 0} found
                                            </span>
                                        </h3>

                                        {result.subscriptions && result.subscriptions.length > 0 ? (
                                            <div className="mt-4 grid gap-4 grid-cols-1 md:grid-cols-2">
                                                {result.subscriptions.map((sub, index) => (
                                                    <div key={index} className="bg-slate-900/80 border border-purple-500/30 rounded-lg p-4 relative overflow-hidden group">
                                                        <div className="absolute top-0 right-0 bg-purple-500 text-white text-xs font-bold px-2 py-1 rounded-bl-lg">
                                                            {sub.frequency}
                                                        </div>
                                                        <h4 className="text-white font-bold text-lg mb-1">{sub.serviceName}</h4>
                                                        <p className="text-2xl font-bold text-green-400 mb-2">${sub.amount}</p>
                                                        <div className="space-y-1 text-xs text-slate-400">
                                                            <p>Last Billed: {new Date(sub.lastBilled).toLocaleDateString()}</p>
                                                            <p>Ghost Subscription: {sub.isGhost ? 'Yes 👻' : 'No'}</p>
                                                        </div>
                                                        <a
                                                            href={sub.cancellationLink}
                                                            target="_blank"
                                                            rel="noopener noreferrer"
                                                            className="mt-3 block text-center bg-red-500/20 hover:bg-red-500/30 text-red-400 text-xs py-2 rounded transition-colors"
                                                        >
                                                            Cancel Subscription
                                                        </a>
                                                    </div>
                                                ))}
                                            </div>
                                        ) : (
                                            <p className="text-sm text-slate-400 mt-2">
                                                No recurring subscriptions identified from the scanned emails.
                                                Note: One-time purchases like Uber/Amazon are filtered out.
                                            </p>
                                        )}
                                    </div>

                                    {/* Raw Emails Result */}
                                    <div className="bg-green-500/10 border border-green-500/30 rounded-lg p-4">
                                        <h3 className="text-green-400 font-semibold mb-2">
                                            ✅ Raw Emails Found ({result.count})
                                        </h3>

                                        {result.emails && result.emails.length > 0 && (
                                            <div className="mt-4 space-y-3 max-h-60 overflow-y-auto pr-2">
                                                {result.emails.map((email, index) => (
                                                    <div
                                                        key={index}
                                                        className="bg-slate-900/50 border border-slate-700 rounded-lg p-4"
                                                    >
                                                        <div className="flex justify-between items-start mb-2">
                                                            <h4 className="text-white font-medium text-sm">
                                                                {email.subject || '(No Subject)'}
                                                            </h4>
                                                            <span className="text-xs text-slate-500">#{index + 1}</span>
                                                        </div>
                                                        <p className="text-sm text-slate-400 mb-1">
                                                            <span className="font-semibold">From:</span> {email.from}
                                                        </p>
                                                        <p className="text-sm text-slate-400 mb-2">
                                                            <span className="font-semibold">Date:</span>{' '}
                                                            {new Date(email.date).toLocaleString()}
                                                        </p>
                                                    </div>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                </div>
                            ) : (
                                <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-4">
                                    <h3 className="text-red-400 font-semibold mb-2">❌ Error</h3>
                                    <p className="text-sm text-slate-300">{result.error}</p>
                                </div>
                            )}
                        </div>
                    )}
                </div>

                {/* Footer Info */}
                <div className="mt-6 text-center text-sm text-slate-500">
                    <p>🔒 Your credentials are sent directly to Gmail and are not stored</p>
                </div>
            </div>
        </div>
    );
}
