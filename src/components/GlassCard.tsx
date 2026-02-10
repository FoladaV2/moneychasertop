import { cn } from "@/lib/utils"

interface GlassCardProps extends React.HTMLAttributes<HTMLDivElement> {
    hover?: boolean; // Enable hover effect
}

export function GlassCard({ className, children, hover = false, ...props }: GlassCardProps) {
    return (
        <div
            className={cn(
                "rounded-xl border border-white/10 bg-black/40 backdrop-blur-md",
                "shadow-[0_8px_32px_0_rgba(0,0,0,0.36)]",
                "transition-all duration-300",
                hover && "hover:border-white/20 hover:shadow-[0_12px_48px_0_rgba(0,0,0,0.5)] hover:bg-black/50",
                className
            )}
            {...props}
        >
            {children}
        </div>
    )
}

