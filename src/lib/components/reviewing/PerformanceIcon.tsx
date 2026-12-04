import Image from 'next/image';
import { type PerformanceRating } from '@/generated/prisma';
import { cn } from '@/lib/utils/cn.utils';

const ICON_SRC: Record<PerformanceRating, string> = {
    EXCEEDING_EXPECTATIONS: '/PerformanceExceedingExpectations.svg',
    MEETS_EXPECTATIONS: '/PerformanceMeetsExpectations.svg',
    BELOW_EXPECTATIONS: '/PerformanceBelowExpectations.svg',
    NEEDS_DEVELOPMENT: '/PerformanceNeedsDevelopment.svg',
};

export default function PerformanceIcon({
    rating,
    className,
}: {
    rating: PerformanceRating;
    className?: string;
}) {
    return (
        <Image
            src={ICON_SRC[rating]}
            alt=""
            aria-hidden
            width={15}
            height={15}
            className={cn('size-[15px] shrink-0', className)}
        />
    );
}
