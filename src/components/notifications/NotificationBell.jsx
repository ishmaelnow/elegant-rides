import React, { useState, useEffect, useRef } from "react";
import { Bell, CheckCheck, X } from "lucide-react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/api";
import { supabase } from "@/lib/supabase";
import { toast } from "sonner";
import { playNotificationSound } from "@/lib/sounds";

const typeIcon = {
  ride_assigned: "🚗",
  driver_arriving: "📍",
  ride_started: "▶️",
  ride_completed: "✅",
  ride_cancelled: "❌",
};

export default function NotificationBell() {
  const [open, setOpen] = useState(false);
  const [userId, setUserId] = useState(null);
  const panelRef = useRef(null);
  const queryClient = useQueryClient();

  useEffect(() => {
    supabase.auth.getUser().then(({ data: { user } }) => {
      if (user) setUserId(user.id);
    });
  }, []);

  const { data: notifications = [] } = useQuery({
    queryKey: ["notifications", userId],
    queryFn: () => api.notifications.getAll(),
    enabled: !!userId,
    refetchInterval: 30000,
  });

  const unreadCount = notifications.filter((n) => !n.is_read).length;

  // Real-time subscription
  useEffect(() => {
    if (!userId) return;
    const channel = api.notifications.subscribeToNotifications(userId, (newNotif) => {
      queryClient.setQueryData(["notifications", userId], (prev = []) => [newNotif, ...prev]);
      toast.info(newNotif.title, { description: newNotif.body });
      playNotificationSound();
      if ("vibrate" in navigator) navigator.vibrate(200);
    });
    return () => supabase.removeChannel(channel);
  }, [userId]);

  // Close on outside click
  useEffect(() => {
    const handler = (e) => {
      if (panelRef.current && !panelRef.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const handleMarkAllRead = async () => {
    await api.notifications.markAllAsRead();
    queryClient.setQueryData(["notifications", userId], (prev = []) =>
      prev.map((n) => ({ ...n, is_read: true }))
    );
  };

  const handleMarkRead = async (id) => {
    await api.notifications.markAsRead(id);
    queryClient.setQueryData(["notifications", userId], (prev = []) =>
      prev.map((n) => (n.id === id ? { ...n, is_read: true } : n))
    );
  };

  const formatTime = (ts) => {
    const diff = Date.now() - new Date(ts).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return "just now";
    if (mins < 60) return `${mins}m ago`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs}h ago`;
    return `${Math.floor(hrs / 24)}d ago`;
  };

  return (
    <div className="relative" ref={panelRef}>
      <button
        onClick={() => setOpen((o) => !o)}
        className="relative p-2.5 rounded-full hover:bg-gray-100 transition-colors"
      >
        <Bell className="w-5 h-5 text-gray-600" />
        {unreadCount > 0 && (
          <span className="absolute top-1 right-1 w-4 h-4 bg-red-500 text-white text-[9px] font-bold rounded-full flex items-center justify-center">
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 top-12 w-80 bg-white rounded-2xl shadow-xl border border-gray-100 z-50 overflow-hidden">
          {/* Header */}
          <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100">
            <h3 className="font-semibold text-gray-800">Notifications</h3>
            <div className="flex items-center gap-2">
              {unreadCount > 0 && (
                <button
                  onClick={handleMarkAllRead}
                  className="flex items-center gap-1 text-xs text-blue-600 hover:text-blue-700"
                >
                  <CheckCheck className="w-3.5 h-3.5" />
                  Mark all read
                </button>
              )}
              <button onClick={() => setOpen(false)} className="p-1 rounded-full hover:bg-gray-100">
                <X className="w-4 h-4 text-gray-500" />
              </button>
            </div>
          </div>

          {/* List */}
          <div className="max-h-80 overflow-y-auto">
            {notifications.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-10 text-center px-4">
                <Bell className="w-8 h-8 text-gray-300 mb-2" />
                <p className="text-sm text-gray-400">No notifications yet</p>
              </div>
            ) : (
              notifications.map((notif) => (
                <div
                  key={notif.id}
                  onClick={() => !notif.is_read && handleMarkRead(notif.id)}
                  className={`flex items-start gap-3 px-4 py-3 border-b border-gray-50 cursor-pointer hover:bg-gray-50 transition-colors ${
                    !notif.is_read ? "bg-blue-50/50" : ""
                  }`}
                >
                  <span className="text-xl flex-shrink-0 mt-0.5">
                    {typeIcon[notif.type] ?? "🔔"}
                  </span>
                  <div className="flex-1 min-w-0">
                    <p className={`text-sm ${!notif.is_read ? "font-semibold text-gray-900" : "font-medium text-gray-700"}`}>
                      {notif.title}
                    </p>
                    <p className="text-xs text-gray-500 mt-0.5 leading-relaxed">{notif.body}</p>
                    <p className="text-[10px] text-gray-400 mt-1">{formatTime(notif.created_at)}</p>
                  </div>
                  {!notif.is_read && (
                    <div className="w-2 h-2 bg-blue-500 rounded-full flex-shrink-0 mt-1.5" />
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
