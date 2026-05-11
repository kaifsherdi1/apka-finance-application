import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import authApi from '../api/authApi';
import toast from 'react-hot-toast';

interface AuthContextType {
  user: any | null;
  token: string | null;
  role: string | null;
  abilities: string[];
  isAuthenticated: boolean;
  loading: boolean;
  login: (credentials: any) => Promise<boolean>;
  register: (userData: any) => Promise<boolean>;
  logout: () => Promise<void>;
  updateUserInContext: (updatedUser: any) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<any | null>(null);
  const [token, setToken] = useState<string | null>(localStorage.getItem('AuthToken'));
  const [role, setRole] = useState<string | null>(localStorage.getItem('AuthRole'));
  const [abilities, setAbilities] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('AuthAbilities');
      return saved ? JSON.parse(saved) : [];
    } catch (err) {
      console.warn("Failed to parse AuthAbilities from localStorage:", err);
      localStorage.removeItem('AuthAbilities');
      return [];
    }
  });
  const [loading, setLoading] = useState<boolean>(true);

  // Sync session on mount
  useEffect(() => {
    const checkSession = async () => {
      if (token) {
        try {
          const response = await authApi.me();
          if (response.success) {
            setUser(response.data.user);
            setRole(response.data.user.role);
            setAbilities(response.data.abilities);
            
            localStorage.setItem('AuthUser', JSON.stringify(response.data.user));
            localStorage.setItem('AuthRole', response.data.user.role);
            localStorage.setItem('AuthAbilities', JSON.stringify(response.data.abilities));
          }
        } catch (error) {
          console.error("Session verification failed:", error);
          handleLogoutCleanup();
        } finally {
          setLoading(false);
        }
      } else {
        setLoading(false);
      }
    };

    checkSession();
  }, [token]);

  const login = async (credentials: any): Promise<boolean> => {
    setLoading(true);
    try {
      const res = await authApi.login(credentials);
      if (res.success) {
        const { user: loggedInUser, token: authToken, role: userRole, abilities: userAbilities } = res.data;
        
        setUser(loggedInUser);
        setToken(authToken);
        setRole(userRole);
        setAbilities(userAbilities);

        localStorage.setItem('AuthToken', authToken);
        localStorage.setItem('AuthUser', JSON.stringify(loggedInUser));
        localStorage.setItem('AuthRole', userRole);
        localStorage.setItem('AuthAbilities', JSON.stringify(userAbilities));

        toast.success(res.message || 'Logged in successfully!');
        return true;
      }
      return false;
    } catch (err: any) {
      const errMsg = err.response?.data?.message || 'Login failed. Please check your credentials.';
      toast.error(errMsg);
      return false;
    } finally {
      setLoading(false);
    }
  };

  const register = async (userData: any): Promise<boolean> => {
    setLoading(true);
    try {
      const res = await authApi.register(userData);
      if (res.success) {
        const { user: registeredUser, token: authToken, role: userRole, abilities: userAbilities } = res.data;

        setUser(registeredUser);
        setToken(authToken);
        setRole(userRole);
        setAbilities(userAbilities);

        localStorage.setItem('AuthToken', authToken);
        localStorage.setItem('AuthUser', JSON.stringify(registeredUser));
        localStorage.setItem('AuthRole', userRole);
        localStorage.setItem('AuthAbilities', JSON.stringify(userAbilities));

        toast.success(res.message || 'Registration successful!');
        return true;
      }
      return false;
    } catch (err: any) {
      const errMsg = err.response?.data?.message || 'Registration failed.';
      const errors = err.response?.data?.errors;
      if (errors) {
        Object.keys(errors).forEach((key) => {
          toast.error(`${key}: ${errors[key][0]}`);
        });
      } else {
        toast.error(errMsg);
      }
      return false;
    } finally {
      setLoading(false);
    }
  };

  const logout = async (): Promise<void> => {
    try {
      await authApi.logout();
    } catch (err) {
      console.warn("Logout endpoint call failed:", err);
    } finally {
      handleLogoutCleanup();
      toast.success('Logged out successfully.');
    }
  };

  const updateUserInContext = (updatedUser: any) => {
    setUser(updatedUser);
    localStorage.setItem('AuthUser', JSON.stringify(updatedUser));
  };

  const handleLogoutCleanup = () => {
    setUser(null);
    setToken(null);
    setRole(null);
    setAbilities([]);
    
    localStorage.removeItem('AuthToken');
    localStorage.removeItem('AuthUser');
    localStorage.removeItem('AuthRole');
    localStorage.removeItem('AuthAbilities');
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        role,
        abilities,
        isAuthenticated: !!token,
        loading,
        login,
        register,
        logout,
        updateUserInContext,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
