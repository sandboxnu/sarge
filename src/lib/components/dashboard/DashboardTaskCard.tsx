import Link from 'next/link';
import { Code2 } from 'lucide-react';
import { Chip } from '@/lib/components/ui/Chip';
import ChipOverflow from '@/lib/components/ui/ChipOverflow';
import { type TaskTemplateListItemDTO } from '@/lib/schemas/task-template.schema';
import { getLanguageLabel } from '@/lib/utils/language.utils';

const MAX_TAGS = 2;

/** Read-only task template card for the Home dashboard (Figma "Task card"). */
export function DashboardTaskCard({ task }: { task: TaskTemplateListItemDTO }) {
    const tags = task.tags ?? [];
    const languages = task.languages.map((l) => getLanguageLabel(l.language)).join(', ');

    return (
        <Link
            href={`/crm/task-templates/${task.id}/edit`}
            className="border-sarge-gray-200 bg-sarge-gray-0 hover:border-sarge-gray-300 flex h-[124px] min-w-0 flex-col justify-between overflow-clip rounded-md border px-4 pt-3 pb-4 transition-colors"
        >
            <p className="text-label-s truncate text-black">{task.title}</p>
            {task.taskType && (
                <p className="text-label-xs text-sarge-gray-500 truncate">{task.taskType}</p>
            )}
            {languages && (
                <div className="text-label-xs text-sarge-gray-500 flex min-w-0 items-center gap-1.5">
                    <Code2 className="size-4 shrink-0" />
                    <span className="truncate">{languages}</span>
                </div>
            )}
            {tags.length > 0 && (
                // Tags stay on one line; on a narrow card the row clips instead of wrapping chip text.
                <div className="flex min-w-0 gap-1 overflow-hidden">
                    {/* Same tag treatment as TaskTemplateCard on the Templates page */}
                    {tags.slice(0, MAX_TAGS).map((tag) => (
                        <Chip
                            key={tag.id}
                            className="shrink-0 rounded-md px-2 py-1 text-xs whitespace-nowrap"
                            style={{ backgroundColor: tag.colorHexCode }}
                        >
                            {tag.name}
                        </Chip>
                    ))}
                    <ChipOverflow chips={tags.slice(MAX_TAGS)} />
                </div>
            )}
        </Link>
    );
}
