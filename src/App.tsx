import { Navigate, Route, Routes } from 'react-router-dom';
import AppShell from './components/layout/AppShell';
import RequireRole from './components/RequireRole';
import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import ModePage from './pages/ModePage';
import NewMatchPage from './pages/NewMatchPage';
import PlayerPage from './pages/PlayerPage';
import PlayersPage from './pages/PlayersPage';
import TournamentFormPage from './pages/TournamentFormPage';
import TournamentPage from './pages/TournamentPage';
import TournamentsPage from './pages/TournamentsPage';

export default function App() {
    return (
        <Routes>
            <Route element={<AppShell />}>
                <Route index element={<HomePage />} />
                <Route path="modes/:id" element={<ModePage />} />
                <Route path="players" element={<PlayersPage />} />
                <Route path="players/:id" element={<PlayerPage />} />
                <Route path="tournaments" element={<TournamentsPage />} />
                <Route
                    path="tournaments/new"
                    element={
                        <RequireRole role="admin">
                            <TournamentFormPage />
                        </RequireRole>
                    }
                />
                <Route path="tournaments/:id" element={<TournamentPage />} />
                <Route
                    path="tournaments/:id/edit"
                    element={
                        <RequireRole role="admin">
                            <TournamentFormPage />
                        </RequireRole>
                    }
                />
                <Route path="login" element={<LoginPage />} />
                <Route
                    path="matches/new"
                    element={
                        <RequireRole role="member">
                            <NewMatchPage />
                        </RequireRole>
                    }
                />
                <Route path="*" element={<Navigate to="/" replace />} />
            </Route>
        </Routes>
    );
}
