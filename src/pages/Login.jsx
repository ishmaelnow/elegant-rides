import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Car, User, ArrowRight, Loader2, ChevronLeft, Eye, EyeOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { authApi } from "@/api/auth";
import { createPageUrl } from "../utils";

export default function Login() {
  const [tab, setTab] = useState("signin");

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-950 flex flex-col">
      {/* Decorative blobs */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-32 -right-32 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl" />
        <div className="absolute -bottom-32 -left-32 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl" />
      </div>

      {/* Logo */}
      <div className="relative z-10 flex flex-col items-center pt-16 pb-6 px-6">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.4 }}
          className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center shadow-2xl mb-4"
        >
          <Car className="w-9 h-9 text-gray-900" />
        </motion.div>
        <motion.h1
          initial={{ y: 10, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.1 }}
          className="text-3xl font-bold text-white tracking-tight"
        >
          RideFlow
        </motion.h1>
        <motion.p
          initial={{ y: 10, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.15 }}
          className="text-sm text-white/60 mt-1"
        >
          Your ride, on demand
        </motion.p>
      </div>

      {/* Card */}
      <motion.div
        initial={{ y: 40, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.2, type: "spring", damping: 20 }}
        className="relative z-10 mt-auto bg-white rounded-t-3xl shadow-2xl px-6 pt-8 pb-12"
      >
        {/* Tab switcher */}
        <div className="flex bg-gray-100 rounded-2xl p-1 mb-7">
          {[
            { id: "signin", label: "Sign In" },
            { id: "signup", label: "Create Account" },
          ].map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`flex-1 py-2.5 text-sm font-semibold rounded-xl transition-all ${
                tab === t.id
                  ? "bg-white text-gray-900 shadow-sm"
                  : "text-gray-500 hover:text-gray-700"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <AnimatePresence mode="wait">
          {tab === "signin" ? (
            <SignInForm key="signin" onSwitchTab={() => setTab("signup")} />
          ) : (
            <SignUpForm key="signup" />
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}

/* ─── Password Input ─── */
function PasswordInput({ value, onChange, placeholder = "Password", onKeyDown, autoFocus }) {
  const [show, setShow] = useState(false);
  return (
    <div className="relative">
      <Input
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        type={show ? "text" : "password"}
        className="h-12 rounded-xl pr-10"
        onKeyDown={onKeyDown}
        autoFocus={autoFocus}
      />
      <button
        type="button"
        onClick={() => setShow((s) => !s)}
        className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
      >
        {show ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
      </button>
    </div>
  );
}

/* ─── Sign In ─── */
function SignInForm({ onSwitchTab }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const queryClient = useQueryClient();

  const handleSignIn = async () => {
    if (!email.trim() || !password) {
      toast.error("Please enter your email and password");
      return;
    }
    setLoading(true);
    try {
      const user = await authApi.login({ email: email.trim(), password });
      queryClient.invalidateQueries({ queryKey: ["me"] });
      toast.success(`Welcome back, ${user.fullName || "there"}!`);

      setTimeout(() => {
        const dest = user.role === "driver" ? "DriverDashboard" : "Home";
        window.location.href = createPageUrl(dest);
      }, 500);
    } catch (e) {
      toast.error("Sign in failed", { description: String(e.message || e) });
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 10 }}
    >
      <h2 className="text-xl font-bold text-gray-900 mb-1">Welcome back</h2>
      <p className="text-sm text-gray-500 mb-6">Sign in to your account</p>

      <div className="space-y-3 mb-5">
        <div>
          <label className="text-xs font-semibold text-gray-500 mb-1.5 block">Email</label>
          <Input
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            type="email"
            className="h-12 rounded-xl"
            autoFocus
          />
        </div>
        <div>
          <label className="text-xs font-semibold text-gray-500 mb-1.5 block">Password</label>
          <PasswordInput
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSignIn()}
          />
        </div>
      </div>

      <Button
        className="w-full h-12 rounded-xl bg-gray-900 hover:bg-gray-800 text-white font-semibold"
        onClick={handleSignIn}
        disabled={loading}
      >
        {loading ? (
          <Loader2 className="w-4 h-4 animate-spin" />
        ) : (
          <>
            Sign In
            <ArrowRight className="w-4 h-4 ml-2" />
          </>
        )}
      </Button>

      <p className="text-center text-xs text-gray-400 mt-4">
        Don't have an account?{" "}
        <button className="text-blue-500 font-medium underline" onClick={onSwitchTab}>
          Create Account
        </button>
      </p>
    </motion.div>
  );
}

/* ─── Sign Up ─── */
function SignUpForm() {
  const [step, setStep] = useState(1);
  const [role, setRole] = useState(null);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const queryClient = useQueryClient();

  const handleCreate = async () => {
    if (!name.trim() || !email.trim() || !password) {
      toast.error("Please fill in all fields");
      return;
    }
    if (!/\S+@\S+\.\S+/.test(email)) {
      toast.error("Please enter a valid email address");
      return;
    }
    if (password.length < 6) {
      toast.error("Password must be at least 6 characters");
      return;
    }
    setLoading(true);
    try {
      const user = await authApi.signup({
        email: email.trim(),
        password,
        fullName: name.trim(),
        role,
      });

      queryClient.invalidateQueries({ queryKey: ["me"] });
      toast.success(`Account created! Welcome, ${user?.fullName || name}.`);

      setTimeout(() => {
        const dest = role === "driver" ? "DriverOnboarding" : "Home";
        window.location.href = createPageUrl(dest);
      }, 600);
    } catch (e) {
      toast.error("Sign up failed", { description: String(e.message || e) });
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: 10 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -10 }}
    >
      <AnimatePresence mode="wait">
        {step === 1 ? (
          <motion.div
            key="step1"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <h2 className="text-xl font-bold text-gray-900 mb-1">Join RideFlow</h2>
            <p className="text-sm text-gray-500 mb-6">How do you want to use RideFlow?</p>

            <div className="grid grid-cols-2 gap-3 mb-6">
              <button
                onClick={() => { setRole("rider"); setStep(2); }}
                className="group p-5 rounded-2xl border-2 border-gray-100 hover:border-blue-200 hover:bg-blue-50/50 transition-all text-left"
              >
                <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center mb-3 group-hover:bg-blue-200 transition-colors">
                  <User className="w-6 h-6 text-blue-600" />
                </div>
                <p className="font-bold text-gray-900 mb-0.5">Rider</p>
                <p className="text-xs text-gray-500">Book rides, get anywhere fast</p>
              </button>

              <button
                onClick={() => { setRole("driver"); setStep(2); }}
                className="group p-5 rounded-2xl border-2 border-gray-100 hover:border-green-200 hover:bg-green-50/50 transition-all text-left"
              >
                <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center mb-3 group-hover:bg-green-200 transition-colors">
                  <Car className="w-6 h-6 text-green-600" />
                </div>
                <p className="font-bold text-gray-900 mb-0.5">Driver</p>
                <p className="text-xs text-gray-500">Earn money driving with us</p>
              </button>
            </div>

            <p className="text-center text-xs text-gray-400">
              You can switch between modes anytime in your profile
            </p>
          </motion.div>
        ) : (
          <motion.div
            key="step2"
            initial={{ opacity: 0, x: 15 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -15 }}
          >
            <div className="flex items-center gap-3 mb-5">
              <button
                onClick={() => setStep(1)}
                className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center hover:bg-gray-200 transition-colors"
              >
                <ChevronLeft className="w-4 h-4 text-gray-600" />
              </button>
              <div>
                <h2 className="text-xl font-bold text-gray-900">
                  {role === "driver" ? "Drive with us" : "Start riding"}
                </h2>
                <p className="text-xs text-gray-500">
                  {role === "driver" ? "Set up your driver account" : "Create your rider account"}
                </p>
              </div>
              <div
                className={`ml-auto px-2.5 py-1 rounded-full text-xs font-semibold ${
                  role === "driver" ? "bg-green-100 text-green-700" : "bg-blue-100 text-blue-700"
                }`}
              >
                {role === "driver" ? "Driver" : "Rider"}
              </div>
            </div>

            <div className="space-y-3 mb-5">
              <div>
                <label className="text-xs font-semibold text-gray-500 mb-1.5 block">Full Name</label>
                <Input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your full name"
                  className="h-12 rounded-xl"
                  autoFocus
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-gray-500 mb-1.5 block">Email</label>
                <Input
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  type="email"
                  className="h-12 rounded-xl"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-gray-500 mb-1.5 block">
                  Password <span className="text-gray-400 font-normal">(min. 6 characters)</span>
                </label>
                <PasswordInput
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleCreate()}
                />
              </div>
            </div>

            {role === "driver" && (
              <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 mb-5">
                <p className="text-xs text-amber-800 font-medium">
                  After creating your account, you'll complete a short onboarding to add your vehicle details and documents.
                </p>
              </div>
            )}

            <Button
              className={`w-full h-12 rounded-xl text-white font-semibold ${
                role === "driver"
                  ? "bg-green-600 hover:bg-green-700"
                  : "bg-blue-600 hover:bg-blue-700"
              }`}
              onClick={handleCreate}
              disabled={loading}
            >
              {loading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <>
                  {role === "driver" ? "Create Driver Account" : "Create Rider Account"}
                  <ArrowRight className="w-4 h-4 ml-2" />
                </>
              )}
            </Button>
          </motion.div>
        )}
      </AnimatePresence>

      <p className="text-center text-xs text-gray-400 mt-5">
        By continuing, you agree to our Terms of Service and Privacy Policy
      </p>
    </motion.div>
  );
}
