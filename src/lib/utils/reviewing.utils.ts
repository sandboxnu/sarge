import { type AssessmentStatus } from '@/generated/prisma';
import {
    type AwaitingYourReviewItem,
    type ContinueGradingItem,
    type LiveAssessmentCounts,
    type LiveAssessmentStatus,
    type LiveAssessmentSummary,
} from '@/lib/types/reviewing.types';

/** Review page for one application within a position. */
export function getReviewHref(item: { positionId: string; applicationId: string }): string {
    return `/crm/reviewing/position/${item.positionId}/application/${item.applicationId}`;
}

/** Counts positions by status; archived positions only count toward `archived`. */
export function countLiveAssessments(
    liveAssessments: { archived: boolean; status: LiveAssessmentStatus }[]
): LiveAssessmentCounts {
    const counts: LiveAssessmentCounts = {
        inProgress: 0,
        notStarted: 0,
        completed: 0,
        archived: 0,
    };
    for (const item of liveAssessments) {
        if (item.archived) counts.archived++;
        else if (item.status === 'IN_PROGRESS') counts.inProgress++;
        else if (item.status === 'NOT_STARTED') counts.notStarted++;
        else counts.completed++;
    }
    return counts;
}

/** The current user's in-progress grading across active positions, most recently edited first. */
export function getContinueGradingItems(
    liveAssessments: LiveAssessmentSummary[]
): ContinueGradingItem[] {
    return liveAssessments
        .filter((item) => !item.archived)
        .flatMap((position) => position.continueGrading)
        .sort((a, b) => b.lastEditedAt.localeCompare(a.lastEditedAt));
}

/** Submissions waiting on the current user across active positions, most recent activity first. */
export function getAwaitingYourReviewItems(
    liveAssessments: LiveAssessmentSummary[]
): AwaitingYourReviewItem[] {
    const activityAt = (item: AwaitingYourReviewItem) =>
        item.lastFinishedAt ?? item.submittedAt ?? '';
    return liveAssessments
        .filter((item) => !item.archived)
        .flatMap((position) => position.awaitingYourReview)
        .sort((a, b) => activityAt(b).localeCompare(activityAt(a)));
}

const PENDING_REVIEW_STATUSES: AssessmentStatus[] = [
    'NOT_SENT',
    'NOT_STARTED',
    'IN_PROGRESS',
    'SUBMITTED',
];

export function getReviewCounts(statuses: AssessmentStatus[]) {
    let reviewedCount = 0;
    let remainingCount = 0;
    let awaitingReviewCount = 0;

    for (const status of statuses) {
        if (status === 'GRADED') reviewedCount++;
        if (PENDING_REVIEW_STATUSES.includes(status)) remainingCount++;
        if (status === 'SUBMITTED') awaitingReviewCount++;
    }

    return { reviewedCount, remainingCount, awaitingReviewCount };
}

export function getLiveAssessmentStatus(
    reviewedCount: number,
    remainingCount: number
): LiveAssessmentStatus {
    if (reviewedCount === 0) return 'NOT_STARTED';
    if (remainingCount === 0) return 'COMPLETED';
    return 'IN_PROGRESS';
}

export function getReviewProgress(reviewedCount: number, remainingCount: number): number {
    const total = reviewedCount + remainingCount;
    return total === 0 ? 0 : reviewedCount / total;
}

export function formatShortName(name: string): string {
    const [first, ...rest] = name.trim().split(/\s+/);
    const last = rest.at(-1);
    return last ? `${first} ${last[0].toUpperCase()}.` : (first ?? '');
}

export function formatFinishedReviewers(names: string[]): string {
    if (names.length === 0) return '';
    const lead = formatShortName(names[0]);
    const others = names.length - 1;
    if (others === 0) return `${lead} finished reviewing`;
    return `${lead} & ${others} ${others === 1 ? 'other' : 'others'} finished reviewing`;
}
