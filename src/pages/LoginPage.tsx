import { useState } from 'react';
import { Form, Input, Segmented } from 'antd';
import { KeyRound, ShieldCheck } from 'lucide-react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useLoginAdminMutation, useLoginWithCodeMutation } from '../api/authApi';
import FieldIllustration from '../components/illustrations/FieldIllustration';
import Button from '../components/ui/Button';
import { ErrorState } from '../components/ui/States';
import { useAppDispatch, useSession } from '../store';
import { setToken } from '../store/authSlice';

type Method = 'code' | 'admin';

export default function LoginPage() {
    const dispatch = useAppDispatch();
    const navigate = useNavigate();
    const location = useLocation();
    const session = useSession();
    const [method, setMethod] = useState<Method>('code');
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

    const adminError =
        401 === (adminState.error as { status?: number } | undefined)?.status
            ? { status: 401, data: { detail: 'Identifiant ou mot de passe incorrect.' } }
            : adminState.error;

    return (
        <div className="grid gap-10 laptop:min-h-[calc(100dvh-6rem)] laptop:grid-cols-[minmax(0,1fr)_minmax(0,28rem)] laptop:items-center laptop:gap-16">
            <section className="grain relative -mx-4 -mt-6 overflow-hidden border-b border-line px-4 pt-8 pb-10 tablet:-mx-8 tablet:-mt-8 tablet:px-8 laptop:mx-0 laptop:mt-0 laptop:self-stretch laptop:rounded-md laptop:border laptop:p-12">
                <div aria-hidden className="halftone-lime absolute inset-0 opacity-20" />
                <div className="relative flex h-full flex-col gap-8">
                    <div>
                        <p className="kicker flex items-center gap-2 text-lime">
                            <span aria-hidden className="h-px w-6 bg-lime" />
                            Accès
                        </p>
                        <h1 className="mt-4 text-hero uppercase">
                            <span className="block">Entre</span>
                            <span className="block">dans</span>
                            <span className="block text-lime">le jeu.</span>
                        </h1>
                    </div>
                    <FieldIllustration className="mt-auto hidden max-w-xl opacity-70 laptop:block" />
                </div>
            </section>

            <section aria-labelledby="login-title" className="flex flex-col gap-6">
                <h2 id="login-title" className="text-2xl uppercase">
                    Connexion
                </h2>
                <Segmented<Method>
                    block
                    size="large"
                    value={method}
                    onChange={setMethod}
                    options={[
                        {
                            value: 'code',
                            label: 'Code d’accès',
                            icon: <KeyRound className="size-4" aria-hidden />,
                        },
                        {
                            value: 'admin',
                            label: 'Admin',
                            icon: <ShieldCheck className="size-4" aria-hidden />,
                        },
                    ]}
                    className="font-display font-semibold [&_.ant-segmented-item-label]:inline-flex [&_.ant-segmented-item-label]:items-center [&_.ant-segmented-item-label]:justify-center [&_.ant-segmented-item-label]:gap-2"
                />

                {'code' === method ? (
                    <Form
                        key="code"
                        layout="vertical"
                        requiredMark={false}
                        onFinish={async ({ code }: { code: string }) => {
                            const result = await loginWithCode(code);
                            if (result.data) {
                                succeed(result.data.token);
                            }
                        }}
                        className="flex flex-col gap-5"
                    >
                        <p className="text-sm text-secondary">
                            Le code partagé permet de créer des joueurs et de saisir des matchs.
                        </p>
                        <Form.Item
                            name="code"
                            label="Code d’accès"
                            rules={[{ required: true, message: 'Saisissez le code.' }]}
                            className="mb-0"
                        >
                            <Input
                                size="large"
                                placeholder="ABCD-EFGH"
                                autoComplete="off"
                                autoCapitalize="characters"
                                spellCheck={false}
                                autoFocus
                                className="h-16! font-display text-2xl! font-bold tracking-[0.2em] uppercase"
                            />
                        </Form.Item>
                        <ErrorState error={codeState.error} />
                        <Button
                            type="submit"
                            variant="primary"
                            size="lg"
                            block
                            loading={codeState.isLoading}
                        >
                            Valider
                        </Button>
                    </Form>
                ) : (
                    <Form
                        key="admin"
                        layout="vertical"
                        requiredMark={false}
                        onFinish={async (values: { username: string; password: string }) => {
                            const result = await loginAdmin(values);
                            if (result.data) {
                                succeed(result.data.token);
                            }
                        }}
                        className="flex flex-col gap-1"
                    >
                        <Form.Item
                            name="username"
                            label="Identifiant"
                            rules={[{ required: true, message: 'Identifiant requis.' }]}
                        >
                            <Input size="large" autoComplete="username" autoFocus />
                        </Form.Item>
                        <Form.Item
                            name="password"
                            label="Mot de passe"
                            rules={[{ required: true, message: 'Mot de passe requis.' }]}
                        >
                            <Input.Password size="large" autoComplete="current-password" />
                        </Form.Item>
                        <ErrorState error={adminError} className="mb-5" />
                        <Button
                            type="submit"
                            variant="primary"
                            size="lg"
                            block
                            loading={adminState.isLoading}
                        >
                            Se connecter
                        </Button>
                    </Form>
                )}
            </section>
        </div>
    );
}
