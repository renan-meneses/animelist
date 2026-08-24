"use client";

import { useEffect, useRef, useState } from "react";
import { Eye, EyeOff, Loader2, X } from "lucide-react";
import { useAuth, type ApiError } from "./auth-provider";

type Mode = "login" | "register";

const inputClasses =
  "w-full rounded-lg border border-zinc-700 bg-zinc-800/80 px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-500 outline-none transition focus:border-rose-500 focus:ring-2 focus:ring-rose-500/30";

/**
 * Modal shell — owns visibility + global listeners, but no form state,
 * so nothing needs to be synced inside effects.
 */
export function AuthModal() {
  const { authMode, closeAuth } = useAuth();

  useEffect(() => {
    if (!authMode) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeAuth();
    };
    window.addEventListener("keydown", onKeyDown);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = "";
    };
  }, [authMode, closeAuth]);

  if (!authMode) return null;

  // key={} guarantees fresh form state every time the modal opens
  // (recommended alternative to syncing state inside effects).
  return <AuthModalContent key={authMode} initialMode={authMode} onClose={closeAuth} />;
}

function AuthModalContent({
  initialMode,
  onClose,
}: {
  initialMode: Mode;
  onClose: () => void;
}) {
  const { login, register } = useAuth();
  const [mode, setMode] = useState<Mode>(initialMode);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const firstFieldRef = useRef<HTMLInputElement>(null);

  const isRegister = mode === "register";

  function switchMode(next: Mode) {
    setMode(next);
    setFormError(null);
    setFieldErrors({});
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (isSubmitting) return;

    setIsSubmitting(true);
    setFormError(null);
    setFieldErrors({});
    try {
      if (isRegister) {
        await register(name.trim(), email.trim(), password);
      } else {
        await login(email.trim(), password);
      }
      onClose();
      setPassword("");
    } catch (error) {
      const apiError = error as ApiError;
      setFormError(apiError.message || "Something went wrong.");
      if (apiError.fields) setFieldErrors(apiError.fields);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label={isRegister ? "Create your account" : "Sign in"}
    >
      {/* Overlay */}
      <button
        type="button"
        aria-label="Close dialog"
        onClick={onClose}
        className="animate-overlay-in absolute inset-0 cursor-default bg-black/70 backdrop-blur-sm"
      />

      <div className="animate-modal-in relative w-full max-w-md overflow-hidden rounded-2xl border border-white/10 bg-zinc-900 shadow-2xl">
        <div
          className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-rose-400/70 to-transparent"
          aria-hidden
        />

        <div className="flex items-start justify-between p-6 pb-0">
          <div>
            <h2 className="text-xl font-bold text-white">
              {isRegister ? "Create your account" : "Welcome back"}
            </h2>
            <p className="mt-1 text-sm text-zinc-400">
              {isRegister
                ? "Save favorites and never miss an episode."
                : "Sign in to see your favorite anime."}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="grid h-8 w-8 shrink-0 place-items-center rounded-lg text-zinc-400 transition hover:bg-white/5 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Mode switcher */}
        <div className="mx-6 mt-5 grid grid-cols-2 gap-1 rounded-xl bg-zinc-800/70 p-1">
          {(["login", "register"] as const).map((value) => (
            <button
              key={value}
              type="button"
              onClick={() => switchMode(value)}
              className={`rounded-lg px-3 py-2 text-sm font-semibold transition ${
                mode === value
                  ? "bg-rose-500 text-white shadow-md shadow-rose-500/25"
                  : "text-zinc-400 hover:text-white"
              }`}
            >
              {value === "login" ? "Sign in" : "Sign up"}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-6 pt-5">
          {isRegister && (
            <div>
              <label htmlFor="auth-name" className="mb-1.5 block text-xs font-medium uppercase tracking-wide text-zinc-400">
                Name
              </label>
              <input
                ref={firstFieldRef}
                id="auth-name"
                type="text"
                autoComplete="name"
                required
                minLength={2}
                maxLength={40}
                placeholder="Senku Ishigami"
                value={name}
                onChange={(event) => setName(event.target.value)}
                className={inputClasses}
              />
              {fieldErrors.name && (
                <p className="mt-1 text-xs text-rose-400">{fieldErrors.name}</p>
              )}
            </div>
          )}

          <div>
            <label htmlFor="auth-email" className="mb-1.5 block text-xs font-medium uppercase tracking-wide text-zinc-400">
              Email
            </label>
            <input
              ref={isRegister ? undefined : firstFieldRef}
              id="auth-email"
              type="email"
              autoComplete="email"
              required
              placeholder="you@example.com"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className={inputClasses}
            />
            {fieldErrors.email && (
              <p className="mt-1 text-xs text-rose-400">{fieldErrors.email}</p>
            )}
          </div>

          <div>
            <label htmlFor="auth-password" className="mb-1.5 block text-xs font-medium uppercase tracking-wide text-zinc-400">
              Password
            </label>
            <div className="relative">
              <input
                id="auth-password"
                type={showPassword ? "text" : "password"}
                autoComplete={isRegister ? "new-password" : "current-password"}
                required
                minLength={8}
                maxLength={72}
                placeholder="••••••••"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                className={`${inputClasses} pr-11`}
              />
              <button
                type="button"
                onClick={() => setShowPassword((visible) => !visible)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute right-2 top-1/2 grid h-7 w-7 -translate-y-1/2 place-items-center rounded-md text-zinc-500 transition hover:text-zinc-300"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            {fieldErrors.password && (
              <p className="mt-1 text-xs text-rose-400">{fieldErrors.password}</p>
            )}
          </div>

          {formError && (
            <p className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-300">
              {formError}
            </p>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-rose-500 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-rose-500/30 transition hover:bg-rose-400 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" aria-hidden />}
            {isRegister ? "Create account" : "Sign in"}
          </button>

          <p className="text-center text-xs text-zinc-500">
            Sessions are secured with HttpOnly JWT cookies.
          </p>
        </form>
      </div>
    </div>
  );
}

export default AuthModal;
