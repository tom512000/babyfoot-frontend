import type { RuleProps } from "./rule";

export interface RegulationProps {
    id: string;
    name: string;
    description: string;
    createdDate: string;
    editedDate: string;
    rules: RuleProps[];
}
