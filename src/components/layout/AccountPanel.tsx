import dayjs from 'dayjs';
import { KeyRound, LogOut, ShieldCheck } from 'lucide-react';
import { useAppDispatch, useSession } from '../../store';
import { logout } from '../../store/authSlice';
import Badge from '../ui/Badge';
import Button from '../ui/Button';

export default function AccountPanel({ onDone }: { onDone?: () => void }) {
    const session = useSession();
    const dispatch = useAppDispatch();

    if (!session) {
        return null;
    }

    return (
        <div className="flex min-w-56 flex-col gap-4">
            <div className="flex flex-col gap-2">
                <Badge
                    tone={session.isAdmin ? 'solid' : 'accent'}
                    icon={
                        session.isAdmin ? (
                            <ShieldCheck className="size-3" aria-hidden />
                        ) : (
                            <KeyRound className="size-3" aria-hidden />
                        )
                    }
                    className="self-start"
                >
                    {session.isAdmin ? 'Admin' : 'Membre'}
                </Badge>
                <p className="truncate font-display text-lg leading-tight font-semibold">
                    {session.name}
                </p>
                {session.expiresAt && (
                    <p className="text-xs text-muted">
                        Session valable jusqu’au{' '}
                        {dayjs(session.expiresAt).format('D MMM YYYY à HH:mm')}
                    </p>
                )}
            </div>
            <Button
                variant="secondary"
                block
                icon={<LogOut className="size-4" aria-hidden />}
                onClick={() => {
                    dispatch(logout());
                    onDone?.();
                }}
            >
                Se déconnecter
            </Button>
        </div>
    );
}
