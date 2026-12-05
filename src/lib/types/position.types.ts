import type {
    DecisionStatus,
    AssessmentStatus,
    PerformanceRating,
    Application,
    Assessment,
    Candidate,
    Task,
    Review,
    Comment,
    Snapshot,
    TaskTestResult,
    PositionTag,
    Prisma,
} from '@/generated/prisma';

export interface EvaluationDisplayInfo {
    reviewerId: string;
    reviewerName: string;
    rating: PerformanceRating;
}

export type PositionWithCounts = {
    title: string;
    id: string;
    tags: PositionTag[];
    archived: boolean;
    numCandidates: number;
    numAssigned: number;
    assessmentTemplateId: string | null;
    assessmentTemplateTitle: string | null;
    assessmentSentCount: number;
    assessmentSubmittedCount: number;
    createdAt: Date;
};

// Optional ordering/size for the position list.
export type PositionListOptions = {
    /** 'recent' = newest first (Home dashboard). */
    sort?: 'recent';
    limit?: number;
    /** Filter by archived state; omit for both. */
    archived?: boolean;
};

export interface ApplicationDisplayInfo {
    id: string;
    assessmentStatus: AssessmentStatus;
    decisionStatus: DecisionStatus;
    candidate: {
        id: string;
        name: string;
        major: string | null;
        graduationDate: string | null;
        githubUrl: string | null;
        resumeUrl: string | null;
    };
    assessment: {
        id: string;
        submittedAt: Date | null;
        reviewers: {
            id: string;
            name: string;
        }[];
    } | null;
    evaluations: EvaluationDisplayInfo[];
}

export type ReviewWithComments = Review & {
    comments: Comment[];
    reviewer: { name: string };
};

export type TaskWithReviewData = Task & {
    reviews: ReviewWithComments[];
    snapshots: Snapshot[];
    testResults: TaskTestResult[];

    taskTemplate: { title: string; description: Prisma.JsonValue };
};

export type ApplicationWithReviewData = Application & {
    candidate: Candidate;
    assessment:
        | (Assessment & {
              assessmentTemplate: { title: string };
              tasks: TaskWithReviewData[];
          })
        | null;
};

export interface BatchAddResult {
    candidatesCreated: number;
    entriesCreated: number;
    totalProcessed: number;
    candidates: ApplicationDisplayInfo[];
}

export interface BatchRemoveResult {
    totalDeleted: number;
    totalFailed: number;
    failedCandidateIds: string[];
}

export interface PositionPreviewCandidate {
    id: string;
    assessmentStatus: AssessmentStatus;
    decisionStatus: DecisionStatus;
    candidate: {
        id: string;
        name: string;
        major: string | null;
        graduationDate: string | null;
    };
    assessment: {
        id: string;
        submittedAt: Date | null;
        reviewers: {
            id: string;
            name: string;
            email: string;
            image: string | null;
        }[];
    } | null;
}

export interface PositionPreviewData {
    id: string;
    title: string;
    createdAt: Date;
    candidateCount: number;
    assessmentTemplate: {
        id: string;
        title: string;
    } | null;
    candidates: PositionPreviewCandidate[];
    stats: {
        totalSent: number;
        totalSubmitted: number;
        totalGraded: number;
    };
}

export interface PositionPreviewResponse {
    id: string;
    title: string;
    createdAt: string;
    candidateCount: number;
    assessmentTemplate: {
        id: string;
        title: string;
    } | null;
    candidates: {
        id: string;
        assessmentStatus: AssessmentStatus;
        decisionStatus: DecisionStatus;
        candidate: {
            id: string;
            name: string;
            major: string | null;
            graduationDate: string | null;
        };
        assessment: {
            id: string;
            submittedAt: string | null;
            reviewers: {
                id: string;
                name: string;
                email: string;
                image: string | null;
            }[];
        } | null;
    }[];
    stats: {
        totalSent: number;
        totalSubmitted: number;
        totalGraded: number;
    };
}
