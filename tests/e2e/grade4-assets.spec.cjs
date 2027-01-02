const {test,expect}=require('@playwright/test');
for(const [subject,filename] of [['vietnamese','vietnamese/hk2.js'],['math','math/semester-two.js']]){
 test('Khôi phục riêng môn bị mất tài nguyên '+subject,async({page})=>{
  let failed=true;
  await page.route('https://**',r=>r.abort());
  await page.route('**/'+filename+'*',r=>failed?r.abort():r.continue());
  await page.goto('/');
  expect(await page.evaluate(()=>window.waitForGameAssets())).toBe(true);
  expect(await page.evaluate(s=>window.isSubjectReady(s),subject)).toBe(false);
  failed=false;
  expect(await page.evaluate(s=>window.retrySubjectAssets(s),subject)).toBe(true);
  expect(await page.evaluate(()=>['math','vietnamese'].every(window.isSubjectReady))).toBe(true);
 });
}
test('Lớp lưu kho không xuất hiện trong phân nhóm hoặc giao nhiệm vụ',async({page})=>{
 await page.route('https://**',r=>r.abort());
 await page.goto('/');
 expect(await page.evaluate(()=>{
  app.data.users=['1','2','3','4','5'].map(classlevel=>({classlevel,username:'hs'+classlevel,role:'student',approved:true}));
  app.classroom.weeks=[{classlevel:'5',className:'5A'}];
  return [app.admin.weeklyClasses().length,app.admin.studentClassChoices().length,app.admin.getTeamCompetitionStudents('').length,app.admin.getQuestAssignableStudents('').length,app.data.users.length];
 })).toEqual([1,1,1,1,5]);
});
test('Không ghi đè kho mẫu bằng dữ liệu thiếu khi tải trang sau lỗi',async({page})=>{
 await page.route('https://**',r=>r.abort());
 await page.goto('/');
 expect(await page.evaluate(async()=>{
   window.supabase={};
   app.data.currentUser={role:'admin',username:'demo'};
   app.data.questionTemplates=[{id:'cached'}];
   let calls=0;
   app.data.fetchPageFromSupabase=async(table,{page})=>{
     if(table!=='question_templates') return {data:[]};
     if(!page) return {data:[{id:1}],hasMore:true};
     calls++;
     return {error:new Error('offline')};
   };
   await app.data.ensureAdminDataLoaded();
   return [calls,app.data.adminDataLoaded,app.data.questionTemplates[0]?.id];
 })).toEqual([3,false,'cached']);
});

test('Lấy lại đúng trang bị gián đoạn, giữ thứ tự và không nhân đôi mẫu', async ({page}) => {
    await page.route('https://**', route => route.abort());
    await page.goto('/');
    const output = await page.evaluate(async () => {
        window.supabase = {};
        const calls = [];
        app.data.fetchPageFromSupabase = async (table, {page}) => {
            calls.push(page);
            if (calls.length === 2) throw new Error('offline');
            return {data: [{id: page}], hasMore: page < 2};
        };
        const rows = await app.data.fetchAllFromSupabase('question_templates');
        return {calls, ids: rows.map(row => row.id)};
    });
    expect(output).toEqual({calls: [0, 1, 1, 2], ids: [0, 1, 2]});
});
