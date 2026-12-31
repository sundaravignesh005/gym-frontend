import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export type UserRole = 'ADMIN' | 'TRAINER' | 'STAFF' | 'MEMBER';

export interface AuthUser {
  _id: string;
  userCode: string;
  name: string;
  email: string;
  phone?: string;
  role: UserRole;
  status: 'ACTIVE' | 'INACTIVE' | 'SUSPENDED';
  linkedMember?: string;
  linkedTrainer?: string;
  linkedStaff?: string;
  branch?: string;
  mustChangePassword?: boolean;
}

interface AuthState {
  token: string | null;
  user: AuthUser | null;
  profile: any | null;
  hydrated: boolean;
}

const STORAGE_KEY = 'smarterp_auth';

const initialState: AuthState = {
  token: null,
  user: null,
  profile: null,
  hydrated: false,
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    hydrateAuth(state) {
      if (typeof window !== 'undefined') {
        try {
          const raw = localStorage.getItem(STORAGE_KEY);
          if (raw) {
            const parsed = JSON.parse(raw);
            state.token = parsed.token || null;
            state.user = parsed.user || null;
            state.profile = parsed.profile || null;
          }
        } catch {
          localStorage.removeItem(STORAGE_KEY);
        }
      }
      state.hydrated = true;
    },
    setCredentials(
      state,
      action: PayloadAction<{ token: string; user: AuthUser; profile?: any }>
    ) {
      state.token = action.payload.token;
      state.user = action.payload.user;
      state.profile = action.payload.profile ?? null;
      state.hydrated = true;
      if (typeof window !== 'undefined') {
        localStorage.setItem(
          STORAGE_KEY,
          JSON.stringify({
            token: state.token,
            user: state.user,
            profile: state.profile,
          })
        );
      }
    },
    updateAuthProfile(
      state,
      action: PayloadAction<{ user?: AuthUser; profile?: any }>
    ) {
      if (action.payload.user) state.user = action.payload.user;
      if (action.payload.profile !== undefined) state.profile = action.payload.profile;
      if (typeof window !== 'undefined') {
        localStorage.setItem(
          STORAGE_KEY,
          JSON.stringify({
            token: state.token,
            user: state.user,
            profile: state.profile,
          })
        );
      }
    },
    logout(state) {
      state.token = null;
      state.user = null;
      state.profile = null;
      state.hydrated = true;
      if (typeof window !== 'undefined') {
        localStorage.removeItem(STORAGE_KEY);
      }
    },
  },
});

export const { hydrateAuth, setCredentials, updateAuthProfile, logout } = authSlice.actions;
export default authSlice.reducer;
