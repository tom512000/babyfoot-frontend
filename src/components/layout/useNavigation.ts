import { House, Plus, Swords, Trophy, Users, type LucideIcon } from 'lucide-react';
import { useLocation } from 'react-router-dom';
import { useGetModesQuery } from '../../api/modesApi';
import { useSession } from '../../store';

export interface NavItem {
    key: string;
    label: string;
    to: string;
    icon: LucideIcon;
    active: boolean;
    primary?: boolean;
}

export function useNavigation(): NavItem[] {
    const { pathname } = useLocation();
    const session = useSession();
    const { data: modes } = useGetModesQuery();
    const firstMode = modes?.member[0];

    const items: Array<NavItem | false | undefined> = [
        { key: 'home', label: 'Accueil', to: '/', icon: House, active: '/' === pathname },
        firstMode && {
            key: 'leaderboard',
            label: 'Classement',
            to: `/modes/${firstMode.id}`,
            icon: Trophy,
            active: pathname.startsWith('/modes'),
        },
        session?.isMember && {
            key: 'match',
            label: 'Match',
            to: '/matches/new',
            icon: Plus,
            active: pathname.startsWith('/matches'),
            primary: true,
        },
        {
            key: 'tournaments',
            label: 'Tournois',
            to: '/tournaments',
            icon: Swords,
            active: pathname.startsWith('/tournaments'),
        },
        {
            key: 'players',
            label: 'Joueurs',
            to: '/players',
            icon: Users,
            active: pathname.startsWith('/players'),
        },
    ];

    return items.filter((item): item is NavItem => Boolean(item));
}
