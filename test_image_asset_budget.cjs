const assert = require('node:assert/strict');
const { readFileSync, statSync } = require('node:fs');

function pngDimensions(path) {
    const buffer = readFileSync(path);
    assert.equal(buffer.toString('ascii', 1, 4), 'PNG', `${path} must remain a PNG image.`);
    return { width: buffer.readUInt32BE(16), height: buffer.readUInt32BE(20), bytes: statSync(path).size };
}

function webpBytes(path) {
    const buffer = readFileSync(path);
    assert.equal(buffer.toString('ascii', 0, 4), 'RIFF', `${path} must remain a WebP image.`);
    assert.equal(buffer.toString('ascii', 8, 12), 'WEBP', `${path} must remain a WebP image.`);
    return statSync(path).size;
}

const assets = {
    teacher: pngDimensions('public/avatar-teacher-female.png'),
    robotCatNormal: webpBytes('public/robot_cat_normal.webp'),
    robotCatHappy: webpBytes('public/robot_cat_happy.webp'),
    robotCatSad: webpBytes('public/robot_cat_sad.webp'),
    robotCatSubjectSelect: pngDimensions('public/robot_cat_subject_select.png'),
    mathExplorer: webpBytes('public/subject_math_explorer.webp'),
    vietnameseExplorer: webpBytes('public/subject_vietnamese_explorer.webp'),
    shopAdventure: webpBytes('public/shop_adventure_bg.webp'),
    vietnameseAdventure: webpBytes('public/vietnamese_adventure_bg.webp'),
    stationExamTemple: webpBytes('public/station_exam_temple_bg.webp'),
    stationQuestTemple: webpBytes('public/station_quest_temple_bg.webp'),
    stationTreasureTemple: webpBytes('public/station_treasure_temple_bg.webp')
};

assert(assets.teacher.width <= 256 && assets.teacher.height <= 256, 'Teacher avatar must not exceed its 256px delivery size.');
assert(assets.robotCatSubjectSelect.width <= 678 && assets.robotCatSubjectSelect.height <= 768, 'Subject-select robot cat must stay at its in-game display resolution.');
assert(assets.teacher.bytes < 400_000, 'Teacher avatar must stay below 400KB.');
assert(assets.robotCatNormal < 180_000, 'Normal robot cat must stay below 180KB.');
assert(assets.robotCatHappy < 180_000, 'Happy robot cat must stay below 180KB.');
assert(assets.robotCatSad < 180_000, 'Sad robot cat must stay below 180KB.');
assert(assets.robotCatSubjectSelect.bytes < 350_000, 'Subject-select robot cat must stay below 350KB.');
assert(assets.mathExplorer < 200_000, 'Math subject artwork must stay below 200KB.');
assert(assets.vietnameseExplorer < 200_000, 'Vietnamese subject artwork must stay below 200KB.');
assert(assets.shopAdventure < 500_000, 'Shop background must stay below 500KB.');
assert(assets.vietnameseAdventure < 500_000, 'Vietnamese world background must stay below 500KB.');
assert(assets.stationExamTemple < 250_000, 'Exam temple station background must stay below 250KB.');
assert(assets.stationQuestTemple < 250_000, 'Quest temple station background must stay below 250KB.');
assert(assets.stationTreasureTemple < 250_000, 'Treasure temple station background must stay below 250KB.');

console.log('Image asset delivery budget verified.');
