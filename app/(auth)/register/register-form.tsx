"use client";

import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { toast } from "sonner";

import { authClient } from "@/lib/auth-client";

type Props = {
  accentColor?: string;
};

export function RegisterForm({ accentColor = "#4F8EF7" }: Props) {
  const router = useRouter();
  const [isPending, setIsPending] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const inputStyle: React.CSSProperties = {
    width: "100%",
    borderRadius: "12px",
    border: "1px solid rgba(255,255,255,0.1)",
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

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const name = String(data.get("name") ?? "").trim();
    const email = String(data.get("email") ?? "").trim();
    const password = String(data.get("password") ?? "");
    const confirm = String(data.get("confirmPassword") ?? "");

    if (password !== confirm) {
      toast.error("Passwords do not match");
      return;
    }
    if (password.length < 8) {
      toast.error("Password must be at least 8 characters");
      return;
    }

    setIsPending(true);
    try {
      const { error } = await authClient.signUp.email({
        name,
        email,
        password,
        callbackURL: "/onboarding",
      });

      if (error) {
        toast.error(error.message ?? "Registration failed. Please try again.");
        return;
      }

      router.replace("/onboarding");
    } catch {
      toast.error("Something went wrong. Please try again.");
    } finally {
      setIsPending(false);
    }
  };

  return (
    <form
      onSubmit={onSubmit}
      style={{ display: "flex", flexDirection: "column", gap: "16px" }}
    >
      {/* Full name */}
      <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
        <label
          htmlFor="name"
          style={{ fontSize: "12px", fontWeight: 500, textTransform: "uppercase", letterSpacing: "0.12em", color: "rgba(255,255,255,0.4)" }}
        >
          Full name
        </label>
        <input
          id="name"
          name="name"
          type="text"
          required
          autoComplete="name"
          placeholder="Jane Doe"
          style={inputStyle}
          onFocus={(e) => Object.assign(e.target.style, inputFocusStyle)}
          onBlur={(e) => Object.assign(e.target.style, inputStyle)}
        />
      </div>

      {/* Email */}
      <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
        <label
          htmlFor="email"
          style={{ fontSize: "12px", fontWeight: 500, textTransform: "uppercase", letterSpacing: "0.12em", color: "rgba(255,255,255,0.4)" }}
        >
          Work email
        </label>
        <input
          id="email"
          name="email"
          type="email"
          required
          autoComplete="email"
          placeholder="you@yourbusiness.com"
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
            autoComplete="new-password"
            placeholder="Min. 8 characters"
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

      {/* Confirm password */}
      <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
        <label
          htmlFor="confirmPassword"
          style={{ fontSize: "12px", fontWeight: 500, textTransform: "uppercase", letterSpacing: "0.12em", color: "rgba(255,255,255,0.4)" }}
        >
          Confirm password
        </label>
        <input
          id="confirmPassword"
          name="confirmPassword"
          type={showPassword ? "text" : "password"}
          required
          autoComplete="new-password"
          placeholder="Repeat password"
          style={inputStyle}
          onFocus={(e) => Object.assign(e.target.style, inputFocusStyle)}
          onBlur={(e) => Object.assign(e.target.style, inputStyle)}
        />
      </div>

      {/* Submit */}
      <button
        disabled={isPending}
        type="submit"
        style={{ ...btnStyle, opacity: isPending ? 0.5 : 1 }}
      >
        {isPending ? "Creating account…" : "Create account"}
      </button>

      <p style={{ textAlign: "center", fontSize: "13px", color: "rgba(255,255,255,0.2)", margin: 0 }}>
        By signing up you agree to our terms of service.
      </p>
    </form>
  );
}