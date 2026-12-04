'use client';

import { PerformanceRating } from '@/generated/prisma';
import StatusBox from '@/lib/components/reviewing/StatusBox';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/lib/components/ui/Select';

const RATING_LABELS: Record<PerformanceRating, string> = {
    EXCEEDING_EXPECTATIONS: 'Exceeding Expectations',
    MEETS_EXPECTATIONS: 'Meets Expectations',
    BELOW_EXPECTATIONS: 'Below Expectations',
    NEEDS_DEVELOPMENT: 'Needs Development',
};

export interface TaskInfoProps {
    publicTestCases: string;
    privateTestCases: string;
    rating?: PerformanceRating | null;
    onRatingChange?: (value: PerformanceRating) => void;
}

export default function TaskInfo({
    publicTestCases,
    privateTestCases,
    rating,
    onRatingChange,
}: TaskInfoProps) {
    return (
        <div className="flex w-full flex-col gap-3">
            <div className="flex w-full gap-3">
                <StatusBox label="Public Test Cases" status={publicTestCases} variant="success" />
                <StatusBox label="Private Test Cases" status={privateTestCases} variant="warning" />
            </div>

            <div className="flex w-full items-center justify-between gap-3">
                <span className="text-label-xs text-sarge-gray-500">Rating</span>
                <Select
                    value={rating ?? ''}
                    onValueChange={(value) => onRatingChange?.(value as PerformanceRating)}
                >
                    <SelectTrigger className="text-label-s text-sarge-gray-800 w-56">
                        <SelectValue placeholder="Select rating" />
                    </SelectTrigger>
                    <SelectContent>
                        {Object.values(PerformanceRating).map((value) => (
                            <SelectItem key={value} value={value}>
                                {RATING_LABELS[value]}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            </div>
        </div>
    );
}
