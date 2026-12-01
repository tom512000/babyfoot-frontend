import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { LoaderCircle } from 'lucide-react';
import { buttonClasses, type ButtonSize, type ButtonVariant } from './buttonStyles';

interface BaseProps {
    variant?: ButtonVariant;
    size?: ButtonSize;
    icon?: ReactNode;
    iconAfter?: ReactNode;
    iconOnly?: boolean;
    block?: boolean;
    loading?: boolean;
    className?: string;
    children?: ReactNode;
}

type ButtonProps = BaseProps &
    Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'className' | 'children'> & { to?: undefined };

type LinkProps = BaseProps & {
    to: string;
    state?: unknown;
    'aria-label'?: string;
    onClick?: () => void;
};

export default function Button(props: ButtonProps | LinkProps) {
    const {
        variant,
        size,
        icon,
        iconAfter,
        iconOnly,
        block,
        loading = false,
        className,
        children,
        ...rest
    } = props;
    const classes = buttonClasses({ variant, size, iconOnly, block, className });
    const content = (
        <>
            {loading ? <LoaderCircle aria-hidden className="size-4 animate-spin" /> : icon}
            {children}
            {iconAfter}
        </>
    );

    if ('to' in rest && undefined !== rest.to) {
        const { to, state, ...linkRest } = rest;
        return (
            <Link to={to} state={state} className={classes} {...linkRest}>
                {content}
            </Link>
        );
    }

    const {
        type = 'button',
        disabled,
        ...buttonRest
    } = rest as ButtonHTMLAttributes<HTMLButtonElement>;

    return (
        <button
            type={type}
            className={classes}
            disabled={disabled || loading}
            aria-busy={loading || undefined}
            {...buttonRest}
        >
            {content}
        </button>
    );
}
