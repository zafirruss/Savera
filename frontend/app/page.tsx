"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/store/authStore";
import LandingPage from "@/components/layout/LandingPage";

export default function Home() {
  const { isAuthenticated, user, _hasHydrated } = useAuthStore();
  const router = useRouter();

  useEffect(() => {
    if (!_hasHydrated) return;
    if (isAuthenticated && user) {
      if (!user.isOnboarded) router.push('/onboarding');
      else if (user.role === 'PARENT') router.push('/parent');
      else if (user.role === 'ADMIN') router.push('/admin');
      else router.push('/dashboard');
    }
  }, [_hasHydrated, isAuthenticated, user, router]);

  // Tunggu sampai Zustand selesai baca localStorage
  if (!_hasHydrated) return null;

  // Kalau sudah login, jangan tampilkan LandingPage (redirect sedang berjalan)
  if (isAuthenticated) return null;

  return <LandingPage />;
}
