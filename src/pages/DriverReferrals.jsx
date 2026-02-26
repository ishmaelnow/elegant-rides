import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Share2, Copy, Users, DollarSign, Gift, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";
import { api } from "@/api";

export default function DriverReferrals() {
  const [email, setEmail] = useState("");

  const { data: user } = useQuery({
    queryKey: ["me"],
    queryFn: () => api.auth.me(),
  });

  const { data: stats } = useQuery({
    queryKey: ["driver-profile"],
    queryFn: () => api.drivers.getProfile(),
    enabled: !!user,
  });

  // Referral code derived from user profile (no backend table needed)
  const firstName = (user?.fullName || "DRIVER").split(" ")[0].toUpperCase();
  const suffix    = (user?.id || "0000").slice(-4).toUpperCase();
  const referralCode = `${firstName}${suffix}`;
  // Use VITE_APP_URL in production so the link is sharable (not capacitor://localhost)
  const appBaseUrl = import.meta.env.VITE_APP_URL || window.location.origin;
  const referralLink = `${appBaseUrl}/Login?ref=${referralCode}`;

  const copyCode = () => {
    navigator.clipboard.writeText(referralCode).then(() => toast.success("Referral code copied!"));
  };

  const copyLink = () => {
    navigator.clipboard.writeText(referralLink).then(() => toast.success("Referral link copied!"));
  };

  const sendInvite = () => {
    if (!email.trim() || !/\S+@\S+\.\S+/.test(email)) {
      toast.error("Enter a valid email address");
      return;
    }
    // Build a mailto link as the invite mechanism
    const subject = encodeURIComponent("Join me on RideFlow!");
    const body = encodeURIComponent(
      `Hey! I'm driving on RideFlow and loving it. Sign up using my referral code ${referralCode} or this link:\n\n${referralLink}\n\nSee you out there!`
    );
    window.open(`mailto:${email}?subject=${subject}&body=${body}`, "_blank");
    setEmail("");
    toast.success("Invite opened in your mail app");
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-24">
      <div className="max-w-lg mx-auto px-4 py-6">
        <div className="mb-6">
          <h1 className="text-xl font-bold text-gray-900">Driver Referral Program</h1>
          <p className="text-sm text-gray-500 mt-0.5">Earn $100 for every driver you refer</p>
        </div>

        {/* How it works */}
        <Card className="mb-4 bg-blue-50 border-blue-100">
          <CardContent className="p-5">
            <h3 className="text-sm font-semibold text-blue-900 mb-3">How it works</h3>
            <div className="space-y-2.5">
              {[
                { step: "1", text: "Share your referral code or link" },
                { step: "2", text: "New driver signs up & completes 10 rides" },
                { step: "3", text: "You earn $100 bonus automatically" },
              ].map(({ step, text }) => (
                <div key={step} className="flex items-center gap-3">
                  <div className="w-7 h-7 rounded-full bg-blue-600 text-white text-xs font-bold flex items-center justify-center flex-shrink-0">
                    {step}
                  </div>
                  <p className="text-sm text-blue-800">{text}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-3 mb-4">
          {[
            { icon: DollarSign,  color: "text-green-600 bg-green-50",  label: "Earned",    value: "$0" },
            { icon: Users,       color: "text-blue-600 bg-blue-50",    label: "Referred",  value: "0" },
            { icon: CheckCircle2, color: "text-purple-600 bg-purple-50", label: "Completed", value: "0" },
          ].map(({ icon: Icon, color, label, value }) => (
            <Card key={label}>
              <CardContent className="p-4 text-center">
                <div className={`w-9 h-9 rounded-xl flex items-center justify-center mx-auto mb-2 ${color}`}>
                  <Icon className="w-5 h-5" />
                </div>
                <p className="text-xl font-bold text-gray-900">{value}</p>
                <p className="text-[10px] text-gray-500 mt-0.5">{label}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Referral code card */}
        <Card className="mb-4 bg-gradient-to-br from-gray-900 to-gray-800 text-white overflow-hidden">
          <CardHeader className="pb-2">
            <CardTitle className="text-white text-sm flex items-center gap-2">
              <Share2 className="w-4 h-4" /> Your Referral Code
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="bg-white/10 rounded-xl p-4 mb-4 text-center">
              <p className="text-3xl font-bold tracking-[0.2em]">{referralCode}</p>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <Button onClick={copyCode} variant="secondary" className="rounded-xl text-sm">
                <Copy className="w-4 h-4 mr-1.5" /> Copy Code
              </Button>
              <Button onClick={copyLink} variant="secondary" className="rounded-xl text-sm">
                <Share2 className="w-4 h-4 mr-1.5" /> Copy Link
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Send invite */}
        <Card className="mb-4">
          <CardHeader>
            <CardTitle className="text-base">Invite by Email</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex gap-2">
              <Input
                type="email"
                placeholder="driver@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && sendInvite()}
                className="flex-1 rounded-xl"
              />
              <Button onClick={sendInvite} className="rounded-xl bg-gray-900 hover:bg-gray-800">
                Send
              </Button>
            </div>
            <p className="text-xs text-gray-400 mt-2">
              Opens your mail app with a pre-filled invite
            </p>
          </CardContent>
        </Card>

        {/* Referrals list — empty state */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Your Referrals</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-center py-10">
              <div className="w-14 h-14 bg-gray-100 rounded-2xl flex items-center justify-center mx-auto mb-3">
                <Gift className="w-7 h-7 text-gray-400" />
              </div>
              <p className="text-sm font-medium text-gray-700 mb-1">No referrals yet</p>
              <p className="text-xs text-gray-400">
                Share your code and referrals will appear here once they sign up
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
