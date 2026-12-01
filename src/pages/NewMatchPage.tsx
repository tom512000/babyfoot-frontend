import { useMemo } from 'react';
import { App, DatePicker, Form, Segmented, Select } from 'antd';
import dayjs, { type Dayjs } from 'dayjs';
import { Save, UserPlus } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useGetModesQuery } from '../api/modesApi';
import { useGetPlayersQuery } from '../api/playersApi';
import { useCreateMatchMutation } from '../api/matchesApi';
import { applyViolations } from '../api/formErrors';
import { getViolations } from '../api/errors';
import Badge from '../components/ui/Badge';
import Button from '../components/ui/Button';
import ScoreStepper from '../components/ui/ScoreStepper';
import { PageSkeleton } from '../components/ui/Skeleton';
import { ErrorState } from '../components/ui/States';
import type { Iri } from '../types/api';
import { cn } from '../utils/cn';

interface MatchForm {
    mode: Iri;
    winners: Iri[];
    losers: Iri[];
    scoreWinners: number;
    scoreLosers: number;
    playedDate: Dayjs;
}

interface TeamPanelProps {
    side: 'winners' | 'losers';
    teamSize: number;
    options: Array<{ value: Iri; label: string }>;
    excluded: Iri[];
}

function TeamPanel({ side, teamSize, options, excluded }: TeamPanelProps) {
    const winners = 'winners' === side;
    const label = winners ? 'Gagnants' : 'Perdants';
    const scoreField = winners ? 'scoreWinners' : 'scoreLosers';

    return (
        <fieldset
            className={cn(
                'relative flex min-w-0 flex-col gap-4 rounded-sm border bg-graphite p-4 tablet:p-5',
                winners ? 'border-lime/40' : 'border-line'
            )}
        >
            <span
                aria-hidden
                className={cn(
                    'absolute inset-x-0 top-0 h-1',
                    winners ? 'bg-lime' : 'bg-line-strong'
                )}
            />
            <legend className="sr-only">{label}</legend>
            <div className="flex items-center justify-between">
                <p className="font-display text-xl font-bold uppercase">{label}</p>
                <Badge tone={winners ? 'accent' : 'neutral'}>
                    {winners ? 'Victoire' : 'Défaite'}
                </Badge>
            </div>
            <Form.Item
                name={side}
                label={`Joueur${teamSize > 1 ? 's' : ''} (${teamSize})`}
                rules={[
                    {
                        validator: (_: unknown, value: Iri[] = []) =>
                            value.length === teamSize
                                ? Promise.resolve()
                                : Promise.reject(
                                      new Error(`${label} : ${teamSize} joueur(s) attendu(s).`)
                                  ),
                    },
                ]}
                className="mb-0"
            >
                <Select
                    mode="multiple"
                    maxCount={teamSize}
                    showSearch
                    optionFilterProp="label"
                    placeholder="Choisir"
                    options={options.filter((option) => !excluded.includes(option.value))}
                />
            </Form.Item>
            <Form.Item
                name={scoreField}
                label="Score"
                rules={[{ required: true }]}
                className="mb-0"
            >
                <ScoreStepper
                    label={`Score des ${label.toLowerCase()}`}
                    min={winners ? 1 : 0}
                    max={99}
                    accent={winners}
                />
            </Form.Item>
        </fieldset>
    );
}

export default function NewMatchPage() {
    const [form] = Form.useForm<MatchForm>();
    const { message } = App.useApp();
    const navigate = useNavigate();
    const modes = useGetModesQuery();
    const players = useGetPlayersQuery();
    const [createMatch, { isLoading, error }] = useCreateMatchMutation();

    const modeIri = Form.useWatch('mode', form);
    const winners = Form.useWatch('winners', form) ?? [];
    const losers = Form.useWatch('losers', form) ?? [];
    const mode = modes.data?.member.find((item) => item['@id'] === modeIri);
    const teamSize = mode?.teamPlayerNumber ?? 1;

    const playerOptions = useMemo(
        () =>
            (players.data?.member ?? [])
                .filter((player) => !player.archived)
                .map((player) => ({ value: player['@id'], label: player.nickname })),
        [players.data]
    );

    if (modes.isLoading || players.isLoading) {
        return <PageSkeleton />;
    }

    return (
        <div className="mx-auto flex w-full max-w-4xl flex-col gap-8">
            <header>
                <p className="kicker flex items-center gap-2 text-lime">
                    <span aria-hidden className="h-px w-6 bg-lime" />
                    Feuille de match
                </p>
                <h1 className="mt-3 text-hero uppercase">Nouveau match</h1>
            </header>

            <ErrorState error={modes.error ?? players.error} />

            <Form<MatchForm>
                form={form}
                layout="vertical"
                requiredMark={false}
                initialValues={{
                    mode: modes.data?.member[0]?.['@id'],
                    scoreWinners: 10,
                    scoreLosers: 0,
                    playedDate: dayjs(),
                }}
                onFinish={async (values) => {
                    try {
                        await createMatch({
                            ...values,
                            playedDate: values.playedDate.format(),
                        }).unwrap();
                        message.success('Match enregistré.');
                        navigate(mode ? `/modes/${mode.id}` : '/');
                    } catch (exception) {
                        applyViolations(form, exception);
                    }
                }}
                className="flex flex-col gap-6"
            >
                <Form.Item
                    name="mode"
                    label="Mode de jeu"
                    rules={[{ required: true }]}
                    className="mb-0"
                >
                    <Segmented
                        block
                        size="large"
                        options={(modes.data?.member ?? []).map((item) => ({
                            value: item['@id'],
                            label: item.name,
                        }))}
                        onChange={() => form.setFieldsValue({ winners: [], losers: [] })}
                        className="font-display font-semibold uppercase"
                    />
                </Form.Item>

                <div className="grid items-stretch gap-3 tablet:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)]">
                    <TeamPanel
                        side="winners"
                        teamSize={teamSize}
                        options={playerOptions}
                        excluded={losers}
                    />
                    <div
                        aria-hidden
                        className="flex items-center justify-center gap-3 tablet:flex-col"
                    >
                        <span className="h-px flex-1 bg-line tablet:h-auto tablet:w-px" />
                        <span className="numeral text-2xl text-muted italic">VS</span>
                        <span className="h-px flex-1 bg-line tablet:h-auto tablet:w-px" />
                    </div>
                    <TeamPanel
                        side="losers"
                        teamSize={teamSize}
                        options={playerOptions}
                        excluded={winners}
                    />
                </div>

                <Form.Item
                    name="playedDate"
                    label="Joué le"
                    rules={[{ required: true }]}
                    className="mb-0 tablet:max-w-xs"
                >
                    <DatePicker
                        showTime
                        size="large"
                        format="DD/MM/YYYY HH:mm"
                        className="w-full"
                        disabledDate={(day) => day.isAfter(dayjs())}
                    />
                </Form.Item>

                {0 === getViolations(error).length && <ErrorState error={error} />}

                <div className="flex flex-col-reverse gap-3 border-t border-line pt-6 tablet:flex-row tablet:items-center tablet:justify-between">
                    <Link
                        to="/players"
                        className="inline-flex min-h-11 items-center gap-2 self-center text-sm font-medium text-secondary hover:text-lime tablet:self-auto"
                    >
                        <UserPlus className="size-4" aria-hidden />
                        Joueur manquant ? L’ajouter
                    </Link>
                    <Button
                        type="submit"
                        variant="primary"
                        size="lg"
                        loading={isLoading}
                        icon={<Save className="size-5" aria-hidden />}
                        className="w-full tablet:w-auto"
                    >
                        Enregistrer le match
                    </Button>
                </div>
            </Form>
        </div>
    );
}
