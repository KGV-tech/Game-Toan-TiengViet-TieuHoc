const {test,expect}=require('@playwright/test');
test('Dàn trang phiếu tự động, giữ thứ tự và in đúng số trang',async({page, browserName})=>{
  await page.context().route('https://**/*',r=>r.abort());
  await page.goto('/');
  const popup=page.waitForEvent('popup',{timeout:4000});
  await page.evaluate(()=>{
    app.data.worksheets=[{name:'Phiếu luyện tập',id:'a4-test',subject:'Toán',classlevel:'Lớp 4',
      questions:Array.from({length:10},(_,i)=>Grade4MathTemplates.generateQuestion(
        [0,5,7].includes(i)?'g4-m-b38-subtract':'g4-m-b38-add',{}))}];
    app.admin.printExam(0,true);
  });
  const p=await popup;
  await p.waitForLoadState();
  const sheets=p.locator('.sheet');
  await expect(p.locator('#send')).toBeEnabled({timeout:3000});
  await expect(p.locator('#artAlign')).toHaveValue('right');
  await expect(p.locator('#behind')).toBeChecked();
  for(const id of ['titleAlign','metaAlign']) await expect(p.locator('#'+id)).toHaveValue('left');
  await expect(p.locator('.sheet footer')).toHaveCount(0);
  await expect(p.locator('#banner')).toHaveValue('24');
  const sub=p.locator('.exam-print__subquestion').first();
  await expect(sub).toHaveCSS('background-color','rgba(0, 0, 0, 0)');
  await expect(sub).toHaveCSS('border-top-width','0px');
  const margins=await p.locator('.exam-print__question > .exam-print__parts').evaluateAll(
    els=>els.map(el=>parseFloat(getComputedStyle(el).marginLeft)));
  expect(margins).toHaveLength(10);
  // WebKit quantizes CSS lengths to fractions of a pixel. Allow < 0.05px.
  const precision = browserName === 'webkit' ? 1 : 2;
  for(const px of margins) expect(px).toBeCloseTo(96/2.54,precision);
  await expect(p.locator('#status')).toHaveText('2 trang · 5 + 5 câu');
  const choices=p.locator('.exam-print__subquestion-options');
  await expect(choices).toHaveCount(12);
  for(const px of await choices.evaluateAll(rows=>rows.map(row=>parseFloat(getComputedStyle(row).marginLeft))))
    expect(px).toBeCloseTo(5*96/25.4,precision);
  if (browserName === 'chromium') await p.pdf({preferCSSPageSize:true,path:test.info().outputPath('defaults.pdf')});
  await p.locator('#limit').fill('5');
  await expect(sheets).toHaveCount(2);
  for(const sheet of await sheets.all()) await expect(sheet.locator('.exam-print__question')).toHaveCount(5);
  await expect(p.locator('[data-art]')).toHaveCount(13);
  await p.locator('[data-art="school"]').click();
  await expect(p.locator('.sheet img')).toHaveCount(1);
  await p.locator('#repeat').check();
  await expect(p.locator('.sheet img')).toHaveCount(2);
  await expect(p.locator('#send')).toBeEnabled();
  expect(await p.locator('.exam-print__question').evaluateAll(els=>els.map(e=>+e.dataset.printQuestion))).toEqual([1,2,3,4,5,6,7,8,9,10]);
  await p.locator('#artAlign').selectOption('left');
  await p.locator('#titleAlign').selectOption('right');
  await p.locator('#metaAlign').selectOption('right');
  await p.locator('#behind').check();
  await expect(p.locator('#send')).toBeEnabled();
  await expect(sheets.first().locator('header')).toHaveCSS('text-align','right');
  await expect(p.locator('.exam-print__meta')).toHaveCSS('justify-content','flex-end');
  for(const img of await p.locator('.sheet img').all()){
    await expect(img).toHaveCSS('opacity','1');
  }
  await expect(sheets.first().locator('img')).toHaveCSS('position','absolute');
  await expect(sheets.first().locator('img')).toHaveCSS('object-position','0% 0%');
  await expect(sheets.last().locator('img')).toHaveCSS('position','static');
  await expect(p.locator('#borderless')).toHaveCount(0);
  await p.getByText('Lề giấy (mm)',{exact:true}).click();
  for(const side of ['top','bottom','left','right']){
    await p.locator('#'+side).fill('0');
    await expect(sheets.first()).toHaveCSS('padding-'+side,'0px');
  }
  await expect(p.locator('#send')).toBeEnabled();
  await expect(sheets.first()).toHaveCSS('padding','0px');
  if (browserName === 'chromium') {
    const pdf=await p.pdf({preferCSSPageSize:true,path:test.info().outputPath('sample.pdf')});
    expect(pdf.toString('latin1').match(/\/Type\s*\/Page\b/g)).toHaveLength(2);
  }
  await p.locator('#save').click();
  await expect(p.locator('#saved')).toContainText('Đã lưu');
  await p.locator('#left').fill('4');
  await expect(sheets.first()).toHaveCSS('padding-right','0px');
  await expect(p.locator('#left')).toBeEnabled();
  await expect(sheets.first()).not.toHaveCSS('padding','0px');
  await p.locator('#gap').fill('30');
  await expect(p.locator('#send')).toBeDisabled();
  await p.locator('button[type=reset]').click();
  await expect(p.locator('#send')).toBeEnabled();
  await p.setViewportSize({width:375,height:740});
  expect(await p.evaluate(()=>document.body.scrollWidth)).toBeLessThanOrEqual(375);
});
