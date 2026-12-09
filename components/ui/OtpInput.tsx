"use client";

import { useEffect, useRef } from "react";

export function OtpInput({
  length = 4,
  value,
  onChange,
  disabled,
}: {
  length?: number;
  value: string;
  onChange: (v: string) => void;
  disabled?: boolean;
}) {
  const refs = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    refs.current[0]?.focus();
  }, []);

  const setDigit = (idx: number, digit: string) => {
    const next = value.split("");
    while (next.length < length) next.push("");
    next[idx] = digit.replace(/\D/g, "").slice(-1);
    onChange(next.join("").slice(0, length));
    if (digit && idx < length - 1) refs.current[idx + 1]?.focus();
  };

  return (
    <div className="flex justify-center gap-3" dir="ltr">
      {Array.from({ length }).map((_, i) => (
        <input
          key={i}
          ref={(el) => {
            refs.current[i] = el;
          }}
          value={value[i] ?? ""}
          onChange={(e) => setDigit(i, e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Backspace" && !value[i] && i > 0) refs.current[i - 1]?.focus();
            if (e.key === "ArrowLeft" && i > 0) refs.current[i - 1]?.focus();
            if (e.key === "ArrowRight" && i < length - 1) refs.current[i + 1]?.focus();
          }}
          onPaste={(e) => {
            const text = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, length);
            if (text) {
              e.preventDefault();
              onChange(text);
              refs.current[Math.min(text.length, length - 1)]?.focus();
            }
          }}
          inputMode="numeric"
          autoComplete="one-time-code"
          maxLength={1}
          disabled={disabled}
          className="h-14 w-12 rounded-xl border border-ink-200 bg-white text-center text-2xl font-bold outline-none focus:border-brand-500 focus:ring-4 focus:ring-brand-100 disabled:opacity-50"
        />
      ))}
    </div>
  );
}
