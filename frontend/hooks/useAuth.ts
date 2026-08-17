"use client";
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/authStore';

export function useRequireAuth(redirectTo = '/auth/login') {
  const { isAuthenticated, user } = useAuthStore();
  const router = useRouter();

  useEffect(() => {
    if (!isAuthenticated) router.push(redirectTo);
    else if (isAuthenticated && user && !user.isOnboarded) router.push('/onboarding');
  }, [isAuthenticated, user, router, redirectTo]);

  return { isAuthenticated, user };
}

export function useRequireRole(role: string, redirectTo = '/dashboard') {
  const { user } = useAuthStore();
  const router = useRouter();

  useEffect(() => {
    if (user && user.role !== role) router.push(redirectTo);
  }, [user, role, router, redirectTo]);
}
