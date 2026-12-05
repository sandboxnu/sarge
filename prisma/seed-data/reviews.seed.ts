import { PerformanceRating } from '@/generated/prisma';

export const reviewsData = [
    // Two Sum — clean solution, high marks from both reviewers
    {
        id: 'review_laith_carter_two_sum_001',
        taskId: 'task_carter_two_sum_001',
        reviewerId: 'user_laith_taher_001',
        rating: PerformanceRating.EXCEEDING_EXPECTATIONS,
        createdAt: new Date('2026-04-13T15:05:00Z'),
        updatedAt: new Date('2026-04-13T15:18:00Z'),
    },
    {
        id: 'review_brad_carter_two_sum_001',
        taskId: 'task_carter_two_sum_001',
        reviewerId: 'user_brad_derby_001',
        rating: PerformanceRating.EXCEEDING_EXPECTATIONS,
        createdAt: new Date('2026-04-13T16:30:00Z'),
        updatedAt: new Date('2026-04-13T16:35:00Z'),
    },

    // Reverse String — solid, with minor stylistic feedback
    {
        id: 'review_laith_carter_reverse_string_001',
        taskId: 'task_carter_reverse_string_001',
        reviewerId: 'user_laith_taher_001',
        rating: PerformanceRating.MEETS_EXPECTATIONS,
        createdAt: new Date('2026-04-13T15:25:00Z'),
        updatedAt: new Date('2026-04-13T15:30:00Z'),
    },
    {
        id: 'review_brad_carter_reverse_string_001',
        taskId: 'task_carter_reverse_string_001',
        reviewerId: 'user_brad_derby_001',
        rating: PerformanceRating.BELOW_EXPECTATIONS,
        createdAt: new Date('2026-04-13T16:40:00Z'),
        updatedAt: new Date('2026-04-13T16:42:00Z'),
    },

    // Valid Palindrome — failed an edge-case test, reviewers note the bug
    {
        id: 'review_laith_carter_palindrome_001',
        taskId: 'task_carter_palindrome_001',
        reviewerId: 'user_laith_taher_001',
        rating: PerformanceRating.BELOW_EXPECTATIONS,
        createdAt: new Date('2026-04-13T15:50:00Z'),
        updatedAt: new Date('2026-04-13T16:02:00Z'),
    },
    {
        id: 'review_brad_carter_palindrome_001',
        taskId: 'task_carter_palindrome_001',
        reviewerId: 'user_brad_derby_001',
        rating: PerformanceRating.NEEDS_DEVELOPMENT,
        createdAt: new Date('2026-04-13T16:50:00Z'),
        updatedAt: new Date('2026-04-13T16:55:00Z'),
    },
];
