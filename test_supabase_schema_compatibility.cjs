const assert = require('node:assert/strict');
const fs = require('node:fs');

const main = fs.readFileSync('src/main.js', 'utf8');
const methods = main.slice(main.indexOf('normalizeSupabaseRow(table, row) {'),main.indexOf('applySupabaseScopeQuery(query, filters'));
const codec = require('node:vm').runInNewContext('({' + methods + '})');
for(const id of [undefined,'existing']) {
    const input={id,q:'Test',imageUrl:'sample',partAnswerCounts:[1,2],subquestions:[{answer:'a'}],lesson:'b38'};
    const row=codec.toServerQuestion(input);
    assert.equal('id' in row,!!id);
    assert.equal('partAnswerCounts' in row,false);
    assert.equal(row.imageurl,'sample');
    const decoded=codec.normalizeSupabaseRow('game_questions',row);
    assert.deepEqual(decoded.partAnswerCounts,input.partAnswerCounts);
    assert.deepEqual(decoded.subquestions,input.subquestions);
}
const teamAdapter = fs.readFileSync('src/modules/team-competition-supabase.js', 'utf8');

assert.match(
    main,
    /game_questions:\s*'id,classlevel,subject,semester,topic,type,q,options,ans,explanation,imageurl,created_at,question_structure'/,
    'Question reads must use the columns that exist in the production game_questions table.'
);
assert.match(
    main,
    /game_exams:\s*'id,name,classlevel,subject,period,questions'/,
    'Exam reads must not request the missing topics column.'
);
assert.match(
    main,
    /game_worksheets:\s*'id,name,classlevel,subject,period,questions'/,
    'Worksheet reads must use their own table and the same supported worksheet columns.'
);
assert.match(main, /async saveWorksheets\(\)/,
    'Worksheets need their own persistence path rather than calling saveExams.');
assert.match(
    main,
    /normalizeSupabaseRow\(table, row\)/,
    'Supabase rows need a compatibility normalization boundary.'
);
assert.match(
    main,
    /normalizeSupabaseRow\(table, row\)[\s\S]*row\.imageurl[\s\S]*imageUrl/,
    'Legacy imageurl must be exposed to the gameplay renderer as imageUrl.'
);
assert.match(
    teamAdapter,
    /team_competition_members:\s*'competition_id,team_id,username,position'/,
    'Team member reads must use the composite-key schema without id.'
);
assert.doesNotMatch(
    teamAdapter,
    /team_competition_members:\s*'id,/,
    'Team member projection must not request a non-existent id column.'
);
assert.match(
    main,
    /loginStage/,
    'The login flow must expose the post-authentication stage when a runtime failure is caught.'
);
assert.match(
    main,
    /if \(authenticatedProfile && app\.data\.currentUser\)[\s\S]*app\.router\.open\('map-screen'\)/,
    'A failure after profile authentication must not strand the student on the login screen.'
);

console.log('Supabase schema compatibility contract tests passed.');
