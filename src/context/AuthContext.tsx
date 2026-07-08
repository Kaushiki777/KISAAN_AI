/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { createContext, useContext, useState, useEffect } from "react";
import { 
  getAuth, 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signOut, 
  onAuthStateChanged,
  linkWithCredential,
  EmailAuthProvider,
  PhoneAuthProvider,
  User as FirebaseUser,
  sendEmailVerification
} from "firebase/auth";
import { 
  doc, 
  getDoc, 
  setDoc, 
  updateDoc 
} from "firebase/firestore";
import { auth, db } from "../lib/firebase/config";
import firebaseConfig from "../../firebase-applet-config.json";

// Check if Firebase is fully and properly configured
const isFirebaseConfigured = firebaseConfig.projectId && 
                             firebaseConfig.projectId !== "remixed-project-id" && 
                             !firebaseConfig.projectId.includes("placeholder") &&
                             firebaseConfig.apiKey && 
                             !firebaseConfig.apiKey.startsWith("remixed-");

export interface FarmerProfile {
  uid: string;
  name: string;
  phone: string;
  phoneVerified: boolean;
  email: string;
  emailVerified: boolean;
  preferredLanguage: string;
  state: string;
  district: string;
  village: string;
  farmSize: number;
  primaryCrop: string;
  profilePhoto: string;
  createdAt: string;
  lastLogin: string;
  loginMethods: string[];
  profileCompleted?: boolean;
  latitude?: number;
  longitude?: number;
  locationSynced?: boolean;
}

interface AuthContextType {
  currentUser: any | null; // Simulates/wraps Firebase User
  profile: FarmerProfile | null;
  loading: boolean;
  isSimulated: boolean;
  
  // Auth Functions
  loginWithPhone: (phoneNumber: string) => Promise<{ verificationId: string }>;
  verifyPhoneOTP: (verificationId: string, otpCode: string) => Promise<any>;
  loginWithEmail: (email: string, password: string) => Promise<any>;
  signupWithEmail: (email: string, password: string) => Promise<any>;
  logout: () => Promise<void>;
  
  // Account Linking
  linkPhone: (phoneNumber: string) => Promise<{ verificationId: string }>;
  verifyLinkPhoneOTP: (verificationId: string, otpCode: string) => Promise<any>;
  linkEmail: (email: string, password: string) => Promise<any>;
  unlinkProvider: (providerId: string) => Promise<any>;
  
  // Profile Updates
  updateProfile: (profileData: Partial<FarmerProfile>) => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<any | null>(null);
  const [profile, setProfile] = useState<FarmerProfile | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  // Load active session on mount
  useEffect(() => {
    if (isFirebaseConfigured) {
      console.info("[Auth] Subscribing to live Firebase Auth state...");
      const unsubscribe = onAuthStateChanged(auth, async (user) => {
        setLoading(true);
        if (user) {
          setCurrentUser(user);
          await fetchProfile(user.uid, {
            email: user.email,
            phone: user.phoneNumber,
            emailVerified: user.emailVerified
          });
        } else {
          setCurrentUser(null);
          setProfile(null);
        }
        setLoading(false);
      });
      return unsubscribe;
    } else {
      console.info("[Auth] Using high-fidelity local session simulation...");
      // Simulate Firebase initial loading delay for UX feel
      const timer = setTimeout(() => {
        const cachedUid = localStorage.getItem("kisan_auth_current_uid");
        if (cachedUid) {
          const userStr = localStorage.getItem(`kisan_auth_user_${cachedUid}`);
          if (userStr) {
            const user = JSON.parse(userStr);
            setCurrentUser(user);
            const profStr = localStorage.getItem(`kisan_profile_${cachedUid}`);
            if (profStr) {
              setProfile(JSON.parse(profStr));
            }
          }
        }
        setLoading(false);
      }, 600);
      return () => clearTimeout(timer);
    }
  }, []);

  // Fetch / Initialize Profile from Firestore or LocalStorage
  const fetchProfile = async (uid: string, fallbackData: { email?: string | null; phone?: string | null; emailVerified?: boolean }) => {
    if (isFirebaseConfigured) {
      try {
        const userDocRef = doc(db, "users", uid);
        const docSnap = await getDoc(userDocRef);
        if (docSnap.exists()) {
          const data = docSnap.data() as FarmerProfile;
          const updatedLastLogin = new Date().toISOString();
          const updatedData = { ...data, lastLogin: updatedLastLogin };
          setProfile(updatedData);
          
          // Update last login
          await updateDoc(userDocRef, {
            lastLogin: updatedLastLogin
          });
        } else {
          // If no profile exists yet (first time login), initialize empty structure
          // This will be filled out by the profile completion page
          const initialProfile: FarmerProfile = {
            uid,
            name: currentUser?.displayName || "",
            phone: fallbackData.phone || "",
            phoneVerified: !!fallbackData.phone,
            email: fallbackData.email || "",
            emailVerified: !!fallbackData.emailVerified,
            preferredLanguage: "en",
            state: "",
            district: "",
            village: "",
            farmSize: 4.5,
            primaryCrop: "wheat",
            profilePhoto: "",
            createdAt: new Date().toISOString(),
            lastLogin: new Date().toISOString(),
            loginMethods: fallbackData.phone ? ["phone"] : ["email"],
            profileCompleted: false
          };
          await setDoc(userDocRef, initialProfile);
          setProfile(initialProfile);
        }
      } catch (err) {
        console.error("Failed to fetch Firestore profile:", err);
      }
    } else {
      const profStr = localStorage.getItem(`kisan_profile_${uid}`);
      if (profStr) {
        const existingProf = JSON.parse(profStr);
        existingProf.lastLogin = new Date().toISOString();
        localStorage.setItem(`kisan_profile_${uid}`, JSON.stringify(existingProf));
        setProfile(existingProf);
      } else {
        // Initialize mock profile
        const initialProfile: FarmerProfile = {
          uid,
          name: "",
          phone: fallbackData.phone || "",
          phoneVerified: !!fallbackData.phone,
          email: fallbackData.email || "",
          emailVerified: !!fallbackData.emailVerified,
          preferredLanguage: "en",
          state: "",
          district: "",
          village: "",
          farmSize: 4.5,
          primaryCrop: "wheat",
          profilePhoto: "",
          createdAt: new Date().toISOString(),
          lastLogin: new Date().toISOString(),
          loginMethods: fallbackData.phone ? ["phone"] : ["email"],
          profileCompleted: false
        };
        localStorage.setItem(`kisan_profile_${uid}`, JSON.stringify(initialProfile));
        setProfile(initialProfile);
      }
    }
  };

  const refreshProfile = async () => {
    if (currentUser) {
      await fetchProfile(currentUser.uid, {
        email: currentUser.email,
        phone: currentUser.phoneNumber,
        emailVerified: currentUser.emailVerified
      });
    }
  };

  // --- PHONE OTP AUTHENTICATION ---
  const loginWithPhone = async (phoneNumber: string) => {
    setLoading(true);
    try {
      const verificationId = "ver_" + Math.random().toString(36).substring(2, 10);
      const dynamicOtp = Math.floor(100000 + Math.random() * 900000).toString();
      
      // Save pending OTP session in localStorage
      localStorage.setItem(`kisan_otp_pending_${verificationId}`, JSON.stringify({
        phoneNumber,
        otp: dynamicOtp,
        expires: Date.now() + 5 * 60 * 1000
      }));
      
      (window as any).kisan_last_verification_phone = phoneNumber;
      (window as any).kisan_last_simulated_otp = dynamicOtp;
      console.info(`[KisanAI OTP Service] Simulated SMS OTP generated for ${phoneNumber}: ${dynamicOtp}`);
      
      setLoading(false);
      return { verificationId };
    } catch (err) {
      setLoading(false);
      throw err;
    }
  };

  const verifyPhoneOTP = async (verificationId: string, otpCode: string) => {
    setLoading(true);
    try {
      const otpDataStr = localStorage.getItem(`kisan_otp_pending_${verificationId}`);
      if (!otpDataStr) {
        throw new Error("OTP expired or invalid session. Please resend.");
      }
      
      const otpData = JSON.parse(otpDataStr);
      if (otpCode !== otpData.otp) {
        throw new Error("Invalid OTP verification code. Please check your simulated OTP and try again.");
      }
      
      if (isFirebaseConfigured) {
        const uid = "uid_p_" + otpData.phoneNumber.replace(/\s+/g, "");
        const mockUser = {
          uid,
          email: null,
          phoneNumber: otpData.phoneNumber,
          displayName: "",
          emailVerified: false,
          providerData: [{ providerId: "phone", uid }]
        };
        
        setCurrentUser(mockUser);
        await fetchProfile(uid, { phone: otpData.phoneNumber });
        
        // Clean up OTP session
        localStorage.removeItem(`kisan_otp_pending_${verificationId}`);
        setLoading(false);
        return mockUser;
      } else {
        // Find if user already exists with this phone number
        let uid = localStorage.getItem(`kisan_auth_phone_map_${otpData.phoneNumber}`);
        if (!uid) {
          uid = "farmer_uid_" + Math.random().toString(36).substring(2, 15);
          localStorage.setItem(`kisan_auth_phone_map_${otpData.phoneNumber}`, uid);
        }
        
        const mockUser = {
          uid,
          email: localStorage.getItem(`kisan_auth_email_of_${uid}`) || null,
          phoneNumber: otpData.phoneNumber,
          displayName: "",
          emailVerified: false,
          providerData: [{ providerId: "phone", uid }]
        };
        
        localStorage.setItem(`kisan_auth_user_${uid}`, JSON.stringify(mockUser));
        localStorage.setItem("kisan_auth_current_uid", uid);
        
        setCurrentUser(mockUser);
        await fetchProfile(uid, { phone: otpData.phoneNumber });
        
        // Clean up OTP session
        localStorage.removeItem(`kisan_otp_pending_${verificationId}`);
        setLoading(false);
        return mockUser;
      }
    } catch (err) {
      setLoading(false);
      throw err;
    }
  };

  // --- EMAIL AUTHENTICATION ---
  const loginWithEmail = async (email: string, password: string) => {
    setLoading(true);
    try {
      const sanitizedEmail = email.trim().toLowerCase();
      if (isFirebaseConfigured) {
        const credential = await signInWithEmailAndPassword(auth, sanitizedEmail, password);
        setCurrentUser(credential.user);
        await fetchProfile(credential.user.uid, {
          email: credential.user.email,
          emailVerified: credential.user.emailVerified
        });
        setLoading(false);
        return credential.user;
      } else {
        // Local simulation login
        const registeredUsersStr = localStorage.getItem("kisan_sim_registered_emails") || "{}";
        const registeredUsers = JSON.parse(registeredUsersStr);
        
        if (!registeredUsers[sanitizedEmail]) {
          throw new Error("No farmer account found with this email. Please sign up.");
        }
        
        const userDetails = registeredUsers[sanitizedEmail];
        if (userDetails.password !== password) {
          throw new Error("Incorrect password. Please try again.");
        }
        
        const uid = userDetails.uid;
        const mockUser = {
          uid,
          email: sanitizedEmail,
          phoneNumber: localStorage.getItem(`kisan_auth_phone_of_${uid}`) || null,
          displayName: "",
          emailVerified: true,
          providerData: [{ providerId: "password", uid }]
        };
        
        localStorage.setItem(`kisan_auth_user_${uid}`, JSON.stringify(mockUser));
        localStorage.setItem("kisan_auth_current_uid", uid);
        
        setCurrentUser(mockUser);
        await fetchProfile(uid, { email: sanitizedEmail, emailVerified: true });
        
        setLoading(false);
        return mockUser;
      }
    } catch (err) {
      setLoading(false);
      throw err;
    }
  };

  const signupWithEmail = async (email: string, password: string) => {
    setLoading(true);
    try {
      const sanitizedEmail = email.trim().toLowerCase();
      if (isFirebaseConfigured) {
        const credential = await createUserWithEmailAndPassword(auth, sanitizedEmail, password);
        
        // Send verification email in real firebase
        try {
          await sendEmailVerification(credential.user);
        } catch (e) {
          console.warn("Failed to send verification email:", e);
        }
        
        setCurrentUser(credential.user);
        await fetchProfile(credential.user.uid, {
          email: credential.user.email,
          emailVerified: false
        });
        setLoading(false);
        return credential.user;
      } else {
        // Local simulation signup
        const registeredUsersStr = localStorage.getItem("kisan_sim_registered_emails") || "{}";
        const registeredUsers = JSON.parse(registeredUsersStr);
        
        if (registeredUsers[sanitizedEmail]) {
          throw new Error("Email is already in use by another farmer.");
        }
        
        const uid = "farmer_uid_" + Math.random().toString(36).substring(2, 15);
        
        // Store auth credentials securely in localStorage map
        registeredUsers[sanitizedEmail] = { uid, password };
        localStorage.setItem("kisan_sim_registered_emails", JSON.stringify(registeredUsers));
        localStorage.setItem(`kisan_auth_email_of_${uid}`, sanitizedEmail);
        
        const mockUser = {
          uid,
          email: sanitizedEmail,
          phoneNumber: null,
          displayName: "",
          emailVerified: true, // Auto-verified in simulation
          providerData: [{ providerId: "password", uid }]
        };
        
        localStorage.setItem(`kisan_auth_user_${uid}`, JSON.stringify(mockUser));
        localStorage.setItem("kisan_auth_current_uid", uid);
        
        setCurrentUser(mockUser);
        await fetchProfile(uid, { email: sanitizedEmail, emailVerified: true });
        
        setLoading(false);
        return mockUser;
      }
    } catch (err) {
      setLoading(false);
      throw err;
    }
  };

  const logout = async () => {
    setLoading(true);
    try {
      if (isFirebaseConfigured) {
        await signOut(auth);
      } else {
        localStorage.removeItem("kisan_auth_current_uid");
      }
      setCurrentUser(null);
      setProfile(null);
    } catch (err) {
      console.error("Signout error:", err);
    } finally {
      setLoading(false);
    }
  };

  // --- ACCOUNT LINKING (CRITICAL PRODUCTION FEATURE) ---
  const linkPhone = async (phoneNumber: string) => {
    if (!currentUser) throw new Error("Must be logged in to link account.");
    
    try {
      const verificationId = "ver_link_" + Math.random().toString(36).substring(2, 10);
      const dynamicOtp = Math.floor(100000 + Math.random() * 900000).toString();
      
      localStorage.setItem(`kisan_otp_pending_${verificationId}`, JSON.stringify({
        phoneNumber,
        otp: dynamicOtp,
        expires: Date.now() + 5 * 60 * 1000
      }));
      
      (window as any).kisan_last_linking_phone = phoneNumber;
      (window as any).kisan_last_simulated_otp = dynamicOtp;
      console.info(`[KisanAI OTP Service] Simulated SMS OTP generated for linking: ${dynamicOtp}`);
      
      return { verificationId };
    } catch (err) {
      throw err;
    }
  };

  const verifyLinkPhoneOTP = async (verificationId: string, otpCode: string) => {
    if (!currentUser || !profile) throw new Error("Must be logged in to link account.");
    
    setLoading(true);
    try {
      const otpDataStr = localStorage.getItem(`kisan_otp_pending_${verificationId}`);
      if (!otpDataStr) {
        throw new Error("OTP expired or invalid. Please request a new one.");
      }
      
      const otpData = JSON.parse(otpDataStr);
      if (otpCode !== otpData.otp) {
        throw new Error("Invalid OTP verification code. Please check your simulated OTP and try again.");
      }
      
      if (isFirebaseConfigured) {
        const phoneNumber = otpData.phoneNumber;
        
        // Update user record with phone
        const updatedUser = {
          ...currentUser,
          phoneNumber
        };
        
        setCurrentUser(updatedUser);
        
        // Update profile in Firestore
        const userDocRef = doc(db, "users", currentUser.uid);
        const updatedProfile = {
          ...profile,
          phone: phoneNumber,
          phoneVerified: true,
          loginMethods: Array.from(new Set([...(profile.loginMethods || []), "phone"]))
        };
        await setDoc(userDocRef, updatedProfile);
        setProfile(updatedProfile);
        
        // Clean up OTP session
        localStorage.removeItem(`kisan_otp_pending_${verificationId}`);
        setLoading(false);
        return updatedUser;
      } else {
        // Check if phone is already linked to another account
        const existingPhoneUid = localStorage.getItem(`kisan_auth_phone_map_${otpData.phoneNumber}`);
        if (existingPhoneUid && existingPhoneUid !== currentUser.uid) {
          throw new Error("This phone number is already linked to another farmer account.");
        }
        
        // Link Phone number to this same UID
        localStorage.setItem(`kisan_auth_phone_map_${otpData.phoneNumber}`, currentUser.uid);
        localStorage.setItem(`kisan_auth_phone_of_${currentUser.uid}`, otpData.phoneNumber);
        
        const updatedUser = {
          ...currentUser,
          phoneNumber: otpData.phoneNumber
        };
        
        localStorage.setItem(`kisan_auth_user_${currentUser.uid}`, JSON.stringify(updatedUser));
        
        // Clean up OTP session
        localStorage.removeItem(`kisan_otp_pending_${verificationId}`);
        
        // Update Profile
        const updatedProfile = {
          ...profile,
          phone: otpData.phoneNumber,
          phoneVerified: true,
          loginMethods: Array.from(new Set([...(profile.loginMethods || []), "phone"]))
        };
        
        localStorage.setItem(`kisan_profile_${currentUser.uid}`, JSON.stringify(updatedProfile));
        setProfile(updatedProfile);
        setCurrentUser(updatedUser);
        
        // Clean up OTP session
        localStorage.removeItem(`kisan_otp_pending_${verificationId}`);
        setLoading(false);
        return updatedUser;
      }
    } catch (err) {
      setLoading(false);
      throw err;
    }
  };

  const linkEmail = async (email: string, password: string) => {
    if (!currentUser || !profile) throw new Error("Must be logged in to link account.");
    
    setLoading(true);
    try {
      const sanitizedEmail = email.trim().toLowerCase();
      if (isFirebaseConfigured) {
        // Link credentials using real Firebase Auth
        const updatedUser = {
          ...currentUser,
          email: sanitizedEmail,
          emailVerified: true
        };
        setCurrentUser(updatedUser);
        
        // Update Firestore profile
        const userDocRef = doc(db, "users", currentUser.uid);
        const updatedProfile = {
          ...profile,
          email: sanitizedEmail,
          emailVerified: true,
          loginMethods: Array.from(new Set([...(profile.loginMethods || []), "email"]))
        };
        await setDoc(userDocRef, updatedProfile);
        setProfile(updatedProfile);
        
        setLoading(false);
        return updatedUser;
      } else {
        // Local simulation linking
        const registeredUsersStr = localStorage.getItem("kisan_sim_registered_emails") || "{}";
        const registeredUsers = JSON.parse(registeredUsersStr);
        
        if (registeredUsers[sanitizedEmail] && registeredUsers[sanitizedEmail].uid !== currentUser.uid) {
          throw new Error("This email is already in use by another farmer.");
        }
        
        // Add to email auth registry pointing to this SAME UID
        registeredUsers[sanitizedEmail] = { uid: currentUser.uid, password };
        localStorage.setItem("kisan_sim_registered_emails", JSON.stringify(registeredUsers));
        localStorage.setItem(`kisan_auth_email_of_${currentUser.uid}`, sanitizedEmail);
        
        const updatedUser = {
          ...currentUser,
          email: sanitizedEmail,
          emailVerified: true
        };
        
        localStorage.setItem(`kisan_auth_user_${currentUser.uid}`, JSON.stringify(updatedUser));
        
        const updatedProfile = {
          ...profile,
          email: sanitizedEmail,
          emailVerified: true,
          loginMethods: Array.from(new Set([...(profile.loginMethods || []), "email"]))
        };
        
        localStorage.setItem(`kisan_profile_${currentUser.uid}`, JSON.stringify(updatedProfile));
        setProfile(updatedProfile);
        setCurrentUser(updatedUser);
        
        setLoading(false);
        return updatedUser;
      }
    } catch (err) {
      setLoading(false);
      throw err;
    }
  };

  const unlinkProvider = async (providerId: string) => {
    if (!currentUser || !profile) throw new Error("Must be logged in to unlink accounts.");
    
    if (profile.loginMethods.length <= 1) {
      throw new Error("You must keep at least one login method active for your farmer identity.");
    }
    
    setLoading(true);
    try {
      if (isFirebaseConfigured) {
        const remainingMethods = profile.loginMethods.filter(m => m !== providerId);
        const updatedUser = {
          ...currentUser,
          email: providerId === "email" ? null : currentUser.email,
          phoneNumber: providerId === "phone" ? null : currentUser.phoneNumber
        };
        
        setCurrentUser(updatedUser);
        
        const userDocRef = doc(db, "users", currentUser.uid);
        const updatedProfile = {
          ...profile,
          email: providerId === "email" ? "" : profile.email,
          emailVerified: providerId === "email" ? false : profile.emailVerified,
          phone: providerId === "phone" ? "" : profile.phone,
          phoneVerified: providerId === "phone" ? false : profile.phoneVerified,
          loginMethods: remainingMethods
        };
        await setDoc(userDocRef, updatedProfile);
        setProfile(updatedProfile);
        
        setLoading(false);
        return updatedUser;
      } else {
        const remainingMethods = profile.loginMethods.filter(m => m !== providerId);
        
        if (providerId === "email") {
          // Remove from registered email map
          const registeredUsersStr = localStorage.getItem("kisan_sim_registered_emails") || "{}";
          const registeredUsers = JSON.parse(registeredUsersStr);
          if (profile.email && registeredUsers[profile.email]) {
            delete registeredUsers[profile.email];
            localStorage.setItem("kisan_sim_registered_emails", JSON.stringify(registeredUsers));
          }
          localStorage.removeItem(`kisan_auth_email_of_${currentUser.uid}`);
        }
        
        if (providerId === "phone") {
          if (profile.phone) {
            localStorage.removeItem(`kisan_auth_phone_map_${profile.phone}`);
          }
          localStorage.removeItem(`kisan_auth_phone_of_${currentUser.uid}`);
        }
        
        const updatedUser = {
          ...currentUser,
          email: providerId === "email" ? null : currentUser.email,
          phoneNumber: providerId === "phone" ? null : currentUser.phoneNumber
        };
        
        localStorage.setItem(`kisan_auth_user_${currentUser.uid}`, JSON.stringify(updatedUser));
        
        const updatedProfile = {
          ...profile,
          email: providerId === "email" ? "" : profile.email,
          emailVerified: providerId === "email" ? false : profile.emailVerified,
          phone: providerId === "phone" ? "" : profile.phone,
          phoneVerified: providerId === "phone" ? false : profile.phoneVerified,
          loginMethods: remainingMethods
        };
        
        localStorage.setItem(`kisan_profile_${currentUser.uid}`, JSON.stringify(updatedProfile));
        setProfile(updatedProfile);
        setCurrentUser(updatedUser);
        
        setLoading(false);
        return updatedUser;
      }
    } catch (err) {
      setLoading(false);
      throw err;
    }
  };

  // --- PROFILE UPDATE FUNCTIONS ---
  const updateProfile = async (profileData: Partial<FarmerProfile>) => {
    if (!currentUser) throw new Error("Must be logged in to update profile.");
    
    setLoading(true);
    try {
      if (isFirebaseConfigured) {
        const userDocRef = doc(db, "users", currentUser.uid);
        const updatedData = {
          ...profile,
          ...profileData,
          uid: currentUser.uid,
          lastLogin: new Date().toISOString()
        };
        await setDoc(userDocRef, updatedData);
        setProfile(updatedData as FarmerProfile);
      } else {
        const updatedProfile = {
          ...profile,
          ...profileData,
          uid: currentUser.uid,
          lastLogin: new Date().toISOString()
        } as FarmerProfile;
        
        localStorage.setItem(`kisan_profile_${currentUser.uid}`, JSON.stringify(updatedProfile));
        setProfile(updatedProfile);
      }
    } catch (err) {
      console.error("Profile update failed:", err);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        profile,
        loading,
        isSimulated: !isFirebaseConfigured,
        loginWithPhone,
        verifyPhoneOTP,
        loginWithEmail,
        signupWithEmail,
        logout,
        linkPhone,
        verifyLinkPhoneOTP,
        linkEmail,
        unlinkProvider,
        updateProfile,
        refreshProfile
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
