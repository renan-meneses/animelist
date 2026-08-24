"use client";

import { AuthProvider } from "./auth-provider";
import { FavoritesProvider } from "./favorites-provider";
import { AuthModal } from "./auth-modal";

/** Single composition root for every client-side context provider. */
export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <AuthProvider>
      <FavoritesProvider>
        {children}
        <AuthModal />
      </FavoritesProvider>
    </AuthProvider>
  );
}
