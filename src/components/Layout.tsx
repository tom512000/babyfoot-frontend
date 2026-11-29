import { Button, Tooltip } from 'antd';
import { LoginOutlined, LogoutOutlined, PlusOutlined, TeamOutlined } from '@ant-design/icons';
import { Link, NavLink, Outlet } from 'react-router-dom';
import { useAppDispatch, useSession } from '../store';
import { logout } from '../store/authSlice';

export default function Layout() {
    const session = useSession();
    const dispatch = useAppDispatch();

    return (
        <div className="w-full flex flex-col gap-5">
            <header className="flex items-center justify-between gap-2">
                <Link to="/" className="font-lexend font-bold text-xl text-white">
                    Babyfoot
                </Link>
                <nav className="flex items-center gap-2">
                    <NavLink to="/players">
                        <Tooltip title="Joueurs">
                            <Button shape="circle" icon={<TeamOutlined />} />
                        </Tooltip>
                    </NavLink>
                    {session?.isMember && (
                        <NavLink to="/matches/new">
                            <Tooltip title="Saisir un match">
                                <Button type="primary" shape="circle" icon={<PlusOutlined />} />
                            </Tooltip>
                        </NavLink>
                    )}
                    {session ? (
                        <Tooltip title={`Se déconnecter (${session.name})`}>
                            <Button
                                shape="circle"
                                icon={<LogoutOutlined />}
                                onClick={() => dispatch(logout())}
                            />
                        </Tooltip>
                    ) : (
                        <NavLink to="/login">
                            <Tooltip title="Se connecter">
                                <Button shape="circle" icon={<LoginOutlined />} />
                            </Tooltip>
                        </NavLink>
                    )}
                </nav>
            </header>
            {session && (
                <p className="-mt-3 text-xs text-gray-400 font-poppins">
                    Connecté : {session.name} {session.isAdmin ? '(admin)' : '(membre)'}
                </p>
            )}
            <main className="flex flex-col gap-5">
                <Outlet />
            </main>
        </div>
    );
}
