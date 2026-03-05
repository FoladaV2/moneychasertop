import Link from 'next/link';
import { ArrowRight, ShieldCheck, Zap } from 'lucide-react';
import { ComparisonSlider } from '@/components/ComparisonSlider';
import { HowItWorks } from '@/components/HowItWorks';
import { Pricing } from '@/components/Pricing';


export const metadata = {
    title: 'MoneyChaser | Stop Wasting Money on Subscriptions',
    description: 'Find every forgotten trial, sneaky price hike, and duplicate charge in seconds. Save an average of $512/year with MoneyChaser.',
    keywords: [
        'SaaS subscription manager',
        'automated financial auditor',
        'money saving app',
        'subscription tracker',
        'cancel Netflix subscription',
        'find hidden subscriptions',
        'stop unwanted charges',
        'SaaS waste management'
    ],
    openGraph: {
        title: 'MoneyChaser | Stop Wasting Money on Subscriptions',
        description: 'The easiest way to find and cancel hidden subscriptions. Save hundreds of dollars in minutes.',
        images: [{ url: '/og-image.jpg', width: 1200, height: 630, alt: 'MoneyChaser Dashboard' }],
    }
};

export default function LandingPage() {
    return (
        <div className="min-h-screen bg-background text-foreground">

            {/* Hero Section */}
            <section className="relative min-h-screen flex flex-col items-center justify-center pt-20 pb-32 px-4">
                {/* Background Effects */}
                <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[500px] bg-primary/10 blur-[120px] rounded-full pointer-events-none" />
                <div className="absolute bottom-0 right-0 w-[600px] h-[600px] bg-blue-500/5 blur-[150px] rounded-full pointer-events-none" />

                <div className="container max-w-6xl mx-auto grid lg:grid-cols-2 gap-12 items-center relative z-10">

                    {/* Text Content */}
                    <div className="text-center lg:text-left space-y-8">
                        <div className="inline-flex items-center gap-2 px-3 py-1 bg-white/5 border border-white/10 rounded-full text-xs font-medium text-primary mb-4">
                            <Zap className="h-3 w-3" />
                            <span>Save an average of $512/year</span>
                        </div>

                        <h1 className="text-5xl md:text-7xl font-bold tracking-tighter leading-[1.1]">
                            Stop paying for <br />
                            <span className="text-transparent bg-clip-text bg-gradient-to-r from-white to-neutral-500">
                                things you don&apos;t use.
                            </span>
                        </h1>

                        <p className="text-lg md:text-xl text-neutral-400 max-w-2xl mx-auto lg:mx-0 leading-relaxed">
                            MoneyChaser scans your inbox to find every forgotten trial, sneaky price hike, and duplicate charge. Stop the drain on your bank account in seconds.
                        </p>

                        <div className="flex flex-col sm:flex-row items-center gap-4 justify-center lg:justify-start">
                            <Link
                                href="/dashboard"
                                className="group relative px-8 py-4 bg-white text-black font-bold rounded-lg overflow-hidden transition-all hover:scale-105 active:scale-95"
                            >
                                <div className="absolute inset-0 bg-gradient-to-r from-primary via-white to-primary opacity-0 group-hover:opacity-100 transition-opacity duration-300 mix-blend-overlay" />
                                <span className="relative flex items-center gap-2">
                                    Find My Subscriptions
                                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                                </span>
                            </Link>
                            <Link
                                href="#how-it-works"
                                className="px-8 py-4 bg-white/5 border border-white/10 text-white font-medium rounded-lg hover:bg-white/10 transition-colors"
                            >
                                How it works
                            </Link>
                        </div>
                    </div>

                    {/* Visual Content: Comparison Slider */}
                    <div className="relative">

                        <ComparisonSlider />
                    </div>
                </div>
            </section>



            <HowItWorks />

            <Pricing />

            {/* Security Section */}
            <section id="security" className="py-24 border-t border-white/5 bg-black/40 backdrop-blur-sm relative">
                <div className="container max-w-4xl mx-auto px-4 text-center">
                    <div className="mx-auto w-16 h-16 bg-green-500/10 rounded-2xl flex items-center justify-center mb-6">
                        <ShieldCheck className="h-8 w-8 text-green-500" />
                    </div>
                    <h2 className="text-3xl md:text-4xl font-bold text-white mb-6">Zero-Trust Architecture</h2>
                    <p className="text-neutral-400 text-lg mb-12 max-w-2xl mx-auto">
                        We believe in paranoia. Your credentials never touch our disks unencrypted, and we never ask for your main Google Password.
                    </p>

                    <div className="grid md:grid-cols-3 gap-8 text-left">
                        <div className="p-6 rounded-xl bg-white/5 border border-white/10">
                            <div className="text-primary font-bold mb-2">01. App Passwords Only</div>
                            <p className="text-sm text-neutral-400">We only use revocable App Passwords. You can kill our access instantly from your Google Account settings.</p>
                        </div>
                        <div className="p-6 rounded-xl bg-white/5 border border-white/10">
                            <div className="text-primary font-bold mb-2">02. AES-256 Encryption</div>
                            <p className="text-sm text-neutral-400">Your credentials are encrypted at rest with military-grade AES-256-CBC before they ever hit our database.</p>
                        </div>
                        <div className="p-6 rounded-xl bg-white/5 border border-white/10">
                            <div className="text-primary font-bold mb-2">03. Ephemeral Analysis</div>
                            <p className="text-sm text-neutral-400">Our AI scans your email headers in memory and discards the data immediately after analysis. We don&apos;t read your personal emails.</p>
                        </div>
                    </div>
                </div>
            </section>

            {/* Footer */}
            <footer className="py-8 border-t border-white/5 text-center text-neutral-600">
                <p>&copy; 2026 MoneyChaser Inc. All rights reserved.</p>
            </footer>
        </div>
    );
}
