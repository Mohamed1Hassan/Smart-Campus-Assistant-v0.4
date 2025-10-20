/**
 * Authentication Context
 * Global authentication state management with React Context
 */

import React, { createContext, useContext, useReducer, useEffect, ReactNode } from 'react';
import { apiClient, TokenManager } from '../services/api';

// User Types
export interface User {
  id: string;
  universityId: string;
  email: string;
  role: 'student' | 'professor' | 'admin';
  firstName: string;
  lastName: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

// Auth State Types
export interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
  isInitialized: boolean;
}

// Auth Action Types
export type AuthAction =
  | { type: 'AUTH_START' }
  | { type: 'AUTH_SUCCESS'; payload: { user: User; accessToken: string; refreshToken: string; expiresIn: number } }
  | { type: 'AUTH_FAILURE'; payload: string }
  | { type: 'AUTH_LOGOUT' }
  | { type: 'AUTH_CLEAR_ERROR' }
  | { type: 'AUTH_INITIALIZED' }
  | { type: 'AUTH_UPDATE_USER'; payload: User };

// Auth Context Type
export interface AuthContextType extends AuthState {
  login: (universityId: string, password: string) => Promise<void>;
  register: (userData: RegisterData) => Promise<void>;
  logout: () => Promise<void>;
  refreshToken: () => Promise<void>;
  updateUser: (userData: Partial<User>) => Promise<void>;
  clearError: () => void;
  checkAuthStatus: () => Promise<void>;
}

// Register Data Type
export interface RegisterData {
  universityId: string;
  email: string;
  password: string;
  role: 'student' | 'professor' | 'admin';
  firstName: string;
  lastName: string;
}

// Initial State
const initialState: AuthState = {
  user: null,
  isAuthenticated: false,
  isLoading: false,
  error: null,
  isInitialized: false,
};

// Auth Reducer
function authReducer(state: AuthState, action: AuthAction): AuthState {
  switch (action.type) {
    case 'AUTH_START':
      return {
        ...state,
        isLoading: true,
        error: null,
      };
    
    case 'AUTH_SUCCESS':
      return {
        ...state,
        user: action.payload.user,
        isAuthenticated: true,
        isLoading: false,
        error: null,
        isInitialized: true,
      };
    
    case 'AUTH_FAILURE':
      return {
        ...state,
        user: null,
        isAuthenticated: false,
        isLoading: false,
        error: action.payload,
        isInitialized: true,
      };
    
    case 'AUTH_LOGOUT':
      return {
        ...state,
        user: null,
        isAuthenticated: false,
        isLoading: false,
        error: null,
        isInitialized: true,
      };
    
    case 'AUTH_CLEAR_ERROR':
      return {
        ...state,
        error: null,
      };
    
    case 'AUTH_INITIALIZED':
      return {
        ...state,
        isInitialized: true,
      };
    
    case 'AUTH_UPDATE_USER':
      return {
        ...state,
        user: action.payload,
      };
    
    default:
      return state;
  }
}

// Create Context
const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Auth Provider Props
interface AuthProviderProps {
  children: ReactNode;
}

// Auth Provider Component
export function AuthProvider({ children }: AuthProviderProps) {
  const [state, dispatch] = useReducer(authReducer, initialState);

  // Initialize auth status on mount
  useEffect(() => {
    initializeAuth();
  }, []);

  // Listen for auth logout events
  useEffect(() => {
    const handleAuthLogout = () => {
      dispatch({ type: 'AUTH_LOGOUT' });
    };

    window.addEventListener('auth:logout', handleAuthLogout);
    return () => window.removeEventListener('auth:logout', handleAuthLogout);
  }, []);

  // Initialize authentication status
  const initializeAuth = async () => {
    try {
      const token = TokenManager.getAccessToken();
      
      if (!token || !TokenManager.isTokenValid()) {
        dispatch({ type: 'AUTH_INITIALIZED' });
        return;
      }

      // Verify token with server
      const response = await apiClient.get('/api/auth/me');
      
      if (response.success && response.data?.user) {
        dispatch({
          type: 'AUTH_SUCCESS',
          payload: {
            user: response.data.user,
            accessToken: token,
            refreshToken: TokenManager.getRefreshToken() || '',
            expiresIn: 900 // 15 minutes default
          }
        });
      } else {
        TokenManager.clearTokens();
        dispatch({ type: 'AUTH_INITIALIZED' });
      }
    } catch (error) {
      console.error('Auth initialization error:', error);
      TokenManager.clearTokens();
      dispatch({ type: 'AUTH_INITIALIZED' });
    }
  };

  // Login function
  const login = async (universityId: string, password: string): Promise<void> => {
    try {
      dispatch({ type: 'AUTH_START' });

      const response = await apiClient.post('/api/auth/login', {
        universityId,
        password,
      });

      if (response.success && response.data) {
        const { user, accessToken, refreshToken, expiresIn } = response.data;
        
        // Store tokens
        TokenManager.setTokens(accessToken, refreshToken, expiresIn);
        
        dispatch({
          type: 'AUTH_SUCCESS',
          payload: { user, accessToken, refreshToken, expiresIn }
        });
      } else {
        throw new Error(response.message || 'Login failed');
      }
    } catch (error: any) {
      const errorMessage = error.message || 'Login failed. Please check your credentials.';
      dispatch({ type: 'AUTH_FAILURE', payload: errorMessage });
      throw error;
    }
  };

  // Register function
  const register = async (userData: RegisterData): Promise<void> => {
    try {
      dispatch({ type: 'AUTH_START' });

      const response = await apiClient.post('/api/auth/register', userData);

      if (response.success && response.data) {
        const { user, accessToken, refreshToken, expiresIn } = response.data;
        
        // Store tokens
        TokenManager.setTokens(accessToken, refreshToken, expiresIn);
        
        dispatch({
          type: 'AUTH_SUCCESS',
          payload: { user, accessToken, refreshToken, expiresIn }
        });
      } else {
        throw new Error(response.message || 'Registration failed');
      }
    } catch (error: any) {
      const errorMessage = error.message || 'Registration failed. Please try again.';
      dispatch({ type: 'AUTH_FAILURE', payload: errorMessage });
      throw error;
    }
  };

  // Logout function
  const logout = async (): Promise<void> => {
    try {
      const refreshToken = TokenManager.getRefreshToken();
      
      if (refreshToken) {
        await apiClient.post('/api/auth/logout', { refreshToken });
      }
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      // Clear tokens and state regardless of API call success
      TokenManager.clearTokens();
      dispatch({ type: 'AUTH_LOGOUT' });
    }
  };

  // Refresh token function
  const refreshToken = async (): Promise<void> => {
    try {
      const refreshToken = TokenManager.getRefreshToken();
      
      if (!refreshToken) {
        throw new Error('No refresh token available');
      }

      const response = await apiClient.post('/api/auth/refresh', {
        refreshToken
      });

      if (response.success && response.data) {
        const { user, accessToken, refreshToken: newRefreshToken, expiresIn } = response.data;
        
        // Store new tokens
        TokenManager.setTokens(accessToken, newRefreshToken, expiresIn);
        
        dispatch({
          type: 'AUTH_SUCCESS',
          payload: { user, accessToken, refreshToken: newRefreshToken, expiresIn }
        });
      } else {
        throw new Error('Token refresh failed');
      }
    } catch (error) {
      console.error('Token refresh error:', error);
      TokenManager.clearTokens();
      dispatch({ type: 'AUTH_LOGOUT' });
      throw error;
    }
  };

  // Update user function
  const updateUser = async (userData: Partial<User>): Promise<void> => {
    try {
      const response = await apiClient.put('/api/auth/profile', userData);

      if (response.success && response.data?.user) {
        dispatch({ type: 'AUTH_UPDATE_USER', payload: response.data.user });
      } else {
        throw new Error(response.message || 'Profile update failed');
      }
    } catch (error: any) {
      const errorMessage = error.message || 'Profile update failed. Please try again.';
      dispatch({ type: 'AUTH_FAILURE', payload: errorMessage });
      throw error;
    }
  };

  // Clear error function
  const clearError = (): void => {
    dispatch({ type: 'AUTH_CLEAR_ERROR' });
  };

  // Check auth status function
  const checkAuthStatus = async (): Promise<void> => {
    await initializeAuth();
  };

  // Context value
  const contextValue: AuthContextType = {
    ...state,
    login,
    register,
    logout,
    refreshToken,
    updateUser,
    clearError,
    checkAuthStatus,
  };

  return (
    <AuthContext.Provider value={contextValue}>
      {children}
    </AuthContext.Provider>
  );
}

// Custom hook to use auth context
export function useAuth(): AuthContextType {
  const context = useContext(AuthContext);
  
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  
  return context;
}

// Higher-order component for protected routes
export function withAuth<P extends object>(
  Component: React.ComponentType<P>,
  requiredRole?: 'student' | 'professor' | 'admin'
) {
  return function AuthenticatedComponent(props: P) {
    const { isAuthenticated, user, isLoading } = useAuth();

    if (isLoading) {
      return (
        <div className="flex items-center justify-center min-h-screen">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
        </div>
      );
    }

    if (!isAuthenticated) {
      return (
        <div className="flex items-center justify-center min-h-screen">
          <div className="text-center">
            <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-4">
              Authentication Required
            </h2>
            <p className="text-gray-600 dark:text-gray-400">
              Please log in to access this page.
            </p>
          </div>
        </div>
      );
    }

    if (requiredRole && user?.role !== requiredRole) {
      return (
        <div className="flex items-center justify-center min-h-screen">
          <div className="text-center">
            <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-4">
              Access Denied
            </h2>
            <p className="text-gray-600 dark:text-gray-400">
              You don't have permission to access this page.
            </p>
          </div>
        </div>
      );
    }

    return <Component {...props} />;
  };
}

export default AuthContext;
