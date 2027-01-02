const { test, expect } = require('@playwright/test');

for (const viewport of [{width:1280,height:720},{width:1440,height:900},{width:1024,height:768}]) {
  test(`Bấm công trình trên bản đồ vào đúng trạm ${viewport.width}`, async ({page}) => {
    await page.setViewportSize(viewport);
    await page.route('https://cdn.jsdelivr.net/**', route => route.fulfill({contentType:'application/javascript',body:''}));
    await page.goto('/');
    await page.evaluate(() => {
      app.data.currentUser = {username:'demo-student',fullname:'Học sinh',role:'student',classlevel:'4'};
      document.getElementById('admin-station').style.display='none';
      document.getElementById('quest-station').style.display='flex';
      app.auth.updateHeader();
      app.router.open('map-screen');
      window.visitedStations = [];
      app.router.animateCatTo = station => window.visitedStations.push(station.id || station.dataset.subject);
    });
    const bg = page.locator('.map-bg');
    await expect.poll(() => bg.evaluate(img => img.naturalWidth)).toBe(1672);
    const rect = await bg.boundingBox();
    const scale = Math.max(rect.width/1672, rect.height/941);
    const point = (x,y) => ({x:rect.x+(rect.width-1672*scale)/2+x*scale,y:rect.y+(rect.height-941*scale)*0.25+y*scale});
    for (const [id,x,y] of [['math',599,472],['vietnamese',1300,390],['exam-station',292,282],['quest-station',930,174],['treasure-station',260,680]]) {
      await page.mouse.click(point(x,y).x,point(x,y).y);
      await expect.poll(() => page.evaluate(() => window.visitedStations.at(-1))).toBe(id);
    }
    await page.mouse.click(point(1070,700).x,point(1070,700).y);
    expect(await page.evaluate(() => window.visitedStations.length)).toBe(5);
    await page.locator('.station-math').focus();
    await page.keyboard.press('Enter');
    expect(await page.evaluate(() => window.visitedStations.at(-1))).toBe('math');
    await page.locator('.station-math').click();
    expect(await page.evaluate(() => window.visitedStations.at(-1))).toBe('math');

    await page.evaluate(() => {
      document.querySelector('.station-math').style.pointerEvents = 'none';
      window.visitedStations = [];
    });
    await page.mouse.click(point(599,472).x,point(599,472).y);
    expect(await page.evaluate(() => window.visitedStations)).toEqual([]);
    await page.screenshot({path:`test-results/ui-review/map-regions-${viewport.width}.png`});
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth && document.documentElement.scrollHeight <= innerHeight)).toBe(true);
  });
}

test.describe('Thao tác chạm trên tablet', () => {
  test.use({ viewport: {width:1024,height:768}, hasTouch:true });
  test('chạm kim tự tháp mở phần luyện Toán', async ({page}) => {
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.route('https://cdn.jsdelivr.net/**', route => route.fulfill({contentType:'application/javascript',body:''}));
    await page.goto('/');
    await page.evaluate(() => {
      app.data.currentUser = {username:'demo-student',fullname:'Học sinh',role:'student',classlevel:'4'};
      app.auth.updateHeader();
      app.router.open('map-screen');
    });
    const bg = page.locator('.map-bg');
    await expect.poll(() => bg.evaluate(img => img.naturalWidth)).toBe(1672);
    const rect = await bg.boundingBox();
    const scale = Math.max(rect.width/1672, rect.height/941);
    await page.touchscreen.tap(rect.x+(rect.width-1672*scale)/2+599*scale,rect.y+(rect.height-941*scale)*0.25+472*scale);
    await expect(page.locator('#game-screen')).toHaveClass(/active/);
    await expect(page.locator('#game-config-title')).toHaveText('CÙNG EM VUI HỌC · TOÁN');
    expect(errors).toEqual([]);
  });
});
