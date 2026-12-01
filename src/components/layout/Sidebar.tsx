import { KeyRound, Plus } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useSession } from '../../store';
import { cn } from '../../utils/cn';
import Logo from '../illustrations/Logo';
import Button from '../ui/Button';
import AccountPanel from './AccountPanel';
import { useNavigation } from './useNavigation';

export default function Sidebar({ className }: { className?: string }) {
    const items = useNavigation().filter((item) => !item.primary);
    const session = useSession();

    return (
        <aside
            className={cn(
                'grain sticky top-0 h-dvh flex-col overflow-y-auto border-r border-line bg-graphite',
                className
            )}
        >
            <Link to="/" aria-label="Babyfoot, accueil" className="self-start px-6 pt-7 pb-8">
                <Logo />
            </Link>

            <nav aria-label="Navigation principale" className="flex flex-col gap-1 px-3">
                {items.map((item) => {
                    const Icon = item.icon;
                    return (
                        <Link
                            key={item.key}
                            to={item.to}
                            aria-current={item.active ? 'page' : undefined}
                            className={cn(
                                'relative flex h-12 items-center gap-3 rounded-sm px-4 font-display text-sm font-semibold tracking-[0.06em] uppercase transition-colors duration-(--duration-ui)',
                                item.active
                                    ? 'bg-hover text-ink'
                                    : 'text-secondary hover:bg-hover/60 hover:text-ink'
                            )}
                        >
                            <span
                                aria-hidden
                                className={cn(
                                    'absolute inset-y-2 left-0 w-0.75 bg-lime transition-opacity duration-(--duration-ui)',
                                    item.active ? 'opacity-100' : 'opacity-0'
                                )}
                            />
                            <Icon
                                className={cn('size-5', item.active && 'text-lime')}
                                aria-hidden
                            />
                            {item.label}
                        </Link>
                    );
                })}
            </nav>

            {session?.isMember && (
                <div className="px-6 pt-6">
                    <Button
                        to="/matches/new"
                        variant="primary"
                        size="lg"
                        block
                        icon={<Plus className="size-5" aria-hidden />}
                    >
                        Saisir un match
                    </Button>
                </div>
            )}

            <div className="mt-auto flex flex-col gap-6 px-6 pt-10 pb-7">
                <p
                    aria-hidden
                    className="font-display text-4xl leading-[0.85] font-bold tracking-[-0.05em] uppercase"
                >
                    <span className="outline-text block">Play hard.</span>
                    <span className="block text-lime">Climb higher.</span>
                </p>
                <div className="border-t border-line pt-5">
                    {session ? (
                        <AccountPanel />
                    ) : (
                        <Button
                            to="/login"
                            variant="secondary"
                            block
                            icon={<KeyRound className="size-4" aria-hidden />}
                        >
                            Entrer le code
                        </Button>
                    )}
                </div>
            </div>
        </aside>
    );
}
