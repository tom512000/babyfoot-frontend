import { App, Form, Input, InputNumber, Segmented, Select, Switch } from 'antd';
import { ArrowLeft, Save, Swords } from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import { useGetRegulationsQuery } from '../api/adminApi';
import { getViolations, isNotFound } from '../api/errors';
import { applyViolations } from '../api/formErrors';
import { useGetModesQuery } from '../api/modesApi';
import {
    useCreateTournamentMutation,
    useGetTournamentQuery,
    useUpdateTournamentMutation,
} from '../api/tournamentsApi';
import Button from '../components/ui/Button';
import { PageSkeleton } from '../components/ui/Skeleton';
import { ErrorState } from '../components/ui/States';
import type { Iri, TeamFormation, TournamentFormat, TournamentInput } from '../types/api';
import { FORMATS, TEAM_FORMATIONS } from '../utils/tournament';

interface TournamentForm {
    name: string;
    description?: string;
    mode: Iri;
    regulation?: Iri | null;
    format: TournamentFormat;
    teamFormation: TeamFormation;
    bestOf: number;
    countsForRanking: boolean;
    thirdPlaceMatch: boolean;
    groupCount?: number;
    qualifiersPerGroup?: number;
}

export default function TournamentFormPage() {
    const { id } = useParams<{ id: string }>();
    const editing = undefined !== id;
    const navigate = useNavigate();
    const { message } = App.useApp();
    const [form] = Form.useForm<TournamentForm>();
    const modes = useGetModesQuery();
    const regulations = useGetRegulationsQuery();
    const tournament = useGetTournamentQuery(id ?? '', { skip: !editing });
    const [createTournament, createState] = useCreateTournamentMutation();
    const [updateTournament, updateState] = useUpdateTournamentMutation();
    const format = Form.useWatch('format', form);
    const formation = Form.useWatch('teamFormation', form);
    const groups = 'groups_knockout' === format;
    const knockout = groups || 'single_elimination' === format;
    const locked = editing && 'draft' !== tournament.data?.status;
    const error = createState.error ?? updateState.error;

    if (modes.isLoading || (editing && tournament.isLoading)) {
        return <PageSkeleton />;
    }
    if (editing && !tournament.data) {
        return (
            <ErrorState
                error={
                    tournament.error && !isNotFound(tournament.error)
                        ? tournament.error
                        : { status: 404, data: { detail: 'Tournoi introuvable.' } }
                }
            />
        );
    }

    const current = tournament.data;
    const initialValues: Partial<TournamentForm> = current
        ? {
              name: current.name,
              description: current.description,
              mode: current.mode['@id'],
              regulation: current.regulation?.['@id'] ?? null,
              format: current.format,
              teamFormation: current.teamFormation,
              bestOf: current.bestOf,
              countsForRanking: current.countsForRanking,
              thirdPlaceMatch: current.thirdPlaceMatch,
              groupCount: current.groupCount ?? 2,
              qualifiersPerGroup: current.qualifiersPerGroup ?? 2,
          }
        : {
              mode: modes.data?.member[0]?.['@id'],
              format: 'single_elimination',
              teamFormation: 'seeded',
              bestOf: 1,
              countsForRanking: true,
              thirdPlaceMatch: false,
              groupCount: 2,
              qualifiersPerGroup: 2,
          };

    return (
        <div className="mx-auto flex w-full max-w-3xl flex-col gap-8">
            <Button
                to={current ? `/tournaments/${current.id}` : '/tournaments'}
                variant="tertiary"
                icon={<ArrowLeft className="size-4" aria-hidden />}
                className="-ml-3 self-start"
            >
                {current ? current.name : 'Tournois'}
            </Button>
            <header>
                <p className="kicker flex items-center gap-2 text-lime">
                    <Swords className="size-3.5" aria-hidden />
                    {editing ? 'Modifier' : 'Nouveau'}
                </p>
                <h1 className="mt-3 text-title uppercase tablet:text-hero">
                    {editing ? 'Le tournoi' : 'Tournoi'}
                </h1>
                {locked && (
                    <p className="mt-4 text-sm text-secondary">
                        Le tournoi a commencé : seuls le nom, la description et la prise en compte
                        dans le classement peuvent encore changer.
                    </p>
                )}
            </header>

            <Form<TournamentForm>
                form={form}
                layout="vertical"
                requiredMark={false}
                initialValues={initialValues}
                className="flex flex-col gap-2"
                onFinish={async (values) => {
                    const body: TournamentInput = locked
                        ? {
                              name: values.name,
                              description: values.description ?? null,
                              countsForRanking: values.countsForRanking,
                          }
                        : {
                              ...values,
                              description: values.description ?? null,
                              regulation: values.regulation ?? null,
                              thirdPlaceMatch:
                                  ('single_elimination' === values.format ||
                                      'groups_knockout' === values.format) &&
                                  values.thirdPlaceMatch,
                              groupCount:
                                  'groups_knockout' === values.format ? values.groupCount : null,
                              qualifiersPerGroup:
                                  'groups_knockout' === values.format
                                      ? values.qualifiersPerGroup
                                      : null,
                          };
                    try {
                        const saved = current
                            ? await updateTournament({ id: current.id, ...body }).unwrap()
                            : await createTournament(body).unwrap();
                        message.success(current ? 'Tournoi mis à jour.' : 'Tournoi créé.');
                        navigate(`/tournaments/${saved.id}`);
                    } catch (exception) {
                        applyViolations(form, exception);
                    }
                }}
            >
                <Form.Item
                    name="name"
                    label="Nom"
                    rules={[
                        { required: true, whitespace: true, message: 'Le nom est obligatoire.' },
                    ]}
                >
                    <Input size="large" maxLength={100} placeholder="Coupe d’hiver" />
                </Form.Item>
                <Form.Item name="description" label="Description (facultatif)">
                    <Input.TextArea rows={3} maxLength={2000} />
                </Form.Item>
                <Form.Item name="mode" label="Mode de jeu" rules={[{ required: true }]}>
                    <Segmented
                        block
                        size="large"
                        disabled={locked}
                        options={(modes.data?.member ?? []).map((mode) => ({
                            value: mode['@id'],
                            label: mode.name,
                        }))}
                        className="font-display font-semibold uppercase"
                    />
                </Form.Item>
                <Form.Item
                    name="format"
                    label="Format"
                    extra={FORMATS.find((item) => item.value === format)?.hint}
                    rules={[{ required: true }]}
                >
                    <Select
                        size="large"
                        disabled={locked}
                        options={FORMATS.map((item) => ({
                            value: item.value,
                            label: item.available ? item.label : `${item.label} — bientôt`,
                            disabled: !item.available,
                        }))}
                    />
                </Form.Item>
                {groups && (
                    <div className="grid gap-x-4 tablet:grid-cols-2">
                        <Form.Item
                            name="groupCount"
                            label="Nombre de poules"
                            rules={[{ required: true, message: 'Indiquez le nombre de poules.' }]}
                        >
                            <InputNumber
                                size="large"
                                min={1}
                                max={16}
                                precision={0}
                                disabled={locked}
                                className="w-full"
                            />
                        </Form.Item>
                        <Form.Item
                            name="qualifiersPerGroup"
                            label="Qualifiés par poule"
                            extra="Les premiers de chaque poule passent en phase finale, croisés : 1er A contre 2e B."
                            rules={[
                                {
                                    required: true,
                                    message: 'Indiquez le nombre de qualifiés par poule.',
                                },
                            ]}
                        >
                            <InputNumber
                                size="large"
                                min={1}
                                max={8}
                                precision={0}
                                disabled={locked}
                                className="w-full"
                            />
                        </Form.Item>
                    </div>
                )}
                <Form.Item
                    name="teamFormation"
                    label="Formation des équipes"
                    extra={TEAM_FORMATIONS.find((item) => item.value === formation)?.hint}
                    rules={[{ required: true }]}
                >
                    <Select
                        size="large"
                        disabled={locked}
                        options={TEAM_FORMATIONS.map((item) => ({
                            value: item.value,
                            label: item.label,
                        }))}
                    />
                </Form.Item>
                <Form.Item
                    name="bestOf"
                    label="Manches par rencontre"
                    extra="Au-delà d’une manche, la rencontre se gagne à la majorité."
                >
                    <Segmented
                        block
                        size="large"
                        disabled={locked}
                        options={[1, 3, 5].map((value) => ({ value, label: String(value) }))}
                        className="numeral"
                    />
                </Form.Item>
                {(regulations.data?.member.length ?? 0) > 0 && (
                    <Form.Item name="regulation" label="Règlement (facultatif)">
                        <Select
                            size="large"
                            allowClear
                            disabled={locked}
                            placeholder="Aucun"
                            options={regulations.data?.member.map((regulation) => ({
                                value: regulation['@id'],
                                label: regulation.name,
                            }))}
                        />
                    </Form.Item>
                )}
                <div className="flex flex-col gap-3 rounded-sm border border-line bg-graphite p-4">
                    <Form.Item
                        name="countsForRanking"
                        label="Compte pour le classement"
                        valuePropName="checked"
                        className="mb-0"
                        extra="Décoché : un tournoi amical, sans effet sur les points ni les rangs."
                    >
                        <Switch />
                    </Form.Item>
                    {knockout && (
                        <Form.Item
                            name="thirdPlaceMatch"
                            label="Match pour la 3e place"
                            valuePropName="checked"
                            className="mb-0"
                            extra="Les perdants des demi-finales jouent la 3e place."
                        >
                            <Switch disabled={locked} />
                        </Form.Item>
                    )}
                </div>

                {0 === getViolations(error).length && <ErrorState error={error} />}

                <div className="flex justify-end border-t border-line pt-6">
                    <Button
                        type="submit"
                        variant="primary"
                        size="lg"
                        loading={createState.isLoading || updateState.isLoading}
                        icon={<Save className="size-5" aria-hidden />}
                        className="w-full tablet:w-auto"
                    >
                        {editing ? 'Enregistrer' : 'Créer le tournoi'}
                    </Button>
                </div>
            </Form>
        </div>
    );
}
