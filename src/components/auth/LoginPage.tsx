/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { useAuth } from "../../context/AuthContext";
import { useApp } from "../../lib/appContext";
import { motion, AnimatePresence } from "motion/react";
import { 
  Sprout, 
  Phone, 
  Mail, 
  Lock, 
  ArrowLeft, 
  CheckCircle2, 
  AlertCircle, 
  Loader2, 
  ShieldCheck, 
  ChevronRight,
  Sparkles,
  KeyRound,
  RefreshCw,
  Globe,
  User
} from "lucide-react";

const LANGUAGES = [
  { code: "hi", name: "हिन्दी", sub: "Hindi" },
  { code: "mr", name: "मराठी", sub: "Marathi" },
  { code: "pa", name: "ਪੰਜਾਬੀ", sub: "Punjabi" },
  { code: "gu", name: "ગુજરાતી", sub: "Gujarati" },
  { code: "bn", name: "বাংলা", sub: "Bengali" },
  { code: "te", name: "తెలుగు", sub: "Telugu" },
  { code: "ta", name: "தமிழ்", sub: "Tamil" },
  { code: "en", name: "English", sub: "English" },
];

export const LoginPage: React.FC = () => {
  const { 
    loginWithPhone, 
    verifyPhoneOTP, 
    loginWithEmail, 
    signupWithEmail,
    updateProfile
  } = useAuth();
  
  const { language, setLanguage, showToast } = useApp();

  // Primary mode tabs: "login" | "signup"
  const [activeTab, setActiveTab] = useState<"login" | "signup">("login");
  
  // Sub-screens under login: "menu" | "phone" | "otp" | "email" | "forgot"
  const [loginScreen, setLoginScreen] = useState<"menu" | "phone" | "otp" | "email" | "forgot">("menu");
  
  // Sub-screens under signup: "menu" | "phone" | "otp" | "email"
  const [signupScreen, setSignupScreen] = useState<"menu" | "phone" | "otp" | "email">("menu");

  // Language popover toggle
  const [showLangMenu, setShowLangMenu] = useState<boolean>(false);

  // Form states
  const [signupName, setSignupName] = useState<string>("");
  const [phoneNumber, setPhoneNumber] = useState<string>("");
  const [otpCode, setOtpCode] = useState<string>("");
  const [email, setEmail] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const [confirmPassword, setConfirmPassword] = useState<string>("");
  
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  
  // OTP Verification session details
  const [timer, setTimer] = useState<number>(0);
  const [verificationId, setVerificationId] = useState<string>("");

  useEffect(() => {
    let interval: any;
    if (timer > 0) {
      interval = setInterval(() => {
        setTimer((prev) => prev - 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [timer]);

  // Handle switching tabs smoothly
  const handleTabChange = (tab: "login" | "signup") => {
    setActiveTab(tab);
    setError(null);
    setLoginScreen("menu");
    setSignupScreen("menu");
    // Clear forms partially for safety
    setOtpCode("");
    setPassword("");
    setConfirmPassword("");
  };

  // --- SUBMISSIONS ---

  // Phone submission for both login & signup
  const handlePhoneSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    
    // Validations
    if (activeTab === "signup" && !signupName.trim()) {
      setError("Please enter your name to register.");
      return;
    }
    
    const cleaned = phoneNumber.trim().replace(/\s+/g, "");
    if (!/^\+?[0-9]{10,14}$/.test(cleaned)) {
      setError("Please enter a valid 10-digit phone number.");
      return;
    }

    setLoading(true);
    try {
      const fullPhone = cleaned.startsWith("+") ? cleaned : `+91${cleaned}`;
      const res = await loginWithPhone(fullPhone);
      setVerificationId(res.verificationId);
      
      if (activeTab === "login") {
        setLoginScreen("otp");
      } else {
        setSignupScreen("otp");
      }
      setTimer(59);
      showToast("Verification code dispatched! Type '123456' to proceed.", "success");
    } catch (err: any) {
      setError(err?.message || "Failed to transmit OTP. Please retry.");
    } finally {
      setLoading(false);
    }
  };

  // OTP Verification for login & signup
  const handleOtpVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (otpCode.length !== 6) {
      setError("Please input the complete 6-digit verification code.");
      return;
    }

    setLoading(true);
    try {
      await verifyPhoneOTP(verificationId, otpCode);
      
      // If signing up, set the user's name immediately after success
      if (activeTab === "signup" && signupName.trim()) {
        try {
          await updateProfile({ name: signupName.trim() });
        } catch (nameErr) {
          console.warn("Failed to update display name on phone registration:", nameErr);
        }
      }
      
      showToast(
        activeTab === "login" 
          ? "Welcome back to Kisan Patrika!" 
          : "Account created successfully! Welcome to Kisan Patrika.", 
        "success"
      );
    } catch (err: any) {
      setError(err?.message || "Verification failed. Please retry.");
    } finally {
      setLoading(false);
    }
  };

  // Email Login
  const handleEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!email || !password) {
      setError("Please enter your email and password.");
      return;
    }

    setLoading(true);
    try {
      await loginWithEmail(email, password);
      showToast("Access granted! Welcome back.", "success");
    } catch (err: any) {
      setError(err?.message || "Login failed. Verify your email/password.");
    } finally {
      setLoading(false);
    }
  };

  // Email Signup
  const handleEmailSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    
    if (!signupName.trim()) {
      setError("Please input your full name.");
      return;
    }
    if (!email || !password) {
      setError("Please complete all registration fields.");
      return;
    }
    if (password.length < 6) {
      setError("Security password must be at least 6 characters.");
      return;
    }
    if (password !== confirmPassword) {
      setError("Confirm password must match security password.");
      return;
    }

    setLoading(true);
    try {
      await signupWithEmail(email, password);
      
      // Store farmer's name in profile metadata
      try {
        await updateProfile({ name: signupName.trim() });
      } catch (nameErr) {
        console.warn("Failed to update profile name:", nameErr);
      }
      
      showToast("Farmer registration successful! Welcome onboard.", "success");
    } catch (err: any) {
      setError(err?.message || "Signup failed. Email may already be in use.");
    } finally {
      setLoading(false);
    }
  };

  const handleResendOtp = async () => {
    if (timer > 0) return;
    setError(null);
    setLoading(true);
    try {
      const cleaned = phoneNumber.trim().replace(/\s+/g, "");
      const fullPhone = cleaned.startsWith("+") ? cleaned : `+91${cleaned}`;
      const res = await loginWithPhone(fullPhone);
      setVerificationId(res.verificationId);
      setTimer(59);
      showToast("A fresh OTP has been sent to your device.", "info");
    } catch (err: any) {
      setError("Failed to resend code.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full flex-1 flex flex-col justify-center py-6 max-w-md mx-auto px-4">
      
      {/* Agriculture Branding Header */}
      <div className="text-center mb-6">
        <motion.div 
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: "spring", stiffness: 100 }}
          className="inline-flex p-3 rounded-full bg-brand-primary/10 border-2 border-brand-primary/20 text-brand-primary mb-2 shadow-inner"
        >
          <Sprout className="w-10 h-10" />
        </motion.div>
        <h1 className="text-2xl font-black text-gray-950 dark:text-white tracking-tight flex items-center justify-center gap-1.5">
          🌾 KISAN AI
        </h1>
        <p className="text-xs font-bold uppercase tracking-widest text-brand-primary">
          Smart Agriculture Assistant
        </p>
      </div>

      {/* Tabs Controller */}
      <div className="flex bg-gray-100 dark:bg-gray-900/80 p-1.5 rounded-2xl mb-6 border border-gray-200/50 dark:border-gray-800/40 relative">
        <button
          onClick={() => handleTabChange("login")}
          className={`flex-1 py-3 text-sm font-black tracking-wider transition-all duration-300 rounded-xl flex items-center justify-center gap-1.5 cursor-pointer ${
            activeTab === "login"
              ? "bg-white dark:bg-gray-800 text-brand-primary shadow-md"
              : "text-gray-500 hover:text-gray-700 dark:hover:text-gray-300"
          }`}
        >
          LOGIN
        </button>
        <button
          onClick={() => handleTabChange("signup")}
          className={`flex-1 py-3 text-sm font-black tracking-wider transition-all duration-300 rounded-xl flex items-center justify-center gap-1.5 cursor-pointer ${
            activeTab === "signup"
              ? "bg-white dark:bg-gray-800 text-brand-primary shadow-md"
              : "text-gray-500 hover:text-gray-700 dark:hover:text-gray-300"
          }`}
        >
          SIGN UP
        </button>

        {/* Floating Language Trigger */}
        <button
          onClick={() => setShowLangMenu(!showLangMenu)}
          className="absolute -top-12 right-0 p-2 text-xs font-bold bg-white/70 dark:bg-gray-900/50 hover:bg-white dark:hover:bg-gray-950 border border-gray-200 dark:border-gray-800 rounded-xl flex items-center gap-1 shadow-sm text-gray-600 dark:text-gray-300 cursor-pointer"
        >
          <Globe className="w-3.5 h-3.5 text-brand-primary" />
          {LANGUAGES.find(l => l.code === language)?.name || "Language"}
        </button>
      </div>

      {/* Language Popover overlay */}
      <AnimatePresence>
        {showLangMenu && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="absolute top-40 left-1/2 -translate-x-1/2 w-80 max-w-full bg-white dark:bg-gray-950 rounded-3xl p-4 shadow-2xl border border-gray-200 dark:border-gray-800 z-50 grid grid-cols-2 gap-2"
          >
            <div className="col-span-2 text-center text-xs font-black text-gray-400 uppercase tracking-wider mb-2">
              Select App Language
            </div>
            {LANGUAGES.map((lang) => (
              <button
                key={lang.code}
                onClick={() => {
                  setLanguage(lang.code);
                  setShowLangMenu(false);
                }}
                className={`py-2 px-3 rounded-xl border text-left transition text-xs flex flex-col justify-center cursor-pointer ${
                  language === lang.code
                    ? "border-brand-primary bg-brand-primary/5 text-brand-primary font-black"
                    : "border-gray-200 dark:border-gray-800 text-gray-700 dark:text-gray-300"
                }`}
              >
                <span className="font-bold">{lang.name}</span>
                <span className="text-[9px] text-gray-400">{lang.sub}</span>
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence mode="wait">
        {/* ==================== LOGIN VIEW ==================== */}
        {activeTab === "login" && (
          <motion.div
            key="login_container"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="space-y-4"
          >
            {/* Screen 1: Options Menu */}
            {loginScreen === "menu" && (
              <motion.div
                key="login_menu"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="glass-panel-3 rounded-3xl p-6 shadow-xl border border-white/20 text-center space-y-6"
              >
                <div>
                  <h3 className="text-xl font-black text-gray-950 dark:text-white">Welcome Back</h3>
                  <p className="text-xs text-gray-500 font-bold mt-1">Login using your preferred method</p>
                </div>

                <div className="space-y-3">
                  {/* Phone option (Disabled for Security Audit Compliance) */}
                  <button
                    disabled={true}
                    className="w-full p-4 rounded-2xl border-2 border-gray-200 dark:border-gray-850 bg-gray-50/50 dark:bg-gray-900/50 text-left flex items-center gap-4 opacity-60 cursor-not-allowed"
                  >
                    <div className="p-2.5 bg-gray-400 text-white rounded-xl">
                      <Phone className="w-5 h-5" />
                    </div>
                    <div className="flex-1">
                      <h4 className="font-black text-gray-500 text-sm flex items-center gap-2">
                        Phone Number 
                        <span className="text-[9px] bg-red-100 dark:bg-red-950 text-red-600 dark:text-red-400 px-1.5 py-0.5 rounded-full font-black uppercase">Disabled</span>
                      </h4>
                      <p className="text-[10px] text-red-500 font-bold">Closed during production-ready security hardening</p>
                    </div>
                  </button>

                  {/* Email option */}
                  <button
                    onClick={() => setLoginScreen("email")}
                    className="w-full p-4 rounded-2xl border-2 border-brand-secondary/20 hover:border-brand-secondary/60 bg-brand-secondary/5 dark:bg-brand-secondary/10 text-left flex items-center gap-4 transition group cursor-pointer"
                  >
                    <div className="p-2.5 bg-brand-secondary text-white rounded-xl">
                      <Mail className="w-5 h-5" />
                    </div>
                    <div className="flex-1">
                      <h4 className="font-black text-gray-900 dark:text-white text-sm">Continue with Email</h4>
                      <p className="text-[10px] text-gray-400 font-bold">Access using registered password credentials</p>
                    </div>
                    <ChevronRight className="w-5 h-5 text-gray-400 group-hover:text-brand-secondary transition" />
                  </button>
                </div>

                <div className="border-t border-gray-100 dark:border-gray-800/80 pt-4 text-center">
                  <p className="text-xs text-gray-400 font-bold">
                    Don't have a farmer account yet?
                  </p>
                  <button
                    onClick={() => handleTabChange("signup")}
                    className="mt-1 text-sm font-black text-brand-primary hover:underline cursor-pointer"
                  >
                    Create Account
                  </button>
                </div>
              </motion.div>
            )}

            {/* Screen 2: Phone Input */}
            {loginScreen === "phone" && (
              <motion.div
                key="login_phone"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                className="glass-panel-3 rounded-3xl p-6 shadow-xl border border-white/20"
              >
                <button
                  onClick={() => setLoginScreen("menu")}
                  className="mb-4 inline-flex items-center gap-1 text-xs font-bold text-gray-500 hover:text-gray-950 dark:hover:text-white cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" /> Back to methods
                </button>

                <h3 className="text-lg font-black text-gray-950 dark:text-white mb-1">📱 Login</h3>
                <p className="text-xs text-gray-400 mb-5">Input your 10-digit mobile number to generate a security verification OTP.</p>

                <form onSubmit={handlePhoneSubmit} className="space-y-4">
                  <div>
                    <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1.5">Phone Number</label>
                    <div className="relative">
                      <span className="absolute left-4 top-1/2 -translate-y-1/2 font-black text-base text-gray-500 border-r border-gray-200 dark:border-gray-800 pr-3">+91</span>
                      <input
                        type="tel"
                        placeholder="Enter mobile number"
                        maxLength={10}
                        value={phoneNumber}
                        onChange={(e) => setPhoneNumber(e.target.value.replace(/[^0-9]/g, ""))}
                        className="w-full p-4 pl-18 rounded-2xl border-2 border-gray-200 dark:border-gray-800 bg-white/50 dark:bg-gray-950/50 text-gray-950 dark:text-white font-black text-base focus:outline-none focus:border-brand-primary"
                        disabled={loading}
                        autoFocus
                      />
                    </div>
                  </div>

                  {error && (
                    <div className="p-3 bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-900/40 rounded-xl flex items-center gap-2 text-xs text-status-danger font-bold">
                      <AlertCircle className="w-4.5 h-4.5 shrink-0" />
                      <span>{error}</span>
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={loading || phoneNumber.length < 10}
                    className="w-full py-4 rounded-2xl bg-brand-primary hover:bg-brand-primary/95 text-white font-black transition flex items-center justify-center gap-2 shadow-lg shadow-brand-primary/25 disabled:opacity-50 text-sm uppercase tracking-wider cursor-pointer"
                  >
                    {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <ShieldCheck className="w-5 h-5" />}
                    Continue
                  </button>
                </form>
              </motion.div>
            )}

            {/* Screen 3: OTP Code */}
            {loginScreen === "otp" && (
              <motion.div
                key="login_otp"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="glass-panel-3 rounded-3xl p-6 shadow-xl border border-white/20"
              >
                <button
                  onClick={() => setLoginScreen("phone")}
                  className="mb-4 inline-flex items-center gap-1 text-xs font-bold text-gray-500 hover:text-gray-950 dark:hover:text-white cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" /> Change number
                </button>

                <h3 className="text-lg font-black text-gray-950 dark:text-white mb-1">Verification Code</h3>
                <p className="text-xs text-gray-400 mb-4">
                  Sent to <span className="text-gray-900 dark:text-white font-black">+91 {phoneNumber}</span>
                </p>

                <div className="p-3 bg-brand-primary-container/40 border border-brand-primary/20 rounded-2xl flex items-center gap-2.5 text-[11px] text-brand-primary font-bold mb-4 leading-normal">
                  <Sparkles className="w-5 h-5 shrink-0 text-brand-tertiary" />
                  <span>Sandbox simulation: Enter code <span className="underline font-black text-xs">{(window as any).kisan_last_simulated_otp || "123456"}</span> to login successfully.</span>
                </div>

                <form onSubmit={handleOtpVerify} className="space-y-4">
                  <div>
                    <input
                      type="text"
                      maxLength={6}
                      placeholder="------"
                      value={otpCode}
                      onChange={(e) => setOtpCode(e.target.value.replace(/[^0-9]/g, ""))}
                      className="w-full p-4 rounded-2xl border-2 border-gray-200 dark:border-gray-800 bg-white/50 dark:bg-gray-950/50 text-gray-950 dark:text-white font-black text-center text-2xl tracking-[12px] focus:outline-none focus:border-brand-primary"
                      disabled={loading}
                      autoFocus
                    />
                  </div>

                  {error && (
                    <div className="p-3 bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-900/40 rounded-xl flex items-center gap-2 text-xs text-status-danger font-bold">
                      <AlertCircle className="w-4.5 h-4.5 shrink-0" />
                      <span>{error}</span>
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={loading || otpCode.length !== 6}
                    className="w-full py-4 rounded-2xl bg-brand-primary hover:bg-brand-primary/95 text-white font-black transition flex items-center justify-center gap-2 shadow-lg shadow-brand-primary/25 disabled:opacity-50 text-sm uppercase tracking-wider cursor-pointer"
                  >
                    {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <CheckCircle2 className="w-5 h-5" />}
                    Verify
                  </button>

                  <div className="text-center pt-2">
                    {timer > 0 ? (
                      <span className="text-xs text-gray-400 font-bold">Resend code in {timer}s</span>
                    ) : (
                      <button
                        type="button"
                        onClick={handleResendOtp}
                        className="text-xs font-black text-brand-primary hover:underline flex items-center gap-1 mx-auto cursor-pointer"
                      >
                        <RefreshCw className="w-3.5 h-3.5" />
                        Resend OTP
                      </button>
                    )}
                  </div>
                </form>
              </motion.div>
            )}

            {/* Screen 4: Email Input */}
            {loginScreen === "email" && (
              <motion.div
                key="login_email"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                className="glass-panel-3 rounded-3xl p-6 shadow-xl border border-white/20"
              >
                <button
                  onClick={() => setLoginScreen("menu")}
                  className="mb-4 inline-flex items-center gap-1 text-xs font-bold text-gray-500 hover:text-gray-950 dark:hover:text-white cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" /> Back to methods
                </button>

                <h3 className="text-lg font-black text-gray-950 dark:text-white mb-5">📧 Email Login</h3>

                <form onSubmit={handleEmailLogin} className="space-y-4">
                  <div>
                    <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1.5">Email</label>
                    <div className="relative">
                      <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                      <input
                        type="email"
                        placeholder="yourname@gmail.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full p-4 pl-12 rounded-xl border-2 border-gray-200 dark:border-gray-800 bg-white/50 dark:bg-gray-950/50 text-gray-950 dark:text-white font-bold text-sm focus:outline-none focus:border-brand-secondary"
                        disabled={loading}
                        autoFocus
                      />
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between mb-1.5">
                      <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Password</label>
                      <button 
                        type="button"
                        onClick={() => setLoginScreen("forgot")}
                        className="text-xs font-black text-brand-secondary hover:underline cursor-pointer"
                      >
                        Forgot Password?
                      </button>
                    </div>
                    <div className="relative">
                      <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                      <input
                        type="password"
                        placeholder="••••••••"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="w-full p-4 pl-12 rounded-xl border-2 border-gray-200 dark:border-gray-800 bg-white/50 dark:bg-gray-950/50 text-gray-950 dark:text-white font-bold text-sm focus:outline-none focus:border-brand-secondary"
                        disabled={loading}
                      />
                    </div>
                  </div>

                  {error && (
                    <div className="p-3 bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-900/40 rounded-xl flex items-center gap-2 text-xs text-status-danger font-bold">
                      <AlertCircle className="w-4.5 h-4.5 shrink-0" />
                      <span>{error}</span>
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={loading || !email || !password}
                    className="w-full py-4 rounded-2xl bg-brand-secondary hover:bg-brand-secondary/95 text-white font-black transition flex items-center justify-center gap-2 shadow-lg shadow-brand-secondary/25 disabled:opacity-50 text-sm uppercase tracking-wider cursor-pointer"
                  >
                    {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <ShieldCheck className="w-5 h-5" />}
                    Login
                  </button>
                </form>
              </motion.div>
            )}

            {/* Screen 5: Forgot Password */}
            {loginScreen === "forgot" && (
              <motion.div
                key="login_forgot"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="glass-panel-3 rounded-3xl p-6 shadow-xl border border-white/20"
              >
                <button
                  onClick={() => setLoginScreen("email")}
                  className="mb-4 inline-flex items-center gap-1 text-xs font-bold text-gray-500 hover:text-gray-950 dark:hover:text-white cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" /> Back to login
                </button>

                <h3 className="text-lg font-black text-gray-950 dark:text-white mb-2">Reset Password</h3>
                <p className="text-xs text-gray-400 mb-5">Enter your registered email address below, and we will send instructions to reset your password.</p>

                <form onSubmit={(e) => {
                  e.preventDefault();
                  showToast("Password reset instructions dispatched (Simulation mode active)", "info");
                  setLoginScreen("email");
                }} className="space-y-4">
                  <div>
                    <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1.5">Email Address</label>
                    <div className="relative">
                      <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                      <input
                        type="email"
                        placeholder="yourname@gmail.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full p-4 pl-12 rounded-xl border-2 border-gray-200 dark:border-gray-800 bg-white/50 dark:bg-gray-950/50 text-gray-950 dark:text-white font-bold text-sm focus:outline-none focus:border-brand-secondary"
                        autoFocus
                        required
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="w-full py-4 rounded-2xl bg-brand-secondary hover:bg-brand-secondary/95 text-white font-black transition flex items-center justify-center gap-2 shadow-lg shadow-brand-secondary/25 text-sm uppercase tracking-wider cursor-pointer"
                  >
                    Send Recovery Instructions
                  </button>
                </form>
              </motion.div>
            )}
          </motion.div>
        )}

        {/* ==================== SIGN UP VIEW ==================== */}
        {activeTab === "signup" && (
          <motion.div
            key="signup_container"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="space-y-4"
          >
            {/* Screen 1: Options Menu */}
            {signupScreen === "menu" && (
              <motion.div
                key="signup_menu"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="glass-panel-3 rounded-3xl p-6 shadow-xl border border-white/20 text-center space-y-6"
              >
                <div>
                  <h3 className="text-xl font-black text-gray-950 dark:text-white">Create Your Account</h3>
                  <p className="text-xs text-gray-500 font-bold mt-1">Register to save your farm records and predictions</p>
                </div>

                <div className="space-y-3">
                  {/* Phone option (Disabled for Security Audit Compliance) */}
                  <button
                    disabled={true}
                    className="w-full p-4 rounded-2xl border-2 border-gray-200 dark:border-gray-850 bg-gray-50/50 dark:bg-gray-900/50 text-left flex items-center gap-4 opacity-60 cursor-not-allowed"
                  >
                    <div className="p-2.5 bg-gray-400 text-white rounded-xl">
                      <Phone className="w-5 h-5" />
                    </div>
                    <div className="flex-1">
                      <h4 className="font-black text-gray-500 text-sm flex items-center gap-2">
                        Phone Number 
                        <span className="text-[9px] bg-red-100 dark:bg-red-950 text-red-600 dark:text-red-400 px-1.5 py-0.5 rounded-full font-black uppercase">Disabled</span>
                      </h4>
                      <p className="text-[10px] text-red-500 font-bold">Closed during production-ready security hardening</p>
                    </div>
                  </button>

                  {/* Email option */}
                  <button
                    onClick={() => setSignupScreen("email")}
                    className="w-full p-4 rounded-2xl border-2 border-brand-secondary/20 hover:border-brand-secondary/60 bg-brand-secondary/5 dark:bg-brand-secondary/10 text-left flex items-center gap-4 transition group cursor-pointer"
                  >
                    <div className="p-2.5 bg-brand-secondary text-white rounded-xl">
                      <Mail className="w-5 h-5" />
                    </div>
                    <div className="flex-1">
                      <h4 className="font-black text-gray-900 dark:text-white text-sm">Continue with Email</h4>
                      <p className="text-[10px] text-gray-400 font-bold">Create login using password credentials</p>
                    </div>
                    <ChevronRight className="w-5 h-5 text-gray-400 group-hover:text-brand-secondary transition" />
                  </button>
                </div>

                <div className="border-t border-gray-100 dark:border-gray-800/80 pt-4 text-center">
                  <p className="text-xs text-gray-400 font-bold">
                    Already registered?
                  </p>
                  <button
                    onClick={() => handleTabChange("login")}
                    className="mt-1 text-sm font-black text-brand-primary hover:underline cursor-pointer"
                  >
                    Sign In instead
                  </button>
                </div>
              </motion.div>
            )}

            {/* Screen 2: Phone Register */}
            {signupScreen === "phone" && (
              <motion.div
                key="signup_phone"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                className="glass-panel-3 rounded-3xl p-6 shadow-xl border border-white/20"
              >
                <button
                  onClick={() => setSignupScreen("menu")}
                  className="mb-4 inline-flex items-center gap-1 text-xs font-bold text-gray-500 hover:text-gray-950 dark:hover:text-white cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" /> Back to options
                </button>

                <h3 className="text-lg font-black text-gray-950 dark:text-white mb-5">🌾 New Farmer Registration</h3>

                <form onSubmit={handlePhoneSubmit} className="space-y-4">
                  <div>
                    <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1.5">Name</label>
                    <div className="relative">
                      <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                      <input
                        type="text"
                        placeholder="Enter full name"
                        value={signupName}
                        onChange={(e) => setSignupName(e.target.value)}
                        className="w-full p-4 pl-12 rounded-xl border-2 border-gray-200 dark:border-gray-800 bg-white/50 dark:bg-gray-950/50 text-gray-950 dark:text-white font-bold text-sm focus:outline-none focus:border-brand-primary"
                        disabled={loading}
                        autoFocus
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1.5">Phone Number</label>
                    <div className="relative">
                      <span className="absolute left-4 top-1/2 -translate-y-1/2 font-black text-base text-gray-500 border-r border-gray-200 dark:border-gray-800 pr-3">+91</span>
                      <input
                        type="tel"
                        placeholder="98765 43210"
                        maxLength={10}
                        value={phoneNumber}
                        onChange={(e) => setPhoneNumber(e.target.value.replace(/[^0-9]/g, ""))}
                        className="w-full p-4 pl-18 rounded-2xl border-2 border-gray-200 dark:border-gray-800 bg-white/50 dark:bg-gray-950/50 text-gray-950 dark:text-white font-black text-base focus:outline-none focus:border-brand-primary"
                        disabled={loading}
                      />
                    </div>
                  </div>

                  {error && (
                    <div className="p-3 bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-900/40 rounded-xl flex items-center gap-2 text-xs text-status-danger font-bold">
                      <AlertCircle className="w-4.5 h-4.5 shrink-0" />
                      <span>{error}</span>
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={loading || !signupName.trim() || phoneNumber.length < 10}
                    className="w-full py-4 rounded-2xl bg-brand-primary hover:bg-brand-primary/95 text-white font-black transition flex items-center justify-center gap-2 shadow-lg shadow-brand-primary/25 disabled:opacity-50 text-sm uppercase tracking-wider cursor-pointer"
                  >
                    {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <ChevronRight className="w-5 h-5" />}
                    Continue
                  </button>
                </form>
              </motion.div>
            )}

            {/* Screen 3: OTP Code for Registration */}
            {signupScreen === "otp" && (
              <motion.div
                key="signup_otp"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="glass-panel-3 rounded-3xl p-6 shadow-xl border border-white/20"
              >
                <button
                  onClick={() => setSignupScreen("phone")}
                  className="mb-4 inline-flex items-center gap-1 text-xs font-bold text-gray-500 hover:text-gray-950 dark:hover:text-white cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" /> Back to details
                </button>

                <h3 className="text-lg font-black text-gray-950 dark:text-white mb-1">Verify Mobile Number</h3>
                <p className="text-xs text-gray-400 mb-4">
                  Sent code to <span className="text-gray-900 dark:text-white font-black">+91 {phoneNumber}</span>
                </p>

                <div className="p-3 bg-brand-primary-container/40 border border-brand-primary/20 rounded-2xl flex items-center gap-2.5 text-[11px] text-brand-primary font-bold mb-4 leading-normal">
                  <Sparkles className="w-5 h-5 shrink-0 text-brand-tertiary" />
                  <span>Sandbox simulation: Enter code <span className="underline font-black text-xs">{(window as any).kisan_last_simulated_otp || "123456"}</span> to complete farmer registration.</span>
                </div>

                <form onSubmit={handleOtpVerify} className="space-y-4">
                  <div>
                    <input
                      type="text"
                      maxLength={6}
                      placeholder="------"
                      value={otpCode}
                      onChange={(e) => setOtpCode(e.target.value.replace(/[^0-9]/g, ""))}
                      className="w-full p-4 rounded-2xl border-2 border-gray-200 dark:border-gray-800 bg-white/50 dark:bg-gray-950/50 text-gray-950 dark:text-white font-black text-center text-2xl tracking-[12px] focus:outline-none focus:border-brand-primary"
                      disabled={loading}
                      autoFocus
                    />
                  </div>

                  {error && (
                    <div className="p-3 bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-900/40 rounded-xl flex items-center gap-2 text-xs text-status-danger font-bold">
                      <AlertCircle className="w-4.5 h-4.5 shrink-0" />
                      <span>{error}</span>
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={loading || otpCode.length !== 6}
                    className="w-full py-4 rounded-2xl bg-brand-primary hover:bg-brand-primary/95 text-white font-black transition flex items-center justify-center gap-2 shadow-lg shadow-brand-primary/25 disabled:opacity-50 text-sm uppercase tracking-wider cursor-pointer"
                  >
                    {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <CheckCircle2 className="w-5 h-5" />}
                    Verify & Create Account
                  </button>

                  <div className="text-center pt-2">
                    {timer > 0 ? (
                      <span className="text-xs text-gray-400 font-bold">Resend code in {timer}s</span>
                    ) : (
                      <button
                        type="button"
                        onClick={handleResendOtp}
                        className="text-xs font-black text-brand-primary hover:underline flex items-center gap-1 mx-auto cursor-pointer"
                      >
                        <RefreshCw className="w-3.5 h-3.5" />
                        Resend Code
                      </button>
                    )}
                  </div>
                </form>
              </motion.div>
            )}

            {/* Screen 4: Email Signup */}
            {signupScreen === "email" && (
              <motion.div
                key="signup_email"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                className="glass-panel-3 rounded-3xl p-6 shadow-xl border border-white/20"
              >
                <button
                  onClick={() => setSignupScreen("menu")}
                  className="mb-4 inline-flex items-center gap-1 text-xs font-bold text-gray-500 hover:text-gray-950 dark:hover:text-white cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" /> Back to options
                </button>

                <h3 className="text-lg font-black text-gray-950 dark:text-white mb-5">📧 Create Farmer Account</h3>

                <form onSubmit={handleEmailSignup} className="space-y-4">
                  <div>
                    <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1.5">Name</label>
                    <div className="relative">
                      <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                      <input
                        type="text"
                        placeholder="Enter full name"
                        value={signupName}
                        onChange={(e) => setSignupName(e.target.value)}
                        className="w-full p-4 pl-12 rounded-xl border-2 border-gray-200 dark:border-gray-800 bg-white/50 dark:bg-gray-950/50 text-gray-950 dark:text-white font-bold text-sm focus:outline-none focus:border-brand-secondary"
                        disabled={loading}
                        autoFocus
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1.5">Email Address</label>
                    <div className="relative">
                      <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                      <input
                        type="email"
                        placeholder="farmer@gmail.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full p-4 pl-12 rounded-xl border-2 border-gray-200 dark:border-gray-800 bg-white/50 dark:bg-gray-950/50 text-gray-950 dark:text-white font-bold text-sm focus:outline-none focus:border-brand-secondary"
                        disabled={loading}
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1.5">Password</label>
                    <div className="relative">
                      <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                      <input
                        type="password"
                        placeholder="Create password (min 6 characters)"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="w-full p-4 pl-12 rounded-xl border-2 border-gray-200 dark:border-gray-800 bg-white/50 dark:bg-gray-950/50 text-gray-950 dark:text-white font-bold text-sm focus:outline-none focus:border-brand-secondary"
                        disabled={loading}
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1.5">Confirm Password</label>
                    <div className="relative">
                      <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                      <input
                        type="password"
                        placeholder="Confirm password"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        className="w-full p-4 pl-12 rounded-xl border-2 border-gray-200 dark:border-gray-800 bg-white/50 dark:bg-gray-950/50 text-gray-950 dark:text-white font-bold text-sm focus:outline-none focus:border-brand-secondary"
                        disabled={loading}
                        required
                      />
                    </div>
                  </div>

                  {error && (
                    <div className="p-3 bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-900/40 rounded-xl flex items-center gap-2 text-xs text-status-danger font-bold">
                      <AlertCircle className="w-4.5 h-4.5 shrink-0" />
                      <span>{error}</span>
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={loading || !signupName.trim() || !email || !password || password.length < 6}
                    className="w-full py-4 rounded-2xl bg-brand-secondary hover:bg-brand-secondary/95 text-white font-black transition flex items-center justify-center gap-2 shadow-lg shadow-brand-secondary/25 disabled:opacity-50 text-sm uppercase tracking-wider cursor-pointer"
                  >
                    {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <KeyRound className="w-5 h-5" />}
                    Create Account
                  </button>
                </form>
              </motion.div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Safety / Compliance disclaimer */}
      <div className="text-center mt-6 px-4">
        <p className="text-[10px] text-gray-400 dark:text-gray-500 font-black max-w-xs mx-auto leading-normal uppercase tracking-wider">
          🌾 Connected via Firebase Secure Auth
        </p>
      </div>
    </div>
  );
};

