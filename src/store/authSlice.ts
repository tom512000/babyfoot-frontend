import { createSelector, createSlice, type PayloadAction } from '@reduxjs/toolkit';
import { jwtDecode } from 'jwt-decode';

const STORAGE_KEY = 'babyfoot-token';

interface TokenPayload {
    username: string;
    roles?: string[];
    label?: string;
    exp?: number;
}

export interface Session {
    name: string;
    roles: string[];
    isMember: boolean;
    isAdmin: boolean;
    expiresAt: Date | null;
}

interface AuthState {
    token: string | null;
}

function decode(token: string): TokenPayload | null {
    try {
        return jwtDecode<TokenPayload>(token);
    } catch {
        return null;
    }
}

function isExpired(payload: TokenPayload): boolean {
    return undefined !== payload.exp && payload.exp * 1000 <= Date.now();
}

export function loadStoredToken(): string | null {
    const token = localStorage.getItem(STORAGE_KEY);
    const payload = token ? decode(token) : null;

    if (!token || !payload || isExpired(payload)) {
        localStorage.removeItem(STORAGE_KEY);
        return null;
    }

    return token;
}

export function persistToken(token: string | null): void {
    if (token) {
        localStorage.setItem(STORAGE_KEY, token);
    } else {
        localStorage.removeItem(STORAGE_KEY);
    }
}

const authSlice = createSlice({
    name: 'auth',
    initialState: (): AuthState => ({ token: loadStoredToken() }),
    reducers: {
        setToken(state, action: PayloadAction<string>) {
            state.token = action.payload;
        },
        logout(state) {
            state.token = null;
        },
    },
});

export const { setToken, logout } = authSlice.actions;
export default authSlice.reducer;

export const selectToken = (state: { auth: AuthState }) => state.auth.token;

export const selectSession = createSelector([selectToken], (token): Session | null => {
    const payload = token ? decode(token) : null;
    if (!payload || isExpired(payload)) {
        return null;
    }

    const roles = payload.roles ?? [];
    const isAdmin = roles.includes('ROLE_ADMIN');

    return {
        name: payload.label ?? payload.username,
        roles,
        isAdmin,
        isMember: isAdmin || roles.includes('ROLE_MEMBER'),
        expiresAt: payload.exp ? new Date(payload.exp * 1000) : null,
    };
});
