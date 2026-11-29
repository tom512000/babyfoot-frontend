import { Navigate, Route, Routes } from 'react-router-dom';
import Layout from './components/Layout';
import RequireRole from './components/RequireRole';
import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import ModePage from './pages/ModePage';
import NewMatchPage from './pages/NewMatchPage';
import PlayersPage from './pages/PlayersPage';
import './App.css';

export default function App() {
    return (
        <Routes>
            <Route element={<Layout />}>
                <Route index element={<HomePage />} />
                <Route path="modes/:id" element={<ModePage />} />
                <Route path="players" element={<PlayersPage />} />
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
