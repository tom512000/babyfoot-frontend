import { useMemo } from 'react';
import { App, Button, DatePicker, Form, InputNumber, Select } from 'antd';
import dayjs, { type Dayjs } from 'dayjs';
import { Link, useNavigate } from 'react-router-dom';
import { ErrorMessage, PageLoader } from '../components/PageState';
import { useGetModesQuery } from '../api/modesApi';
import { useGetPlayersQuery } from '../api/playersApi';
import { useCreateMatchMutation } from '../api/matchesApi';
import { applyViolations } from '../api/formErrors';
import { getViolations } from '../api/errors';
import type { Iri } from '../types/api';

interface MatchForm {
    mode: Iri;
    winners: Iri[];
    losers: Iri[];
    scoreWinners: number;
    scoreLosers: number;
    playedDate: Dayjs;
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
        return <PageLoader />;
    }

    const teamRule = (label: string) => ({
        validator: (_: unknown, value: Iri[] = []) =>
            value.length === teamSize
                ? Promise.resolve()
                : Promise.reject(new Error(`${label} : ${teamSize} joueur(s) attendu(s).`)),
    });

    return (
        <section className="p-3 rounded-lg bg-[#323645]">
            <h1 className="mb-3 text-white font-lexend font-bold text-2xl">Nouveau match</h1>
            <ErrorMessage error={modes.error ?? players.error} />
            <Form<MatchForm>
                form={form}
                layout="vertical"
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
            >
                <Form.Item name="mode" label="Mode" rules={[{ required: true }]}>
                    <Select
                        options={modes.data?.member.map((item) => ({
                            value: item['@id'],
                            label: item.name,
                        }))}
                        onChange={() => form.setFieldsValue({ winners: [], losers: [] })}
                    />
                </Form.Item>
                <Form.Item name="winners" label="Gagnants" rules={[teamRule('Gagnants')]}>
                    <Select
                        mode="multiple"
                        maxCount={teamSize}
                        showSearch
                        optionFilterProp="label"
                        options={playerOptions.filter((option) => !losers.includes(option.value))}
                    />
                </Form.Item>
                <Form.Item name="losers" label="Perdants" rules={[teamRule('Perdants')]}>
                    <Select
                        mode="multiple"
                        maxCount={teamSize}
                        showSearch
                        optionFilterProp="label"
                        options={playerOptions.filter((option) => !winners.includes(option.value))}
                    />
                </Form.Item>
                <div className="flex gap-3">
                    <Form.Item
                        name="scoreWinners"
                        label="Score gagnants"
                        rules={[{ required: true }]}
                        className="flex-1"
                    >
                        <InputNumber min={1} max={99} className="w-full" />
                    </Form.Item>
                    <Form.Item
                        name="scoreLosers"
                        label="Score perdants"
                        rules={[{ required: true }]}
                        className="flex-1"
                    >
                        <InputNumber min={0} max={99} className="w-full" />
                    </Form.Item>
                </div>
                <Form.Item name="playedDate" label="Joué le" rules={[{ required: true }]}>
                    <DatePicker
                        showTime
                        format="DD/MM/YYYY HH:mm"
                        className="w-full"
                        disabledDate={(day) => day.isAfter(dayjs())}
                    />
                </Form.Item>
                {0 === getViolations(error).length && <ErrorMessage error={error} />}
                <div className="flex justify-between items-center">
                    <Link to="/players" className="text-sm">
                        Joueur manquant ? L’ajouter
                    </Link>
                    <Button type="primary" htmlType="submit" loading={isLoading}>
                        Enregistrer
                    </Button>
                </div>
            </Form>
        </section>
    );
}
