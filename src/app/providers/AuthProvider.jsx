import { useCallback, useEffect, useMemo, useState } from 'react';
import { AuthContext } from '../../context/AuthContext';
import { authService } from '../../features/auth/services/authService';
import { supabase, supabaseConfigured, setAuthPersistence } from '../../services/supabase';

function combineUser(authUser, profile) {
  if (!authUser || !profile || !profile.is_active) return null;
  return {
    id: authUser.id,
    email: authUser.email,
    name: profile.full_name,
    role: profile.role,
    isActive: profile.is_active,
  };
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(supabaseConfigured);
  const [error, setError] = useState('');

  const loadUser = useCallback(async (authUser) => {
    if (!authUser) {
      setUser(null);
      setError('');
      return null;
    }

    const profile = await authService.getProfile(authUser.id);
    if (!profile) {
      setUser(null);
      setError('Tài khoản chưa có hồ sơ phân quyền. Hãy chạy script Supabase roles_and_policies.sql rồi đăng nhập lại.');
      return null;
    }

    const nextUser = combineUser(authUser, profile);
    if (!nextUser) {
      setUser(null);
      setError('Tài khoản đã bị tạm ngưng. Hãy liên hệ quản trị viên.');
      return null;
    }

    setUser(nextUser);
    setError('');
    return nextUser;
  }, []);

  useEffect(() => {
    if (!supabase) {
      setLoading(false);
      setError('Chưa cấu hình Supabase. Thêm URL và publishable key vào .env.local.');
      return undefined;
    }

    let mounted = true;
    const syncSession = async (session) => {
      try {
        await loadUser(session?.user || null);
      } catch (authError) {
        if (mounted) {
          setUser(null);
          setError(authError.message || 'Không tải được hồ sơ tài khoản.');
        }
      } finally {
        if (mounted) setLoading(false);
      }
    };

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      queueMicrotask(() => { if (mounted) void syncSession(session); });
    });
    supabase.auth.getSession().then(({ data, error: sessionError }) => {
      if (sessionError) throw sessionError;
      return syncSession(data.session);
    }).catch((sessionError) => {
      if (mounted) {
        setError(sessionError.message || 'Không tải được phiên đăng nhập.');
        setLoading(false);
      }
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, [loadUser]);

  const login = useCallback(async (email, password, options = {}) => {
    setError('');
    setAuthPersistence(options.rememberMe !== false);
    const { user: authUser } = await authService.login(email, password);
    const profileUser = await loadUser(authUser);
    if (!profileUser) throw new Error('Tài khoản không có quyền truy cập hoặc chưa được kích hoạt.');
    return profileUser;
  }, [loadUser]);

  const register = useCallback(async (email, password, metadata) => {
    setError('');
    return authService.register(email, password, {
      full_name: metadata.full_name,
      phone_number: metadata.phone_number,
    });
  }, []);

  const logout = useCallback(async () => {
    await authService.logout();
    setUser(null);
    setError('');
  }, []);

  const requestPasswordReset = useCallback(async (email) => {
    setError('');
    await authService.requestPasswordReset(email);
  }, []);

  const updatePassword = useCallback(async (newPassword) => {
    setError('');
    return authService.updatePassword(newPassword);
  }, []);

  const value = useMemo(
    () => ({ user, loading, error, login, register, logout, requestPasswordReset, updatePassword }),
    [user, loading, error, login, register, logout, requestPasswordReset, updatePassword],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
