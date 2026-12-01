import type { FetchBaseQueryError } from '@reduxjs/toolkit/query';
import type { SerializedError } from '@reduxjs/toolkit';

export interface Violation {
    propertyPath: string;
    message: string;
}

interface ApiErrorBody {
    detail?: string;
    description?: string;
    title?: string;
    message?: string;
    violations?: Violation[];
}

function isFetchError(error: unknown): error is FetchBaseQueryError {
    return typeof error === 'object' && null !== error && 'status' in error;
}

function bodyOf(error: unknown): ApiErrorBody | null {
    if (!isFetchError(error) || typeof error.data !== 'object' || null === error.data) {
        return null;
    }
    return error.data as ApiErrorBody;
}

export function isNotFound(error: unknown): boolean {
    return isFetchError(error) && 404 === error.status;
}

export function getViolations(error: unknown): Violation[] {
    return bodyOf(error)?.violations ?? [];
}

export function getErrorMessage(error: unknown): string {
    if (!error) {
        return '';
    }

    const body = bodyOf(error);
    if (body) {
        return (
            body.violations?.[0]?.message ??
            body.detail ??
            body.message ??
            body.description ??
            body.title ??
            'Une erreur est survenue.'
        );
    }

    if (isFetchError(error)) {
        if ('FETCH_ERROR' === error.status) {
            return 'API injoignable. Vérifiez que le serveur est démarré.';
        }
        if (429 === error.status) {
            return 'Trop de tentatives. Réessayez dans quelques minutes.';
        }
        return `Erreur ${String(error.status)}.`;
    }

    return (error as SerializedError).message ?? 'Une erreur est survenue.';
}
