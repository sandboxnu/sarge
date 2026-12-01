import { DashboardEmptyState } from '@/lib/components/dashboard/DashboardEmptyState';
import { DashboardPanel, DashboardPanelHeader } from '@/lib/components/dashboard/DashboardPanel';
import { DashboardPositionCard } from '@/lib/components/dashboard/DashboardPositionCard';
import { PanelAction } from '@/lib/components/dashboard/PanelAction';
import { Skeleton } from '@/lib/components/ui/Skeleton';
import { type PositionWithCounts } from '@/lib/types/position.types';

export function RecentPositionsPanel({
    positions = [],
    loading = false,
    className,
}: {
    positions?: PositionWithCounts[];
    loading?: boolean;
    className?: string;
}) {
    return (
        <DashboardPanel className={className}>
            <DashboardPanelHeader
                title="Recently Created Positions"
                trailing={<PanelAction label="New Position" />}
                className="pr-2"
            />
            {loading ? (
                <div className="grid h-64 flex-none grid-cols-2 gap-2">
                    {Array.from({ length: 4 }, (_, i) => (
                        <Skeleton key={i} className="h-[124px]" />
                    ))}
                </div>
            ) : positions.length === 0 ? (
                <DashboardEmptyState
                    message="There are no recently created positions."
                    className="h-64 flex-none"
                />
            ) : (
                <div className="grid h-64 flex-none auto-rows-[124px] grid-cols-2 content-start gap-2">
                    {positions.map((position) => (
                        <DashboardPositionCard key={position.id} position={position} />
                    ))}
                </div>
            )}
        </DashboardPanel>
    );
}
