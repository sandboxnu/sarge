'use client';

import { useState } from 'react';
import { sidebarMenuItems, SidebarTrigger } from '@/lib/components/core/Sidebar';
import FeedbackModal from '@/lib/components/modal/FeedbackModal';
import { Button } from '@/lib/components/ui/Button';
import { cn } from '@/lib/utils/cn.utils';
import { usePathname } from 'next/navigation';

// Falls back to the local docs dev server only in development; with no URL set
// in a deployed build, the Docs link is hidden rather than pointing at localhost.
const DOCS_URL =
    process.env.NEXT_PUBLIC_DOCS_URL ??
    (process.env.NODE_ENV === 'development' ? 'http://localhost:3001' : undefined);

/**
 * Title bar pinned above each tab's content. The title is derived from the
 * sidebar nav entry matching the current route, so it stays in sync with
 * `sidebarMenuItems`. Renders nothing on routes outside the main nav.
 */
export function PageHeader({ pageName, className }: { pageName?: string; className?: string }) {
    const pathname = usePathname();
    const [feedbackOpen, setFeedbackOpen] = useState(false);

    const activeItem = sidebarMenuItems
        .filter((item) => pathname === item.url || pathname.startsWith(`${item.url}/`))
        .sort((a, b) => b.url.length - a.url.length)[0];

    const title = pageName ?? activeItem?.title;

    if (!title) {
        return (
            <header
                className={cn(
                    'flex h-(--navbar-height) shrink-0 items-center px-5 md:hidden',
                    className
                )}
            >
                <SidebarTrigger variant="icon" />
            </header>
        );
    }

    return (
        <header
            className={cn(
                'flex h-(--navbar-height) shrink-0 items-center gap-2 border-b px-5',
                className
            )}
        >
            <SidebarTrigger variant="icon" className="md:hidden" />
            <h1 className="text-label-s min-w-0 truncate">{title}</h1>
            {DOCS_URL && (
                <Button asChild variant="link" className="text-label-s ml-auto h-auto">
                    <a href={DOCS_URL} target="_blank" rel="noopener noreferrer">
                        Docs
                    </a>
                </Button>
            )}
            <Button
                type="button"
                variant="link"
                onClick={() => setFeedbackOpen(true)}
                className={cn('text-label-s h-auto', !DOCS_URL && 'ml-auto')}
            >
                Submit Feedback
            </Button>
            <FeedbackModal open={feedbackOpen} onOpenChange={setFeedbackOpen} />
        </header>
    );
}
