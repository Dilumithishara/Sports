"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Eye, EyeOff, Lock, Mail } from "lucide-react";
import { BrandLogo } from "@/components/ui/BrandLogo";

const DEMO_ROLES = [
  { label: "Equipment Manager", email: "admin@campusgear.edu" },
  { label: "Coach", email: "coach@campusgear.edu" },
  { label: "Captain", email: "captain@campusgear.edu" },
  { label: "Player", email: "player@campusgear.edu" },
];

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function submitLogin(loginEmail: string, loginPassword: string) {
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: loginEmail, password: loginPassword }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Sign in failed");
        setLoading(false);
        return;
      }
      router.push("/dashboard");
      router.refresh();
    } catch {
      setError("Network error while signing in");
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#0B0807] text-white lg:grid lg:grid-cols-2">
      {/* Left Clean Brand Panel */}
      <div className="relative hidden flex-col justify-between overflow-hidden p-12 lg:flex">
        <img
          src="/images/athlete-hero.jpg"
          alt="Campus Sports Arena"
          className="absolute inset-0 h-full w-full object-cover opacity-45"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0B0807] via-[#0B0807]/70 to-[#0B0807]/60" />

        <Link href="/" className="relative z-10 inline-flex items-center">
          <BrandLogo />
        </Link>

        <div className="relative z-10 max-w-md">
          <h2 className="text-4xl font-black leading-tight">
            University Sports &amp; Gear Hub
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-stone-300">
            Manage equipment checkouts, overdue alerts, condition inspections,
            and team practice attendance in one place.
          </p>
        </div>
      </div>

      {/* Right Spacious Sign-In Area */}
      <div className="flex min-h-screen items-center justify-center bg-white px-5 py-10 text-slate-900 sm:px-10">
        <div className="animate-fade-in-up w-full max-w-md">
          <Link
            href="/"
            className="mb-6 inline-flex items-center lg:hidden"
          >
            <BrandLogo darkText />
          </Link>

          <h1 className="text-3xl font-black tracking-tight text-slate-900">
            Sign in
          </h1>
          <p className="mt-1.5 text-sm text-slate-500">
            Enter your account credentials or pick a quick demo role.
          </p>

          {/* Compact 1-Click Demo Role Pills */}
          <div className="mt-5">
            <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
              Quick Demo Sign-In
            </p>
            <div className="flex flex-wrap gap-2">
              {DEMO_ROLES.map((d) => (
                <button
                  key={d.email}
                  type="button"
                  disabled={loading}
                  onClick={() => {
                    setEmail(d.email);
                    setPassword("campus123");
                    submitLogin(d.email, "campus123");
                  }}
                  className="rounded-full border border-slate-200 bg-slate-50 px-3.5 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-orange-400 hover:bg-orange-50 hover:text-orange-700"
                >
                  {d.label}
                </button>
              ))}
            </div>
          </div>

          {error && (
            <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
              {error}
            </div>
          )}

          <form
            className="mt-6 space-y-4"
            onSubmit={(e) => {
              e.preventDefault();
              submitLogin(email, password);
            }}
          >
            <div>
              <label className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-slate-600">
                Email
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="captain@campusgear.edu"
                  className="input-field pl-11"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-slate-600">
                Password
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter password"
                  className="input-field pl-11 pr-11"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-orange-500 to-amber-500 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-orange-500/20 transition hover:brightness-110 disabled:opacity-50"
            >
              {loading ? "Signing in..." : "Sign In"}
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-slate-500">
            New athlete?{" "}
            <Link
              href="/register"
              className="font-bold text-orange-600 hover:text-orange-700"
            >
              Create an account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
