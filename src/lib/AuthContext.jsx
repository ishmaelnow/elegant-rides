import React, { createContext, useState, useContext, useEffect } from "react";
import { supabase } from "@/lib/supabase";

const AuthContext = createContext();

async function fetchProfile(userId, userEmail) {
  try {
    const { data } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", userId)
      .maybeSingle();

    if (!data) {
      return { id: userId, email: userEmail, role: "rider", fullName: "" };
    }
    return {
      id: userId,
      email: data.email || userEmail,
      fullName: data.full_name,
      role: data.role,
      phone: data.phone,
      homeAddress: data.home_address,
      workAddress: data.work_address,
      rating: data.rating,
      totalRatings: data.total_ratings,
    };
  } catch {
    return { id: userId, email: userEmail, role: "rider", fullName: "" };
  }
}

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoadingAuth, setIsLoadingAuth] = useState(true);

  useEffect(() => {
    let cleared = false;

    const clearLoading = () => {
      if (!cleared) {
        cleared = true;
        setIsLoadingAuth(false);
      }
    };

    // Fast path: read session from localStorage — no network call, instant in all browsers
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user) {
        setIsAuthenticated(true);
        // Profile fetch runs in the background — doesn't block the spinner
        fetchProfile(session.user.id, session.user.email).then(setUser);
      }
      clearLoading();
    }).catch(clearLoading);

    // Subscribe to sign-in / sign-out / token refresh events
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === "SIGNED_IN" && session?.user) {
        setIsAuthenticated(true);
        fetchProfile(session.user.id, session.user.email).then(setUser);
      } else if (event === "SIGNED_OUT") {
        setUser(null);
        setIsAuthenticated(false);
      } else if (event === "TOKEN_REFRESHED" && session?.user) {
        // Keep user data current after refresh
        fetchProfile(session.user.id, session.user.email).then(setUser);
      }
      clearLoading();
    });

    // Hard failsafe — never spin forever
    const failsafe = setTimeout(clearLoading, 5000);

    return () => {
      subscription.unsubscribe();
      clearTimeout(failsafe);
    };
  }, []);

  const logout = async () => {
    await supabase.auth.signOut();
  };

  const refreshUser = async () => {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session?.user) return null;
    const profile = await fetchProfile(session.user.id, session.user.email);
    setUser(profile);
    return profile;
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated,
        isLoadingAuth,
        isLoadingPublicSettings: false,
        authError: null,
        appPublicSettings: null,
        logout,
        navigateToLogin: () => { window.location.href = "/Login"; },
        checkAppState: refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within an AuthProvider");
  return context;
};
