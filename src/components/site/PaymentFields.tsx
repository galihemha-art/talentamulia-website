import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
export const fieldClass =
  "mt-2 w-full rounded-xl border border-input bg-background px-4 py-3 text-foreground outline-offset-2 focus:outline-primary";
export function PaymentField({
  label,
  name,
  required = false,
  type = "text",
  maxLength = 120,
  placeholder,
  children,
}: {
  label: string;
  name: string;
  required?: boolean;
  type?: string;
  maxLength?: number;
  placeholder?: string;
  children?: ReactNode;
}) {
  return (
    <label className="block text-sm font-semibold text-primary">
      <span>
        {label}
        {required ? " *" : ""}
      </span>
      {children ?? (
        <input
          className={fieldClass}
          name={name}
          type={type}
          required={required}
          maxLength={maxLength}
          placeholder={placeholder}
        />
      )}
    </label>
  );
}
export function PaymentConsent() {
  return (
    <div className="rounded-xl bg-secondary/40 p-4 text-sm leading-relaxed">
      <label className="flex items-start gap-3">
        <input
          className="mt-1 h-4 w-4 shrink-0 accent-primary"
          name="consent"
          type="checkbox"
          required
        />
        <span>Saya menyetujui Kebijakan Layanan dan Kebijakan Privasi *</span>
      </label>
      <p className="mt-2 pl-7">
        <Link to="/kebijakan-layanan" className="text-brand-blue underline">
          Kebijakan Layanan
        </Link>{" "}
        ·{" "}
        <Link to="/kebijakan-privasi" className="text-brand-blue underline">
          Kebijakan Privasi
        </Link>
      </p>
    </div>
  );
}
