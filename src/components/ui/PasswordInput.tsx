import { Eye, EyeSlash } from "@phosphor-icons/react";
import { type InputHTMLAttributes, forwardRef, useState } from "react";
import { Input } from "./LabeledInput";

type Props = Omit<InputHTMLAttributes<HTMLInputElement>, "type"> & {
  label: string;
  error?: string;
  appearance?: "brand" | "admin";
};

// Senha com botão de olho para mostrar/ocultar.
export const PasswordInput = forwardRef<HTMLInputElement, Props>(
  ({ className, ...props }, ref) => {
    const [show, setShow] = useState(false);
    return (
      <div className="relative">
        <Input
          ref={ref}
          type={show ? "text" : "password"}
          className={`pr-12 ${className ?? ""}`}
          {...props}
        />
        <button
          type="button"
          onClick={() => setShow((s) => !s)}
          aria-label={show ? "Ocultar senha" : "Mostrar senha"}
          className="absolute right-3 top-[42px] text-ink/40 hover:text-ink"
        >
          {show ? <EyeSlash size={20} /> : <Eye size={20} />}
        </button>
      </div>
    );
  },
);
PasswordInput.displayName = "PasswordInput";
