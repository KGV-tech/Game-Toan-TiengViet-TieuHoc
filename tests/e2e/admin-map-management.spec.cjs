const { test, expect } = require('@playwright/test');
const fs = require('node:fs');

test('Bảng thi đua nhóm không giữ nút Quay về ẩn trong vòng focus', async ({ page }) => {
  await page.route('https://cdn.jsdelivr.net/**', route => route.fulfill({ contentType: 'application/javascript', body: '' }));
  await page.goto('/');
  await page.evaluate(() => {
    app.data.currentUser = { username: 'demo-admin', fullname: 'Giáo viên Minh họa', role: 'admin' };
    app.data.exams = [{ id: 'demo-exam', name: 'Đề minh họa', questions: [{ q: '1 + 1 = ?', type: 'Trắc nghiệm', options: ['2', '3'], ans: '2' }] }];
    const match = app.teamCompetition.normalizeCompetition({
      id: 'demo-board', name: 'Thi đua minh họa', classlevel: '4', teamCount: 2,
      commonExamId: 'demo-exam', questionMode: 'same', status: app.teamCompetition.STATUS.PREPARED,
      teams: [{ id: 'demo-team-1', name: 'Nhóm 1' }, { id: 'demo-team-2', name: 'Nhóm 2' }]
    });
    app.teamCompetition.store.upsert(match);
    app.admin.openAdmin('quests');
    app.admin.openTeamCompetitionBoard(match.id);
  });
  await expect(page.locator('.team-competition-board')).toBeVisible();
  const buttons = page.locator('#treasure-modal button:visible:not([disabled])');
  await buttons.last().focus();
  await page.keyboard.press('Tab');
  await expect(buttons.first()).toBeFocused();
  await page.keyboard.press('Shift+Tab');
  await expect(buttons.last()).toBeFocused();
});

test('Danh sách và chờ duyệt vẫn tự cập nhật khi nhận sự kiện hồ sơ', async ({ page }) => {
  await page.route('https://cdn.jsdelivr.net/**', route => route.fulfill({ contentType: 'application/javascript', body: '' }));
  await page.goto('/');
  await page.evaluate(async () => {
    const callbacks = {};
    supabaseClient.channel = () => {
      const channel = {
        on(type, filter, callback) { callbacks[filter.table] = callback; return channel; },
        subscribe() { return channel; },
        unsubscribe() {}
      };
      return channel;
    };
    await app.data.init();
    window.emitStudentChange = payload => callbacks.game_users(payload);
    app.data.currentUser = { id: 'demo-admin', username: 'demo-admin', fullname: 'Giáo viên Minh họa', role: 'admin' };
    app.admin.openAdmin('players');
  });
  await page.evaluate(() => window.emitStudentChange({ eventType: 'INSERT', new: { id: 'demo-1', username: 'demo-1', fullname: 'Học sinh mới', role: 'student', approved: true, classlevel: '4' } }));
  await expect(page.locator('.admin-student-card')).toHaveCount(1);
  await expect(page.locator('#admin-subcontent-area')).toContainText('Học sinh mới');
  await page.locator('#btn-sub-pending').click();
  await page.evaluate(() => window.emitStudentChange({ eventType: 'UPDATE', new: { id: 'demo-1', username: 'demo-1', fullname: 'Học sinh chờ duyệt', role: 'student', approved: false, classlevel: '4' } }));
  await expect(page.locator('#btn-sub-pending')).toHaveAttribute('aria-selected', 'true');
  await expect(page.locator('.admin-student-card')).toHaveCount(1);
  await expect(page.locator('#admin-subcontent-area')).toContainText('Học sinh chờ duyệt');
  await page.evaluate(() => window.emitStudentChange({ eventType: 'DELETE', old: { id: 'demo-1' } }));
  await expect(page.locator('.admin-student-card')).toHaveCount(0);
});

for (const viewport of [{ width: 1280, height: 720 }, { width: 1440, height: 900 }, { width: 1024, height: 768 }]) {
  test(`Admin mở Trang chủ 9 khung quản lý không tải ảnh bản đồ ${viewport.width}`, async ({ page }) => {
    await page.setViewportSize(viewport);
    const errors = [];
    const requests = [];
    page.on('pageerror', error => errors.push(error.message));
    page.on('request', request => { if (request.url().includes('.supabase.co')) requests.push(request.url()); });
    await page.route('https://cdn.jsdelivr.net/**', route => route.fulfill({ contentType: 'application/javascript', body: '' }));
    await page.goto('/');
    await page.evaluate(() => {
      app.data.currentUser = { username: 'demo-admin', fullname: 'Giáo viên Minh họa', role: 'admin' };
      app.data.users = [{ username: 'demo-student', fullname: 'Học sinh Minh họa', role: 'student', approved: true, classlevel: '4' }];
      app.data.quests = [];
      app.auth.updateHeader();
      app.router.open('map-screen');
    });
    await expect(page.locator('#admin-home-dashboard')).toBeVisible();
    await expect(page.locator('#map-screen > .map-v2')).toBeHidden();
    await expect(page.locator('[data-admin-home-card]')).toHaveCount(9);

    await page.locator('[data-admin-home-card="players"]').click();
    await expect(page.locator('#treasure-title')).toHaveText('Quản lý học sinh');
    await expect(page.locator('#admin-management-back')).toBeVisible();
    await expect(page.locator('.admin-student-card')).toHaveCount(1);
    await page.keyboard.press('Escape');

    await page.locator('[data-admin-home-card="competitions"]').click();
    await expect(page.locator('#treasure-title')).toHaveText('Quản lý Thi đua');
    await expect(page.locator('[data-quest-launch]')).toHaveCount(2);
    await page.locator('#admin-management-back').click();

    await page.locator('[data-admin-home-card="personal-quests"]').click();
    await expect(page.locator('#quest-management-title')).toHaveText('Quản lý Nhiệm Vụ');
    await expect(page.locator('.personal-quest-workspace')).toBeVisible();
    await page.locator('#quest-management-back').click();

    await page.locator('[data-admin-home-card="treasure"]').click();
    await expect(page.locator('#treasure-title')).toHaveText('Quản lý Kho báu');
    await page.locator('#admin-management-back').click();

    expect(errors).toEqual([]);
    expect(requests).toEqual([]);
  });
}
