import { prisma } from '@/lib/prisma';
import { NotFoundException, ForbiddenException } from '@/lib/utils/errors.utils';
import { type AddApplicationWithCandidateDataDTO } from '@/lib/schemas/application.schema';
import type {
    BatchAddResult,
    BatchRemoveResult,
    ApplicationDisplayInfo,
    ApplicationWithReviewData,
} from '@/lib/types/position.types';
import {
    AssessmentStatus,
    DecisionStatus,
    type Application,
    type Prisma,
    type PerformanceRating,
} from '@/generated/prisma';
import { type ReadyForReviewResult } from '@/lib/types/reviewing.types';
import AssessmentTimeoutService from '@/lib/services/assessment-timeout.service';

async function validatePositionAccess(positionId: string, orgId: string) {
    const position = await prisma.position.findUnique({
        where: { id: positionId },
        select: { id: true, orgId: true, assessmentId: true },
    });

    if (!position) {
        throw new NotFoundException('Position', positionId);
    }

    if (position.orgId !== orgId) {
        throw new ForbiddenException('Position does not belong to your organization');
    }

    return position;
}

/**
 * Add a single application to a position (create candidate if not exists)
 */
async function addApplicationToPosition(
    candidateData: AddApplicationWithCandidateDataDTO,
    positionId: string,
    orgId: string
): Promise<ApplicationDisplayInfo> {
    const position = await validatePositionAccess(positionId, orgId);

    const application = await prisma.$transaction(async (tx) => {
        const createdApplication = await tx.application.create({
            data: {
                position: { connect: { id: positionId } },
                candidate: {
                    connectOrCreate: {
                        where: {
                            email_orgId: {
                                email: candidateData.email,
                                orgId,
                            },
                        },
                        create: {
                            name: candidateData.name,
                            email: candidateData.email,
                            orgId,
                            linkedinUrl: candidateData.linkedinUrl,
                            githubUrl: candidateData.githubUrl,
                            major: candidateData.major,
                            graduationDate: candidateData.graduationDate,
                            resumeUrl: candidateData.resumeUrl,
                        },
                    },
                },
            },
            select: { id: true },
        });

        if (position.assessmentId) {
            await tx.assessment.create({
                data: {
                    applicationId: createdApplication.id,
                    assessmentTemplateId: position.assessmentId,
                },
            });

            await tx.application.update({
                where: { id: createdApplication.id },
                data: { assessmentStatus: AssessmentStatus.NOT_SENT },
            });
        }

        return tx.application.findUniqueOrThrow({
            where: { id: createdApplication.id },
            select: {
                id: true,
                assessmentStatus: true,
                decisionStatus: true,
                candidate: {
                    select: {
                        id: true,
                        name: true,
                        major: true,
                        graduationDate: true,
                        githubUrl: true,
                        resumeUrl: true,
                    },
                },
                assessment: {
                    select: {
                        id: true,
                        submittedAt: true,
                        reviewers: {
                            select: {
                                id: true,
                                name: true,
                            },
                        },
                    },
                },
            },
        });
    });

    return { ...application, evaluations: [] };
}

/**
 * Batch add applications to a position (CSV upload flow)
 */
async function batchAddApplicationsToPosition(
    candidates: AddApplicationWithCandidateDataDTO[],
    positionId: string,
    orgId: string
): Promise<BatchAddResult> {
    const position = await validatePositionAccess(positionId, orgId);

    const candidatesCreated = await prisma.candidate.createMany({
        data: candidates.map((c) => ({
            name: c.name,
            email: c.email,
            orgId,
            linkedinUrl: c.linkedinUrl,
            githubUrl: c.githubUrl,
            major: c.major,
            graduationDate: c.graduationDate,
            resumeUrl: c.resumeUrl,
        })),
        skipDuplicates: true,
    });

    const emails = candidates.map((c) => c.email);
    const candidateRecords = await prisma.candidate.findMany({
        where: {
            email: { in: emails },
            orgId,
        },
        select: { id: true },
    });

    const existingApplications = await prisma.application.findMany({
        where: {
            positionId,
            candidateId: { in: candidateRecords.map((candidate) => candidate.id) },
        },
        select: { id: true, candidateId: true },
    });
    const existingCandidateIds = new Set(
        existingApplications.map((application) => application.candidateId)
    );

    const applicationsCreated = await prisma.application.createMany({
        data: candidateRecords.map((candidate) => ({
            candidateId: candidate.id,
            positionId,
        })),
        skipDuplicates: true,
    });

    if (position.assessmentId) {
        const assessmentTemplateId = position.assessmentId;
        const newCandidateIds = candidateRecords
            .filter((candidate) => !existingCandidateIds.has(candidate.id))
            .map((candidate) => candidate.id);

        if (newCandidateIds.length > 0) {
            const newApplications = await prisma.application.findMany({
                where: {
                    positionId,
                    candidateId: { in: newCandidateIds },
                },
                select: { id: true },
            });

            await prisma.$transaction(async (tx) => {
                for (const application of newApplications) {
                    await tx.assessment.create({
                        data: {
                            applicationId: application.id,
                            assessmentTemplateId,
                        },
                    });

                    await tx.application.update({
                        where: { id: application.id },
                        data: { assessmentStatus: AssessmentStatus.NOT_SENT },
                    });
                }
            });
        }
    }

    const applications = await prisma.application.findMany({
        where: {
            positionId,
            candidateId: { in: candidateRecords.map((candidate) => candidate.id) },
        },
        select: {
            id: true,
            assessmentStatus: true,
            decisionStatus: true,
            candidate: {
                select: {
                    id: true,
                    name: true,
                    major: true,
                    graduationDate: true,
                    githubUrl: true,
                    resumeUrl: true,
                },
            },
            assessment: {
                select: {
                    id: true,
                    submittedAt: true,
                    reviewers: {
                        select: {
                            id: true,
                            name: true,
                        },
                    },
                },
            },
        },
    });

    return {
        candidatesCreated: candidatesCreated.count,
        entriesCreated: applicationsCreated.count,
        totalProcessed: candidates.length,
        candidates: applications.map((application) => ({ ...application, evaluations: [] })),
    };
}

/**
 * Get all applications for a position
 */
async function getPositionApplications(
    positionId: string,
    orgId: string
): Promise<ApplicationDisplayInfo[]> {
    await validatePositionAccess(positionId, orgId);

    await AssessmentTimeoutService.markTimedOutAssessments({ orgId });

    const applications = await prisma.application.findMany({
        where: { positionId },
        select: {
            id: true,
            assessmentStatus: true,
            decisionStatus: true,
            candidate: {
                select: {
                    id: true,
                    name: true,
                    major: true,
                    graduationDate: true,
                    githubUrl: true,
                    resumeUrl: true,
                },
            },
            assessment: {
                select: {
                    id: true,
                    submittedAt: true,
                    reviewers: {
                        select: {
                            id: true,
                            name: true,
                        },
                    },
                    tasks: {
                        select: {
                            reviews: {
                                select: {
                                    reviewerId: true,
                                    rating: true,
                                    updatedAt: true,
                                    reviewer: { select: { name: true } },
                                },
                            },
                        },
                    },
                },
            },
        },
        orderBy: { assessmentStatus: 'desc' },
    });

    return applications.map((application) => ({
        ...application,
        assessment: application.assessment
            ? {
                  id: application.assessment.id,
                  submittedAt: application.assessment.submittedAt,
                  reviewers: application.assessment.reviewers,
              }
            : null,
        evaluations: application.assessment
            ? getLatestRatingsByReviewer(application.assessment.tasks.flatMap((t) => t.reviews))
            : [],
    }));
}

/** Most recent rated review per reviewer, across every task in the assessment. */
function getLatestRatingsByReviewer(
    reviews: {
        reviewerId: string;
        rating: PerformanceRating | null;
        updatedAt: Date;
        reviewer: { name: string };
    }[]
): { reviewerId: string; reviewerName: string; rating: PerformanceRating }[] {
    const latest = new Map<
        string,
        { reviewerName: string; rating: PerformanceRating; updatedAt: Date }
    >();

    for (const review of reviews) {
        if (review.rating === null) continue;
        const existing = latest.get(review.reviewerId);
        if (!existing || review.updatedAt > existing.updatedAt) {
            latest.set(review.reviewerId, {
                reviewerName: review.reviewer.name,
                rating: review.rating,
                updatedAt: review.updatedAt,
            });
        }
    }

    return [...latest.entries()].map(([reviewerId, value]) => ({
        reviewerId,
        reviewerName: value.reviewerName,
        rating: value.rating,
    }));
}

/**
 * Remove a single application from a position
 */
async function removeApplicationFromPosition(
    candidateId: string,
    positionId: string,
    orgId: string
): Promise<void> {
    await validatePositionAccess(positionId, orgId);

    await prisma.application.delete({
        where: {
            candidateId_positionId: {
                candidateId,
                positionId,
            },
        },
    });
}

/**
 * Batch remove applications from a position
 * Deletes the applications that exist and reports the candidate IDs that could not be deleted
 * This will cascade delete their assessments if they exist
 */
async function removeApplicationsFromPosition(
    candidateIds: string[],
    positionId: string,
    orgId: string
): Promise<BatchRemoveResult> {
    await validatePositionAccess(positionId, orgId);

    const uniqueCandidateIds = [...new Set(candidateIds)];

    const existingApplications = await prisma.application.findMany({
        where: {
            positionId,
            candidateId: { in: uniqueCandidateIds },
        },
        select: { candidateId: true },
    });
    const existingCandidateIds = new Set(
        existingApplications.map((application) => application.candidateId)
    );

    const { count } = await prisma.application.deleteMany({
        where: {
            positionId,
            candidateId: { in: [...existingCandidateIds] },
        },
    });

    const failedCandidateIds = uniqueCandidateIds.filter((id) => !existingCandidateIds.has(id));

    return {
        totalDeleted: count,
        totalFailed: failedCandidateIds.length,
        failedCandidateIds,
    };
}

/**
 * Remove all applications from a position
 */
async function removeAllApplicationsFromPosition(positionId: string, orgId: string): Promise<void> {
    await validatePositionAccess(positionId, orgId);
    await prisma.application.deleteMany({ where: { positionId } });
}

async function getApplication(id: string): Promise<Application> {
    const application = await prisma.application.findUnique({ where: { id } });

    if (!application) {
        throw new NotFoundException('Application', id);
    }

    return application;
}

async function getApplicationForReview(
    applicationId: string,
    orgId: string
): Promise<ApplicationWithReviewData> {
    await validateApplicationAccess(applicationId, orgId);

    return prisma.application.findUniqueOrThrow({
        where: { id: applicationId },
        include: {
            candidate: true,
            assessment: {
                include: {
                    assessmentTemplate: { select: { title: true } },
                    tasks: {
                        include: {
                            reviews: {
                                include: {
                                    comments: { orderBy: { reviewedAt: 'desc' } },
                                    reviewer: { select: { name: true } },
                                },
                            },

                            taskTemplate: { select: { title: true, description: true } },
                            snapshots: true,
                            testResults: true,
                        },
                    },
                },
            },
        },
    });
}

async function validateApplicationAccess(
    applicationId: string,
    orgId: string
): Promise<{ assessmentStatus: AssessmentStatus }> {
    const application = await prisma.application.findUnique({
        where: { id: applicationId },
        select: {
            assessmentStatus: true,
            position: {
                select: { orgId: true },
            },
        },
    });

    if (!application) {
        throw new NotFoundException('Application', applicationId);
    }

    if (application.position.orgId !== orgId) {
        throw new ForbiddenException('Application does not belong to your organization');
    }

    return { assessmentStatus: application.assessmentStatus };
}

async function getAssessmentStatus(
    applicationId: string,
    orgId: string
): Promise<AssessmentStatus> {
    const { assessmentStatus } = await validateApplicationAccess(applicationId, orgId);
    return assessmentStatus;
}

async function updateAssessmentStatus(params: {
    id: string;
    assessmentStatus: AssessmentStatus;
    orgId: string;
}): Promise<Application> {
    const { id, assessmentStatus, orgId } = params;
    await validateApplicationAccess(id, orgId);

    return prisma.application.update({
        where: { id },
        data: { assessmentStatus },
    });
}

async function updateDecisionStatus(params: {
    candidateId: string;
    positionId: string;
    decisionStatus: DecisionStatus;
    orgId: string;
}): Promise<Application> {
    const { candidateId, positionId, decisionStatus, orgId } = params;
    await validatePositionAccess(positionId, orgId);

    return prisma.application.update({
        where: { candidateId_positionId: { candidateId, positionId } },
        data: { decisionStatus },
    });
}

async function getApplicationsByName(orgId: string, name: string): Promise<Application[]> {
    const applications = await prisma.application.findMany({
        where: {
            candidate: {
                orgId,
                name: {
                    contains: name,
                    mode: 'insensitive',
                },
            },
        },
    });

    return applications;
}

/**
 * Graded applications with no decision yet, on the org's non-archived positions,
 * most recently updated first. `total` counts every match; `items` is capped at `limit`.
 */
async function getReadyForReview(orgId: string, limit: number): Promise<ReadyForReviewResult> {
    const where: Prisma.ApplicationWhereInput = {
        assessmentStatus: AssessmentStatus.GRADED,
        decisionStatus: DecisionStatus.PENDING,
        position: { orgId, archived: false },
    };

    const [applications, total] = await prisma.$transaction([
        prisma.application.findMany({
            where,
            orderBy: [{ updatedAt: 'desc' }, { id: 'desc' }],
            take: limit,
            select: {
                id: true,
                positionId: true,
                updatedAt: true,
                candidate: { select: { name: true } },
                position: { select: { title: true } },
                assessment: {
                    select: {
                        reviewers: { select: { id: true } },
                        tasks: { select: { reviews: { select: { reviewerId: true } } } },
                    },
                },
            },
        }),
        prisma.application.count({ where }),
    ]);

    return {
        total,
        items: applications.map((application) => ({
            applicationId: application.id,
            positionId: application.positionId,
            positionTitle: application.position.title,
            candidateName: application.candidate.name,
            gradedAt: application.updatedAt,
            ...getReviewCompletion(application.assessment),
        })),
    };
}

/**
 * Counts for the "x/y Reviewed" chip. A reviewer counts as done once they've reviewed every
 * task in the assessment. `reviewsNeeded` is the number of assigned reviewers, and
 * `reviewsCompleted` is how many of them are done.
 */
function getReviewCompletion(
    assessment: {
        reviewers: { id: string }[];
        tasks: { reviews: { reviewerId: string }[] }[];
    } | null
): { reviewsCompleted: number; reviewsNeeded: number } {
    if (!assessment) return { reviewsCompleted: 0, reviewsNeeded: 0 };
    const reviewsCompleted = assessment.reviewers.filter((reviewer) =>
        assessment.tasks.every((task) =>
            task.reviews.some((review) => review.reviewerId === reviewer.id)
        )
    ).length;
    return { reviewsCompleted, reviewsNeeded: assessment.reviewers.length };
}

const ApplicationService = {
    getReadyForReview,
    addApplicationToPosition,
    batchAddApplicationsToPosition,
    getPositionApplications,
    removeApplicationFromPosition,
    removeApplicationsFromPosition,
    removeAllApplicationsFromPosition,
    getApplication,
    getApplicationForReview,
    getAssessmentStatus,
    updateAssessmentStatus,
    updateDecisionStatus,
    getApplicationsByName,
};

export default ApplicationService;
