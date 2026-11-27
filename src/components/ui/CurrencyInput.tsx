import { type InputHTMLAttributes, forwardRef } from "react";
import { AdminInput } from "./LabeledInput";

type Props = Omit<
  InputHTMLAttributes<HTMLInputElement>,
  "type" | "inputMode" | "step"
> & {
  label: string;
  error?: string;
};

// Campo monetário: aceita centavos (step 0,01) e abre teclado decimal no mobile.
export const CurrencyInput = forwardRef<HTMLInputElement, Props>(
  ({ min = "0", placeholder = "0,00", ...props }, ref) => (
    <AdminInput
      ref={ref}
      type="number"
      inputMode="decimal"
      step="0.01"
      min={min}
      placeholder={placeholder}
      {...props}
    />
  ),
);
CurrencyInput.displayName = "CurrencyInput";
