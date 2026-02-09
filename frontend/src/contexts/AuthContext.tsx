import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import api from '@/lib/api';

interface User {
  username: string;
  email?: string;
  sede_nome?: string;
  role?: 'ADMIN' | 'DRIVER';
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<{ error: any }>;
  signUp: (email: string, password: string) => Promise<{ error: any }>;
  signOut: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkAuth = async () => {
      const token = localStorage.getItem('token');
      if (token) {
        try {
          const response = await api.get('/users/me/');
          setUser(response.data);
        } catch (error) {
          console.error('Failed to fetch user profile:', error);
          // If token is invalid, maybe sign out? For now just keep token logic or clear it
          // localStorage.removeItem('token'); 
        }
      }
      setLoading(false);
    };

    checkAuth();
  }, []);

  const signIn = async (email: string, password: string) => {
    try {
      const response = await api.post('/token/', {
        username: email,
        password: password,
      });

      const { access, refresh } = response.data;
      localStorage.setItem('token', access);
      localStorage.setItem('refresh_token', refresh);
      
      // Fetch user profile after login
      try {
        const userRes = await api.get('/users/me/');
        setUser(userRes.data);
      } catch (err) {
        console.error('Error fetching user profile after login:', err);
        setUser({ username: email }); // Fallback
      }

      return { error: null };
    } catch (err: any) {
      console.error('Login error:', err);
      // Retorna erro formatado para o componente
      return { 
        error: { 
          message: err.response?.data?.detail || 'Falha na autenticação' 
        } 
      };
    }
  };

  const signUp = async (_email: string, _password: string) => {
    // Placeholder para futuro registro
    return { error: { message: 'Registro ainda não implementado.' } };
  };

  const signOut = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('refresh_token');
    setUser(null);
    window.location.href = '/login';
  };

  return (
    <AuthContext.Provider value={{ user, loading, signIn, signUp, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
