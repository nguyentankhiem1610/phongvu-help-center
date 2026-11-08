import { AuthContext } from '../../context/AuthContext';

export function AuthProvider({ children }) {
  // TODO: Implement auth logic
  const value = {
    user: null,
    loading: true,
    login: async () => {},
    logout: async () => {},
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

