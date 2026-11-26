import { type InputHTMLAttributes, forwardRef, useId } from "react";
import { cn } from "../../lib/utils";
import { Input as ShadInput } from "./input";

type Props = InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  error?: string;
  appearance?: "brand" | "admin";
};

export const Input = forwardRef<HTMLInputElement, Props>(
  ({ label, error, appearance = "brand", className, id, ...props }, ref) => {
    const generatedId = useId();
    const inputId = id ?? generatedId;
    return (
      <label htmlFor={inputId} className="flex flex-col gap-2">
        <span
          className={cn(
            "font-body text-sm text-foreground",
            appearance === "admin" && "font-medium",
          )}
        >
          {label}
        </span>
        <ShadInput
          id={inputId}
          ref={ref}
          aria-invalid={!!error}
          className={cn(
            appearance === "brand" &&
              "h-12 rounded-xl border-ink/20 bg-white px-4 text-ink placeholder:text-ink/30 focus-visible:ring-accent",
            error && "border-destructive focus-visible:ring-destructive",
            className,
          )}
          {...props}
        />
        {error && (
          <span className="font-body text-xs text-destructive">{error}</span>
        )}
      </label>
    );
  },
);

Input.displayName = "Input";

export const AdminInput = forwardRef<
  HTMLInputElement,
  Omit<Props, "appearance">
>((props, ref) => <Input ref={ref} appearance="admin" {...props} />);
AdminInput.displayName = "AdminInput";
