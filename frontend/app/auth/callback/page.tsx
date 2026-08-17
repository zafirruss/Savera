"use client";
import { useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuthStore } from "@/store/authStore";
import { authService } from "@/services/auth.service";

function CallbackContent() {
  const router = useRouter();
  const params = useSearchParams();
  const { setAuth } = useAuthStore();

  useEffect(() => {
    const token = params.get("token");
    const refresh = params.get("refresh");
    if (token && refresh) {
      authService.getMe().then((res: any) => {
        setAuth(res.data.data, token, refresh);
        const user = res.data.data;
        if (!user.isOnboarded) router.push("/onboarding");
        else if (user.role === "PARENT") router.push("/parent");
        else router.push("/dashboard");
      }).catch(() => router.push("/auth/login"));
    } else router.push("/auth/login");
  }, []);

  return (
    <div className="min-h-screen bg-[#F9FAFB] flex items-center justify-center">
      <div className="text-center">
        <div className="w-10 h-10 border-2 border-[#6F93A1] border-t-transparent rounded-full animate-spin mx-auto mb-4" />
        <p className="text-[#374151] text-sm">Memproses login...</p>
      </div>
    </div>
  );
}

export default function AuthCallbackPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#F9FAFB] flex items-center justify-center"><div className="w-10 h-10 border-2 border-[#6F93A1] border-t-transparent rounded-full animate-spin" /></div>}>
      <CallbackContent />
    </Suspense>
  );
}
