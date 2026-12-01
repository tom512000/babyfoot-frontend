import { useState } from 'react';
import { Popover } from 'antd';
import { CircleUserRound, LogIn } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { useSession } from '../../store';
import { cn } from '../../utils/cn';
import AccountPanel from './AccountPanel';
import { useNavigation, type NavItem } from './useNavigation';

const itemClasses =
    'relative flex h-full min-w-0 flex-col items-center justify-center gap-1 text-[0.6875rem] font-medium transition-colors duration-(--duration-ui)';

function Indicator({ active }: { active: boolean }) {
    return (
        <span
            aria-hidden
            className={cn(
                'absolute top-0 h-0.5 w-8 bg-lime transition-transform duration-(--duration-ui) ease-(--ease-sport)',
                active ? 'scale-x-100' : 'scale-x-0'
            )}
        />
    );
}

function Item({ item }: { item: NavItem }) {
    const Icon = item.icon;

    if (item.primary) {
        return (
            <Link
                to={item.to}
                aria-current={item.active ? 'page' : undefined}
                className={cn(itemClasses, 'text-ink')}
            >
                <span
                    className={cn(
                        '-mt-7 flex size-13 items-center justify-center rounded-sm bg-lime text-on-accent shadow-glow transition-transform duration-(--duration-press) active:scale-95',
                        item.active && 'ring-2 ring-ink ring-offset-2 ring-offset-graphite'
                    )}
                >
                    <Icon className="size-6" strokeWidth={2.5} aria-hidden />
                </span>
                {item.label}
            </Link>
        );
    }

    return (
        <Link
            to={item.to}
            aria-current={item.active ? 'page' : undefined}
            className={cn(itemClasses, item.active ? 'text-lime' : 'text-muted hover:text-ink')}
        >
            <Indicator active={item.active} />
            <Icon className="size-5.5" aria-hidden />
            {item.label}
        </Link>
    );
}

export default function BottomNav({ className }: { className?: string }) {
    const items = useNavigation();
    const session = useSession();
    const { pathname } = useLocation();
    const [accountOpen, setAccountOpen] = useState(false);
    const onLogin = '/login' === pathname;

    return (
        <nav
            aria-label="Navigation principale"
            className={cn(
                'fixed inset-x-0 bottom-0 z-40 border-t border-line bg-graphite/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md',
                className
            )}
        >
            <div
                className="mx-auto grid h-(--bottomnav-height) max-w-xl"
                style={{ gridTemplateColumns: `repeat(${items.length + 1}, minmax(0, 1fr))` }}
            >
                {items.map((item) => (
                    <Item key={item.key} item={item} />
                ))}
                {session ? (
                    <Popover
                        trigger="click"
                        placement="topRight"
                        open={accountOpen}
                        onOpenChange={setAccountOpen}
                        content={<AccountPanel onDone={() => setAccountOpen(false)} />}
                    >
                        <button
                            type="button"
                            aria-haspopup="dialog"
                            aria-expanded={accountOpen}
                            className={cn(
                                itemClasses,
                                accountOpen ? 'text-lime' : 'text-muted hover:text-ink'
                            )}
                        >
                            <Indicator active={accountOpen} />
                            <CircleUserRound className="size-5.5" aria-hidden />
                            Compte
                        </button>
                    </Popover>
                ) : (
                    <Link
                        to="/login"
                        aria-current={onLogin ? 'page' : undefined}
                        className={cn(
                            itemClasses,
                            onLogin ? 'text-lime' : 'text-muted hover:text-ink'
                        )}
                    >
                        <Indicator active={onLogin} />
                        <LogIn className="size-5.5" aria-hidden />
                        Connexion
                    </Link>
                )}
            </div>
        </nav>
    );
}
