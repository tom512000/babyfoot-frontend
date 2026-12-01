import { useState } from 'react';
import { App, Dropdown, Form, Input, Modal } from 'antd';
import {
    Archive,
    ArchiveRestore,
    Camera,
    Ellipsis,
    Search,
    Trash2,
    UserPlus,
    Users,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import {
    useCreatePlayerMutation,
    useDeletePlayerMutation,
    useGetPlayersQuery,
    useUpdatePlayerMutation,
} from '../api/playersApi';
import { applyViolations } from '../api/formErrors';
import { getErrorMessage } from '../api/errors';
import Avatar from '../components/ui/Avatar';
import Badge from '../components/ui/Badge';
import Button from '../components/ui/Button';
import { SkeletonList } from '../components/ui/Skeleton';
import { EmptyState, ErrorState } from '../components/ui/States';
import { useImageUpload } from '../hooks/useImageUpload';
import { useSession } from '../store';
import type { Player, PlayerInput } from '../types/api';
import { cn } from '../utils/cn';
import { realName } from '../utils/format';

function AvatarUpload({ player }: { player: Player }) {
    const { open, input, isLoading } = useImageUpload(
        'player',
        player.id,
        `Changer l’avatar de ${player.nickname}`
    );

    return (
        <>
            {input}
            <button
                type="button"
                onClick={open}
                aria-label={`Changer l’avatar de ${player.nickname}`}
                aria-busy={isLoading || undefined}
                className="group/avatar relative z-10 shrink-0 rounded-full"
            >
                <Avatar
                    filePath={player.avatar?.filePath}
                    name={player.nickname}
                    size={52}
                    decorative
                />
                <span
                    aria-hidden
                    className={cn(
                        'absolute -right-0.5 -bottom-0.5 flex size-6 items-center justify-center rounded-full border-2 border-graphite bg-elevated text-secondary transition-colors duration-(--duration-press) group-hover/avatar:bg-lime group-hover/avatar:text-on-accent',
                        isLoading && 'animate-pulse bg-lime text-on-accent'
                    )}
                >
                    <Camera className="size-3" />
                </span>
            </button>
        </>
    );
}

function PlayerTile({ player, index }: { player: Player; index: number }) {
    const session = useSession();
    const { message, modal } = App.useApp();
    const [updatePlayer] = useUpdatePlayerMutation();
    const [deletePlayer] = useDeletePlayerMutation();
    const fullName = realName(player);

    return (
        <li
            className={cn(
                'relative flex min-h-19 items-center gap-3 rounded-sm border border-line bg-graphite p-3 pr-2 transition-colors duration-(--duration-ui) hover:border-line-strong hover:bg-hover animate-rise',
                player.archived && 'opacity-60'
            )}
            style={{ animationDelay: `${Math.min(index, 12) * 25}ms` }}
        >
            {session?.isMember ? (
                <AvatarUpload player={player} />
            ) : (
                <Avatar
                    filePath={player.avatar?.filePath}
                    name={player.nickname}
                    size={52}
                    decorative
                />
            )}
            <div className="min-w-0 flex-1">
                <Link
                    to={`/players/${player.id}`}
                    className="stretched-link block truncate font-display text-lg leading-tight font-semibold"
                >
                    {player.nickname}
                </Link>
                <div className="mt-1 flex min-w-0 items-center gap-2">
                    {fullName && <span className="truncate text-xs text-muted">{fullName}</span>}
                    {player.archived && <Badge>Archivé</Badge>}
                </div>
            </div>
            {session?.isAdmin && (
                <Dropdown
                    trigger={['click']}
                    placement="bottomRight"
                    menu={{
                        items: [
                            {
                                key: 'archive',
                                icon: player.archived ? (
                                    <ArchiveRestore className="size-4" />
                                ) : (
                                    <Archive className="size-4" />
                                ),
                                label: player.archived ? 'Réactiver' : 'Archiver',
                            },
                            { type: 'divider' },
                            {
                                key: 'delete',
                                danger: true,
                                icon: <Trash2 className="size-4" />,
                                label: 'Supprimer',
                            },
                        ],
                        onClick: async ({ key }) => {
                            if ('archive' === key) {
                                try {
                                    await updatePlayer({
                                        id: player.id,
                                        archived: !player.archived,
                                    }).unwrap();
                                } catch (error) {
                                    message.error(getErrorMessage(error));
                                }
                                return;
                            }
                            modal.confirm({
                                title: 'Supprimer ce joueur ?',
                                content: 'Impossible s’il a déjà joué : archivez-le plutôt.',
                                okText: 'Supprimer',
                                okButtonProps: { danger: true },
                                cancelText: 'Annuler',
                                onOk: async () => {
                                    try {
                                        await deletePlayer(player.id).unwrap();
                                    } catch (error) {
                                        message.error(getErrorMessage(error));
                                    }
                                },
                            });
                        },
                    }}
                >
                    <Button
                        variant="tertiary"
                        iconOnly
                        aria-label={`Actions pour ${player.nickname}`}
                        className="relative z-10"
                    >
                        <Ellipsis className="size-5" aria-hidden />
                    </Button>
                </Dropdown>
            )}
        </li>
    );
}

export default function PlayersPage() {
    const session = useSession();
    const { message } = App.useApp();
    const [form] = Form.useForm<PlayerInput>();
    const [search, setSearch] = useState('');
    const [creating, setCreating] = useState(false);
    const players = useGetPlayersQuery();
    const [createPlayer, createState] = useCreatePlayerMutation();

    const listed = (players.data?.member ?? []).filter(
        (player) => session?.isAdmin || !player.archived
    );
    const visible = listed.filter((player) =>
        `${player.nickname} ${player.firstName ?? ''} ${player.lastName ?? ''}`
            .toLowerCase()
            .includes(search.toLowerCase())
    );

    return (
        <div className="flex flex-col gap-8">
            <header className="flex flex-col gap-6">
                <div className="flex items-end justify-between gap-4">
                    <div>
                        <p className="kicker flex items-center gap-2 text-lime">
                            <Users className="size-3.5" aria-hidden />
                            Effectif
                        </p>
                        <h1 className="mt-3 text-hero uppercase">Joueurs</h1>
                    </div>
                    <p
                        aria-label={`${visible.length} joueurs affichés`}
                        className="numeral outline-text text-mega"
                    >
                        {players.isLoading ? '' : visible.length}
                    </p>
                </div>
                <div className="flex flex-col gap-3 tablet:flex-row">
                    <Input
                        size="large"
                        allowClear
                        prefix={<Search className="mr-1 size-4 text-muted" aria-hidden />}
                        placeholder="Rechercher un joueur"
                        aria-label="Rechercher un joueur"
                        onChange={(event) => setSearch(event.target.value)}
                        className="tablet:max-w-sm"
                    />
                    {session?.isMember && (
                        <Button
                            variant="primary"
                            size="lg"
                            icon={<UserPlus className="size-5" aria-hidden />}
                            onClick={() => setCreating(true)}
                            className="tablet:ml-auto"
                        >
                            Ajouter un joueur
                        </Button>
                    )}
                </div>
                {!session && (
                    <p className="text-sm text-secondary">
                        <Link
                            to="/login"
                            className="font-semibold text-lime underline-offset-4 hover:underline"
                        >
                            Connectez-vous
                        </Link>{' '}
                        pour ajouter des joueurs.
                    </p>
                )}
            </header>

            {players.isLoading ? (
                <SkeletonList rows={6} />
            ) : players.error ? (
                <ErrorState error={players.error} onRetry={players.refetch} />
            ) : visible.length ? (
                <ul className="grid gap-2 tablet:grid-cols-2 desktop:grid-cols-3">
                    {visible.map((player, index) => (
                        <PlayerTile key={player.id} player={player} index={index} />
                    ))}
                </ul>
            ) : (
                <EmptyState
                    icon={<Users />}
                    title={listed.length ? 'Aucun joueur trouvé' : 'Aucun joueur'}
                    text={
                        listed.length
                            ? 'Essayez une autre recherche.'
                            : 'Ajoutez le premier joueur pour commencer.'
                    }
                />
            )}

            <Modal
                open={creating}
                title="Nouveau joueur"
                footer={null}
                onCancel={() => setCreating(false)}
                forceRender
            >
                <Form<PlayerInput>
                    form={form}
                    layout="vertical"
                    requiredMark={false}
                    className="pt-4"
                    onFinish={async (values) => {
                        try {
                            await createPlayer(values).unwrap();
                            form.resetFields();
                            setCreating(false);
                            message.success('Joueur ajouté.');
                        } catch (error) {
                            applyViolations(form, error);
                        }
                    }}
                >
                    <Form.Item
                        name="nickname"
                        label="Pseudo"
                        rules={[{ required: true, message: 'Le pseudo est obligatoire.' }]}
                    >
                        <Input maxLength={50} autoComplete="off" />
                    </Form.Item>
                    <div className="grid gap-x-3 tablet:grid-cols-2">
                        <Form.Item name="firstName" label="Prénom">
                            <Input maxLength={100} autoComplete="off" />
                        </Form.Item>
                        <Form.Item name="lastName" label="Nom">
                            <Input maxLength={100} autoComplete="off" />
                        </Form.Item>
                    </div>
                    <div className="flex flex-col-reverse gap-2 tablet:flex-row tablet:justify-end">
                        <Button variant="tertiary" onClick={() => setCreating(false)}>
                            Annuler
                        </Button>
                        <Button type="submit" variant="primary" loading={createState.isLoading}>
                            Ajouter
                        </Button>
                    </div>
                </Form>
            </Modal>
        </div>
    );
}
