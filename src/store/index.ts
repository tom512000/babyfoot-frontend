import { configureStore } from '@reduxjs/toolkit';
import { useDispatch, useSelector } from 'react-redux';
import { baseApi } from '../api/baseApi';
import authReducer, { persistToken, selectSession } from './authSlice';

export const store = configureStore({
    reducer: {
        auth: authReducer,
        [baseApi.reducerPath]: baseApi.reducer,
    },
    middleware: (getDefaultMiddleware) => getDefaultMiddleware().concat(baseApi.middleware),
});

let currentToken = store.getState().auth.token;
store.subscribe(() => {
    const { token } = store.getState().auth;
    if (token !== currentToken) {
        currentToken = token;
        persistToken(token);
        store.dispatch(baseApi.util.resetApiState());
    }
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

export const useAppDispatch = useDispatch.withTypes<AppDispatch>();
export const useAppSelector = useSelector.withTypes<RootState>();

export function useSession() {
    return useAppSelector(selectSession);
}
