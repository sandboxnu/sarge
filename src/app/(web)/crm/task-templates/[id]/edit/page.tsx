'use client';

import Image from 'next/image';
import { use, useState } from 'react';
import { useRouter } from 'next/navigation';
import useTaskTemplateEditPage from '@/lib/hooks/useTaskTemplateEditPage';
import useBeforeUnload from '@/lib/hooks/useBeforeUnload';
import { Editor } from '@monaco-editor/react';
import CodeEditorToolbar from '@/lib/components/core/CodeEditorToolbar';
import TestCaseEditor from '@/lib/components/core/TestCaseEditor';
import { Button } from '@/lib/components/ui/Button';
import TaskEditorSidebar from '@/lib/components/core/TaskEditorSidebar';
import Breadcrumbs from '@/lib/components/core/Breadcrumbs';
import useTestRunner from '@/lib/hooks/useTestRunner';
import { type TestCaseDTO } from '@/lib/schemas/task-template.schema';
import { type ProgrammingLanguage } from '@/generated/prisma';
import type { TestCaseResult } from '@/lib/types/candidate-assessment.types';
import { toTestCaseResult } from '@/lib/utils/test-result.utils';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/lib/components/ui/Modal';

export default function TaskTemplateEditPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = use(params);
    const router = useRouter();
    const [pendingHref, setPendingHref] = useState<string | null>(null);
    const {
        taskTemplate,
        title,
        publicTestCases,
        setPublicTestCases,
        privateTestCases,
        setPrivateTestCases,
        setTitle,
        description,
        setDescription,
        tags,
        setTags,
        availableTags,
        setAvailableTags,
        languages,
        timeout,
        setTimeout,
        estimatedTime,
        setEstimatedTime,
        isLoading,
        selectedLanguage,
        activeFileTab,
        handleEditorContent,
        handleLanguageChange,
        handleTaskSolutionToggle,
        isSaving,
        isDirty,
        saveTaskTemplate,
        removeLanguage,
        clearAllLanguages,
        handleLanguageSelectionChange,
        generateStubsForLanguages,
        getEditorContent,
    } = useTaskTemplateEditPage(id);
    const { runEditPageTests, loading: testsLoading, error: testsError, output } = useTestRunner();

    useBeforeUnload(isDirty);

    const handleNavigateAttempt = (href: string) => {
        if (!isDirty) return true;
        setPendingHref(href);
        return false;
    };

    const confirmLeave = () => {
        if (pendingHref) router.push(pendingHref);
        setPendingHref(null);
    };

    const handleRunTests = (tests: TestCaseDTO[]) => {
        const code = getEditorContent();
        const language = languages?.[selectedLanguage]?.language;
        if (!language) return;
        runEditPageTests(tests, code, language as ProgrammingLanguage);
    };

    const allTestCases = [...publicTestCases, ...privateTestCases];
    let testResults: TestCaseResult[] | undefined;
    if (testsLoading) {
        testResults = allTestCases.map(() => ({ status: 'loading' }));
    } else if (testsError) {
        testResults = allTestCases.map(() => ({
            status: 'runtime_error',
            actualOutput: 'An error occurred while running tests.',
        }));
    } else if (output) {
        testResults = allTestCases.map((_, i) => toTestCaseResult(output[i]));
    }

    if (isLoading) {
        return (
            <div className="flex h-full w-full flex-col items-center justify-center gap-1">
                <Image src="/CreateOrgLoading.gif" alt="Loading GIF" width={66} height={66} />
                <p className="text-sarge-gray-800 text-base leading-tight font-medium tracking-wide">
                    Opening task template editor...
                </p>
            </div>
        );
    }

    return (
        <div className="flex h-full w-full flex-col">
            <div className="border-sarge-gray-200 flex items-center justify-between border-b px-5 py-4">
                <Breadcrumbs
                    segments={[{ label: 'Task Templates', href: '/crm/templates' }]}
                    currentPage={title}
                    editable
                    onCurrentPageChange={setTitle}
                    onNavigateAttempt={handleNavigateAttempt}
                />
                <Button
                    variant="secondary"
                    className="px-4 py-2"
                    onClick={saveTaskTemplate}
                    disabled={isSaving}
                >
                    {isSaving ? 'Saving...' : 'Save Changes'}
                </Button>
            </div>

            <div className="flex min-h-0 flex-1 overflow-hidden">
                <div className="h-full min-h-0 w-1/3 min-w-0">
                    <TaskEditorSidebar
                        description={description}
                        setDescription={setDescription}
                        tags={tags}
                        setTags={setTags}
                        availableTags={availableTags}
                        setAvailableTags={setAvailableTags}
                        languages={languages}
                        timeout={timeout}
                        setTimeout={setTimeout}
                        estimatedTime={estimatedTime}
                        setEstimatedTime={setEstimatedTime}
                        isSaving={isSaving}
                        removeLanguage={removeLanguage}
                        clearAllLanguages={clearAllLanguages}
                        handleLanguageSelectionChange={handleLanguageSelectionChange}
                        generateStubsForLanguages={generateStubsForLanguages}
                        taskTemplateId={id}
                    />
                </div>

                <div className="bg-sarge-gray-800 flex w-2/3 flex-col">
                    <div className="flex h-1/2 flex-col">
                        <CodeEditorToolbar
                            activeTab={activeFileTab}
                            onTabChange={handleTaskSolutionToggle}
                            languages={languages ?? []}
                            selectedLanguageIndex={selectedLanguage}
                            handleLanguageChange={handleLanguageChange}
                        />
                        <div className="min-h-0 flex-1">
                            <Editor
                                className="h-full"
                                defaultLanguage={
                                    selectedLanguage >= 0 &&
                                    taskTemplate?.languages[selectedLanguage]
                                        ? taskTemplate.languages[selectedLanguage].language
                                        : 'plaintext'
                                }
                                defaultValue={
                                    selectedLanguage >= 0 &&
                                    taskTemplate?.languages[selectedLanguage]
                                        ? taskTemplate.languages[selectedLanguage].stub
                                        : ''
                                }
                                onMount={handleEditorContent}
                                options={{ readOnly: isSaving }}
                            />
                        </div>
                    </div>

                    <div className="bg-background flex h-1/2 flex-col overflow-hidden">
                        <TestCaseEditor
                            publicTestCases={publicTestCases}
                            setPublicTestCases={setPublicTestCases}
                            privateTestCases={privateTestCases}
                            setPrivateTestCases={setPrivateTestCases}
                            runTests={handleRunTests}
                            results={testResults}
                            isSaving={isSaving}
                        />
                    </div>
                </div>
            </div>

            <Dialog
                open={pendingHref !== null}
                onOpenChange={(open) => !open && setPendingHref(null)}
            >
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Leave without saving?</DialogTitle>
                        <DialogDescription>
                            You have unsaved changes. If you leave now, your changes will be lost.
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <Button variant="secondary" onClick={() => setPendingHref(null)}>
                            Keep Editing
                        </Button>
                        <Button variant="primary" onClick={confirmLeave}>
                            Leave Without Saving
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}
