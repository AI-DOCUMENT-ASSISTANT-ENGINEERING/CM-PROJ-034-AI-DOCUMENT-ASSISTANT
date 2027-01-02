"use client";

import React, { useRef, useState } from "react";
import { motion } from "framer-motion";

interface SpotlightSurfaceProps {
  children: React.ReactNode;
  className?: string;
  spotlightColor?: string;
  onClick?: () => void;
}

/**
 * React Bits–inspired subtle cursor spotlight container using compositor-only transforms.
 */
export function SpotlightSurface({
  children,
  className = "",
  spotlightColor = "rgba(255, 255, 255, 0.36)",
  onClick,
}: SpotlightSurfaceProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [coords, setCoords] = useState({ x: 0, y: 0, opacity: 0 });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    setCoords({ x: e.clientX - rect.left, y: e.clientY - rect.top, opacity: 1 });
  };

  return (
    <div
      ref={ref}
      onMouseMove={handleMouseMove}
      onMouseLeave={() => setCoords((prev) => ({ ...prev, opacity: 0 }))}
      onClick={onClick}
      className={`relative overflow-hidden ${className}`}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-px transition-opacity duration-200"
        style={{
          opacity: coords.opacity,
          background: `radial-gradient(280px circle at ${coords.x}px ${coords.y}px, ${spotlightColor}, transparent 70%)`,
        }}
      />
      <div className="relative z-10 h-full">{children}</div>
    </div>
  );
}

interface AnimatedRevealProps {
  children: React.ReactNode;
  delay?: number;
  className?: string;
}

export function AnimatedReveal({ children, delay = 0, className = "" }: AnimatedRevealProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28, delay, ease: [0.16, 1, 0.3, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

interface SplitHeadlineProps {
  text: string;
  className?: string;
}

export function SplitHeadline({ text, className = "" }: SplitHeadlineProps) {
  const words = text.split(" ");
  return (
    <h1 className={`flex flex-wrap gap-x-[0.26em] ${className}`}>
      {words.map((word, index) => (
        <motion.span
          key={`${word}-${index}`}
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.32, delay: index * 0.055, ease: [0.16, 1, 0.3, 1] }}
          className="inline-block"
        >
          {word}
        </motion.span>
      ))}
    </h1>
  );
}

interface DockIconButtonProps {
  label: string;
  active?: boolean;
  badgeCount?: number;
  onClick: () => void;
  children: React.ReactNode;
}

export function DockIconButton({
  label,
  active = false,
  badgeCount,
  onClick,
  children,
}: DockIconButtonProps) {
  return (
    <motion.button
      type="button"
      onClick={onClick}
      aria-label={label}
      aria-current={active ? "page" : undefined}
      title={label}
      whileHover={{ scale: 1.07 }}
      whileTap={{ scale: 0.94 }}
      transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
      className={`relative flex h-11 w-11 items-center justify-center rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#171615] ${
        active
          ? "bg-[#171615] text-white shadow-sm"
          : "bg-white text-[#171615] hover:bg-[#e9e1da]"
      }`}
    >
      {children}
      {typeof badgeCount === "number" && badgeCount > 0 && (
        <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#df7385] px-1 text-[10px] font-semibold text-white tabular-nums">
          {badgeCount}
        </span>
      )}
    </motion.button>
  );
}
