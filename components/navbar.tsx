"use client";

import { useState } from "react";
import Link from "next/link";
import { CalendarDays, LogOut, Menu, Tv, UserRound, X } from "lucide-react";
import { useAuth } from "./auth-provider";

function Brand() {
  return (
    <Link href="/" className="group flex items-center gap-2.5">
      <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-rose-500 to-violet-600 shadow-lg shadow-rose-500/25 transition-transform group-hover:scale-105">
        <Tv className="h-5 w-5 text-white" aria-hidden />
      </span>
      <span className="text-lg font-bold tracking-tight">
        Ani<span className="text-rose-400">Cal</span>
      </span>
    </Link>
  );
}

export function Navbar() {
  const { user, isLoading, openAuth, logout } = useAuth();
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  const authButtons = (
    <>
      <button
        type="button"
        onClick={() => openAuth("login")}
        className="rounded-lg px-4 py-2 text-sm font-medium text-zinc-300 transition hover:bg-white/5 hover:text-white"
      >
        Sign in
      </button>
      <button
        type="button"
        onClick={() => openAuth("register")}
        className="rounded-lg bg-rose-500 px-4 py-2 text-sm font-semibold text-white shadow-lg shadow-rose-500/30 transition hover:bg-rose-400"
      >
        Join free
      </button>
    </>
  );

  const userMenu = (
    <div className="flex items-center gap-3">
      <div className="hidden items-center gap-2 sm:flex" title={user?.email}>
        <span className="grid h-8 w-8 place-items-center rounded-full bg-gradient-to-br from-violet-500 to-sky-500 text-xs font-bold uppercase text-white">
          {user?.name.charAt(0)}
        </span>
        <span className="max-w-[10rem] truncate text-sm font-medium text-zinc-200">
          {user?.name}
        </span>
      </div>
      <button
        type="button"
        onClick={() => void logout()}
        aria-label="Log out"
        title="Log out"
        className="grid h-9 w-9 place-items-center rounded-lg border border-white/10 text-zinc-400 transition hover:border-rose-500/40 hover:text-rose-400"
      >
        <LogOut className="h-4 w-4" aria-hidden />
      </button>
    </div>
  );

  return (
    <header className="sticky top-0 z-40 border-b border-white/5 bg-zinc-950/80 backdrop-blur-xl">
      <nav className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
        <Brand />

        <div className="hidden items-center gap-1 md:flex">
          <Link
            href="/#schedule"
            className="flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-zinc-300 transition hover:bg-white/5 hover:text-white"
          >
            <CalendarDays className="h-4 w-4" aria-hidden />
            Schedule
          </Link>
          {user && (
            <Link
              href="/#favorites"
              className="flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-zinc-300 transition hover:bg-white/5 hover:text-white"
            >
              <UserRound className="h-4 w-4" aria-hidden />
              My Favorites
            </Link>
          )}
        </div>

        <div className="hidden items-center gap-2 md:flex">
          {isLoading ? (
            <div className="h-9 w-40 animate-pulse rounded-lg bg-white/5" />
          ) : user ? (
            userMenu
          ) : (
            authButtons
          )}
        </div>

        <button
          type="button"
          className="grid h-9 w-9 place-items-center rounded-lg border border-white/10 text-zinc-300 md:hidden"
          onClick={() => setIsMobileOpen((open) => !open)}
          aria-label="Toggle navigation menu"
          aria-expanded={isMobileOpen}
        >
          {isMobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </nav>

      {isMobileOpen && (
        <div className="border-t border-white/5 px-4 pb-4 pt-3 md:hidden">
          <div className="flex flex-col gap-2">
            <Link
              href="/#schedule"
              onClick={() => setIsMobileOpen(false)}
              className="rounded-lg px-3 py-2.5 text-sm font-medium text-zinc-300 transition hover:bg-white/5 hover:text-white"
            >
              Schedule
            </Link>
            {isLoading ? null : user ? (
              <>
                <Link
                  href="/#favorites"
                  onClick={() => setIsMobileOpen(false)}
                  className="rounded-lg px-3 py-2.5 text-sm font-medium text-zinc-300 transition hover:bg-white/5 hover:text-white"
                >
                  My Favorites
                </Link>
                <div className="mt-1 flex items-center justify-between border-t border-white/5 pt-3">
                  <span className="truncate text-sm text-zinc-400">{user.name}</span>
                  <button
                    type="button"
                    onClick={() => void logout()}
                    className="flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm text-rose-400 transition hover:bg-white/5"
                  >
                    <LogOut className="h-4 w-4" aria-hidden />
                    Log out
                  </button>
                </div>
              </>
            ) : (
              <div className="mt-1 flex flex-col gap-2 border-t border-white/5 pt-3">
                {authButtons}
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}

export default Navbar;
