'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ScanSearch, ListFilter, Trash2, Mail, DollarSign, CheckCircle2, AlertOctagon, XCircle } from 'lucide-react';

export function HowItWorks() {
    const [activeStep, setActiveStep] = useState(0);

    const steps = [
        {
            id: 1,
            title: 'Securely Connect',
            subtitle: 'No Bank Needed',
            description: 'Link your Gmail or Outlook. We only look for receipts and invoices—we never see your personal emails or ask for your bank login.',
            icon: <ScanSearch className="w-6 h-6 text-blue-400" />,
            color: 'blue',
            visual: (
                <div className="relative w-full h-full bg-neutral-900 border border-white/5 rounded-2xl overflow-hidden flex flex-col items-center justify-center p-8">
                    <div className="absolute inset-0 bg-gradient-to-br from-blue-500/10 via-transparent to-transparent opacity-50" />

                    {/* Scanner Animation */}
                    <motion.div
                        animate={{ y: [0, 20, 0] }}
                        transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                        className="relative z-10 w-full max-w-sm bg-black/50 backdrop-blur-md border border-white/10 rounded-xl p-4 space-y-3"
                    >
                        <div className="flex items-center gap-3 pb-3 border-b border-white/5">
                            <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
                            <div className="text-xs font-mono text-neutral-400">SCANNING INBOX...</div>
                        </div>
                        {[1, 2, 3].map((i) => (
                            <motion.div
                                key={i}
                                initial={{ opacity: 0, x: -10 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: i * 0.5, duration: 0.5 }}
                                className="flex items-center gap-3"
                            >
                                <Mail className="w-4 h-4 text-neutral-500" />
                                <div className="h-2 bg-white/10 rounded-full w-full max-w-[140px]" />
                                <div className="ml-auto w-4 h-4 text-green-500">
                                    <CheckCircle2 className="w-4 h-4" />
                                </div>
                            </motion.div>
                        ))}
                    </motion.div>

                    <motion.div
                        className="absolute inset-x-0 top-1/2 h-1 bg-blue-500/50 blur-sm"
                        animate={{ top: ['10%', '90%', '10%'], opacity: [0, 1, 0] }}
                        transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
                    />
                </div>
            )
        },
        {
            id: 2,
            title: 'See the Waste',
            subtitle: 'AI Detection',
            description: 'Our AI finds every "zombie" subscription you forgot about. It flags price hikes, duplicate charges, and trials that are about to expire.',
            icon: <ListFilter className="w-6 h-6 text-purple-400" />,
            color: 'purple',
            visual: (
                <div className="relative w-full h-full bg-neutral-900 border border-white/5 rounded-2xl overflow-hidden flex flex-col items-center justify-center p-8">
                    <div className="absolute inset-0 bg-gradient-to-br from-purple-500/10 via-transparent to-transparent opacity-50" />

                    <div className="relative z-10 w-full max-w-sm space-y-3">
                        <div className="text-xs font-mono text-purple-400 mb-2 uppercase tracking-wider">Detected Waste</div>
                        {[
                            { name: 'Adobe Creative Cloud', cost: '$54.99/mo', status: 'Unused 3mo', color: 'text-red-400' },
                            { name: 'Netflix Premium', cost: '$22.99/mo', status: 'Price Hike', color: 'text-orange-400' },
                            { name: 'Gym Membership', cost: '$45.00/mo', status: 'Duplicate', color: 'text-yellow-400' },
                        ].map((item, i) => (
                            <motion.div
                                key={i}
                                initial={{ scale: 0.9, opacity: 0 }}
                                animate={{ scale: 1, opacity: 1 }}
                                transition={{ delay: 0.2 + (i * 0.1) }}
                                className="flex items-center justify-between p-3 bg-white/5 border border-white/10 rounded-lg"
                            >
                                <div className="bg-white/10 p-2 rounded-md">
                                    <AlertOctagon className="w-4 h-4 text-white" />
                                </div>
                                <div className="flex-1 px-3">
                                    <div className="text-sm font-medium text-white">{item.name}</div>
                                    <div className={`text-xs ${item.color}`}>{item.status}</div>
                                </div>
                                <div className="text-sm font-mono text-white/60">{item.cost}</div>
                            </motion.div>
                        ))}
                    </div>
                </div>
            )
        },
        {
            id: 3,
            title: 'Cancel with a Click',
            subtitle: 'The Kill Switch',
            description: 'Review your list and pick what goes. We handle the cancellations for you, making sure you never get charged for that unused service again.',
            icon: <Trash2 className="w-6 h-6 text-red-400" />,
            color: 'red',
            visual: (
                <div className="relative w-full h-full bg-neutral-900 border border-white/5 rounded-2xl overflow-hidden flex flex-col items-center justify-center p-8">
                    <div className="absolute inset-0 bg-gradient-to-br from-red-500/10 via-transparent to-transparent opacity-50" />

                    <motion.div
                        initial={{ scale: 0.8, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        className="relative z-10 text-center"
                    >
                        <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-red-500/10 border border-red-500/20 text-red-500 mb-6">
                            <DollarSign className="w-10 h-10" />
                        </div>
                        <h3 className="text-4xl font-bold text-white mb-2">$1,240</h3>
                        <p className="text-neutral-400 mb-6">Projected Yearly Savings</p>

                        <button className="px-6 py-3 bg-red-600 hover:bg-red-700 text-white font-medium rounded-lg shadow-lg shadow-red-900/20 transition-all flex items-center gap-2 mx-auto">
                            <XCircle className="w-4 h-4" />
                            Confirm Cancellation
                        </button>
                    </motion.div>

                    {/* Confetti particles */}
                    {[...Array(6)].map((_, i) => (
                        <motion.div
                            key={i}
                            className="absolute w-2 h-2 bg-red-500 rounded-full"
                            initial={{ opacity: 0, x: 0, y: 0 }}
                            animate={{
                                opacity: [0, 1, 0],
                                x: Math.random() * 200 - 100,
                                y: Math.random() * 200 - 100,
                            }}
                            transition={{ duration: 2, repeat: Infinity, delay: Math.random() * 2 }}
                            style={{ top: '50%', left: '50%' }}
                        />
                    ))}
                </div>
            )
        }
    ];

    return (
        <section id="how-it-works" className="relative py-24 bg-background">
            {/* Background elements */}
            <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-white/10 to-transparent" />
            <div className="absolute bottom-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-white/10 to-transparent" />

            <div className="container max-w-6xl mx-auto px-4">
                <div className="text-center mb-16 space-y-4">
                    <h2 className="text-3xl md:text-5xl font-bold text-white tracking-tight">
                        How it works
                    </h2>
                    <p className="text-lg text-neutral-400 max-w-2xl mx-auto">
                        Stop the bleeding in three simple steps. No spreadsheets, no long phone calls.
                    </p>
                </div>

                <div className="grid lg:grid-cols-2 gap-8 lg:gap-16 items-start">
                    {/* Sticky Visual Column (Desktop) */}
                    <div className="hidden lg:block sticky top-24 h-[500px]">
                        <div className="relative w-full h-full">
                            <AnimatePresence mode="wait">
                                <motion.div
                                    key={activeStep}
                                    initial={{ opacity: 0, scale: 0.95, filter: "blur(10px)" }}
                                    animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
                                    exit={{ opacity: 0, scale: 1.05, filter: "blur(10px)" }}
                                    transition={{ duration: 0.4 }}
                                    className="absolute inset-0"
                                >
                                    {steps[activeStep].visual}
                                </motion.div>
                            </AnimatePresence>
                        </div>
                    </div>

                    {/* Scrolling Text Column */}
                    <div className="space-y-40 py-10">
                        {steps.map((step, index) => (
                            <motion.div
                                key={step.id}
                                onViewportEnter={() => setActiveStep(index)}
                                viewport={{ margin: "-50% 0px -50% 0px" }}
                                className="relative flex flex-col justify-center min-h-[300px]"
                            >
                                <div className={`w-12 h-12 rounded-xl flex items-center justify-center mb-6 
                                    ${step.color === 'blue' ? 'bg-blue-500/10 border-blue-500/20' :
                                        step.color === 'purple' ? 'bg-purple-500/10 border-purple-500/20' :
                                            'bg-red-500/10 border-red-500/20'} border`}>
                                    {step.icon}
                                </div>
                                <div className="text-sm font-mono text-neutral-500 mb-2">STEP 0{step.id}</div>
                                <h3 className="text-3xl font-bold text-white mb-2">{step.title}</h3>
                                <div className="text-lg font-medium text-neutral-300 mb-4">{step.subtitle}</div>
                                <p className="text-lg text-neutral-400 leading-relaxed max-w-lg">
                                    {step.description}
                                </p>

                                {/* Mobile Visual (Only visible on small screens) */}
                                <div className="lg:hidden mt-8 h-[300px] w-full">
                                    {step.visual}
                                </div>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </div>
        </section>
    );
}
