const { test, expect } = require('@playwright/test');

test('Toán 4 HK2 mỗi bài có 10 câu khác nhau đúng bài, không cần kho từ xa', async ({ page }) => {
  await page.route('https://**', route => route.fulfill({ body: '' }));
  await page.goto('/');
  const results = await page.evaluate(() => {
    app.data.currentUser = { username: 'local', role: 'student', classlevel: '4' };
    app.data.libraryQuestions = [];
    app.data.questionTemplates = [];
    app.data.markQuestionsSeen = () => {};
    app.daily.getEnergy = () => 5;
    app.daily.consumeEnergy = () => {};
    app.game.openConfig('math');
    const failures = [];
    window.alert = message => failures.push(message);
    const groups = app.constants.lessonCatalog[4].math.hk2;
    for (const group of groups) for (const lesson of group.lessons) {
      app.game.getSelectedLearningLessonId = () => lesson.id;
      Object.assign(app.game.state, { selectedLessons: [lesson.id], selectedTopics: [group.topic], questions: [] });
      app.game.startPlay();
      const qs = app.game.state.questions;
      app.game.stopTimers();
      if (qs.length !== 10 || new Set(qs.map(q => app.data.getQuestionSemanticKey(q))).size !== 10 ||
          qs.some(q => q.lesson !== lesson.id || app.data.validateQuestionScoring(q)))
        throw Error(JSON.stringify([lesson.id, qs.map(q => q.templateId), qs[0], failures]));
    }
    return { count: groups.flatMap(g => g.lessons).length, hk2Templates: Grade4MathTemplates.getDefaultHk2Templates().length, failures };
  });
  expect(results).toEqual({ count: 36, hk2Templates: 255, failures: [] });
});
