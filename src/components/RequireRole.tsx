import type { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useSession } from '../store';

interface RequireRoleProps {
    role: 'member' | 'admin';
    children: ReactNode;
}

export default function RequireRole({ role, children }: RequireRoleProps) {
    const session = useSession();
    const location = useLocation();
    const allowed = 'admin' === role ? session?.isAdmin : session?.isMember;

    if (!allowed) {
        return <Navigate to="/login" replace state={{ from: location.pathname }} />;
    }

    return children;
}
