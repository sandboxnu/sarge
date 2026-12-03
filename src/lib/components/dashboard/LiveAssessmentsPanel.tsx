import { ChevronRight } from 'lucide-react';
import { DashboardPanel, DashboardPanelHeader } from '@/lib/components/dashboard/DashboardPanel';
import { Button } from '@/lib/components/ui/Button';
import { Skeleton } from '@/lib/components/ui/Skeleton';
import { cn } from '@/lib/utils/cn.utils';
import { type LiveAssessmentCounts } from '@/lib/types/reviewing.types';

const EMPTY_COUNTS: LiveAssessmentCounts = {
    inProgress: 0,
    notStarted: 0,
    completed: 0,
    archived: 0,
};

// #ECECEC is Figma's value; no token or site precedent exists for it.
const NOT_STARTED_COLOR = 'bg-[#ececec]';

export function LiveAssessmentsPanel({
    counts = EMPTY_COUNTS,
    loading = false,
    className,
}: {
    counts?: LiveAssessmentCounts;
    loading?: boolean;
    className?: string;
}) {
    const stats = [
        { label: 'In progress', value: counts.inProgress },
        { label: 'Not started', value: counts.notStarted },
        { label: 'Completed', value: counts.completed },
        { label: 'Archived', value: counts.archived },
    ];

    // Not in Figma (desktop only): below 640px the bar moves under the stats, and the stats
    // go 2×2 once the card is too narrow for four ~65px labels.
    return (
        <DashboardPanel className={cn('@container/live', className)}>
            <DashboardPanelHeader
                title="Live Assessments"
                subtitle="Track grading progress for open positions"
            />
            <div className="flex flex-col gap-4 overflow-clip p-1 @min-[640px]/live:flex-row">
                <div className="grid w-full max-w-[373px] shrink-0 grid-cols-2 gap-y-4 @min-[300px]/live:grid-cols-4 @min-[300px]/live:gap-y-0">
                    {stats.map((stat) => (
                        <div key={stat.label} className="flex min-w-0 flex-col gap-1">
                            {loading ? (
                                <Skeleton className="h-7 w-8" />
                            ) : (
                                <p className="text-label-l text-black">{stat.value}</p>
                            )}
                            <p className="text-label-xs text-sarge-gray-600 whitespace-nowrap">
                                {stat.label}
                            </p>
                        </div>
                    ))}
                </div>
                <div className="min-w-0 flex-1">
                    {loading ? (
                        <Skeleton className="h-3.5 w-full rounded-sm" />
                    ) : (
                        <ProgressBreakdown counts={counts} />
                    )}
                </div>
            </div>

            {/* Figma fills this with up to 4 cards (title, "x/y left to review", last edited).
                The list is left empty for now: it gets its own ticket. */}
            <div className="flex flex-col gap-4">
                <h3 className="text-label-xs text-sarge-gray-700">Recently Graded</h3>
                <div className="flex flex-col gap-5">
                    <p className="text-body-xs text-sarge-gray-600">
                        There are no assessments to continue grading. Start grading?
                    </p>
                    <Button className="text-label-s w-fit gap-2 rounded-md px-4 py-2">
                        Live Assessments
                        {/* Sized so lucide's chevron matches Figma's 20px Action/chevron-right */}
                        <span className="flex size-5 items-center justify-center">
                            <ChevronRight className="size-[13.333px]" strokeWidth={2.7} />
                        </span>
                    </Button>
                </div>
            </div>
        </DashboardPanel>
    );
}

/** Segmented bar + legend over active (non-archived) positions. */
function ProgressBreakdown({ counts }: { counts: LiveAssessmentCounts }) {
    const total = counts.inProgress + counts.completed + counts.notStarted;
    const segments = [
        { label: 'In progress', count: counts.inProgress, color: 'bg-sarge-primary-500' },
        { label: 'Complete', count: counts.completed, color: 'bg-sarge-success-500' },
        { label: 'Not started', count: counts.notStarted, color: NOT_STARTED_COLOR },
    ].filter((segment) => segment.count > 0);

    // Nothing live yet: Figma's empty frame shows one grey bar and "Not started (0) 100%".
    const shown =
        total === 0
            ? [{ label: 'Not started', count: 0, color: NOT_STARTED_COLOR, percent: 100 }]
            : segments.map((s) => ({ ...s, percent: Math.round((s.count / total) * 100) }));

    return (
        <div className="flex w-full flex-col gap-4">
            <div className="flex w-full gap-1">
                {shown.map((segment) => (
                    <div
                        key={segment.label}
                        className={cn('h-3.5 min-w-1 basis-0 rounded-sm', segment.color)}
                        style={{ flexGrow: total === 0 ? 1 : segment.count }}
                    />
                ))}
            </div>
            <div className="flex flex-wrap gap-x-4 gap-y-2">
                {shown.map((segment) => (
                    <div key={segment.label} className="flex items-center gap-2">
                        <span className={cn('size-3 shrink-0 rounded-full', segment.color)} />
                        <span className="text-label-xs text-sarge-gray-800 whitespace-nowrap">
                            {segment.label} ({segment.count})
                        </span>
                        <span className="text-body-xs text-sarge-gray-600">{segment.percent}%</span>
                    </div>
                ))}
            </div>
        </div>
    );
}
