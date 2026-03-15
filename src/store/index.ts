import { configureStore } from '@reduxjs/toolkit';
import matchesReducer from './slices/matches-slice';
import modesReducer from './slices/modes-slice';
import ranksReducer from './slices/ranks-slice';

export const store = configureStore({
    reducer: {
        matches: matchesReducer,
        modes: modesReducer,
        ranks: ranksReducer,
    },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
