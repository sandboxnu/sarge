import { Chip } from '@/lib/components/ui/Chip';
import { type EvaluationDisplayInfo } from '@/lib/types/position.types';
import { getPerformanceRatingLabel, getPerformanceRatingVariant } from '@/lib/utils/status.utils';

function initialOf(name: string): string {
    return name.trim().charAt(0).toUpperCase() || '?';
}

export function EvaluationsList({ evaluations }: { evaluations: EvaluationDisplayInfo[] }) {
    if (evaluations.length === 0) {
        return <span className="text-body-s text-sarge-gray-600">—</span>;
    }

    return (
        <div className="flex flex-col gap-2">
            {evaluations.map((evaluation) => (
                <div key={evaluation.reviewerId} className="flex items-center gap-2">
                    <span
                        className="bg-sarge-gray-200 text-sarge-gray-700 text-label-xs flex size-6 shrink-0 items-center justify-center rounded-full"
                        title={evaluation.reviewerName}
                    >
                        {initialOf(evaluation.reviewerName)}
                    </span>
                    <Chip variant={getPerformanceRatingVariant(evaluation.rating)}>
                        {getPerformanceRatingLabel(evaluation.rating)}
                    </Chip>
                </div>
            ))}
        </div>
    );
}
