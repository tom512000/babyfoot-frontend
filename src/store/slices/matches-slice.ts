import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import fetchApi from '../../services/fetch-api';
import HttpCodes from '../../services/http-codes';

const initialState = {
    matches: [],
    match: null,
    isFetching: false,
    isError: false,
    errorMessage: '',
    isSuccess: false,
    successMessage: '',
};

export const getMatches: any = createAsyncThunk(
    'matches/getMatches',
    async (thunkAPI: any) => {
        try {
            const data: any = await fetchApi('/game_matches', 'GET');
            if (data.status === HttpCodes.get) {
                return data.json.member;
            }
            if (data.status === HttpCodes.notFound) {
                return thunkAPI.rejectWithValue('Valeur non trouvée');
            }
            return thunkAPI.rejectWithValue(data.json.message);
        } catch (e: any) {
            return thunkAPI.rejectWithValue(e.response.data.message);
        }
    },
);

export const getMatch: any = createAsyncThunk(
    'matches/getMatch',
    async ({ id }: { id: string }, thunkAPI: any) => {
        try {
            const data: any = await fetchApi(`/game_matches/${id}`, 'GET');
            if (data.status === HttpCodes.get) {
                return data.json;
            }
            if (data.status === HttpCodes.notFound) {
                return thunkAPI.rejectWithValue('Valeur non trouvée');
            }
            return thunkAPI.rejectWithValue(data.json.message);
        } catch (e: any) {
            return thunkAPI.rejectWithValue(e.response.data.message);
        }
    },
);

export const createMatch: any = createAsyncThunk(
    'matches/createMatch',
    async (formData: any, thunkAPI: any) => {
        try {
            const data: any = await fetchApi('/game_matches', 'POST', formData);
            if (data.status === HttpCodes.post) {
                return data.json;
            }
            if (data.status === HttpCodes.notFound) {
                return thunkAPI.rejectWithValue('Valeur non trouvée');
            }
            return thunkAPI.rejectWithValue(data.json.message);
        } catch (e: any) {
            return thunkAPI.rejectWithValue(e.response.data.message);
        }
    },
);

export const updateMatch: any = createAsyncThunk(
    'matches/updateMatch',
    async ({ id, formData }: { id: string; formData: any }, thunkAPI: any) => {
        try {
            const data: any = await fetchApi(`/game_matches/${id}`, 'PUT', formData);
            if (data.status === HttpCodes.put) {
                return data.json;
            }
            if (data.status === HttpCodes.notFound) {
                return thunkAPI.rejectWithValue('Valeur non trouvée');
            }
            return thunkAPI.rejectWithValue(data.json.message);
        } catch (e: any) {
            return thunkAPI.rejectWithValue(e.response.data.message);
        }
    },
);

export const deleteMatch: any = createAsyncThunk(
    'matches/deleteMatch',
    async ({ id }: { id: string }, thunkAPI: any) => {
        try {
            const data: any = await fetchApi(`/game_matches/${id}`, 'DELETE');
            if (data.status === HttpCodes.delete) {
                return id;
            }
            if (data.status === HttpCodes.notFound) {
                return thunkAPI.rejectWithValue('Valeur non trouvée');
            }
            return thunkAPI.rejectWithValue(data.json.message);
        } catch (e: any) {
            return thunkAPI.rejectWithValue(e.response.data.message);
        }
    },
);

function setDefaultPendingState(state: any) {
    state.isError = false;
    state.errorMessage = '';
    state.isSuccess = false;
    state.successMessage = '';
    state.isFetching = true;
}

function setDefaultErrorState(state: any, payload: any) {
    state.isFetching = false;
    state.isError = true;
    state.errorMessage = payload || 'Une erreur est survenue, veuillez réessayer plus tard.';
}

export const matchesSlice = createSlice({
    name: 'matches',
    initialState,
    reducers: {},
    extraReducers: (builder) => {
        builder
            .addCase(getMatches.fulfilled, (state, { payload }) => {
                state.isFetching = false;
                state.matches = payload;
            })
            .addCase(getMatches.pending, (state) => {
                setDefaultPendingState(state);
            })
            .addCase(getMatches.rejected, (state, { payload }) => {
                setDefaultErrorState(state, payload);
            })
            .addCase(getMatch.fulfilled, (state, { payload }) => {
                state.isFetching = false;
                state.match = payload;
            })
            .addCase(getMatch.pending, (state) => {
                setDefaultPendingState(state);
            })
            .addCase(getMatch.rejected, (state, { payload }) => {
                setDefaultErrorState(state, payload);
            })
            .addCase(createMatch.fulfilled, (state) => {
                state.isSuccess = true;
                state.successMessage = 'Match créé avec succès.';
                state.isFetching = false;
            })
            .addCase(createMatch.pending, (state) => {
                setDefaultPendingState(state);
            })
            .addCase(createMatch.rejected, (state, { payload }) => {
                setDefaultErrorState(state, payload);
            })
            .addCase(updateMatch.fulfilled, (state) => {
                state.isSuccess = true;
                state.successMessage = 'Match mis à jour avec succès.';
                state.isFetching = false;
            })
            .addCase(updateMatch.pending, (state) => {
                setDefaultPendingState(state);
            })
            .addCase(updateMatch.rejected, (state, { payload }) => {
                setDefaultErrorState(state, payload);
            })
            .addCase(deleteMatch.fulfilled, (state) => {
                state.isSuccess = true;
                state.successMessage = 'Match supprimé avec succès.';
                state.isFetching = false;
            })
            .addCase(deleteMatch.pending, (state) => {
                setDefaultPendingState(state);
            })
            .addCase(deleteMatch.rejected, (state, { payload }) => {
                setDefaultErrorState(state, payload);
            });
    },
});

export const matchesSelector = (state: any) => state.matches;
export default matchesSlice.reducer;
