// Lộ trình học sinh: dữ liệu thuần, nguồn sự thật duy nhất cho mốc mở bài,
// khóa chủ đề của giáo viên và chuẩn đầu ra (Giai đoạn 2.1).
;(function (root) {
    if (!root.app) root.app = {};

    const normalizeClass = value => String(value ?? '').trim().replace(/^Lớp\s*/i, '').trim();
    const normalizeSubject = value => {
        const normalized = String(value ?? '').trim().normalize('NFC').toLocaleLowerCase('vi-VN');
        if (normalized === 'toán' || normalized === 'math' || normalized.includes('toán')) return 'math';
        if (normalized === 'tiếng việt' || normalized === 'vietnamese' || normalized.includes('tiếng việt')) return 'vietnamese';
        return '';
    };
    const semesterLabel = key => key === 'hk2' ? 'Học kỳ 2' : 'Học kỳ 1';
    const same = (left, right) => String(left ?? '').trim().normalize('NFC').toLocaleLowerCase('vi-VN')
        === String(right ?? '').trim().normalize('NFC').toLocaleLowerCase('vi-VN');
    const getTopics = (classlevel, subject) => root.app.constants?.topics?.[classlevel]?.[subject] || { hk1: [], hk2: [] };

    const getEntries = ({ classlevel, subject } = {}) => {
        const classNumber = normalizeClass(classlevel);
        const subjectKey = normalizeSubject(subject);
        if (!classNumber || !subjectKey) return [];

        if (root.app.curriculum?.supportsLessons(classNumber, subjectKey)) {
            let order = 0;
            return ['hk1', 'hk2'].flatMap(semester => (root.app.curriculum.getTopicEntries({
                classlevel: classNumber,
                subject: subjectKey,
                semester
            }) || []).flatMap(topicEntry => (topicEntry.lessons || []).map(lesson => ({
                ...lesson,
                kind: 'lesson',
                synthetic: false,
                topic: topicEntry.topic,
                semester,
                semesterLabel: semesterLabel(semester),
                order: order++
            }))));
        }

        let order = 0;
        const topics = getTopics(classNumber, subjectKey);
        return ['hk1', 'hk2'].flatMap(semester => (topics[semester] || []).map(topic => ({
            id: `topic-${classNumber}-${subjectKey}-${semester}-${order + 1}`,
            label: topic,
            topic,
            semester,
            semesterLabel: semesterLabel(semester),
            kind: 'topic',
            synthetic: true,
            order: order++
        })));
    };

    const getReleaseBoundary = ({ settings, classlevel, subject } = {}) => {
        const classNumber = normalizeClass(classlevel);
        const subjectKey = normalizeSubject(subject);
        const id = settings?.lessonReleaseByClass?.[classNumber]?.[subjectKey];
        if (!id) return null;
        const entries = getEntries({ classlevel: classNumber, subject: subjectKey });
        const release = entries.find(entry => entry.id === id);
        if (release || classNumber !== '5') return release || null;
        const legacyTopics = getTopics(classNumber, subjectKey);
        let order = 0;
        for (const semester of ['hk1', 'hk2']) {
            for (const topic of legacyTopics[semester] || []) {
                if (id === `topic-${classNumber}-${subjectKey}-${semester}-${++order}`) {
                    return entries.findLast(entry => entry.topic === topic && entry.semester === semester) || null;
                }
            }
        }
        return null;
    };

    const roundMatchesEntry = (round, entry, context = {}) => {
        if (!round || !entry) return false;
        const expectedSubject = normalizeSubject(context.subject);
        const roundSubject = normalizeSubject(round.subject || round.title);
        if (expectedSubject && roundSubject && expectedSubject !== roundSubject) return false;
        const expectedClass = normalizeClass(context.classlevel);
        const roundClass = normalizeClass(round.classlevel);
        if (expectedClass && roundClass && expectedClass !== roundClass) return false;
        if (entry.kind === 'lesson') {
            const lessonIds = [round.lesson, ...(Array.isArray(round.lessons) ? round.lessons : []), ...(Array.isArray(round.details) ? round.details : []).map(detail => detail.lesson)].filter(Boolean);
            return lessonIds.some(id => same(id, entry.id));
        }
        return same(round.topic, entry.topic);
    };

    const isPerfectRound = round => {
        const questionCount = Number(round?.questionCount || round?.details?.length || 0);
        return Number(round?.score) === 10 && questionCount === 10;
    };

    const getPracticePolicy = (settings, subject) => {
        const policy = settings?.practicePass?.[normalizeSubject(subject)];
        return { enabled: policy?.enabled !== false, score: Number.isInteger(policy?.score) && policy.score >= 0 && policy.score <= 10 ? policy.score : 8 };
    };
    const isCompletedPractice = round => round?.difficulty !== 'Đề thi' && !round?.isExam
        && Number(round?.questionCount || round?.details?.length) === 10
        && (!Array.isArray(round?.details) || !round.details.length || round.details.length === 10);
    const isPassingPractice = (round, policy) => isCompletedPractice(round) && Number(round.score) >= policy.score;
    const getDailyPracticeSummary = ({ history = [], subject, classlevel, now = new Date(), policy = { enabled: true, score: 8 }, user } = {}) => {
        const day = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Ho_Chi_Minh' }).format(now);
        const seen = new Set();
        const rounds = history.filter(round => {
            const key = round.attempt_id;
            if (key && seen.has(key)) return false;
            if (key) seen.add(key);
            return normalizeSubject(round.subject || round.title) === normalizeSubject(subject)
                && (!round.classlevel || normalizeClass(round.classlevel) === normalizeClass(classlevel))
                && isCompletedPractice(round) && String(round.date || '').endsWith(day);
        });
        const firstCredited = (user?.history || []).find(round => isCompletedPractice(round) && String(round.date || '').endsWith(day));
        const dayKey = day.split('/').reverse().join('-');
        const stars = user?.last_practice_date === dayKey && normalizeSubject(firstCredited?.subject || firstCredited?.title) === normalizeSubject(subject)
            ? (Number(user.practice_streak) === 0 ? 6 : 1) : 0;
        const seconds = rounds.reduce((sum, round) => sum + Math.max(0, Number(round.details?.[0]?.practice?.durationSeconds) || 0), 0);
        return { completed: rounds.length, stars, eligible: !policy.enabled || rounds.some(round => isPassingPractice(round, policy)),
            seconds, minutes: Math.floor(seconds / 60) };
    };

    const isTopicLockedInSettings = (settings, classlevel, subject, topic) => {
        if (!settings || !topic) return false;
        const cls = normalizeClass(classlevel);
        const sub = normalizeSubject(subject);
        const bucket = settings.topicLocks?.[cls]?.[sub] || settings.lockedTopics?.[`${cls}:${sub}`];
        if (Array.isArray(bucket)) return bucket.some(item => same(item, topic));
        if (bucket && typeof bucket === 'object') return Boolean(bucket[topic]);
        return false;
    };

    const getProgressStates = ({ entries = [], releaseId = '', history = [], subject = '', classlevel = '', settings, isTopicLocked } = {}) => {
        const safeEntries = Array.isArray(entries) ? entries : [];
        const configuredReleaseIndex = releaseId ? safeEntries.findIndex(entry => entry.id === releaseId) : -1;
        const releaseIndex = configuredReleaseIndex >= 0
            ? configuredReleaseIndex
            : (safeEntries[0]?.kind === 'lesson' ? 0 : safeEntries.length - 1);
        const policy = getPracticePolicy(settings, subject);
        const checkTopicLock = entry => {
            if (typeof isTopicLocked === 'function' && isTopicLocked(entry.topic, entry)) return true;
            return isTopicLockedInSettings(settings, classlevel, subject, entry.topic);
        };
        const completed = new Set(safeEntries
            .filter(entry => (Array.isArray(history) ? history : []).some(round => roundMatchesEntry(round, entry, { subject, classlevel }) && isPassingPractice(round, policy)))
            .map(entry => entry.id));
        const currentIndex = safeEntries.findIndex((entry, index) => index <= releaseIndex && !checkTopicLock(entry) && !completed.has(entry.id));

        return safeEntries.map((entry, index) => {
            const teacherTopicLock = checkTopicLock(entry);
            const pastRelease = index > releaseIndex;
            let state = 'available';
            let lockReason = '';
            if (pastRelease || teacherTopicLock) {
                state = 'locked';
                lockReason = 'teacher';
            } else if (policy.enabled && currentIndex >= 0 && index > currentIndex) {
                state = 'locked';
                lockReason = 'progression';
            } else if (completed.has(entry.id)) {
                state = 'completed';
            } else if (index === currentIndex) {
                state = 'current';
            }
            return { ...entry, state, lockReason };
        });
    };

    const getUnlockFeedback = ({ isExam = false, examName = '', finalScore = 0, questionCount = 10, settings, subject = 'math', classlevel = '4', lessonId = '' } = {}) => {
        if (isExam) {
            return {
                variant: 'exam',
                icon: '🏅',
                text: `Hoàn thành đề: ${examName || 'Bài kiểm tra'}`
            };
        }
        const policy = getPracticePolicy(settings, subject);
        if (!policy.enabled || policy.score <= 0) {
            return {
                variant: 'unlocked',
                icon: '🔓',
                text: 'Đã đủ điều kiện mở Bài tiếp theo!'
            };
        }
        if (Number(questionCount) !== 10) {
            return {
                variant: 'target',
                icon: '🔒',
                text: `Cần hoàn thành lượt đủ 10 câu (đạt ${policy.score}/10 điểm) để mở Bài tiếp theo`
            };
        }
        if (Number(finalScore) < policy.score) {
            return {
                variant: 'target',
                icon: '🔒',
                text: `Cần đạt ${policy.score}/10 điểm để mở Bài tiếp theo`
            };
        }
        const entries = getEntries({ classlevel, subject });
        if (lessonId && entries.length) {
            const idx = entries.findIndex(e => same(e.id, lessonId));
            const release = getReleaseBoundary({ settings, classlevel, subject });
            const releaseIdx = release ? entries.findIndex(e => e.id === release.id) : 0;
            if (idx >= 0 && idx === entries.length - 1) {
                return {
                    variant: 'unlocked',
                    icon: '🏆',
                    text: 'Xuất sắc! Bạn đã hoàn thành bài cuối cùng của lộ trình!'
                };
            }
            if (idx >= 0 && releaseIdx >= 0 && idx >= releaseIdx) {
                return {
                    variant: 'unlocked',
                    icon: '🔓',
                    text: 'Đã đạt chuẩn bài học! Chờ giáo viên mở mốc bài tiếp theo'
                };
            }
        }
        return {
            variant: 'unlocked',
            icon: '🔓',
            text: 'Đã mở khóa Bài tiếp theo!'
        };
    };

    const getRecommendedEntry = states => {
        const safeStates = Array.isArray(states) ? states : [];
        return safeStates.find(entry => entry.state === 'current')
            || safeStates.find(entry => entry.state === 'available')
            || safeStates.filter(entry => entry.state === 'completed').at(-1)
            || null;
    };

    const getSummary = states => {
        const safeStates = Array.isArray(states) ? states : [];
        const released = safeStates.filter(entry => entry.state !== 'locked' || entry.lockReason === 'progression');
        return {
            total: safeStates.length,
            released: released.length,
            completed: released.filter(entry => entry.state === 'completed').length,
            current: getRecommendedEntry(safeStates)
        };
    };

    root.app.learningPath = {
        normalizeClass,
        normalizeSubject,
        getEntries,
        getReleaseBoundary,
        getProgressStates,
        getUnlockFeedback,
        isTopicLockedInSettings,
        getRecommendedEntry,
        getSummary,
        roundMatchesEntry,
        getPracticePolicy,
        isCompletedPractice,
        isPassingPractice,
        getDailyPracticeSummary,
        isPerfectRound
    };
})(typeof globalThis !== 'undefined' ? globalThis : this);
