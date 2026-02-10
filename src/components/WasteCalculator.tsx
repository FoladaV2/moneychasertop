'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { GlassCard } from '@/components/GlassCard';
import { cn } from '@/lib/utils'; // Assuming you have a utils file for cn

export function WasteCalculator() {
    const [waste, setWaste] = useState(50); // Default $50/mo

    const annualWaste = waste * 12;
    const isCritical = annualWaste > 500;

    return (
        <GlassCard className="max-w-md w-full p-8 mx-auto relative overflow-hidden group">
            {/* Background Warning Glow */}
            <div
                className={cn(
                    "absolute inset-0 transition-opacity duration-1000 pointer-events-none opacity-0",
                    isCritical && "opacity-20 bg-red-600 blur-[100px]"
                )}
            />

            <h3 className="text-2xl font-bold text-white mb-2 text-center">
                Waste Calculator
            </h3>
            <p className="text-neutral-400 text-sm text-center mb-8">
                How much do you <i>think</i> you waste on unused subs monthly?
            </p>

            <div className="mb-8 relative">
                <input
                    type="range"
                    min="0"
                    max="200"
                    value={waste}
                    onChange={(e) => setWaste(Number(e.target.value))}
                    className="w-full h-2 bg-neutral-800 rounded-lg appearance-none cursor-pointer accent-primary hover:accent-primary-400 transition-colors"
                />
                <style jsx>{`
          input[type=range]::-webkit-slider-thumb {
            -webkit-appearance: none;
            height: 20px;
            width: 20px;
            border-radius: 50%;
            background: #00FF85; /* Neo-Mint */
            cursor: pointer;
            box-shadow: 0 0 10px rgba(0, 255, 133, 0.5);
            margin-top: -6px;
          }
           input[type=range]::-moz-range-thumb {
             height: 20px;
             width: 20px;
             border: none;
             border-radius: 50%;
             background: #00FF85;
             cursor: pointer;
             box-shadow: 0 0 10px rgba(0, 255, 133, 0.5);
           }
        `}</style>
            </div>

            <div className="text-center">
                <div className="text-sm uppercase tracking-widest text-neutral-500 mb-1">
                    Projected Annual Loss
                </div>
                <motion.div
                    key={annualWaste}
                    initial={{ scale: 0.9, opacity: 0.5 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className={cn(
                        "text-5xl font-black transition-colors duration-300",
                        isCritical ? "text-red-500 drop-shadow-[0_0_15px_rgba(239,68,68,0.5)]" : "text-white"
                    )}
                >
                    ${annualWaste.toLocaleString()}
                </motion.div>
                <p className="text-xs text-neutral-500 mt-2">
                    {isCritical ? "⚠️ That's a vacation you're throwing away." : "Start saving now."}
                </p>
            </div>
        </GlassCard>
    );
}
