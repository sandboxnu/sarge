import { ChevronRight } from 'lucide-react';
import Link from 'next/link';
import { DashboardPanel, DashboardPanelHeader } from '@/lib/components/dashboard/DashboardPanel';
import { Button } from '@/lib/components/ui/Button';
import { Chip } from '@/lib/components/ui/Chip';
import { Skeleton } from '@/lib/components/ui/Skeleton';
import { Tabs, TabsContent, TabsList, UnderlineTabsTrigger } from '@/lib/components/ui/Tabs';
import { cn } from '@/lib/utils/cn.utils';
import { getReviewHref } from '@/lib/utils/reviewing.utils';
import {
    type AwaitingYourReviewItem,
    type LiveAssessmentCounts,
} from '@/lib/types/reviewing.types';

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
    needsReview = [],
    loading = false,
    className,
}: {
    counts?: LiveAssessmentCounts;
    needsReview?: AwaitingYourReviewItem[];
    loading?: boolean;
    className?: string;
}) {
    const stats = [
        { label: 'In progress', value: counts.inProgress },
        { label: 'Not started', value: counts.notStarted },
        { label: 'Completed', value: counts.completed },
        { label: 'Archived', value: counts.archived },
    ];

    // Not in Figma (desktop only): below 640px the card stacks the tabs under the stats,
    // and the stats go 2×2 once their column is too narrow for four ~65px labels.
    return (
        <DashboardPanel className={cn('@container/live', className)}>
            <div className="flex flex-1 flex-col gap-8 @min-[640px]/live:flex-row @min-[640px]/live:items-start">
                <div className="@container/stats flex min-w-0 flex-col gap-4 @min-[640px]/live:h-full @min-[640px]/live:flex-1">
                    <DashboardPanelHeader
                        title="Live Assessments"
                        subtitle="Track grading progress for open positions"
                    />
                    <div className="flex min-h-0 flex-1 flex-col gap-8 overflow-clip p-1">
                        <div className="grid w-full max-w-[362px] grid-cols-2 gap-y-4 @min-[300px]/stats:grid-cols-4 @min-[300px]/stats:gap-y-0">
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
                        {loading ? (
                            <Skeleton className="h-3.5 w-full rounded-sm" />
                        ) : (
                            <ProgressBreakdown counts={counts} />
                        )}
                    </div>
                </div>

                <Tabs
                    defaultValue="continue-grading"
                    className="min-h-0 min-w-0 flex-1 gap-2 pb-4 @min-[640px]/live:self-stretch"
                >
                    <TabsList className="h-auto gap-5 bg-transparent p-0">
                        <UnderlineTabsTrigger
                            value="continue-grading"
                            className="tracking-design leading-4.5 whitespace-nowrap"
                        >
                            Continue Grading
                        </UnderlineTabsTrigger>
                        <UnderlineTabsTrigger
                            value="needs-review"
                            className="tracking-design leading-4.5 whitespace-nowrap"
                        >
                            Needs Review
                        </UnderlineTabsTrigger>
                    </TabsList>

                    {/* List intentionally left empty: there's no way yet to track grading that was
                        started but not finished, so this always shows Figma's empty state. */}
                    <TabsContent value="continue-grading" className="flex flex-col gap-5">
                        <p className="text-body-xs text-sarge-gray-600 pt-4 pr-16">
                            There are no assessments to continue grading. Start grading?
                        </p>
                        <Button className="text-label-s w-fit gap-2 rounded-md px-4 py-2">
                            Live Assessments
                            {/* Sized so lucide's chevron matches Figma's 20px Action/chevron-right */}
                            <span className="flex size-5 items-center justify-center">
                                <ChevronRight className="size-[13.333px]" strokeWidth={2.7} />
                            </span>
                        </Button>
                    </TabsContent>

                    <TabsContent value="needs-review" className="min-h-0 overflow-y-auto">
                        {loading ? (
                            <RowsSkeleton />
                        ) : needsReview.length === 0 ? (
                            <p className="text-body-xs text-sarge-gray-600 pt-4 pr-16">
                                There are no assessments to review.
                            </p>
                        ) : (
                            <ul className="divide-sarge-gray-200 flex flex-col divide-y">
                                {needsReview.map((item) => (
                                    <NeedsReviewRow key={item.applicationId} item={item} />
                                ))}
                            </ul>
                        )}
                    </TabsContent>
                </Tabs>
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

/**
 * Compact single-line row linking to the review page: candidate, position, then the token
 * from Figma's Continue Grading row (there is no filled Needs Review design). The position
 * truncates first so the candidate name stays readable.
 */
function NeedsReviewRow({ item }: { item: AwaitingYourReviewItem }) {
    return (
        <li>
            <Link
                href={getReviewHref(item)}
                className="hover:bg-sarge-gray-100 focus-visible:ring-sarge-primary-500 flex min-w-0 items-center gap-2 rounded-md px-2 py-3 transition-colors focus-visible:ring-2 focus-visible:outline-none focus-visible:ring-inset"
            >
                <p
                    className="text-label-s text-sarge-gray-800 max-w-[50%] shrink-0 truncate leading-4.5"
                    title={item.candidateName}
                >
                    {item.candidateName}
                </p>
                <p
                    className="text-label-xs text-sarge-gray-500 min-w-0 truncate"
                    title={item.positionTitle}
                >
                    {item.positionTitle}
                </p>
                {/* Same chip as the Reviewing page; Figma's tag is gray-100 with 8px corners */}
                <Chip className="bg-sarge-gray-100 shrink-0 rounded-md whitespace-nowrap">
                    {item.tasksLeft}/{item.taskCount} left to review
                </Chip>
            </Link>
        </li>
    );
}

function RowsSkeleton() {
    return (
        <div className="flex flex-col gap-2 pt-4" aria-busy="true" aria-label="Loading">
            {Array.from({ length: 3 }, (_, i) => (
                <Skeleton key={i} className="h-[42px]" />
            ))}
        </div>
    );
}
