import type { AnchorHTMLAttributes, ReactNode } from "react";

type Variant = "primary" | "ghost" | "accent";

const base =
  "inline-flex items-center justify-center gap-2xs rounded-xl font-display font-semibold tracking-[-0.4px] transition-colors";

const variants: Record<Variant, string> = {
  primary: "bg-ink text-cream hover:bg-ink/90",
  accent: "bg-accent text-cream hover:bg-accent/90",
  ghost:
    "border border-cream bg-cream/5 text-cream backdrop-blur-sm hover:bg-cream/10",
};

type Props = AnchorHTMLAttributes<HTMLAnchorElement> & {
  variant?: Variant;
  children: ReactNode;
  icon?: ReactNode;
  className?: string;
};

export function Button({
  variant = "primary",
  children,
  icon,
  className = "",
  ...props
}: Props) {
  return (
    <a
      className={`${base} ${variants[variant]} px-[30px] py-[14px] text-[20px] leading-[28px] ${className}`}
      {...props}
    >
      {children}
      {icon}
    </a>
  );
}
