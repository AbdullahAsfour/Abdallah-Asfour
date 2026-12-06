import { LESSONS_PART_1 } from './lessonsPart1';
import { LESSONS_PART_2 } from './lessonsPart2';
import type { EgyptologyLesson } from './types';

export const EGYPTOLOGY_LESSONS: EgyptologyLesson[] = [
  ...LESSONS_PART_1,
  ...LESSONS_PART_2,
];

export function getLessonById(id: number): EgyptologyLesson {
  const clamped = Math.max(1, Math.min(EGYPTOLOGY_LESSONS.length, Math.round(id)));
  return EGYPTOLOGY_LESSONS[clamped - 1] ?? EGYPTOLOGY_LESSONS[0];
}

export function getLessonsByEra(eraIndex: number): EgyptologyLesson[] {
  return EGYPTOLOGY_LESSONS.filter((lesson) => lesson.eraIndex === eraIndex);
}

export function searchLessons(query: string, eraFilter: number | 'all'): EgyptologyLesson[] {
  const trimmed = query.trim().toLowerCase();
  return EGYPTOLOGY_LESSONS.filter((lesson) => {
    if (eraFilter !== 'all' && lesson.eraIndex !== eraFilter) {
      return false;
    }
    if (!trimmed) return true;
    return (
      lesson.title.toLowerCase().includes(trimmed) ||
      lesson.narration.toLowerCase().includes(trimmed) ||
      lesson.yearLabel.toLowerCase().includes(trimmed) ||
      String(lesson.id) === trimmed
    );
  });
}
