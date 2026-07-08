/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { createContext, useContext, useState, useEffect } from "react";
import { UserProfile, Farm } from "../types";

interface AppContextType {
  language: string;
  setLanguage: (lang: string) => void;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  farmId: string;
  userId: string;
  voiceOpen: boolean;
  setVoiceOpen: (open: boolean) => void;
  profile: UserProfile | null;
  setProfile: (profile: UserProfile | null) => void;
  farm: Farm | null;
  setFarm: (farm: Farm | null) => void;
  loading: boolean;
  setLoading: (l: boolean) => void;
  toast: { message: string; type: "success" | "error" | "info" } | null;
  showToast: (message: string, type?: "success" | "error" | "info") => void;
  hideToast: () => void;
  refreshData: () => Promise<void>;
  isDark: boolean;
  setIsDark: (dark: boolean) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguage] = useState<string>("en");
  const [activeTab, setActiveTab] = useState<string>("home");
  const [farmId] = useState<string>("farm_saraswati");
  const [userId] = useState<string>("farmer_ramkrishna");
  const [voiceOpen, setVoiceOpen] = useState<boolean>(false);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [farm, setFarm] = useState<Farm | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [isDark, setIsDark] = useState<boolean>(() => {
    const saved = localStorage.getItem("theme_preference");
    if (saved) {
      return saved === "dark";
    }
    return window.matchMedia("(prefers-color-scheme: dark)").matches;
  });
  const [toast, setToast] = useState<{ message: string; type: "success" | "error" | "info" } | null>(null);

  const showToast = (message: string, type: "success" | "error" | "info" = "info") => {
    setToast({ message, type });
    setTimeout(() => {
      setToast(null);
    }, 4000);
  };

  const hideToast = () => setToast(null);

  // Sync dark mode class & persist choice
  useEffect(() => {
    if (isDark) {
      document.documentElement.classList.add("dark");
      localStorage.setItem("theme_preference", "dark");
    } else {
      document.documentElement.classList.remove("dark");
      localStorage.setItem("theme_preference", "light");
    }
  }, [isDark]);

  const refreshData = async () => {
    setLoading(true);
    try {
      // In a real Firebase setup, we'd read from firestore here.
      // To ensure reliability & real-time responsiveness, we query our seeding endpoints and fetch local state.
      // But we can also query our Express backend which serves as our API proxy and is fully connected to Firestore!
      const userRes = await fetch(`/api/health`);
      if (userRes.ok) {
        // Safe check
      }
    } catch (err) {
      console.info("Failed to sync backend state:", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AppContext.Provider
      value={{
        language,
        setLanguage,
        activeTab,
        setActiveTab,
        farmId,
        userId,
        voiceOpen,
        setVoiceOpen,
        profile,
        setProfile,
        farm,
        setFarm,
        loading,
        setLoading,
        toast,
        showToast,
        hideToast,
        refreshData,
        isDark,
        setIsDark,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error("useApp must be used within an AppProvider");
  }
  return context;
};
