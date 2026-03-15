import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import fetchApi from '../../services/fetch-api';
import HttpCodes from '../../services/http-codes';

const initialState = {
    ranks: [],
    rank: null,
    isFetching: false,
    isError: false,
    errorMessage: '',
    isSuccess: false,
    successMessage: '',
};

export const getRanks: any = createAsyncThunk(
    'ranks/getRanks',
    async (thunkAPI: any) => {
        try {
            const data: any = await fetchApi('/ranks', 'GET');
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

export const getRank: any = createAsyncThunk(
    'ranks/getRank',
    async ({ id }: { id: string }, thunkAPI: any) => {
        try {
            const data: any = await fetchApi(`/ranks/${id}`, 'GET');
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

export const createRank: any = createAsyncThunk(
    'ranks/createRank',
    async (formData: any, thunkAPI: any) => {
        try {
            const data: any = await fetchApi('/ranks', 'POST', formData);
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

export const updateRank: any = createAsyncThunk(
    'ranks/updateRank',
    async ({ id, formData }: { id: string; formData: any }, thunkAPI: any) => {
        try {
            const data: any = await fetchApi(`/ranks/${id}`, 'PUT', formData);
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

export const deleteRank: any = createAsyncThunk(
    'ranks/deleteRank',
    async ({ id }: { id: string }, thunkAPI: any) => {
        try {
            const data: any = await fetchApi(`/ranks/${id}`, 'DELETE');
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

export const ranksSlice = createSlice({
    name: 'ranks',
    initialState,
    reducers: {},
    extraReducers: (builder) => {
        builder
            .addCase(getRanks.fulfilled, (state, { payload }) => {
                state.isFetching = false;
                state.ranks = payload;
            })
            .addCase(getRanks.pending, (state) => {
                setDefaultPendingState(state);
            })
            .addCase(getRanks.rejected, (state, { payload }) => {
                setDefaultErrorState(state, payload);
            })
            .addCase(getRank.fulfilled, (state, { payload }) => {
                state.isFetching = false;
                state.rank = payload;
            })
            .addCase(getRank.pending, (state) => {
                setDefaultPendingState(state);
            })
            .addCase(getRank.rejected, (state, { payload }) => {
                setDefaultErrorState(state, payload);
            })
            .addCase(createRank.fulfilled, (state) => {
                state.isSuccess = true;
                state.successMessage = 'Rang créé avec succès.';
                state.isFetching = false;
            })
            .addCase(createRank.pending, (state) => {
                setDefaultPendingState(state);
            })
            .addCase(createRank.rejected, (state, { payload }) => {
                setDefaultErrorState(state, payload);
            })
            .addCase(updateRank.fulfilled, (state) => {
                state.isSuccess = true;
                state.successMessage = 'Rang mis à jour avec succès.';
                state.isFetching = false;
            })
            .addCase(updateRank.pending, (state) => {
                setDefaultPendingState(state);
            })
            .addCase(updateRank.rejected, (state, { payload }) => {
                setDefaultErrorState(state, payload);
            })
            .addCase(deleteRank.fulfilled, (state) => {
                state.isSuccess = true;
                state.successMessage = 'Rang supprimé avec succès.';
                state.isFetching = false;
            })
            .addCase(deleteRank.pending, (state) => {
                setDefaultPendingState(state);
            })
            .addCase(deleteRank.rejected, (state, { payload }) => {
                setDefaultErrorState(state, payload);
            });
    },
});

export const ranksSelector = (state: any) => state.ranks;
export default ranksSlice.reducer;
