const assert = require('node:assert/strict');

globalThis.app = {};
require('./src/modules/constants.js');
require('./src/modules/curriculum.js');
require('./src/modules/learning-path.js');

const learningPath = globalThis.app.learningPath;
assert.ok(learningPath, 'learningPath module must be available.');

const grade4Math = learningPath.getEntries({ classlevel: '4', subject: 'math' });
assert.equal(grade4Math.length, 73, 'Grade 4 Math must expose all catalog lessons in order.');
assert.equal(grade4Math[0].id, 'g4-math-hk1-b01');
assert.equal(grade4Math[0].kind, 'lesson');
assert.equal(grade4Math[0].topic, '1. Ôn tập và bổ sung');
assert.equal(grade4Math.at(-1).id, 'g4-math-hk2-b73');

const releaseSettings = {
  lessonReleaseByClass: {
    '4': { math: 'g4-math-hk1-b03' }
  }
};
const release = learningPath.getReleaseBoundary({
  settings: releaseSettings,
  classlevel: '4',
  subject: 'math'
});
assert.equal(release?.id, 'g4-math-hk1-b03');

const safeDefaultStates = learningPath.getProgressStates({
  entries: grade4Math.slice(0, 3),
  history: []
});
assert.deepEqual(safeDefaultStates.map(item => item.state), ['current', 'locked', 'locked']);

const states = learningPath.getProgressStates({
  entries: grade4Math.slice(0, 5),
  releaseId: 'g4-math-hk1-b03',
  history: [{
    subject: 'Toán', classlevel: '4', lesson: 'g4-math-hk1-b01', score: 10, questionCount: 10
  }]
});
assert.deepEqual(states.map(item => item.state), ['completed', 'current', 'locked', 'locked', 'locked']);
assert.equal(learningPath.getRecommendedEntry(states)?.id, 'g4-math-hk1-b02');

// Archived curricula expose zero active runtime entries until restored.
assert.deepEqual(learningPath.getEntries({ classlevel: '4', subject: 'vietnamese' }), []);
assert.deepEqual(learningPath.getEntries({ classlevel: '5', subject: 'math' }), []);

// Progress from another subject or class must not complete Grade 4 Math lessons.
const subjectSafeStates = learningPath.getProgressStates({
  entries: grade4Math.slice(0, 1),
  subject: 'math',
  classlevel: '4',
  history: [{ subject: 'Tiếng Việt', classlevel: '4', lesson: grade4Math[0].id, score: 10, questionCount: 10 }]
});
assert.equal(subjectSafeStates[0].state, 'current', 'Progress from another subject must not complete this lesson.');

console.log('Learning path contract verified.');
