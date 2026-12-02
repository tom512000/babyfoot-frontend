import { useEffect } from 'react';
import { App, Form, Modal, Segmented } from 'antd';
import { getErrorMessage, getViolations } from '../../api/errors';
import { applyViolations } from '../../api/formErrors';
import { useRecordGameMutation } from '../../api/tournamentsApi';
import type { BracketMatch, BracketTeam, MatchSide } from '../../types/api';
import Button from '../ui/Button';
import ScoreStepper from '../ui/ScoreStepper';

interface GameForm {
    winner: MatchSide;
    scoreWinners: number;
    scoreLosers: number;
}

interface GameDialogProps {
    tournamentId: string;
    match: BracketMatch | null;
    teams: Map<string, BracketTeam>;
    onClose: () => void;
}

export default function GameDialog({ tournamentId, match, teams, onClose }: GameDialogProps) {
    const [form] = Form.useForm<GameForm>();
    const { message } = App.useApp();
    const [recordGame, { isLoading }] = useRecordGameMutation();
    const teamA = match?.teamA ? teams.get(match.teamA) : undefined;
    const teamB = match?.teamB ? teams.get(match.teamB) : undefined;
    const winner = Form.useWatch('winner', form);
    const winnerName = ('b' === winner ? teamB : teamA)?.name ?? 'Gagnant';
    const loserName = ('b' === winner ? teamA : teamB)?.name ?? 'Perdant';
    const round = match ? match.games.length + 1 : 1;

    useEffect(() => {
        if (match) {
            form.resetFields();
        }
    }, [match, form]);

    return (
        <Modal
            open={null !== match}
            title={match && match.games.length ? `Manche ${round}` : 'Résultat de la rencontre'}
            footer={null}
            onCancel={onClose}
            destroyOnHidden
        >
            {match && (
                <Form<GameForm>
                    form={form}
                    layout="vertical"
                    requiredMark={false}
                    initialValues={{ winner: 'a', scoreWinners: 10, scoreLosers: 0 }}
                    className="flex flex-col gap-2 pt-4"
                    onFinish={async (values) => {
                        try {
                            await recordGame({
                                tournament: tournamentId,
                                match: match.id,
                                ...values,
                            }).unwrap();
                            message.success('Manche enregistrée.');
                            onClose();
                        } catch (error) {
                            if (getViolations(error).length) {
                                applyViolations(form, error);
                            } else {
                                message.error(getErrorMessage(error));
                                onClose();
                            }
                        }
                    }}
                >
                    <Form.Item name="winner" label="Équipe gagnante" className="mb-3">
                        <Segmented
                            block
                            size="large"
                            options={[
                                { value: 'a', label: teamA?.name ?? 'Équipe A' },
                                { value: 'b', label: teamB?.name ?? 'Équipe B' },
                            ]}
                            className="font-display font-semibold"
                        />
                    </Form.Item>
                    <div className="grid gap-x-4 tablet:grid-cols-2">
                        <Form.Item
                            name="scoreWinners"
                            label={`Score de ${winnerName}`}
                            rules={[{ required: true, message: 'Score obligatoire.' }]}
                        >
                            <ScoreStepper
                                label={`Score de ${winnerName}`}
                                min={1}
                                max={99}
                                accent
                            />
                        </Form.Item>
                        <Form.Item
                            name="scoreLosers"
                            label={`Score de ${loserName}`}
                            rules={[{ required: true, message: 'Score obligatoire.' }]}
                        >
                            <ScoreStepper label={`Score de ${loserName}`} min={0} max={99} />
                        </Form.Item>
                    </div>
                    <div className="flex flex-col-reverse gap-2 tablet:flex-row tablet:justify-end">
                        <Button variant="tertiary" onClick={onClose}>
                            Annuler
                        </Button>
                        <Button type="submit" variant="primary" loading={isLoading}>
                            Enregistrer
                        </Button>
                    </div>
                </Form>
            )}
        </Modal>
    );
}
