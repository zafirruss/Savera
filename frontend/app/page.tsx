"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/store/authStore";
import LandingPage from "@/components/layout/LandingPage";

export default function Home() {
  const { isAuthenticated, user } = useAuthStore();
  const router = useRouter();

  useEffect(() => {
    if (isAuthenticated && user) {
      if (!user.isOnboarded) router.push('/onboarding');
      else if (user.role === 'PARENT') router.push('/parent');
      else if (user.role === 'ADMIN') router.push('/admin');
      else router.push('/dashboard');
    }
  }, [isAuthenticated, user, router]);

  if (isAuthenticated) return null;
  return <LandingPage />;
}
