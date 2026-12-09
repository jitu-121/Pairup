import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { api } from "../lib/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [pendingRequestsCount, setPendingRequestsCount] = useState(0);
  const [justSignedUp, setJustSignedUp] = useState(false);

  const refreshRequestsCount = useCallback(async () => {
    try {
      const res = await api.getRequestsReceived();
      setPendingRequestsCount(Array.isArray(res?.data) ? res.data.length : 0);
    } catch {
      setPendingRequestsCount(0);
    }
  }, []);

  const fetchSession = useCallback(async () => {
    try {
      const res = await api.getProfile();
      const profile = res?.data || res;
      if (profile && typeof profile === "object") {
        setUser(profile);
        await refreshRequestsCount();
      } else {
        setUser(null);
      }
    } catch {
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, [refreshRequestsCount]);

  useEffect(() => {
    fetchSession();
  }, [fetchSession]);

  const login = async (credentials) => {
    const res = await api.login(credentials);
    const loggedUser = res?.data || res;
    setJustSignedUp(false);
    setUser(loggedUser);
    await refreshRequestsCount();
    return loggedUser;
  };

  const signup = async (payload) => {
    const res = await api.signup(payload);
    const createdUser = res?.data || res;
    setJustSignedUp(true);
    setUser(createdUser);
    setPendingRequestsCount(0);
    return createdUser;
  };

  const logout = async () => {
    await api.logout();
    setJustSignedUp(false);
    setUser(null);
    setPendingRequestsCount(0);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        setUser,
        loading,
        justSignedUp,
        setJustSignedUp,
        pendingRequestsCount,
        setPendingRequestsCount,
        refreshRequestsCount,
        login,
        signup,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
