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
      const generated = qs.filter(q => q.templateId === lesson.id);
      app.game.stopTimers();
      if (qs.length !== 10 || new Set(qs.map(q => app.data.getQuestionSemanticKey(q))).size !== 10 ||
          qs.some(q => q.lesson !== lesson.id) || !generated.length ||
          generated.some(q => !app.admin.hasSupportedExamPartStructure(q) || !q.options.includes(q.ans) || app.data.validateQuestionScoring(q)))
        throw Error(JSON.stringify([lesson.id, qs.map(q => q.templateId), generated[0], failures]));
    }
    return { count: groups.flatMap(g => g.lessons).length, failures };
  });
  expect(results).toEqual({ count: 36, failures: [] });
  await page.evaluate(() => {
    app.data.currentUser.role = 'admin';
    app.admin.openComposer('templates');
  });
  await expect(page.locator('#math-hk2-lesson option')).toHaveCount(36);
  await page.locator('#math-hk2-lesson').selectOption('g4-math-hk2-b73');
  await page.locator('#math-hk2-sample').click();
  await expect(page.locator('#math-hk2-example')).toContainText('Đáp án');
});
