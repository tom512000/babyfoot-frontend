import { assetUrl, PLACEHOLDER_IMAGE } from '../config';

interface AvatarProps {
    filePath?: string | null;
    alt: string;
    size?: number;
    className?: string;
}

export default function Avatar({ filePath, alt, size = 40, className = '' }: AvatarProps) {
    return (
        <img
            src={assetUrl(filePath)}
            alt={alt}
            width={size}
            height={size}
            style={{ width: size, height: size }}
            className={`rounded-full object-cover bg-[#222530] ${className}`}
            onError={(event) => {
                event.currentTarget.src = PLACEHOLDER_IMAGE;
            }}
        />
    );
}
