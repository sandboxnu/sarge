import { prisma } from '@/lib/prisma';
import { AssessmentStatus, type Prisma } from '@/generated/prisma';

const GRACE_PERIOD_MS = 5 * 60 * 1000;

type TimeoutScope = { orgId: string } | { assessmentId: string };

async function markTimedOutAssessments(scope: TimeoutScope): Promise<void> {
    const scopeFilter: Prisma.AssessmentWhereInput =
        'orgId' in scope
            ? { application: { position: { orgId: scope.orgId } } }
            : { id: scope.assessmentId };

    const assessments = await prisma.assessment.findMany({
        where: {
            AND: [
                scopeFilter,
                { submittedAt: null },
                {
                    OR: [
                        { application: { assessmentStatus: AssessmentStatus.IN_PROGRESS } },
                        {
                            application: { assessmentStatus: AssessmentStatus.NOT_STARTED },
                            openedAt: { not: null },
                        },
                    ],
                },
            ],
        },
        select: {
            applicationId: true,
            deadline: true,
            application: { select: { assessmentStatus: true } },
            tasks: { select: { startedAt: true }, orderBy: { startedAt: 'asc' }, take: 1 },
            assessmentTemplate: {
                select: {
                    tasks: { select: { taskTemplate: { select: { estimatedTime: true } } } },
                },
            },
        },
    });

    const now = Date.now();
    const timedOutApplicationIds = assessments
        .filter((assessment) => {
            if (assessment.deadline && assessment.deadline.getTime() < now) return true;
            if (assessment.application.assessmentStatus !== AssessmentStatus.IN_PROGRESS) {
                return false;
            }

            const startedAt = assessment.tasks[0]?.startedAt;
            const timeLimitMinutes = assessment.assessmentTemplate.tasks.reduce(
                (sum, task) => sum + task.taskTemplate.estimatedTime,
                0
            );
            if (!startedAt || timeLimitMinutes === 0) return false;

            return startedAt.getTime() + timeLimitMinutes * 60 * 1000 + GRACE_PERIOD_MS < now;
        })
        .map((assessment) => assessment.applicationId);

    if (timedOutApplicationIds.length === 0) return;

    await prisma.application.updateMany({
        where: {
            id: { in: timedOutApplicationIds },
            assessmentStatus: { in: [AssessmentStatus.IN_PROGRESS, AssessmentStatus.NOT_STARTED] },
        },
        data: { assessmentStatus: AssessmentStatus.TIMED_OUT },
    });
}

const AssessmentTimeoutService = {
    markTimedOutAssessments,
};

export default AssessmentTimeoutService;
