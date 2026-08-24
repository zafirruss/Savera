"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { Bell } from "lucide-react";
import { notificationService } from "@/services/notification.service";
import { useAuthStore } from "@/store/authStore";

export default function NotificationBell() {
  const { isAuthenticated } = useAuthStore();
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    if (!isAuthenticated) return;
    const fetchCount = () => notificationService.getAll({ limit: 1, unreadOnly: "true" }).then(r => setUnreadCount(r.data.data.unreadCount || 0)).catch(() => {});
    fetchCount();
    const interval = setInterval(fetchCount, 5 * 60 * 1000); // poll setiap 5 menit
    return () => clearInterval(interval);
  }, [isAuthenticated]);

  return (
    <Link href="/dashboard/notifications"
      className="relative w-9 h-9 rounded-xl bg-[#f0f6f8] flex items-center justify-center text-[#6F93A1] hover:bg-[#daeaf0] transition-colors">
      <Bell className="w-4 h-4" />
      {unreadCount > 0 && (
        <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] bg-[#FF1717] text-white text-[10px] font-bold rounded-full flex items-center justify-center px-1 leading-none">
          {unreadCount > 99 ? "99+" : unreadCount}
        </span>
      )}
    </Link>
  );
}
