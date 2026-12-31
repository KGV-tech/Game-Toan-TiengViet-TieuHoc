const { test, expect } = require('@playwright/test');

async function openOfflineHomepage(page) {
  const consoleErrors = [];
  const supabaseRequests = [];
  page.on('console', message => {
    if (message.type() === 'error') consoleErrors.push(message.text());
  });
  page.on('request', request => {
    if (request.url().includes('.supabase.co')) supabaseRequests.push(request.url());
  });
  await page.route('https://cdn.jsdelivr.net/**', route =>
    route.fulfill({ contentType: 'application/javascript', body: '' })
  );
  await page.goto('/');
  return { consoleErrors, supabaseRequests };
}

test('các trạm học sinh dùng chung shell, token và trạng thái tương tác', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  const { consoleErrors, supabaseRequests } = await openOfflineHomepage(page);

  await page.evaluate(() => {
    app.data.currentUser = {
      id: 'student-ui', username: 'minh-hoa', fullname: 'Học sinh Minh họa',
      role: 'student', classlevel: '4', history: [], stars: 7
    };
    app.data.settings = {
      topicLocks: { '4': { math: { [app.constants.topics['4'].math.hk1[1]]: true } } }
    };
    app.data.userPets = [];
    app.data.quests = [];
    app.game.openConfig('math');
  });

  await expect(page.locator('#game-config-view')).toBeVisible();
  await expect(page.locator('#game-config-view .station-shell')).toBeVisible();
  await expect(page.locator('#game-config-view .student-learning-hud')).toBeVisible();
  await expect(page.locator('#game-config-view .screen-title-row')).toBeHidden();
  await expect(page.locator('#game-config-view .student-learning-shell--mockup')).toBeVisible();
  await expect(page.locator('#game-start-btn')).toBeHidden();

  await page.evaluate(() => app.router.open('exam-select-screen'));
  await expect(page.locator('#exam-select-screen')).toBeVisible();
  await expect(page.locator('#exam-select-screen .station-shell')).toBeVisible();
  await expect(page.locator('#exam-select-screen .subject-box')).toHaveCount(2);
  await page.locator('#exam-select-screen .subject-box').first().click();
  await expect(page.locator('#exam-select-screen .subject-box').first()).toHaveAttribute('aria-pressed', 'true');

  await page.evaluate(() => {
    app.treasure.open();
  });
  await expect(page.locator('#treasure-modal')).toBeVisible();
  await expect(page.locator('#treasure-modal')).toHaveAttribute('data-ui-context', 'student');
  await expect(page.locator('#treasure-modal .station-shell')).toBeVisible();

  await page.evaluate(() => {
    app.treasure.close();
    app.quest.open();
  });
  await expect(page.locator('#quest-modal')).toBeVisible();
  await expect(page.locator('#quest-modal')).toHaveAttribute('data-ui-context', 'student');
  await expect(page.locator('#quest-modal .station-shell')).toBeVisible();

  expect(supabaseRequests).toEqual([]);
  expect(consoleErrors).toEqual([]);
});

test('shell học sinh vẫn gọn và cuộn nội bộ trên tablet ngang', async ({ page }) => {
  await page.setViewportSize({ width: 1024, height: 768 });
  const { consoleErrors, supabaseRequests } = await openOfflineHomepage(page);

  await page.evaluate(() => {
    app.data.currentUser = { username: 'student-ui', fullname: 'Học sinh', role: 'student', classlevel: '4', history: [] };
    app.game.openConfig('math');
  });

  const state = await page.locator('#game-config-view .station-shell').evaluate(shell => ({
    bounds: shell.getBoundingClientRect().toJSON(),
    rootOverflow: document.documentElement.scrollWidth > window.innerWidth
  }));
  expect(state.bounds.x).toBeGreaterThanOrEqual(0);
  expect(state.bounds.right).toBeLessThanOrEqual(1024);
  expect(state.rootOverflow).toBe(false);

  expect(supabaseRequests).toEqual([]);
  expect(consoleErrors).toEqual([]);
});
