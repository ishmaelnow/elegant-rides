import React from "react";
import { Link } from "react-router-dom";
import { createPageUrl } from "./utils";
import { Home, Clock, Wallet, User, Car, Gauge } from "lucide-react";
import { cn } from "@/lib/utils";
import NotificationBell from "./components/notifications/NotificationBell";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/api";

const riderNavItems = [
  { name: "Home", icon: Home, page: "Home" },
  { name: "Rides", icon: Clock, page: "MyRides" },
  { name: "Wallet", icon: Wallet, page: "Wallet" },
  { name: "Profile", icon: User, page: "Profile" },
];

const driverNavItems = [
  { name: "Dashboard", icon: Gauge, page: "DriverDashboard" },
  { name: "History", icon: Clock, page: "DriverHistory" },
  { name: "Earnings", icon: Wallet, page: "DriverEarnings" },
  { name: "Profile", icon: User, page: "Profile" },
];

// Pages that get the full-bleed layout (no header/nav)
const BARE_PAGES = ["Login"];

export default function Layout({ children, currentPageName }) {
  if (BARE_PAGES.includes(currentPageName)) {
    return <>{children}</>;
  }
  const { data: user } = useQuery({
    queryKey: ["me"],
    queryFn: () => api.auth.me(),
  });

  const isDriver = user?.role === "driver";
  const navItems = isDriver ? driverNavItems : riderNavItems;
  const homePage = isDriver ? "DriverDashboard" : "Home";

  // Rider: poll for active ride to show indicator dot
  const { data: activeRide } = useQuery({
    queryKey: ["active-ride", user?.email],
    queryFn: () => api.rides.active(),
    enabled: !!user?.email && !isDriver,
    retry: false,
    refetchInterval: 5000,
  });
  const hasActiveRide = !!activeRide && activeRide.status !== "cancelled";

  // Driver: poll for active ride
  const { data: driverActiveRide } = useQuery({
    queryKey: ["my-active-ride", user?.email],
    queryFn: () => api.rides.driverActive(),
    enabled: !!user?.email && isDriver,
    retry: false,
    refetchInterval: 5000,
  });
  const hasDriverActiveRide = !!driverActiveRide && driverActiveRide.status !== "cancelled";

  const getIndicator = (page) => {
    if (!isDriver && page === "Home" && hasActiveRide) return true;
    if (isDriver && page === "DriverDashboard" && hasDriverActiveRide) return true;
    return false;
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Top header */}
      <header className="bg-white/80 backdrop-blur-lg border-b border-gray-100 sticky top-0 z-40 safe-area-pt">
        <div className="max-w-screen-xl mx-auto flex items-center justify-between px-4 h-16">
          <Link to={createPageUrl(homePage)} className="flex items-center gap-2.5">
            <div className="w-9 h-9 bg-gray-900 rounded-xl flex items-center justify-center">
              <Car className="w-5 h-5 text-white" />
            </div>
            <span className="text-lg font-bold text-gray-900 tracking-tight">
              RideFlow{" "}
              {isDriver && <span className="text-xs font-normal text-gray-400 ml-0.5">Driver</span>}
            </span>
          </Link>

          {/* Desktop nav */}
          <nav className="hidden md:flex items-center gap-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = currentPageName === item.page;
              const hasIndicator = getIndicator(item.page);
              return (
                <Link
                  key={item.page}
                  to={createPageUrl(item.page)}
                  className={cn(
                    "relative flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all",
                    isActive
                      ? "bg-gray-900 text-white"
                      : "text-gray-500 hover:bg-gray-100 hover:text-gray-700"
                  )}
                >
                  <Icon className="w-4 h-4" />
                  {item.name}
                  {hasIndicator && (
                    <span className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 bg-green-500 rounded-full border-2 border-white animate-pulse" />
                  )}
                </Link>
              );
            })}
          </nav>

          <NotificationBell />
        </div>
      </header>

      {/* Page content */}
      <main className="flex-1 pb-20 md:pb-0">{children}</main>

      {/* Mobile bottom nav */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white/90 backdrop-blur-lg border-t border-gray-100 z-40 safe-area-pb">
        <div className="flex items-center justify-around py-2 px-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentPageName === item.page;
            const hasIndicator = getIndicator(item.page);
            return (
              <Link
                key={item.page}
                to={createPageUrl(item.page)}
                className={cn(
                  "relative flex flex-col items-center gap-0.5 py-1.5 px-3 rounded-xl transition-all min-w-[60px]",
                  isActive ? "text-blue-600" : "text-gray-400"
                )}
              >
                <div className="relative">
                  <Icon className={cn("w-5 h-5", isActive && "stroke-[2.5px]")} />
                  {hasIndicator && (
                    <span className="absolute -top-0.5 -right-0.5 w-2 h-2 bg-green-500 rounded-full border border-white animate-pulse" />
                  )}
                </div>
                <span className="text-[10px] font-medium">{item.name}</span>
                {isActive && (
                  <div className="w-1 h-1 rounded-full bg-blue-600 mt-0.5" />
                )}
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
