import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  mobile: string;
  role: string;
  userType: 'admin' | 'agent';
  isInitialAdmin?: boolean;
  permissions?: {
    canViewAllLeads?: boolean;
    canManageMeasurements?: boolean;
    canHandleLiveChat?: boolean;
  };
}

interface AuthState {
  token: string | null;
  user: AuthUser | null;
}

const STORAGE_KEY = 'kc_auth';

function loadInitialAuth(): AuthState {
  if (typeof window === 'undefined') return { token: null, user: null };
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { token: null, user: null };
    const parsed = JSON.parse(raw);
    return {
      token: parsed?.token || null,
      user: parsed?.user || null,
    };
  } catch {
    return { token: null, user: null };
  }
}

const initialState: AuthState = loadInitialAuth();

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setCredentials(state, action: PayloadAction<{ token: string; user: AuthUser }>) {
      state.token = action.payload.token;
      state.user = action.payload.user;
      if (typeof window !== 'undefined') {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(action.payload));
      }
    },
    updateUser(state, action: PayloadAction<AuthUser>) {
      state.user = action.payload;
      if (typeof window !== 'undefined' && state.token) {
        localStorage.setItem(
          STORAGE_KEY,
          JSON.stringify({ token: state.token, user: action.payload })
        );
      }
    },
    clearCredentials(state) {
      state.token = null;
      state.user = null;
      if (typeof window !== 'undefined') {
        localStorage.removeItem(STORAGE_KEY);
      }
    },
  },
});

export const { setCredentials, updateUser, clearCredentials } = authSlice.actions;
export default authSlice.reducer;
