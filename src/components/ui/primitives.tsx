import type { ButtonHTMLAttributes, InputHTMLAttributes, SelectHTMLAttributes, TextareaHTMLAttributes, ReactNode } from "react";
import { cn } from "../../utils/cn";

export function Button({
  className,
  variant = "primary",
  size = "md",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "ghost" | "danger" | "outline";
  size?: "sm" | "md";
}) {
  const sizes = {
    sm: "h-8 px-3 text-xs",
    md: "h-9 px-4 text-sm",
  };
  const variants = {
    primary:
      "bg-[#22C55E] hover:bg-[#16A34A] text-black font-medium shadow-[0_1px_0_rgba(255,255,255,0.06)_inset]",
    secondary:
      "bg-[#1A2030] hover:bg-[#222B3D] text-[#E5E7EB] border border-[#1E2530]",
    outline:
      "bg-transparent hover:bg-[#161B24] text-[#E5E7EB] border border-[#1E2530]",
    ghost: "bg-transparent hover:bg-[#161B24] text-[#E5E7EB]",
    danger: "bg-[#EF4444] hover:bg-[#DC2626] text-white font-medium",
  };
  return (
    <button
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-md transition-colors focus-ring disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap",
        sizes[size],
        variants[variant],
        className
      )}
      {...props}
    />
  );
}

export function Input({ className, ...props }: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      className={cn(
        "h-9 w-full rounded-md bg-[#0B0E13] border border-[#1E2530] px-3 text-sm text-[#E5E7EB] placeholder:text-[#5B6577] focus-ring transition-colors",
        className
      )}
      {...props}
    />
  );
}

export function Textarea({ className, ...props }: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      className={cn(
        "w-full rounded-md bg-[#0B0E13] border border-[#1E2530] px-3 py-2 text-sm text-[#E5E7EB] placeholder:text-[#5B6577] focus-ring transition-colors resize-y min-h-[80px]",
        className
      )}
      {...props}
    />
  );
}

export function Select({ className, children, ...props }: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <div className="relative">
      <select
        className={cn(
          "h-9 w-full appearance-none rounded-md bg-[#0B0E13] border border-[#1E2530] pl-3 pr-8 text-sm text-[#E5E7EB] focus-ring transition-colors",
          className
        )}
        {...props}
      >
        {children}
      </select>
      <svg className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-[#5B6577]" width="12" height="12" viewBox="0 0 12 12" fill="none">
        <path d="M3 4.5L6 7.5L9 4.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </div>
  );
}

export function Label({ children, htmlFor, hint }: { children: ReactNode; htmlFor?: string; hint?: string }) {
  return (
    <label htmlFor={htmlFor} className="block text-xs font-medium text-[#8A93A6] mb-1.5">
      {children}
      {hint && <span className="ml-1.5 text-[#5B6577] font-normal">{hint}</span>}
    </label>
  );
}

export function Field({
  label,
  htmlFor,
  hint,
  error,
  children,
}: {
  label: string;
  htmlFor?: string;
  hint?: string;
  error?: string;
  children: ReactNode;
}) {
  return (
    <div>
      <Label htmlFor={htmlFor} hint={hint}>
        {label}
      </Label>
      {children}
      {error && <p className="mt-1 text-xs text-[#EF4444]">{error}</p>}
    </div>
  );
}

export function Panel({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <div className={cn("rounded-lg bg-[#11151C] border border-[#1E2530]", className)}>
      {children}
    </div>
  );
}

export function Badge({
  children,
  variant = "neutral",
  className,
}: {
  children: ReactNode;
  variant?: "neutral" | "up" | "down" | "blue" | "amber";
  className?: string;
}) {
  const variants = {
    neutral: "bg-[#1A2030] text-[#8A93A6] border-[#1E2530]",
    up: "bg-[#22C55E]/10 text-[#22C55E] border-[#22C55E]/20",
    down: "bg-[#EF4444]/10 text-[#EF4444] border-[#EF4444]/20",
    blue: "bg-[#3B82F6]/10 text-[#3B82F6] border-[#3B82F6]/20",
    amber: "bg-[#F59E0B]/10 text-[#F59E0B] border-[#F59E0B]/20",
  };
  return (
    <span
      className={cn(
        "inline-flex items-center rounded px-1.5 py-0.5 text-[10px] font-medium uppercase tracking-wide border",
        variants[variant],
        className
      )}
    >
      {children}
    </span>
  );
}

export function EmptyState({ icon, title, description, action }: { icon?: ReactNode; title: string; description?: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center text-center py-16 px-6">
      {icon && <div className="text-[#5B6577] mb-3">{icon}</div>}
      <h3 className="text-base font-semibold text-[#E5E7EB]">{title}</h3>
      {description && <p className="mt-1 text-sm text-[#8A93A6] max-w-md">{description}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
