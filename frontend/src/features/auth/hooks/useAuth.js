import { useCallback, useContext } from "react";
import { AuthContext } from "../auth.context";
import { TOKEN_KEY } from "../../../shared/services/axios";
import { loginRequest } from "../services/auth.api";

export function useAuth() {
  const { user, setUser, loading, setLoading, refresh } = useContext(AuthContext);

  const login = async (email, password) => {
    const res = await loginRequest({ email, password });
    localStorage.setItem(TOKEN_KEY, res.token);
    setUser(res.user);
    return res.user;
  };

  const logout = () => {
    localStorage.removeItem(TOKEN_KEY);
    setUser(null);
  };

  const can = useCallback(
    (permission) =>
      !!user &&
      (user.permissions.includes("*") || user.permissions.includes(permission)),
    [user],
  );

  return {
    user,
    loading,
    login,
    logout,
    refresh,
    can,
  };
}
