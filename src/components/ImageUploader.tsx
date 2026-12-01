import { ImageUp } from 'lucide-react';
import { useImageUpload } from '../hooks/useImageUpload';
import type { ImageTarget } from '../types/api';
import Button from './ui/Button';

interface ImageUploaderProps {
    target: ImageTarget;
    id: string;
    label?: string;
    className?: string;
}

export default function ImageUploader({
    target,
    id,
    label = 'Changer l’image',
    className,
}: ImageUploaderProps) {
    const { open, input, isLoading } = useImageUpload(target, id, label);

    return (
        <>
            {input}
            <Button
                variant="secondary"
                icon={<ImageUp className="size-4" aria-hidden />}
                loading={isLoading}
                onClick={open}
                className={className}
            >
                {label}
            </Button>
        </>
    );
}
