import { useRef, type ReactElement } from 'react';
import { App } from 'antd';
import { ACCEPTED_IMAGE_TYPES, MAX_IMAGE_SIZE, useUploadImageMutation } from '../api/filesApi';
import { getErrorMessage } from '../api/errors';
import type { ImageTarget } from '../types/api';

interface ImageUpload {
    open: () => void;
    input: ReactElement;
    isLoading: boolean;
}

export function useImageUpload(target: ImageTarget, id: string, label: string): ImageUpload {
    const { message } = App.useApp();
    const [upload, { isLoading }] = useUploadImageMutation();
    const inputRef = useRef<HTMLInputElement>(null);

    const input = (
        <input
            ref={inputRef}
            type="file"
            hidden
            aria-label={label}
            accept={ACCEPTED_IMAGE_TYPES.join(',')}
            onChange={async (event) => {
                const file = event.target.files?.[0];
                event.target.value = '';
                if (!file) {
                    return;
                }
                if (!ACCEPTED_IMAGE_TYPES.includes(file.type)) {
                    message.error('Seules les images PNG, JPEG ou WebP sont acceptées.');
                    return;
                }
                if (file.size > MAX_IMAGE_SIZE) {
                    message.error('L’image ne doit pas dépasser 2 Mo.');
                    return;
                }
                try {
                    await upload({ target, id, file }).unwrap();
                    message.success('Image mise à jour.');
                } catch (error) {
                    message.error(getErrorMessage(error));
                }
            }}
        />
    );

    return { open: () => inputRef.current?.click(), input, isLoading };
}
