'use client';

import { useAuth } from '@/lib/auth/auth-context';
import { LiveAssessmentsPanel } from '@/lib/components/dashboard/LiveAssessmentsPanel';
import { ReadyForReviewPanel } from '@/lib/components/dashboard/ReadyForReviewPanel';
import { RecentPositionsPanel } from '@/lib/components/dashboard/RecentPositionsPanel';
import { RecentTasksPanel } from '@/lib/components/dashboard/RecentTasksPanel';
import useHomeLiveAssessments from '@/lib/hooks/useHomeLiveAssessments';
import useReadyForReview from '@/lib/hooks/useReadyForReview';
import useRecentPositions from '@/lib/hooks/useRecentPositions';
import useRecentTaskTemplates from '@/lib/hooks/useRecentTaskTemplates';
import { useEffect } from 'react';
import { toast } from 'sonner';

/** Home page body: welcome line, then the four dashboard panels in Figma's 2 + 2 layout. */
export function DashboardOverview() {
    const { user } = useAuth();
    const firstName = user?.name?.trim().split(/\s+/)[0];
    const recentTasks = useRecentTaskTemplates();
    const recentPositions = useRecentPositions();
    const liveAssessments = useHomeLiveAssessments();
    const readyForReview = useReadyForReview();

    // Panels fall back to their empty state on error; the toast says why.
    useEffect(() => {
        if (recentTasks.error) toast.error(`Couldn't load recent tasks: ${recentTasks.error}`);
    }, [recentTasks.error]);
    useEffect(() => {
        if (recentPositions.error) {
            toast.error(`Couldn't load recent positions: ${recentPositions.error}`);
        }
    }, [recentPositions.error]);
    useEffect(() => {
        if (liveAssessments.error) {
            toast.error(`Couldn't load live assessments: ${liveAssessments.error}`);
        }
    }, [liveAssessments.error]);
    useEffect(() => {
        if (readyForReview.error) {
            toast.error(`Couldn't load candidates ready for review: ${readyForReview.error}`);
        }
    }, [readyForReview.error]);

    return (
        <div className="flex h-full flex-col gap-4 p-5">
            <div className="px-1 py-2">
                <p className="text-label-s text-black">
                    {firstName ? `Welcome Back, ${firstName}!` : 'Welcome Back!'}
                </p>
            </div>

            <div className="@container/home flex min-h-0 flex-1 flex-col gap-4">
                {/* Not in Figma (desktop only): the panels stack only on narrow screens (content under
                    730px). Kept well below the Live Assessments card's own ~1070px stacking point so
                    the two layout changes don't happen at nearly the same width. 730 is the floor:
                    under 768px the sidebar collapses and content widens to ~727px, so anything lower
                    would un-stack the row as the window keeps shrinking. */}
                <div className="flex flex-col gap-4 @min-[730px]/home:flex-row">
                    <RecentTasksPanel
                        taskTemplates={recentTasks.taskTemplates}
                        loading={recentTasks.loading}
                        className="min-w-0 @min-[730px]/home:flex-1"
                    />
                    <RecentPositionsPanel
                        positions={recentPositions.positions}
                        loading={recentPositions.loading}
                        className="min-w-0 @min-[730px]/home:flex-1"
                    />
                </div>
                {/* Side by side, widths keep Figma's 839 : 465 ratio, and the row fills the rest of
                    the screen but is never shorter than Figma's 412px cards; a long Ready for Review
                    list scrolls inside its card instead of growing the page. Under the same 730px
                    breakpoint as the top row, Ready for Review moves below Live Assessments and is
                    capped at that same 412px. */}
                <div className="grid flex-1 grid-cols-1 gap-5 @min-[730px]/home:min-h-[412px] @min-[730px]/home:grid-cols-[minmax(0,839fr)_minmax(0,465fr)] @min-[730px]/home:grid-rows-[minmax(0,1fr)]">
                    <LiveAssessmentsPanel
                        counts={liveAssessments.counts}
                        loading={liveAssessments.loading}
                    />
                    <ReadyForReviewPanel
                        items={readyForReview.items}
                        candidateCount={readyForReview.total}
                        loading={readyForReview.loading}
                        className="max-h-[412px] @min-[730px]/home:max-h-none"
                    />
                </div>
            </div>
        </div>
    );
}
