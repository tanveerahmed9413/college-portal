import {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";
import { TOKEN_KEY } from "../../shared/services/axios";
import { getMe } from "./services/auth.api";

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(!!localStorage.getItem(TOKEN_KEY));

  const refresh = useCallback(async () => {
    const res = await getMe();
    setUser(res.user);
    return res.user;
  }, []);

  useEffect(() => {
    if (!localStorage.getItem(TOKEN_KEY)) {
      setLoading(false);
      return;
    }
    refresh()
      .catch(() => localStorage.removeItem(TOKEN_KEY))
      .finally(() => setLoading(false));
  }, [refresh]);

  const value = useMemo(
    () => ({ user, setUser, loading, setLoading, refresh }),
    [user, loading, refresh],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
