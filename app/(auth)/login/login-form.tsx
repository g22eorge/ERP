"use client";

import Link from "next/link";
import { FormEvent, useRef, useState } from "react";
import { toast } from "sonner";

type Props = {
  accentColor?: string;
};

export function LoginForm({ accentColor = "#4F8EF7" }: Props) {
  const formRef = useRef<HTMLFormElement | null>(null);
  const [isPending, setIsPending] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const email = String(data.get("email") ?? "").trim();
    const password = String(data.get("password") ?? "");
    const rememberMe = Boolean(data.get("rememberMe"));

    setIsPending(true);
    try {
      const response = await fetch("/api/login", {
        method: "POST",
        headers: { "content-type": "application/json", accept: "application/json" },
        body: JSON.stringify({ email, password, callbackURL: "/dashboard", rememberMe }),
      });

      if (!response.ok) {
        const errorBody = (await response.json().catch(() => ({}))) as { message?: string };
        toast.error(errorBody.message || "Invalid credentials");
        return;
      }

      window.location.href = "/dashboard";
    } catch {
      toast.error("Sign in failed. Please try again.");
    } finally {
      setIsPending(false);
    }
  };

  const inputStyle: React.CSSProperties = {
    width: "100%",
    borderRadius: "12px",
    border: `1px solid rgba(255,255,255,0.1)`,
    background: "rgba(255,255,255,0.05)",
    padding: "12px 16px",
    fontSize: "14px",
    color: "white",
    outline: "none",
    transition: "border-color 0.2s, background 0.2s",
    boxSizing: "border-box" as React.CSSProperties["boxSizing"],
  };

  const inputFocusStyle: React.CSSProperties = {
    ...inputStyle,
    borderColor: `${accentColor}80`,
    background: "rgba(255,255,255,0.08)",
    boxShadow: `0 0 0 3px ${accentColor}26`,
  };

  const btnStyle: React.CSSProperties = {
    width: "100%",
    borderRadius: "12px",
    padding: "12px",
    fontSize: "14px",
    fontWeight: 600,
    color: "#000",
    background: accentColor,
    border: "none",
    cursor: "pointer",
    transition: "opacity 0.2s",
    marginTop: "8px",
  };

  const linkStyle: React.CSSProperties = {
    color: `${accentColor}b4`,
    transition: "opacity 0.2s",
  };

  return (
    <form
      ref={formRef}
      onSubmit={onSubmit}
      style={{ display: "flex", flexDirection: "column", gap: "16px" }}
    >
      {/* Email */}
      <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
        <label
          htmlFor="email"
          style={{ fontSize: "12px", fontWeight: 500, textTransform: "uppercase", letterSpacing: "0.12em", color: "rgba(255,255,255,0.4)" }}
        >
          Email
        </label>
        <input
          id="email"
          name="email"
          type="email"
          required
          autoComplete="email"
          placeholder="you@example.com"
          style={inputStyle}
          onFocus={(e) => Object.assign(e.target.style, inputFocusStyle)}
          onBlur={(e) => Object.assign(e.target.style, inputStyle)}
        />
      </div>

      {/* Password */}
      <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
        <label
          htmlFor="password"
          style={{ fontSize: "12px", fontWeight: 500, textTransform: "uppercase", letterSpacing: "0.12em", color: "rgba(255,255,255,0.4)" }}
        >
          Password
        </label>
        <div style={{ position: "relative" }}>
          <input
            id="password"
            name="password"
            type={showPassword ? "text" : "password"}
            required
            autoComplete="current-password"
            placeholder="••••••••"
            style={{ ...inputStyle, paddingRight: "80px" }}
            onFocus={(e) => Object.assign(e.target.style, { ...inputFocusStyle, paddingRight: "80px" })}
            onBlur={(e) => Object.assign(e.target.style, { ...inputStyle, paddingRight: "80px" })}
          />
          <button
            type="button"
            onClick={() => setShowPassword((v) => !v)}
            style={{
              position: "absolute",
              right: "12px",
              top: "50%",
              transform: "translateY(-50%)",
              background: "none",
              border: "none",
              color: "rgba(255,255,255,0.3)",
              fontSize: "12px",
              cursor: "pointer",
              padding: "4px 8px",
            }}
          >
            {showPassword ? "Hide" : "Show"}
          </button>
        </div>
      </div>

      {/* Remember / Forgot */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <label style={{ display: "flex", alignItems: "center", gap: "8px", cursor: "pointer", color: "rgba(255,255,255,0.4)", fontSize: "12px" }}>
          <input
            type="checkbox"
            name="rememberMe"
            style={{ accentColor }}
          />
          Remember me
        </label>
        <button
          type="button"
          onClick={() => {
            const emailInput = formRef.current?.querySelector<HTMLInputElement>('input[name="email"]');
            const email = (emailInput?.value ?? "").trim();
            const waNumber = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER;
            if (waNumber) {
              const message = `Hi Support, please reset my password. Email: ${email || "<your email>"}`;
              window.open(`https://wa.me/${waNumber}?text=${encodeURIComponent(message)}`, "_blank", "noopener,noreferrer");
            } else {
              alert("Please contact your administrator to reset your password.");
            }
          }}
          style={{ background: "none", border: "none", cursor: "pointer", fontSize: "12px", color: linkStyle.color }}
        >
          Forgot password?
        </button>
      </div>

      {/* Submit */}
      <button
        disabled={isPending}
        type="submit"
        style={{ ...btnStyle, opacity: isPending ? 0.5 : 1 }}
      >
        {isPending ? "Signing in…" : "Sign in"}
      </button>

      <p style={{ textAlign: "center", fontSize: "12px", color: "rgba(255,255,255,0.3)", margin: 0 }}>
        New here?{" "}
        <Link href="/register" style={{ ...linkStyle, textDecoration: "none" }}>
          Create a free account
        </Link>
      </p>
    </form>
  );
}