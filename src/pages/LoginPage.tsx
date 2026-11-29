import { Button, Form, Input, Tabs } from 'antd';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { ErrorMessage } from '../components/PageState';
import { useLoginAdminMutation, useLoginWithCodeMutation } from '../api/authApi';
import { useAppDispatch, useSession } from '../store';
import { setToken } from '../store/authSlice';

export default function LoginPage() {
    const dispatch = useAppDispatch();
    const navigate = useNavigate();
    const location = useLocation();
    const session = useSession();
    const [loginWithCode, codeState] = useLoginWithCodeMutation();
    const [loginAdmin, adminState] = useLoginAdminMutation();
    const redirectTo = (location.state as { from?: string } | null)?.from ?? '/';

    if (session) {
        return <Navigate to={redirectTo} replace />;
    }

    const succeed = (token: string) => {
        dispatch(setToken(token));
        navigate(redirectTo, { replace: true });
    };

    return (
        <section className="p-3 rounded-lg bg-[#323645]">
            <h1 className="mb-3 text-white font-lexend font-bold text-2xl">Connexion</h1>
            <Tabs
                items={[
                    {
                        key: 'code',
                        label: 'Code d’accès',
                        children: (
                            <Form
                                layout="vertical"
                                onFinish={async ({ code }: { code: string }) => {
                                    const result = await loginWithCode(code);
                                    if (result.data) {
                                        succeed(result.data.token);
                                    }
                                }}
                            >
                                <p className="mb-3 text-gray-400 text-sm">
                                    Le code partagé permet de créer des joueurs et de saisir des
                                    matchs.
                                </p>
                                <Form.Item
                                    name="code"
                                    rules={[{ required: true, message: 'Saisissez le code.' }]}
                                >
                                    <Input placeholder="ABCD-EFGH" autoComplete="off" autoFocus />
                                </Form.Item>
                                <ErrorMessage error={codeState.error} />
                                <Button
                                    type="primary"
                                    htmlType="submit"
                                    block
                                    loading={codeState.isLoading}
                                >
                                    Valider
                                </Button>
                            </Form>
                        ),
                    },
                    {
                        key: 'admin',
                        label: 'Administrateur',
                        children: (
                            <Form
                                layout="vertical"
                                onFinish={async (values: {
                                    username: string;
                                    password: string;
                                }) => {
                                    const result = await loginAdmin(values);
                                    if (result.data) {
                                        succeed(result.data.token);
                                    }
                                }}
                            >
                                <Form.Item
                                    name="username"
                                    label="Identifiant"
                                    rules={[{ required: true, message: 'Identifiant requis.' }]}
                                >
                                    <Input autoComplete="username" />
                                </Form.Item>
                                <Form.Item
                                    name="password"
                                    label="Mot de passe"
                                    rules={[{ required: true, message: 'Mot de passe requis.' }]}
                                >
                                    <Input.Password autoComplete="current-password" />
                                </Form.Item>
                                <ErrorMessage
                                    error={
                                        401 ===
                                        (adminState.error as { status?: number } | undefined)
                                            ?.status
                                            ? {
                                                  status: 401,
                                                  data: {
                                                      detail: 'Identifiant ou mot de passe incorrect.',
                                                  },
                                              }
                                            : adminState.error
                                    }
                                />
                                <Button
                                    type="primary"
                                    htmlType="submit"
                                    block
                                    loading={adminState.isLoading}
                                >
                                    Se connecter
                                </Button>
                            </Form>
                        ),
                    },
                ]}
            />
        </section>
    );
}
