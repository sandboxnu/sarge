import { type PerformanceRating } from '@/generated/prisma';
import PerformanceIcon from '@/lib/components/reviewing/PerformanceIcon';
import { type RatingCounts } from '@/lib/types/reviewing.types';
import { cn } from '@/lib/utils/cn.utils';

// Ordered best to worst; ungraded last
const SEGMENTS: { key: keyof RatingCounts; className: string }[] = [
    { key: 'EXCEEDING_EXPECTATIONS', className: 'stroke-sarge-primary-500' },
    { key: 'MEETS_EXPECTATIONS', className: 'stroke-sarge-success-500' },
    // sarge-warning-400 token is #fcb499, not the Figma #fcb449
    { key: 'BELOW_EXPECTATIONS', className: 'stroke-[#fcb449]' },
    { key: 'NEEDS_DEVELOPMENT', className: 'stroke-sarge-error-500' },
    { key: 'UNGRADED', className: 'stroke-sarge-gray-300' },
];

const RATINGS: PerformanceRating[] = [
    'EXCEEDING_EXPECTATIONS',
    'MEETS_EXPECTATIONS',
    'BELOW_EXPECTATIONS',
    'NEEDS_DEVELOPMENT',
];

const CENTER = 22.5;
const RADIUS = 14.75;
const STROKE_WIDTH = 3.25;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;
// Space between segments, plus room for the rounded caps that extend past each end
const GAP = 2 + STROKE_WIDTH;

// Most frequent rating; ties go to the lower category. Null when nothing is rated.
function getTopRating(counts: RatingCounts): PerformanceRating | null {
    let top: PerformanceRating | null = null;
    for (const rating of RATINGS) {
        if (counts[rating] > 0 && (top === null || counts[rating] >= counts[top])) {
            top = rating;
        }
    }
    return top;
}

export default function SummaryCircle({
    counts,
    className,
}: {
    counts: RatingCounts;
    className?: string;
}) {
    const total = SEGMENTS.reduce((sum, { key }) => sum + counts[key], 0);
    const visible = SEGMENTS.filter(({ key }) => counts[key] > 0);
    const topRating = getTopRating(counts);

    let offset = 0;

    return (
        <div className={cn('relative size-[45px] shrink-0', className)}>
            <svg
                viewBox="0 0 45 45"
                fill="none"
                aria-hidden="true"
                className="size-full -rotate-90"
            >
                {visible.length <= 1 ? (
                    <circle
                        cx={CENTER}
                        cy={CENTER}
                        r={RADIUS}
                        strokeWidth={STROKE_WIDTH}
                        className={visible[0]?.className ?? 'stroke-sarge-gray-300'}
                    />
                ) : (
                    visible.map(({ key, className: strokeClassName }) => {
                        const share = (counts[key] / total) * CIRCUMFERENCE;
                        const length = Math.max(share - GAP, 0.01);
                        const segment = (
                            <circle
                                key={key}
                                cx={CENTER}
                                cy={CENTER}
                                r={RADIUS}
                                strokeWidth={STROKE_WIDTH}
                                strokeLinecap="round"
                                strokeDasharray={`${length} ${CIRCUMFERENCE - length}`}
                                strokeDashoffset={-(offset + GAP / 2)}
                                className={strokeClassName}
                            />
                        );
                        offset += share;
                        return segment;
                    })
                )}
            </svg>
            {topRating && (
                <PerformanceIcon rating={topRating} className="absolute inset-0 m-auto" />
            )}
        </div>
    );
}
