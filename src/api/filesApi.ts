import { baseApi } from './baseApi';
import type { FileRef, ImageTarget } from '../types/api';

export const ACCEPTED_IMAGE_TYPES = ['image/png', 'image/jpeg', 'image/webp'];
export const MAX_IMAGE_SIZE = 2 * 1024 * 1024;

const invalidated = {
    player: ['Player', 'Leaderboard', 'Match'],
    mode: ['Mode', 'Match'],
    rank: ['Rank', 'Leaderboard', 'Player'],
} as const;

export const filesApi = baseApi.injectEndpoints({
    endpoints: (build) => ({
        uploadImage: build.mutation<FileRef, { target: ImageTarget; id: string; file: File }>({
            query: ({ target, id, file }) => {
                const body = new FormData();
                body.append('file', file);
                body.append('name', file.name);
                body.append(target, id);
                return { url: '/files', method: 'POST', body };
            },
            invalidatesTags: (_result, _error, { target }) => [...invalidated[target]],
        }),
        deleteFile: build.mutation<void, string>({
            query: (id) => ({ url: `/files/${id}`, method: 'DELETE' }),
            invalidatesTags: ['Player', 'Mode', 'Rank', 'Leaderboard', 'Match'],
        }),
    }),
});

export const { useUploadImageMutation, useDeleteFileMutation } = filesApi;
