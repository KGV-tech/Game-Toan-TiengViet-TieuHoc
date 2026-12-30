const { test, expect } = require('@playwright/test');
for (const viewport of [{ width: 1280, height: 720 }, { width: 1024, height: 768 }]) {
  test(`Admin Trang chủ mở riêng Soạn Câu hỏi và Soạn Đề & Phiếu ${viewport.width}`, async ({ page }, testInfo) => {
    await page.setViewportSize(viewport);
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.route('https://cdn.jsdelivr.net/**', route => route.fulfill({ contentType: 'application/javascript', body: '' }));
    await page.route('**/*.supabase.co/**', route => route.abort());
    await page.goto('/');
    await page.evaluate(() => {
      app.data.currentUser = { username: 'teacher', role: 'admin', fullname: 'Giáo viên', classlevel: '4' };
      app.auth.updateHeader();
      app.router.open('map-screen');
    });
    await expect(page.locator('#admin-home-dashboard')).toBeVisible();
    await expect(page.locator('#map-screen > .map-v2')).toBeHidden();
    await expect(page.locator('[data-admin-home-card]')).toHaveCount(9);
    await page.screenshot({ path: testInfo.outputPath('admin-home.png') });

    await page.locator('[data-admin-home-card="question-bank"]').click();
    await expect(page.locator('#admin-compose-screen')).toHaveClass(/active/);
    await expect(page.locator('#admin-compose-title')).toHaveText('Soạn Câu hỏi và cấu hình Câu hỏi');
    await expect(page.locator('.admin-compose-card')).toHaveCount(2);
    await page.locator('#admin-compose-screen .admin-compose-back').click();
    await expect(page.locator('#admin-home-dashboard')).toBeVisible();

    await page.locator('[data-admin-home-card="assessments"]').click();
    await expect(page.locator('#admin-compose-screen')).toHaveClass(/active/);
    await expect(page.locator('#admin-compose-title')).toHaveText('Soạn Đề và Phiếu Học Tập');
    await expect(page.locator('.admin-compose-card')).toHaveCount(2);
    await expect(page.getByRole('region', { name: 'Thư viện đề', exact: true })).toBeVisible();
    expect(errors).toEqual([]);
  });
}
