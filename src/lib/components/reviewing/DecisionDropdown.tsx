'use client';

import { type DecisionStatus } from '@/generated/prisma';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/lib/components/ui/Select';
import { getDecisionStatusLabel, getDecisionStatusVariant } from '@/lib/utils/status.utils';
import { cn } from '@/lib/utils/cn.utils';

const DECISIONS: DecisionStatus[] = ['PENDING', 'ACCEPTED', 'REJECTED'];

const variantClassName: Record<ReturnType<typeof getDecisionStatusVariant>, string> = {
    neutral: 'bg-sarge-gray-200 text-sarge-gray-600',
    success: 'bg-sarge-success-100 text-sarge-success-800',
    error: 'bg-sarge-error-200 text-sarge-error-700',
    warning: 'bg-sarge-warning-100 text-sarge-warning-500',
    primary: 'bg-sarge-primary-200 text-sarge-primary-600',
    outline: 'border border-sarge-gray-500 bg-sarge-gray-50 text-sarge-gray-600',
};

export function DecisionDropdown({
    value,
    onChange,
}: {
    value: DecisionStatus;
    onChange: (value: DecisionStatus) => void;
}) {
    return (
        <Select value={value} onValueChange={(next) => onChange(next as DecisionStatus)}>
            <SelectTrigger
                className={cn(
                    'text-label-xs h-auto w-fit gap-1.5 rounded-lg border-0 px-2 py-1',
                    variantClassName[getDecisionStatusVariant(value)]
                )}
            >
                <SelectValue>{getDecisionStatusLabel(value)}</SelectValue>
            </SelectTrigger>
            <SelectContent>
                {DECISIONS.map((decision) => (
                    <SelectItem key={decision} value={decision}>
                        {getDecisionStatusLabel(decision)}
                    </SelectItem>
                ))}
            </SelectContent>
        </Select>
    );
}
