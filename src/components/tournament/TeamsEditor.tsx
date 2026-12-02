import { useMemo, useState } from 'react';
import { App, Form, Input, Select } from 'antd';
import { Shuffle, Trash2, UserPlus, Users } from 'lucide-react';
import { getErrorMessage, getViolations } from '../../api/errors';
import { applyViolations } from '../../api/formErrors';
import { useGetPlayersQuery } from '../../api/playersApi';
import {
    useAddTeamMutation,
    useDeleteTeamMutation,
    useUpdateTournamentMutation,
} from '../../api/tournamentsApi';
import type { Bracket, Iri, Tournament } from '../../types/api';
import Avatar from '../ui/Avatar';
import Button from '../ui/Button';
import { EmptyState } from '../ui/States';

interface TeamForm {
    players: Iri[];
    name?: string;
}

interface TeamsEditorProps {
    tournament: Tournament;
    bracket: Bracket;
    editable: boolean;
}

const playerIri = (id: string): Iri => `/api/players/${id}`;

function ParticipantsEditor({ tournament, bracket }: Omit<TeamsEditorProps, 'editable'>) {
    const { message } = App.useApp();
    const players = useGetPlayersQuery();
    const [updateTournament, { isLoading }] = useUpdateTournamentMutation();
    const initial = bracket.participants.map((player) => playerIri(player.id));
    const [selected, setSelected] = useState<Iri[]>(initial);
    const size = tournament.mode.teamPlayerNumber;
    const options = (players.data?.member ?? [])
        .filter((player) => !player.archived)
        .map((player) => ({ value: player['@id'], label: player.nickname }));
    const valid = selected.length >= 2 * size && 0 === selected.length % size;

    return (
        <div className="flex flex-col gap-4 rounded-sm border border-line bg-graphite p-4 tablet:p-5">
            <p className="text-sm text-secondary">
                Choisissez les joueurs : les équipes de {size} seront tirées au hasard au lancement.
            </p>
            <Select
                mode="multiple"
                size="large"
                showSearch
                optionFilterProp="label"
                placeholder="Ajouter des joueurs"
                aria-label="Participants"
                value={selected}
                onChange={setSelected}
                options={options}
                loading={players.isLoading}
            />
            <div className="flex flex-col gap-3 tablet:flex-row tablet:items-center tablet:justify-between">
                <p className={valid ? 'text-sm text-secondary' : 'text-sm text-warning'}>
                    {selected.length} joueur(s)
                    {size > 1 && ` · ${Math.floor(selected.length / size)} équipe(s)`}
                    {!valid &&
                        (selected.length < 2 * size
                            ? ` — il en faut au moins ${2 * size}`
                            : ` — un multiple de ${size} est nécessaire`)}
                </p>
                <Button
                    variant="secondary"
                    loading={isLoading}
                    onClick={async () => {
                        try {
                            await updateTournament({
                                id: tournament.id,
                                participants: selected,
                            }).unwrap();
                            message.success('Participants enregistrés.');
                        } catch (error) {
                            message.error(getErrorMessage(error));
                        }
                    }}
                >
                    Enregistrer les participants
                </Button>
            </div>
        </div>
    );
}

function TeamBuilder({ tournament, bracket }: Omit<TeamsEditorProps, 'editable'>) {
    const [form] = Form.useForm<TeamForm>();
    const { message } = App.useApp();
    const players = useGetPlayersQuery();
    const [addTeam, { isLoading }] = useAddTeamMutation();
    const size = tournament.mode.teamPlayerNumber;
    const taken = useMemo(
        () =>
            new Set(
                bracket.teams.flatMap((team) => team.players.map((player) => playerIri(player.id)))
            ),
        [bracket.teams]
    );
    const options = (players.data?.member ?? [])
        .filter((player) => !player.archived && !taken.has(player['@id']))
        .map((player) => ({ value: player['@id'], label: player.nickname }));

    return (
        <Form<TeamForm>
            form={form}
            layout="vertical"
            requiredMark={false}
            className="grid gap-x-3 rounded-sm border border-line bg-graphite p-4 tablet:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_auto] tablet:items-end tablet:p-5"
            onFinish={async (values) => {
                try {
                    await addTeam({ tournament: tournament.id, ...values }).unwrap();
                    form.resetFields();
                    message.success('Équipe ajoutée.');
                } catch (error) {
                    if (getViolations(error).length) {
                        applyViolations(form, error);
                    } else {
                        message.error(getErrorMessage(error));
                    }
                }
            }}
        >
            <Form.Item
                name="players"
                label={1 === size ? 'Joueur' : `Joueurs (${size})`}
                rules={[
                    {
                        validator: (_: unknown, value: Iri[] = []) =>
                            value.length === size
                                ? Promise.resolve()
                                : Promise.reject(new Error(`${size} joueur(s) attendu(s).`)),
                    },
                ]}
            >
                <Select
                    mode="multiple"
                    size="large"
                    maxCount={size}
                    showSearch
                    optionFilterProp="label"
                    placeholder="Choisir"
                    options={options}
                    loading={players.isLoading}
                />
            </Form.Item>
            {size > 1 && (
                <Form.Item name="name" label="Nom (facultatif)">
                    <Input size="large" maxLength={120} placeholder="Pseudos par défaut" />
                </Form.Item>
            )}
            <Form.Item label={<span className="sr-only">Ajouter</span>}>
                <Button
                    type="submit"
                    variant="secondary"
                    size="lg"
                    loading={isLoading}
                    icon={<UserPlus className="size-5" aria-hidden />}
                    className="w-full"
                >
                    Ajouter l’équipe
                </Button>
            </Form.Item>
        </Form>
    );
}

export default function TeamsEditor({ tournament, bracket, editable }: TeamsEditorProps) {
    const { message, modal } = App.useApp();
    const [deleteTeam] = useDeleteTeamMutation();
    const random = 'random' === tournament.teamFormation;

    return (
        <div className="flex flex-col gap-4">
            {editable &&
                (random ? (
                    <ParticipantsEditor tournament={tournament} bracket={bracket} />
                ) : (
                    <TeamBuilder tournament={tournament} bracket={bracket} />
                ))}

            {random ? (
                !editable && (
                    <EmptyState
                        icon={<Shuffle />}
                        title={`${bracket.participants.length} participant(s)`}
                        text="Les équipes seront tirées au hasard au lancement du tournoi."
                    />
                )
            ) : bracket.teams.length ? (
                <ul className="grid gap-2 tablet:grid-cols-2 desktop:grid-cols-3">
                    {bracket.teams.map((team) => (
                        <li
                            key={team.id}
                            className="flex min-h-16 items-center gap-3 rounded-sm border border-line bg-graphite p-3"
                        >
                            <span aria-hidden className="flex -space-x-2">
                                {team.players.map((player) => (
                                    <Avatar
                                        key={player.id}
                                        filePath={player.avatar?.filePath}
                                        name={player.nickname}
                                        size={36}
                                        decorative
                                    />
                                ))}
                            </span>
                            <span className="min-w-0 flex-1 truncate font-display font-semibold">
                                {team.name}
                            </span>
                            {editable && (
                                <Button
                                    variant="tertiary"
                                    iconOnly
                                    aria-label={`Retirer l’équipe ${team.name}`}
                                    onClick={() =>
                                        modal.confirm({
                                            title: `Retirer « ${team.name} » ?`,
                                            okText: 'Retirer',
                                            okButtonProps: { danger: true },
                                            cancelText: 'Annuler',
                                            onOk: async () => {
                                                try {
                                                    await deleteTeam({
                                                        tournament: tournament.id,
                                                        team: team.id,
                                                    }).unwrap();
                                                } catch (error) {
                                                    message.error(getErrorMessage(error));
                                                }
                                            },
                                        })
                                    }
                                >
                                    <Trash2 className="size-5" aria-hidden />
                                </Button>
                            )}
                        </li>
                    ))}
                </ul>
            ) : (
                <EmptyState
                    icon={<Users />}
                    title="Aucune équipe"
                    text={
                        editable
                            ? 'Ajoutez au moins deux équipes pour lancer le tournoi.'
                            : 'Les équipes n’ont pas encore été composées.'
                    }
                />
            )}
        </div>
    );
}
