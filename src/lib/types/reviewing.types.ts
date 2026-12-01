export type LiveAssessmentStatus = 'NOT_STARTED' | 'IN_PROGRESS' | 'COMPLETED';

/** Live assessments (positions) by status. Status counts exclude archived positions. */
export type LiveAssessmentCounts = {
    inProgress: number;
    notStarted: number;
    completed: number;
    archived: number;
};

export interface LiveAssessmentSummary {
    positionId: string;
    positionTitle: string;
    archived: boolean;
    assessmentTemplateId: string;
    assessmentTemplateTitle: string;
    candidateCount: number;
    reviewedCount: number;
    remainingCount: number;
    awaitingReviewCount: number;
    status: LiveAssessmentStatus;
    lastActivityAt: string;
    reviewTargetApplicationId: string;
    continueGrading: ContinueGradingItem[];
    awaitingYourReview: AwaitingYourReviewItem[];
}

/** A fully graded application still waiting on an accept/reject decision. */
export interface ReadyForReviewItem {
    applicationId: string;
    positionId: string;
    positionTitle: string;
    candidateName: string;
    /** Application.updatedAt; there is no dedicated graded-at timestamp. */
    gradedAt: string;
}

export interface ReadyForReviewResult {
    items: ReadyForReviewItem[];
    /** Count of all matching applications, even when `items` is limited. */
    total: number;
}

export interface ContinueGradingItem {
    positionId: string;
    positionTitle: string;
    applicationId: string;
    taskCount: number;
    tasksLeft: number;
    lastEditedAt: string;
}

export interface AwaitingYourReviewItem {
    positionId: string;
    positionTitle: string;
    applicationId: string;
    candidateName: string;
    taskCount: number;
    /** Tasks the current user still has to review; equals taskCount, since they haven't started. */
    tasksLeft: number;
    finishedReviewerNames: string[];
    lastFinishedAt: string | null;
    submittedAt: string | null;
}
