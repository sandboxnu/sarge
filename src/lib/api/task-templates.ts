import {
    type TaskTemplateListItemDTO,
    type TaskTemplateEditorDTO,
    type CreateTaskTemplateDTO,
    type TaskTemplateDTO,
    type TaskTemplateEditorSaveDTO,
} from '@/lib/schemas/task-template.schema';
import { type TaskTemplateListSort } from '@/lib/types/task-template.types';

/**
 * GET /api/task-templates/:taskTemplateId
 */
export async function getTaskTemplate(taskTemplateId: string): Promise<TaskTemplateEditorDTO> {
    const res = await fetch(`/api/task-templates/${taskTemplateId}`);

    const json = await res.json();

    if (!res.ok) {
        throw new Error(json.message);
    }

    return json.data;
}

/**
 * GET /api/task-templates/search/?title=...
 */
export async function searchTaskTemplates(title: string): Promise<TaskTemplateListItemDTO[]> {
    const res = await fetch(`/api/task-templates/search?title=${title}`);

    const json = await res.json();

    if (!res.ok) {
        throw new Error(json.message);
    }

    return json.data;
}

/**
 * GET /api/task-templates?page=...&limit=...[&sort=recent]
 */
export async function getTaskTemplateList(
    page: number,
    limit: number,
    sort?: TaskTemplateListSort
): Promise<{ data: TaskTemplateListItemDTO[]; total: number }> {
    const params = new URLSearchParams({ page: String(page), limit: String(limit) });
    if (sort) params.set('sort', sort);
    const res = await fetch(`/api/task-templates?${params}`);

    const json = await res.json();

    if (!res.ok) {
        throw new Error(json.message);
    }

    return json;
}

/**
 * POST /api/task-templates/duplicate/:taskTemplateId
 */
export async function duplicateTaskTemplate(
    taskTemplateId: string
): Promise<TaskTemplateListItemDTO> {
    const res = await fetch(`/api/task-templates/duplicate/${taskTemplateId}`, {
        method: 'POST',
    });

    const json = await res.json();

    if (!res.ok) {
        throw new Error(json.message);
    }

    return json.data;
}

/**
 * DELETE /api/task-templates/:taskTemplateId
 */
export async function deleteTaskTemplate(taskTemplateId: string): Promise<void> {
    const res = await fetch(`/api/task-templates/${taskTemplateId}`, {
        method: 'DELETE',
    });

    const json = await res.json();

    if (!res.ok) {
        throw new Error(json.message);
    }

    return json;
}

/**
 * POST /api/task-templates
 */
export async function createTaskTemplate(payload: CreateTaskTemplateDTO): Promise<TaskTemplateDTO> {
    const res = await fetch('/api/task-templates', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
    });

    const json = await res.json();

    if (!res.ok) {
        throw new Error(json.message);
    }

    return json.data;
}

/**
 * GET /api/task-templates?duplicate=...
 */
export async function getDuplicateTitle(title: string): Promise<string> {
    const res = await fetch(`/api/task-templates/duplicate?name=${encodeURIComponent(title)}`);

    const json = await res.json();

    if (!res.ok) {
        throw new Error(json.message);
    }

    return json.data;
}

/**
 * POST /api/task-templates/:taskTemplateId
 */
export async function editTaskTemplate(
    taskTemplateId: string,
    payload: TaskTemplateEditorSaveDTO
): Promise<TaskTemplateEditorDTO> {
    const res = await fetch(`/api/task-templates/${taskTemplateId}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
    });
    const json = await res.json();

    if (!res.ok) {
        throw new Error(json.message);
    }

    return json.data;
}

/**
 * GET /api/task-templates/:taskTemplateId/languages/:language
 */
export async function getTaskTemplateLanguage(
    taskTemplateId: string,
    language: string
): Promise<{
    id: number;
    taskTemplateId: string;
    language: string;
    solution: string;
    stub: string;
} | null> {
    const res = await fetch(
        `/api/task-templates/${taskTemplateId}/languages/${encodeURIComponent(language)}`
    );

    const json = await res.json();

    if (!res.ok) {
        throw new Error(json.message);
    }

    return json.data;
}

export interface GenerateTaskTemplateStubPayload {
    functionName: string;
    returnType: string;
    parameters: { name: string; type: string }[];
    language: string;
}

/**
 * POST /api/task-templates/:taskTemplateId/:languageId/stub
 */
export async function generateTaskTemplateLanguageStub(
    taskTemplateId: string,
    languageId: number,
    payload: GenerateTaskTemplateStubPayload
): Promise<{ stub: string; languageId: number }> {
    const res = await fetch(`/api/task-templates/${taskTemplateId}/${languageId}/stub`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
    });

    const json = await res.json();

    if (!res.ok) {
        throw new Error(json.message);
    }

    return json.data;
}
