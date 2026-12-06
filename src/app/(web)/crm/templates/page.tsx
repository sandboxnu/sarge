'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Search } from '@/lib/components/core/Search';
import { Button } from '@/lib/components/ui/Button';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuGroup,
    DropdownMenuLabel,
    DropdownMenuRadioGroup,
    DropdownMenuRadioItem,
    DropdownMenuTrigger,
} from '@/lib/components/ui/Dropdown';
import { Tabs, TabsContent, TabsList, UnderlineTabsTrigger } from '@/lib/components/ui/Tabs';
import { ArrowDownUp, File, Plus } from 'lucide-react';
import { useTaskTemplateList, type TaskTemplateSortBy } from '@/lib/hooks/useTaskTemplateList';
import TaskTemplateCard from '@/lib/components/templates/TaskTemplateCard';
import { TaskTemplatePreview } from '@/lib/components/templates/TaskTemplatePreview';
import type { TaskTemplateListItemDTO } from '@/lib/schemas/task-template.schema';
import Image from 'next/image';
import Pager from '@/lib/components/ui/Pager';
import GreyWinstonLogoMark from '@/../public/GreyWinstonLogoMark.svg';
import useSearch from '@/lib/hooks/useSearch';
import {
    useAssessmentTemplateList,
    type AssessmentTemplateSortBy,
} from '@/lib/hooks/useAssessmentTemplateList';
import CreateAssessmentTemplateModal from '@/lib/components/modal/CreateAssessmentModal';
import { type AssessmentTemplateListItemDTO } from '@/lib/schemas/assessment-template.schema';
import AssessmentTemplateCard from '@/lib/components/templates/AssessmentTemplateCard';
import {
    deleteTaskTemplate,
    duplicateTaskTemplate,
    createTaskTemplate,
} from '@/lib/api/task-templates';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/lib/components/ui/Modal';
import { Input } from '@/lib/components/ui/Input';
import { useAuth } from '@/lib/auth/auth-context';
import { AssessmentTemplatePreview } from '@/lib/components/templates/AssessmentTemplatePreview';
import { toast } from 'sonner';
import {
    createAssessmentTemplate,
    updateAssessmentTemplateTasks,
} from '@/lib/api/assessment-templates';

export default function TemplatesPage() {
    const [selectedTaskTemplate, setSelectedTaskTemplate] =
        useState<TaskTemplateListItemDTO | null>(null);
    const [selectedAssessmentTemplate, setSelectedAssessmentTemplate] =
        useState<AssessmentTemplateListItemDTO | null>(null);
    const [isMutating, setIsMutating] = useState(false);
    const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
    const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);
    const [isCreateAssessmentTemplateOpen, setCreateAssessmentTemplateOpen] = useState(false);

    const [isCreating, setIsCreating] = useState(false);
    const router = useRouter();
    const {
        taskTemplateList,
        isLoading,
        error,
        limit,
        page,
        setLimit,
        setPage,
        selected,
        handleSelectTask,
        total,
        insertTaskTemplateAtTopOfPage,
        updatePageTemplates,
        sortBy: taskSortBy,
        setSortBy: setTaskSortBy,
        applySort: applyTaskTemplateSort,
    } = useTaskTemplateList();

    const assessmentTemplateList = useAssessmentTemplateList();

    const taskTemplateSearch = useSearch('task-templates');
    const assessmentTemplateSearch = useSearch('assessment-templates');

    const [activeTab, setActiveTab] = useState<'tasks' | 'assessments'>('tasks');

    const isSearchingForTaskTemplate = taskTemplateSearch.value.trim().length >= 1;
    const isSearchingForAssessmentTemplate = assessmentTemplateSearch.value.trim().length >= 1;

    const displayedTaskTemplates = applyTaskTemplateSort(
        isSearchingForTaskTemplate ? taskTemplateSearch.data : taskTemplateList
    );

    const displayedAssessmentTemplates = assessmentTemplateList.applySort(
        isSearchingForAssessmentTemplate
            ? assessmentTemplateSearch.data
            : assessmentTemplateList.assessmentTemplateList
    );

    const { activeOrganizationId, userId } = useAuth();

    const onDuplicate = async (taskTemplateId: string) => {
        try {
            setIsMutating(true);
            const duplicatedTemplate = await duplicateTaskTemplate(taskTemplateId);
            insertTaskTemplateAtTopOfPage(duplicatedTemplate);
            setSelectedTaskTemplate(duplicatedTemplate);
        } catch {
        } finally {
            setIsMutating(false);
        }
    };

    const onDelete = (taskTemplateId: string) => {
        setPendingDeleteId(taskTemplateId);
        setDeleteDialogOpen(true);
    };
    const onViewAssessments = () => {
        if (assessmentTemplateList.error) {
            toast.error(
                `Could not load assessment templates: ${assessmentTemplateList.error.message}`
            );
            return;
        }

        const topAssessment = displayedAssessmentTemplates[0];
        if (!topAssessment) {
            toast.error('No assessment templates found.');
            return;
        }
        setSelectedTaskTemplate(null);
        setSelectedAssessmentTemplate(topAssessment);
        setActiveTab('assessments');
    };

    const confirmDelete = async () => {
        if (!pendingDeleteId) {
            return;
        }

        try {
            setIsMutating(true);
            await deleteTaskTemplate(pendingDeleteId);
            await updatePageTemplates();

            setSelectedTaskTemplate((prev) => (prev?.id === pendingDeleteId ? null : prev));
            setDeleteDialogOpen(false);
            setPendingDeleteId(null);
        } catch {
        } finally {
            setIsMutating(false);
        }
    };

    const handleCreateAssessmentTemplate = async () => {
        if (!selected || selected.length === 0) {
            toast.error('No Task Templates Selected');
            return;
        }
        if (!userId) {
            toast.error('You need to be logged in to create an assessment template');
            return;
        }
        setIsCreating(true);
        try {
            const created = await createAssessmentTemplate({
                title: 'New Assessment Template',
                authorId: userId,
                notes: [],
            });
            await updateAssessmentTemplateTasks(
                created.id,
                selected.map((taskTemplateId) => ({ taskTemplateId }))
            );
            router.push(`/crm/assessment-templates/${created.id}/edit`);
        } catch (err) {
            toast.error(`Failed to create assessment template: ${(err as Error).message}`);
        } finally {
            setIsCreating(false);
        }
    };

    const [isNameTaskDialogOpen, setNameTaskDialogOpen] = useState(false);
    const [newTaskTitle, setNewTaskTitle] = useState('');

    const handleCreateTask = () => {
        if (isCreating || !activeOrganizationId) return;
        setNewTaskTitle('');
        setNameTaskDialogOpen(true);
    };

    const confirmCreateTask = async () => {
        if (isCreating || !activeOrganizationId) return;
        const title = newTaskTitle.trim();
        if (!title) {
            toast.error('Please name your task before continuing');
            return;
        }

        setIsCreating(true);
        try {
            const created = await createTaskTemplate({
                title,
                description: [],
                publicTestCases: [],
                privateTestCases: [],
                taskType: null,
            });
            setNameTaskDialogOpen(false);
            router.push(`/crm/task-templates/${created.id}/edit`);
        } catch (err) {
            toast.error(`Task template failed to create: ${err}`);
        } finally {
            setIsCreating(false);
        }
    };

    return (
        <Tabs
            value={activeTab}
            className="flex h-full flex-col"
            onValueChange={(v) => setActiveTab(v as 'tasks' | 'assessments')}
        >
            <div className="flex flex-col gap-3 border-b-1 px-5 pt-4">
                <div className="flex items-center gap-2">
                    <File className="size-5" />
                    <h1 className="text-xl font-bold">Templates</h1>
                </div>
                <div className="flex flex-row items-center justify-between">
                    <TabsList className="h-auto gap-5 rounded-none bg-transparent p-0">
                        <UnderlineTabsTrigger value="tasks">
                            Task Templates ({displayedTaskTemplates.length ?? 0})
                        </UnderlineTabsTrigger>
                        <UnderlineTabsTrigger value="assessments">
                            Assessment Templates ({displayedAssessmentTemplates.length ?? 0})
                        </UnderlineTabsTrigger>
                    </TabsList>
                    <div className="flex items-center gap-4">
                        {activeTab === 'tasks' ? (
                            <Button
                                className="px-4 py-2"
                                onClick={handleCreateTask}
                                disabled={isCreating}
                            >
                                <Plus /> New Task Template
                            </Button>
                        ) : (
                            <Button
                                className="px-4 py-2"
                                onClick={() => setCreateAssessmentTemplateOpen(true)}
                            >
                                <Plus /> New Assessment Template
                            </Button>
                        )}
                    </div>
                </div>
            </div>

            <div className="flex min-h-0 flex-1 flex-row">
                <TabsContent
                    value="tasks"
                    className="border-sarge-gray-200 flex min-h-0 w-1/4 shrink-0 flex-col border-r-1"
                >
                    <div className="flex flex-col gap-2.5 px-3 pt-3 sm:flex-row sm:items-center">
                        <Search
                            className="border-none"
                            value={taskTemplateSearch.value}
                            onChange={taskTemplateSearch.onChange}
                            placeholder="Type to search"
                        />
                        <div className="flex">
                            <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                    <Button variant="icon" className="px-3 py-2">
                                        <ArrowDownUp className="size-5" />
                                    </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end" className="bg-white">
                                    <DropdownMenuRadioGroup
                                        value={taskSortBy ?? ''}
                                        onValueChange={(v) =>
                                            setTaskSortBy(
                                                v === '' ? null : (v as TaskTemplateSortBy)
                                            )
                                        }
                                    >
                                        <DropdownMenuRadioItem value="">
                                            Default
                                        </DropdownMenuRadioItem>
                                        <DropdownMenuRadioItem value="title-asc">
                                            Title (A → Z)
                                        </DropdownMenuRadioItem>
                                        <DropdownMenuRadioItem value="title-desc">
                                            Title (Z → A)
                                        </DropdownMenuRadioItem>
                                        <DropdownMenuRadioItem value="estimated-asc">
                                            Estimated time (Low → High)
                                        </DropdownMenuRadioItem>
                                        <DropdownMenuRadioItem value="estimated-desc">
                                            Estimated time (High → Low)
                                        </DropdownMenuRadioItem>
                                    </DropdownMenuRadioGroup>
                                </DropdownMenuContent>
                            </DropdownMenu>
                        </div>
                    </div>
                    <div className="flex min-h-0 flex-1 flex-col gap-2.5 overflow-scroll px-3 py-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                        {isLoading || taskTemplateSearch.loading ? (
                            <div className="flex h-full w-full items-center justify-center">
                                <Image
                                    src="/CreateOrgLoading.gif"
                                    alt="Loading GIF"
                                    width={66}
                                    height={66}
                                />
                            </div>
                        ) : error ? (
                            <div>Error: {error.message}</div>
                        ) : displayedTaskTemplates.length === 0 ? (
                            <div className="text-sarge-gray-500 flex h-full w-full flex-col items-center justify-center gap-4">
                                <Image
                                    src={GreyWinstonLogoMark}
                                    height={78}
                                    width={140}
                                    alt="Winston Logo"
                                />
                                {isSearchingForTaskTemplate
                                    ? 'Could not find task template'
                                    : 'You currently have no task templates'}
                            </div>
                        ) : (
                            displayedTaskTemplates.map((task: TaskTemplateListItemDTO) => (
                                <TaskTemplateCard
                                    key={task.id}
                                    title={task.title}
                                    subtitle={task.taskType ?? ''}
                                    chips={task.tags ?? []}
                                    languages={task.languages}
                                    isSelected={selected?.includes(task.id) ?? false}
                                    setIsSelected={handleSelectTask}
                                    taskTemplateId={task.id}
                                    isPreviewSelected={selectedTaskTemplate?.id === task.id}
                                    onPreviewSelect={() => {
                                        setSelectedAssessmentTemplate(null);
                                        setSelectedTaskTemplate(task);
                                    }}
                                />
                            ))
                        )}
                    </div>
                    <div className="border-sarge-gray-200 flex flex-col gap-2.5 border-t-1 p-3">
                        <div className="flex-1 justify-end">
                            <Pager
                                page={page}
                                limit={limit}
                                total={total}
                                changePage={setPage}
                                changeLimit={setLimit}
                            />
                        </div>
                        <div className="flex w-full items-center gap-2.5">
                            <div className="text-sarge-primary-500 hover:cursor-pointer">
                                <DropdownMenu>
                                    <DropdownMenuTrigger asChild>
                                        <div className="flex items-center gap-2.5">
                                            <div>
                                                {selected?.length ?? 0}
                                                <span className="hidden lg:inline"> selected</span>
                                            </div>
                                        </div>
                                    </DropdownMenuTrigger>
                                    <DropdownMenuContent
                                        side="top"
                                        align="start"
                                        className="bg-white"
                                    >
                                        <DropdownMenuGroup>
                                            {selected && selected.length > 0 ? (
                                                selected.map((id) => (
                                                    <DropdownMenuLabel key={id}>
                                                        {taskTemplateList.find((t) => t.id === id)
                                                            ?.title ?? id}
                                                    </DropdownMenuLabel>
                                                ))
                                            ) : (
                                                <DropdownMenuLabel>
                                                    No items selected
                                                </DropdownMenuLabel>
                                            )}
                                        </DropdownMenuGroup>
                                    </DropdownMenuContent>
                                </DropdownMenu>
                            </div>
                            <Button
                                className="flex-1 px-4 py-2"
                                variant="secondary"
                                onClick={handleCreateAssessmentTemplate}
                                disabled={isCreating}
                            >
                                <Plus className="lg:hidden" />
                                <span className="hidden lg:inline">Create Assessment</span>
                            </Button>
                        </div>
                    </div>
                </TabsContent>

                <TabsContent
                    value="assessments"
                    className="border-sarge-gray-200 flex min-h-0 w-1/4 shrink-0 flex-col border-r-1"
                >
                    <div className="flex flex-col gap-2.5 px-3 pt-3 sm:flex-row sm:items-center">
                        <Search
                            className="border-none"
                            value={assessmentTemplateSearch.value}
                            onChange={assessmentTemplateSearch.onChange}
                            placeholder="Type to search"
                        />
                        <div className="flex">
                            <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                    <Button variant="icon" className="px-3 py-2">
                                        <ArrowDownUp className="size-5" />
                                    </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end" className="bg-white">
                                    <DropdownMenuRadioGroup
                                        value={assessmentTemplateList.sortBy ?? ''}
                                        onValueChange={(v) =>
                                            assessmentTemplateList.setSortBy(
                                                v === '' ? null : (v as AssessmentTemplateSortBy)
                                            )
                                        }
                                    >
                                        <DropdownMenuRadioItem value="">
                                            Default
                                        </DropdownMenuRadioItem>
                                        <DropdownMenuRadioItem value="title-asc">
                                            Title (A → Z)
                                        </DropdownMenuRadioItem>
                                        <DropdownMenuRadioItem value="title-desc">
                                            Title (Z → A)
                                        </DropdownMenuRadioItem>
                                    </DropdownMenuRadioGroup>
                                </DropdownMenuContent>
                            </DropdownMenu>
                        </div>
                    </div>
                    <div className="flex min-h-0 flex-1 flex-col gap-2.5 overflow-scroll px-3 py-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                        {assessmentTemplateList.isLoading || assessmentTemplateSearch.loading ? (
                            <div className="flex h-full w-full items-center justify-center">
                                <Image
                                    src="/CreateOrgLoading.gif"
                                    alt="Loading GIF"
                                    width={66}
                                    height={66}
                                />
                            </div>
                        ) : assessmentTemplateList.error ? (
                            <div>Error: {assessmentTemplateList.error.message}</div>
                        ) : displayedAssessmentTemplates.length === 0 ? (
                            <div className="text-sarge-gray-500 flex h-full w-full flex-col items-center justify-center gap-4">
                                <Image
                                    src={GreyWinstonLogoMark}
                                    height={78}
                                    width={140}
                                    alt="Winston Logo"
                                />
                                {isSearchingForAssessmentTemplate
                                    ? 'Could not find assessment template'
                                    : 'You currently have no assessment templates'}
                            </div>
                        ) : (
                            displayedAssessmentTemplates.map(
                                (assessment: AssessmentTemplateListItemDTO) => (
                                    <AssessmentTemplateCard
                                        key={assessment.id}
                                        template={assessment}
                                        isSelected={
                                            selectedAssessmentTemplate?.id === assessment.id
                                        }
                                        onClick={() => {
                                            setSelectedTaskTemplate(null);
                                            setSelectedAssessmentTemplate(assessment);
                                        }}
                                    />
                                )
                            )
                        )}
                    </div>
                    <div className="border-sarge-gray-200 flex flex-col gap-2.5 border-t-1 p-3">
                        <div className="flex-1 justify-end">
                            <Pager
                                page={assessmentTemplateList.page}
                                limit={assessmentTemplateList.limit}
                                total={assessmentTemplateList.total}
                                changePage={assessmentTemplateList.setPage}
                                changeLimit={assessmentTemplateList.setLimit}
                            />
                        </div>
                    </div>
                </TabsContent>

                <div className="flex min-h-0 w-3/4 flex-col">
                    {selectedTaskTemplate ? (
                        <TaskTemplatePreview
                            taskTemplatePreview={selectedTaskTemplate}
                            onDuplicate={isMutating ? undefined : onDuplicate}
                            onDelete={isMutating ? undefined : onDelete}
                            onViewAssessments={onViewAssessments}
                        />
                    ) : selectedAssessmentTemplate ? (
                        <AssessmentTemplatePreview
                            assessmentTemplatePreview={selectedAssessmentTemplate}
                        />
                    ) : (
                        <div className="text-body-m text-muted-foreground flex h-full items-center justify-center">
                            Select a template to preview
                        </div>
                    )}
                </div>
            </div>

            <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
                <DialogContent className="max-w-md gap-4 p-6" showCloseButton={!isMutating}>
                    <DialogHeader>
                        <DialogTitle>Delete task template?</DialogTitle>
                        <DialogDescription>This action can&apos;t be undone.</DialogDescription>
                    </DialogHeader>
                    <DialogFooter className="flex w-full flex-row justify-between">
                        <Button
                            className="hover:bg-sarge-gray-100 text-sarge-gray-700 bg-white px-4 py-2"
                            onClick={() => {
                                setDeleteDialogOpen(false);
                                setPendingDeleteId(null);
                            }}
                            disabled={isMutating}
                        >
                            Cancel
                        </Button>
                        <Button
                            className="bg-sarge-error-400 hover:bg-sarge-error-700 text-sarge-gray-50 px-4 py-2"
                            onClick={confirmDelete}
                            disabled={isMutating}
                        >
                            Delete
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
            <CreateAssessmentTemplateModal
                open={isCreateAssessmentTemplateOpen}
                onOpenChange={setCreateAssessmentTemplateOpen}
            />
            <Dialog open={isNameTaskDialogOpen} onOpenChange={setNameTaskDialogOpen}>
                <DialogContent className="max-w-md gap-4 p-6">
                    <DialogHeader>
                        <DialogTitle>Name your task</DialogTitle>
                        <DialogDescription>
                            Give your new task template a name to get started.
                        </DialogDescription>
                    </DialogHeader>
                    <Input
                        autoFocus
                        placeholder="Task name"
                        value={newTaskTitle}
                        onChange={(e) => setNewTaskTitle(e.target.value)}
                        onKeyDown={(e) => {
                            if (e.key === 'Enter') confirmCreateTask();
                        }}
                        disabled={isCreating}
                    />
                    <DialogFooter className="flex w-full flex-row justify-between">
                        <Button
                            className="hover:bg-sarge-gray-100 text-sarge-gray-700 bg-white px-4 py-2"
                            onClick={() => setNameTaskDialogOpen(false)}
                            disabled={isCreating}
                        >
                            Cancel
                        </Button>
                        <Button
                            className="px-4 py-2"
                            onClick={confirmCreateTask}
                            disabled={isCreating}
                        >
                            Create Task
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </Tabs>
    );
}
