import type { FormInstance } from 'antd';
import { getViolations } from './errors';

export function applyViolations(form: FormInstance, error: unknown): boolean {
    const violations = getViolations(error);
    if (0 === violations.length) {
        return false;
    }

    const byField = new Map<string, string[]>();
    for (const { propertyPath, message } of violations) {
        byField.set(propertyPath, [...(byField.get(propertyPath) ?? []), message]);
    }
    form.setFields([...byField].map(([name, errors]) => ({ name, errors })));

    return true;
}
