import Link from 'next/link';
import { FileText } from 'lucide-react';
import { type PositionWithCounts } from '@/lib/types/position.types';

/** Read-only position card for the Home dashboard (Figma Home Dashboard → position "Card"). */
export function DashboardPositionCard({ position }: { position: PositionWithCounts }) {
    const candidates = position.numCandidates;

    return (
        <Link
            href={`/crm/positions/${position.id}`}
            className="border-sarge-gray-200 bg-sarge-gray-0 hover:border-sarge-gray-300 flex h-[124px] min-w-0 flex-col justify-center gap-3 overflow-clip rounded-md border px-4 pt-3 pb-4 transition-colors"
        >
            <div className="flex min-w-0 flex-col gap-1 px-1">
                <p className="text-label-s text-sarge-gray-800 truncate">{position.title}</p>
                <p className="text-body-xs text-sarge-gray-600">
                    {candidates} {candidates === 1 ? 'candidate' : 'candidates'}
                </p>
            </div>
            <div className="border-sarge-gray-200 bg-sarge-gray-0 flex min-w-0 items-center gap-2 rounded-md border p-3">
                <FileText className="text-sarge-gray-700 size-5 shrink-0" />
                {/* Fallback copy matches PositionAssessmentBox on the position page */}
                <p className="text-label-xs text-sarge-gray-800 truncate">
                    {position.assessmentTemplateTitle ?? 'No assessment assigned'}
                </p>
            </div>
        </Link>
    );
}
