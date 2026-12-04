import Image from 'next/image';
import { DashboardEmptyState } from '@/lib/components/dashboard/DashboardEmptyState';
import { DashboardPanel, DashboardPanelHeader } from '@/lib/components/dashboard/DashboardPanel';
import { Chip } from '@/lib/components/ui/Chip';
import { Skeleton } from '@/lib/components/ui/Skeleton';
import { cn } from '@/lib/utils/cn.utils';
import { type ReadyForReviewItem } from '@/lib/types/reviewing.types';

const TAG_CLASSES = 'bg-sarge-gray-100 rounded-md whitespace-nowrap';

export function ReadyForReviewPanel({
    items = [],
    candidateCount = 0,
    loading = false,
    className,
}: {
    items?: ReadyForReviewItem[];
    /** Total matches; can exceed `items.length` when the list is capped. */
    candidateCount?: number;
    loading?: boolean;
    className?: string;
}) {
    return (
        <DashboardPanel className={cn('items-center justify-center', className)}>
            <DashboardPanelHeader
                title="Ready for Review"
                subtitle="Candidates fully graded and waiting on your decision"
                trailing={
                    // Figma sets this count in Inter rather than Satoshi.
                    <span className="font-inter text-sarge-gray-600 shrink-0 text-xs leading-4 font-normal">
                        {candidateCount} {candidateCount === 1 ? 'candidate' : 'candidates'}
                    </span>
                }
                className="px-1"
            />
            {loading ? (
                <div className="flex w-full flex-1 flex-col gap-2" aria-busy="true">
                    {Array.from({ length: 4 }, (_, i) => (
                        <Skeleton key={i} className="h-[86px]" />
                    ))}
                </div>
            ) : items.length === 0 ? (
                <DashboardEmptyState message="There are no candidates ready for review." />
            ) : (
                <ul className="flex min-h-0 w-full flex-1 flex-col gap-2 overflow-y-auto">
                    {items.map((item) => (
                        <ReadyForReviewRow key={item.applicationId} item={item} />
                    ))}
                </ul>
            )}
        </DashboardPanel>
    );
}

function ReadyForReviewRow({ item }: { item: ReadyForReviewItem }) {
    return (
        // Figma fill is #FBFBFB; gray-50 per the same precedent as DashboardPanel.
        <li className="border-sarge-gray-200 bg-sarge-gray-50 flex shrink-0 flex-col gap-2 rounded-md border p-4">
            <div className="flex min-w-0 items-center gap-2">
                <Image src="/NavIconUser.svg" alt="" width={20} height={20} className="shrink-0" />
                {/* The position truncates first so the candidate name stays readable. */}
                <p
                    className="text-label-s text-sarge-gray-800 max-w-[60%] shrink-0 truncate"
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
            </div>
            <div className="flex flex-wrap gap-2">
                {/* Every row is undecided by definition. Figma's tag is gray-100 with 8px corners. */}
                <Chip className={TAG_CLASSES}>Pending Decision</Chip>
                {/* Hidden when no reviewers are assigned, rather than showing "0/0 Reviewed". */}
                {item.reviewsNeeded > 0 && (
                    <Chip className={TAG_CLASSES}>
                        {item.reviewsCompleted}/{item.reviewsNeeded} Reviewed
                    </Chip>
                )}
            </div>
        </li>
    );
}
