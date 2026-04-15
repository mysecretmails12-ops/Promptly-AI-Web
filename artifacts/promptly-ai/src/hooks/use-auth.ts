import { useState, useEffect } from "react";
import { auth, onAuthStateChanged, type User } from "@/lib/firebase";

const ADMIN_EMAIL = "invisibilmails@gmail.com";

export interface AuthState {
  user: User | null;
  loading: boolean;
  isAdmin: boolean;
}

export function useAuth(): AuthState {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setLoading(false);
    });
    return unsubscribe;
  }, []);

  const isAdmin = user?.email === ADMIN_EMAIL;

  return { user, loading, isAdmin };
}
