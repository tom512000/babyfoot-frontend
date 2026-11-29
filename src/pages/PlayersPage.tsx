import { useState } from 'react';
import { App, Button, Form, Input, Popconfirm, Switch, Tag } from 'antd';
import { Link } from 'react-router-dom';
import Avatar from '../components/Avatar';
import ImageUploader from '../components/ImageUploader';
import { ErrorMessage, PageLoader } from '../components/PageState';
import {
    useCreatePlayerMutation,
    useDeletePlayerMutation,
    useGetPlayersQuery,
    useUpdatePlayerMutation,
} from '../api/playersApi';
import { applyViolations } from '../api/formErrors';
import { getErrorMessage } from '../api/errors';
import { useSession } from '../store';
import type { PlayerInput } from '../types/api';

export default function PlayersPage() {
    const session = useSession();
    const { message } = App.useApp();
    const [form] = Form.useForm<PlayerInput>();
    const [search, setSearch] = useState('');
    const players = useGetPlayersQuery();
    const [createPlayer, createState] = useCreatePlayerMutation();
    const [updatePlayer] = useUpdatePlayerMutation();
    const [deletePlayer] = useDeletePlayerMutation();

    if (players.isLoading) {
        return <PageLoader />;
    }

    const visible = (players.data?.member ?? []).filter(
        (player) =>
            (session?.isAdmin || !player.archived) &&
            `${player.nickname} ${player.firstName ?? ''} ${player.lastName ?? ''}`
                .toLowerCase()
                .includes(search.toLowerCase())
    );

    return (
        <>
            {session?.isMember && (
                <section className="p-3 rounded-lg bg-[#323645]">
                    <h2 className="mb-3 text-white font-lexend font-medium">Ajouter un joueur</h2>
                    <Form<PlayerInput>
                        form={form}
                        layout="vertical"
                        onFinish={async (values) => {
                            try {
                                await createPlayer(values).unwrap();
                                form.resetFields();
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
                            <Input maxLength={50} />
                        </Form.Item>
                        <div className="flex gap-3">
                            <Form.Item name="firstName" label="Prénom" className="flex-1">
                                <Input maxLength={100} />
                            </Form.Item>
                            <Form.Item name="lastName" label="Nom" className="flex-1">
                                <Input maxLength={100} />
                            </Form.Item>
                        </div>
                        <Button type="primary" htmlType="submit" loading={createState.isLoading}>
                            Ajouter
                        </Button>
                    </Form>
                </section>
            )}

            <section className="flex flex-col gap-2">
                <div className="flex justify-between items-center gap-3">
                    <p className="font-lexend font-medium text-white">Joueurs ({visible.length})</p>
                    <Input.Search
                        allowClear
                        placeholder="Rechercher"
                        className="max-w-48"
                        onChange={(event) => setSearch(event.target.value)}
                    />
                </div>
                <ErrorMessage error={players.error} />
                {!session && (
                    <p className="text-gray-400 text-sm">
                        <Link to="/login">Connectez-vous</Link> pour ajouter des joueurs.
                    </p>
                )}
                {visible.map((player) => (
                    <div
                        key={player.id}
                        className="flex items-center gap-3 p-1.5 rounded-lg bg-[#323645]"
                    >
                        <Avatar filePath={player.avatar?.filePath} alt={player.nickname} />
                        <div className="flex flex-col flex-1">
                            <span className="text-white font-lexend font-medium">
                                {player.nickname} {player.archived && <Tag>archivé</Tag>}
                            </span>
                            <span className="text-gray-400 font-lexend text-xs">
                                {[player.firstName, player.lastName].filter(Boolean).join(' ')}
                            </span>
                        </div>
                        {session?.isMember && (
                            <ImageUploader target="player" id={player.id} label="Avatar" />
                        )}
                        {session?.isAdmin && (
                            <>
                                <Switch
                                    size="small"
                                    checked={!player.archived}
                                    checkedChildren="actif"
                                    unCheckedChildren="archivé"
                                    onChange={async (active) => {
                                        try {
                                            await updatePlayer({
                                                id: player.id,
                                                archived: !active,
                                            }).unwrap();
                                        } catch (error) {
                                            message.error(getErrorMessage(error));
                                        }
                                    }}
                                />
                                <Popconfirm
                                    title="Supprimer ce joueur ?"
                                    description="Impossible s’il a déjà joué : archivez-le plutôt."
                                    onConfirm={async () => {
                                        try {
                                            await deletePlayer(player.id).unwrap();
                                        } catch (error) {
                                            message.error(getErrorMessage(error));
                                        }
                                    }}
                                >
                                    <Button size="small" danger>
                                        Supprimer
                                    </Button>
                                </Popconfirm>
                            </>
                        )}
                    </div>
                ))}
            </section>
        </>
    );
}
