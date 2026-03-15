import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import fetchApi from '../../services/fetch-api';
import HttpCodes from '../../services/http-codes';

const initialState = {
    modes: [],
    mode: null,
    isFetching: false,
    isError: false,
    errorMessage: '',
    isSuccess: false,
    successMessage: '',
};

export const getModes: any = createAsyncThunk(
    'modes/getModes',
    async (thunkAPI: any) => {
        try {
            const data: any = await fetchApi('/game_match_modes', 'GET');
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

export const getMode: any = createAsyncThunk(
    'modes/getMode',
    async ({ id }: { id: string }, thunkAPI: any) => {
        try {
            const data: any = await fetchApi(`/game_match_modes/${id}`, 'GET');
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

export const createMode: any = createAsyncThunk(
    'modes/createMode',
    async (formData: any, thunkAPI: any) => {
        try {
            const data: any = await fetchApi('/game_match_modes', 'POST', formData);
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

export const updateMode: any = createAsyncThunk(
    'modes/updateMode',
    async ({ id, formData }: { id: string; formData: any }, thunkAPI: any) => {
        try {
            const data: any = await fetchApi(`/game_match_modes/${id}`, 'PUT', formData);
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

export const deleteMode: any = createAsyncThunk(
    'modes/deleteMode',
    async ({ id }: { id: string }, thunkAPI: any) => {
        try {
            const data: any = await fetchApi(`/game_match_modes/${id}`, 'DELETE');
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

export const modesSlice = createSlice({
    name: 'modes',
    initialState,
    reducers: {},
    extraReducers: (builder) => {
        builder
            .addCase(getModes.fulfilled, (state, { payload }) => {
                state.isFetching = false;
                state.modes = payload;
            })
            .addCase(getModes.pending, (state) => {
                setDefaultPendingState(state);
            })
            .addCase(getModes.rejected, (state, { payload }) => {
                setDefaultErrorState(state, payload);
            })
            .addCase(getMode.fulfilled, (state, { payload }) => {
                state.isFetching = false;
                state.mode = payload;
            })
            .addCase(getMode.pending, (state) => {
                setDefaultPendingState(state);
            })
            .addCase(getMode.rejected, (state, { payload }) => {
                setDefaultErrorState(state, payload);
            })
            .addCase(createMode.fulfilled, (state) => {
                state.isSuccess = true;
                state.successMessage = 'Mode créé avec succès.';
                state.isFetching = false;
            })
            .addCase(createMode.pending, (state) => {
                setDefaultPendingState(state);
            })
            .addCase(createMode.rejected, (state, { payload }) => {
                setDefaultErrorState(state, payload);
            })
            .addCase(updateMode.fulfilled, (state) => {
                state.isSuccess = true;
                state.successMessage = 'Mode mis à jour avec succès.';
                state.isFetching = false;
            })
            .addCase(updateMode.pending, (state) => {
                setDefaultPendingState(state);
            })
            .addCase(updateMode.rejected, (state, { payload }) => {
                setDefaultErrorState(state, payload);
            })
            .addCase(deleteMode.fulfilled, (state) => {
                state.isSuccess = true;
                state.successMessage = 'Mode supprimé avec succès.';
                state.isFetching = false;
            })
            .addCase(deleteMode.pending, (state) => {
                setDefaultPendingState(state);
            })
            .addCase(deleteMode.rejected, (state, { payload }) => {
                setDefaultErrorState(state, payload);
            });
    },
});

export const modesSelector = (state: any) => state.modes;
export default modesSlice.reducer;
