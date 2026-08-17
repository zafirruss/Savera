"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/store/authStore";

export default function AuthGuard({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, user, _hasHydrated } = useAuthStore();
  const router = useRouter();
  const [checked, setChecked] = useState(false);

  useEffect(() => {
    // Wait for Zustand persist to hydrate from localStorage before checking auth
    if (!_hasHydrated) return;

    if (!isAuthenticated) {
      router.replace("/auth/login");
      return;
    }
    if (isAuthenticated && user && !user.isOnboarded) {
      router.replace("/onboarding");
      return;
    }
    setChecked(true);
  }, [isAuthenticated, user, router, _hasHydrated]);

  // Show spinner while hydrating OR while checking auth
  if (!_hasHydrated || !checked) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-2 border-[#6F93A1] border-t-transparent rounded-full animate-spin" />
          <p className="text-xs text-[#9ca3af]">Memuat...</p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
