import { DashboardEmptyState } from '@/lib/components/dashboard/DashboardEmptyState';
import { DashboardPanel, DashboardPanelHeader } from '@/lib/components/dashboard/DashboardPanel';
import { DashboardTaskCard } from '@/lib/components/dashboard/DashboardTaskCard';
import { PanelAction } from '@/lib/components/dashboard/PanelAction';
import { Skeleton } from '@/lib/components/ui/Skeleton';
import { type TaskTemplateListItemDTO } from '@/lib/schemas/task-template.schema';

export function RecentTasksPanel({
    taskTemplates = [],
    loading = false,
    className,
}: {
    taskTemplates?: TaskTemplateListItemDTO[];
    loading?: boolean;
    className?: string;
}) {
    return (
        <DashboardPanel className={className}>
            <DashboardPanelHeader
                title="Recently Created Tasks"
                trailing={<PanelAction label="New Task" />}
                className="pr-2"
            />
            {loading ? (
                <div className="grid h-64 flex-none grid-cols-2 gap-2">
                    {Array.from({ length: 4 }, (_, i) => (
                        <Skeleton key={i} className="h-[124px]" />
                    ))}
                </div>
            ) : taskTemplates.length === 0 ? (
                <DashboardEmptyState
                    message="There are no recently created tasks."
                    className="h-64 flex-none"
                />
            ) : (
                <div className="grid h-64 flex-none auto-rows-[124px] grid-cols-2 content-start gap-2">
                    {taskTemplates.map((task) => (
                        <DashboardTaskCard key={task.id} task={task} />
                    ))}
                </div>
            )}
        </DashboardPanel>
    );
}
