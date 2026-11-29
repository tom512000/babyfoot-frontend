import { App, Button, Upload } from 'antd';
import { UploadOutlined } from '@ant-design/icons';
import { ACCEPTED_IMAGE_TYPES, MAX_IMAGE_SIZE, useUploadImageMutation } from '../api/filesApi';
import { getErrorMessage } from '../api/errors';
import type { ImageTarget } from '../types/api';

interface ImageUploaderProps {
    target: ImageTarget;
    id: string;
    label?: string;
}

export default function ImageUploader({
    target,
    id,
    label = 'Changer l’image',
}: ImageUploaderProps) {
    const { message } = App.useApp();
    const [upload, { isLoading }] = useUploadImageMutation();

    return (
        <Upload
            accept={ACCEPTED_IMAGE_TYPES.join(',')}
            showUploadList={false}
            beforeUpload={(file) => {
                if (!ACCEPTED_IMAGE_TYPES.includes(file.type)) {
                    message.error('Seules les images PNG, JPEG ou WebP sont acceptées.');
                    return Upload.LIST_IGNORE;
                }
                if (file.size > MAX_IMAGE_SIZE) {
                    message.error('L’image ne doit pas dépasser 2 Mo.');
                    return Upload.LIST_IGNORE;
                }
                return true;
            }}
            customRequest={async ({ file, onSuccess, onError }) => {
                try {
                    await upload({ target, id, file: file as File }).unwrap();
                    message.success('Image mise à jour.');
                    onSuccess?.(null);
                } catch (error) {
                    message.error(getErrorMessage(error));
                    onError?.(error as Error);
                }
            }}
        >
            <Button size="small" icon={<UploadOutlined />} loading={isLoading}>
                {label}
            </Button>
        </Upload>
    );
}
