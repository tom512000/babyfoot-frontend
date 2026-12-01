import { useEffect } from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import { useSession } from '../../store';
import Logo from '../illustrations/Logo';
import Badge from '../ui/Badge';
import BottomNav from './BottomNav';
import Sidebar from './Sidebar';

function TopBar() {
    const session = useSession();

    return (
        <header className="sticky top-0 z-30 flex h-(--topbar-height) items-center justify-between gap-3 border-b border-line bg-pitch/85 px-4 backdrop-blur-md tablet:px-8 laptop:hidden">
            <Link to="/" aria-label="Babyfoot, accueil">
                <Logo />
            </Link>
            {session && (
                <Badge tone={session.isAdmin ? 'solid' : 'accent'}>
                    {session.isAdmin ? 'Admin' : 'Membre'}
                </Badge>
            )}
        </header>
    );
}

export default function AppShell() {
    const { pathname } = useLocation();

    useEffect(() => {
        window.scrollTo({ top: 0 });
    }, [pathname]);

    return (
        <div className="min-h-dvh laptop:grid laptop:grid-cols-[var(--sidebar-width)_minmax(0,1fr)]">
            <a
                href="#main"
                className="sr-only z-50 rounded-sm bg-lime px-4 py-3 font-semibold text-on-accent focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
            >
                Aller au contenu
            </a>
            <Sidebar className="hidden laptop:flex" />
            <div className="flex min-w-0 flex-col">
                <TopBar />
                <main
                    id="main"
                    tabIndex={-1}
                    className="pb-safe-nav mx-auto w-full max-w-(--content-max) px-4 pt-6 outline-none tablet:px-8 tablet:pt-8 laptop:px-12 laptop:pt-12 laptop:pb-16"
                >
                    <Outlet />
                </main>
            </div>
            <BottomNav className="laptop:hidden" />
        </div>
    );
}
