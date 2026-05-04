import { forwardRef } from "react";
import { Link, type LinkProps } from "react-router-dom";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

const MotionLink = motion(Link);

export type AnimatedLinkProps = LinkProps & {
  className?: string;
};

/**
 * Внутренняя ссылка с плавным откликом на нажатие (без рывка при переходе — см. PageTransition).
 */
export const AnimatedLink = forwardRef<HTMLAnchorElement, AnimatedLinkProps>(({ className, ...props }, ref) => (
  <MotionLink
    ref={ref}
    whileTap={{ scale: 0.98 }}
    transition={{ type: "tween", duration: 0.18, ease: [0.2, 0.8, 0.2, 1] }}
    className={cn("inline-flex touch-manipulation will-change-transform", className)}
    {...props}
  />
));

AnimatedLink.displayName = "AnimatedLink";
