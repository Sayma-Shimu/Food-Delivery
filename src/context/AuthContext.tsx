"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { 
  onAuthStateChanged, 
  signInWithEmailAndPassword, 
  signOut as firebaseSignOut, 
  createUserWithEmailAndPassword
} from "firebase/auth";
import { auth, isFirebaseConfigured } from "@/lib/firebase";

export type Role = "CUSTOMER" | "STAFF" | "ADMIN";

export interface UserProfile {
  uid: string;
  email: string;
  name: string;
  role: Role;
  tasteProfile?: any;
}

interface AuthContextType {
  user: UserProfile | null;
  loading: boolean;
  isMock: boolean;
  login: (email: string, role?: Role) => Promise<void>;
  register: (email: string, name: string, role?: Role) => Promise<void>;
  logout: () => Promise<void>;
  updateTasteProfile: (profile: any) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [isMock] = useState(!isFirebaseConfigured);

  useEffect(() => {
    if (!isFirebaseConfigured) {
      // Mock Auth initialization from localStorage
      const savedUser = localStorage.getItem("mock_user");
      if (savedUser) {
        setUser(JSON.parse(savedUser));
      }
      setLoading(false);
      return;
    }

    // Firebase Auth listener
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        try {
          const res = await fetch(`/api/auth/profile?uid=${firebaseUser.uid}`);
          if (res.ok) {
            const profile = await res.json();
            setUser(profile);
          } else {
            // Fallback profile if PostgreSQL doesn't have it yet
            const fallbackProfile: UserProfile = {
              uid: firebaseUser.uid,
              email: firebaseUser.email || "",
              name: firebaseUser.displayName || firebaseUser.email?.split("@")[0] || "User",
              role: "CUSTOMER",
            };
            setUser(fallbackProfile);
          }
        } catch (error) {
          console.error("Error fetching user profile from database:", error);
        }
      } else {
        setUser(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const login = async (email: string, selectedRole: Role = "CUSTOMER") => {
    setLoading(true);
    if (!isFirebaseConfigured) {
      // Mock login session
      const mockProfile: UserProfile = {
        uid: `mock-uid-${selectedRole.toLowerCase()}`,
        email,
        name: email.split("@")[0],
        role: selectedRole,
        tasteProfile: { diet: "None", mood: "Happy", flavor: "Sweet" }
      };
      setUser(mockProfile);
      localStorage.setItem("mock_user", JSON.stringify(mockProfile));
      setLoading(false);
      return;
    }

    try {
      await signInWithEmailAndPassword(auth, email, "password123");
    } catch (error: any) {
      setLoading(false);
      throw new Error(error.message || "Failed to log in.");
    }
  };

  const register = async (email: string, name: string, selectedRole: Role = "CUSTOMER") => {
    setLoading(true);
    if (!isFirebaseConfigured) {
      // Mock registration
      const mockProfile: UserProfile = {
        uid: `mock-uid-${selectedRole.toLowerCase()}-${Date.now()}`,
        email,
        name,
        role: selectedRole,
        tasteProfile: { diet: "None", mood: "Happy", flavor: "Sweet" }
      };
      setUser(mockProfile);
      localStorage.setItem("mock_user", JSON.stringify(mockProfile));
      setLoading(false);
      return;
    }

    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, "password123");
      const firebaseUser = userCredential.user;
      
      const profileData = {
        uid: firebaseUser.uid,
        email,
        name,
        role: selectedRole,
      };

      // Save user profile in PostgreSQL database via API
      await fetch("/api/auth/profile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(profileData),
      });

      setUser(profileData);
    } catch (error: any) {
      setLoading(false);
      throw new Error(error.message || "Failed to register.");
    }
  };

  const logout = async () => {
    setLoading(true);
    if (!isFirebaseConfigured) {
      setUser(null);
      localStorage.removeItem("mock_user");
      setLoading(false);
      return;
    }

    try {
      await firebaseSignOut(auth);
      setUser(null);
    } catch (error: any) {
      console.error("Sign out failed:", error);
    } finally {
      setLoading(false);
    }
  };

  const updateTasteProfile = async (profile: any) => {
    if (!user) return;
    const updatedUser = { ...user, tasteProfile: profile };
    setUser(updatedUser);

    if (!isFirebaseConfigured) {
      localStorage.setItem("mock_user", JSON.stringify(updatedUser));
      return;
    }

    try {
      await fetch("/api/auth/profile/taste", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ uid: user.uid, tasteProfile: profile }),
      });
    } catch (error) {
      console.error("Failed to update taste profile in DB:", error);
    }
  };

  return (
    <AuthContext.Provider value={{ user, loading, isMock, login, register, logout, updateTasteProfile }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
