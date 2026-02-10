'use client';

import { useEffect, useRef } from 'react';
import { useMotionValue, useSpring, useInView } from 'framer-motion';
import { cn } from '@/lib/utils';

interface TotalLeakCounterProps {
    total: number;
    className?: string; // For adding the green glow effect
}

export function TotalLeakCounter({ total, className }: TotalLeakCounterProps) {
    const ref = useRef<HTMLSpanElement>(null);
    const motionValue = useMotionValue(0);
    const springValue = useSpring(motionValue, {
        damping: 30,
        stiffness: 100,
    });
    const isInView = useInView(ref, { once: true, margin: "-100px" });

    useEffect(() => {
        if (isInView) {
            motionValue.set(total);
        }
    }, [motionValue, isInView, total]);

    useEffect(() => {
        springValue.on("change", (latest) => {
            if (ref.current) {
                ref.current.textContent = Intl.NumberFormat('en-US', {
                    style: 'currency',
                    currency: 'USD',
                    minimumFractionDigits: 2,
                }).format(latest);
            }
        });
    }, [springValue]);

    return (
        <span
            ref={ref}
            className={cn(
                "font-bold tabular-nums tracking-tight transition-all duration-300",
                className
            )}
        />
    );
}
