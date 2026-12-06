import test from 'node:test';
import assert from 'node:assert/strict';
import { EGYPTOLOGY_LESSONS, getLessonById, getLessonsByEra, searchLessons } from './lessons';
import {
  CHARACTERS,
  ERA_THEMES,
  INITIAL_PROGRESS,
  TEMPLE_LAYERS,
  clampScrollDepth,
  computeInterpolatedCameraRig,
  depthToLayerIndex,
  evaluateAnswer,
  getAccuracyPercent,
  getWisdomRank,
  layerIndexToDepth,
  parseSavedProgress,
} from './gameLogic';

test('curriculum contains exactly 100 valid unique lessons across 10 eras', () => {
  assert.equal(EGYPTOLOGY_LESSONS.length, 100);
  assert.equal(ERA_THEMES.length, 10);

  const ids = new Set<number>();
  for (let i = 0; i < EGYPTOLOGY_LESSONS.length; i++) {
    const lesson = EGYPTOLOGY_LESSONS[i];
    assert.equal(lesson.id, i + 1, `Lesson index ${i} should have id ${i + 1}`);
    ids.add(lesson.id);
    assert.ok(lesson.title.length > 3, `Lesson ${lesson.id} missing title`);
    assert.ok(lesson.narration.length > 30, `Lesson ${lesson.id} missing narration`);
    assert.ok(lesson.characterId in CHARACTERS, `Lesson ${lesson.id} invalid character`);
    assert.equal(lesson.challenge.options.length, 4, `Lesson ${lesson.id} must have 4 options`);
    assert.ok(
      lesson.challenge.correctIndex >= 0 && lesson.challenge.correctIndex <= 3,
      `Lesson ${lesson.id} invalid correctIndex`
    );
    assert.ok(
      lesson.layerIndex >= 0 && lesson.layerIndex < TEMPLE_LAYERS.length,
      `Lesson ${lesson.id} invalid layerIndex`
    );
  }
  assert.equal(ids.size, 100);

  for (let era = 0; era < 10; era++) {
    assert.equal(getLessonsByEra(era).length, 10, `Era ${era} should contain 10 lessons`);
  }
});

test('depth and temple layer interpolation clamp and smooth correctly', () => {
  assert.equal(clampScrollDepth(-0.5), 0);
  assert.equal(clampScrollDepth(2.4), 1);
  assert.equal(depthToLayerIndex(0), 0);
  assert.equal(depthToLayerIndex(0.5), 2);
  assert.equal(depthToLayerIndex(1), 4);
  assert.equal(layerIndexToDepth(2), 0.5);

  const startRig = computeInterpolatedCameraRig(0);
  const endRig = computeInterpolatedCameraRig(1);
  assert.equal(startRig.cameraZ, TEMPLE_LAYERS[0].cameraZ);
  assert.equal(endRig.cameraZ, TEMPLE_LAYERS[4].cameraZ);
  assert.ok(startRig.cameraZ > endRig.cameraZ, 'Scrolling deeper moves forward along -Z axis');
});

test('answer evaluation updates wisdom points, streaks, completion, and era mastery', () => {
  const wrong = evaluateAnswer(INITIAL_PROGRESS, 1, 2, 0);
  assert.equal(wrong.isCorrect, false);
  assert.equal(wrong.pointsEarned, 0);
  assert.equal(wrong.nextState.streak, 0);
  assert.equal(wrong.nextState.totalAttempts, 1);

  const right1 = evaluateAnswer(wrong.nextState, 1, 0, 0);
  assert.equal(right1.isCorrect, true);
  assert.equal(right1.pointsEarned, 100);
  assert.deepEqual(right1.nextState.completedLessons, [1]);
  assert.equal(right1.nextState.streak, 1);
  assert.equal(getAccuracyPercent(right1.nextState), 50);

  // Streak bonus on consecutive lesson
  const right2 = evaluateAnswer(right1.nextState, 2, 0, 0);
  assert.equal(right2.pointsEarned, 120);
  assert.equal(right2.nextState.streak, 2);
  assert.equal(right2.nextState.bestStreak, 2);

  // Completing the 10th lesson in Era 0 triggers eraJustCompleted
  let state = right2.nextState;
  for (let id = 3; id <= 9; id++) {
    state = evaluateAnswer(state, id, 0, 0).nextState;
  }
  const tenth = evaluateAnswer(state, 10, 0, 0);
  assert.equal(tenth.eraJustCompleted, true);
  assert.equal(getWisdomRank(tenth.nextState.completedLessons.length).level, 2);
});

test('lesson search and saved progress parsing are resilient', () => {
  assert.equal(getLessonById(999).id, 100);
  assert.equal(getLessonById(-5).id, 1);
  const found = searchLessons('أبو سمبل', 'all');
  assert.ok(found.some((l) => l.id === 64));

  const recovered = parseSavedProgress('{invalid json');
  assert.deepEqual(recovered, INITIAL_PROGRESS);

  const valid = parseSavedProgress(
    JSON.stringify({ currentLessonId: 42, completedLessons: [1, 2, 2, 150], wisdomPoints: 350 })
  );
  assert.equal(valid.currentLessonId, 42);
  assert.deepEqual(valid.completedLessons, [1, 2]);
  assert.equal(valid.wisdomPoints, 350);
});
