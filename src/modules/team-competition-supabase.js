// Supabase persistence/realtime adapter for team competitions.
// The domain module remains usable offline; this adapter is enabled only when
// the authenticated Supabase client and the approved migration are available.
;(function (root) {
    const app = root.app;
    const api = app?.teamCompetition;
    if (!app || !api) return;

    const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
    const DRAFT_LEADER_PREFIX = '__draft__';
    const TEAM_COMPETITION_PROJECTIONS = Object.freeze({
        team_competitions: 'id,name,classlevel,class_name,participant_mode,question_mode,common_exam_id,time_limit_minutes,presentation_theme,presentation_team_identity,status,created_at,updated_at,started_at,ended_at,version',
        team_competition_teams: 'id,competition_id,name,position,target_member_count,leader_username,exam_id,status,score,submitted_count,correct_count,started_at,completed_at,locked_at,duration_seconds',
        team_competition_members: 'competition_id,team_id,username,position',
        team_competition_questions: 'id,competition_id,team_id,question_index,question_payload,question_type,answer_count,part_answer_counts',
        team_competition_attempts: 'id,competition_id,team_id,leader_username,session_id,status,lock_reason,question_count,current_index,submitted_count,correct_count,score,started_at,completed_at,locked_at,duration_seconds,updated_at',
        team_competition_answers: 'id,attempt_id,question_index,selected_answer,points,is_correct,submitted_at',
        team_competition_results: 'id,competition_id,team_id,username,individual_score,team_rank,created_at'
    });
    const state = {
        client: null,
        enabled: false,
        status: 'offline',
        error: null,
        syncing: false,
        syncPromise: null,
        pendingWrite: Promise.resolve(),
        idMap: new Map(),
        confirmedSnapshots: new Map(),
        channel: null,
        syncTimer: null,
        submitPending: false,
        lifecycleEpoch: 0
    };

    const originalStore = {
        list: api.store.list.bind(api.store),
        get: api.store.get.bind(api.store),
        upsert: api.store.upsert.bind(api.store),
        remove: api.store.remove.bind(api.store),
        clear: api.store.clear.bind(api.store)
    };

    function isAdmin() {
        return String(app.data?.currentUser?.role || '').toLowerCase() === 'admin';
    }

    function isClient(value) {
        return value && typeof value.from === 'function' && typeof value.rpc === 'function';
    }

    function makeUuid() {
        try {
            if (root.crypto?.randomUUID) return root.crypto.randomUUID();
        } catch (_) { /* older browser */ }
        const bytes = Array.from({ length: 16 }, () => Math.floor(Math.random() * 256));
        bytes[6] = (bytes[6] & 0x0f) | 0x40;
        bytes[8] = (bytes[8] & 0x3f) | 0x80;
        const hex = bytes.map(value => value.toString(16).padStart(2, '0')).join('');
        return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
    }

    function mapId(value, prefix) {
        const key = String(value || '');
        if (UUID_RE.test(key)) return key;
        if (!state.idMap.has(`${prefix}:${key}`)) state.idMap.set(`${prefix}:${key}`, makeUuid());
        return state.idMap.get(`${prefix}:${key}`);
    }

    function toRemoteExamUuid(examId) {
        const raw = String(examId || '').trim();
        return UUID_RE.test(raw) ? raw : null;
    }

    function toDateValue(value) {
        if (value === null || value === undefined || value === '') return null;
        if (typeof value === 'number') return Number.isFinite(value) ? value : null;
        const parsed = Date.parse(String(value));
        return Number.isFinite(parsed) ? parsed : null;
    }

    function toNumber(value, fallback = 0) {
        const parsed = Number(value);
        return Number.isFinite(parsed) ? parsed : fallback;
    }

    function firstRow(data) {
        return Array.isArray(data) ? data[0] || null : data || null;
    }

    function copy(value) {
        if (value === null || value === undefined) return value;
        try { return JSON.parse(JSON.stringify(value)); } catch (_) { return value; }
    }

    function draftLeaderUsername(teamId) {
        return `${DRAFT_LEADER_PREFIX}${String(teamId || '').replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 100)}`;
    }

    function normalizeForRemote(input) {
        const normalized = api.normalizeCompetition(input);
        const safeName = (String(normalized.name || '').trim() || 'Bản nháp thi đua nhóm').slice(0, 160);
        const usedTeamNames = new Set();
        return {
            ...normalized,
            name: safeName,
            id: mapId(normalized.id, 'competition'),
            teams: normalized.teams.map((team, index) => {
                const baseName = (String(team.name || '').trim() || `Đội ${index + 1}`).slice(0, 108);
                let uniqueName = baseName;
                let suffix = 2;
                while (usedTeamNames.has(uniqueName.toLowerCase())) {
                    uniqueName = `${baseName} (${suffix++})`;
                }
                usedTeamNames.add(uniqueName.toLowerCase());
                return {
                    ...team,
                    name: uniqueName,
                    id: mapId(team.id || `team-${index + 1}`, 'team'),
                    memberUsernames: Array.from(new Set(team.memberUsernames || []))
                };
            })
        };
    }

    function mapAttemptRow(row, answers = []) {
        if (!row) return null;
        return {
            id: String(row.id),
            competitionId: String(row.competition_id),
            teamId: String(row.team_id),
            leaderUsername: String(row.leader_username || ''),
            sessionId: row.session_id || null,
            status: row.status,
            lockReason: row.lock_reason || null,
            questionCount: toNumber(row.question_count),
            currentIndex: toNumber(row.current_index),
            submittedCount: toNumber(row.submitted_count),
            correctCount: toNumber(row.correct_count),
            score: toNumber(row.score),
            startedAt: toDateValue(row.started_at),
            completedAt: toDateValue(row.completed_at),
            lockedAt: toDateValue(row.locked_at),
            durationSeconds: row.duration_seconds === null ? null : toNumber(row.duration_seconds),
            updatedAt: toDateValue(row.updated_at),
            answers: answers.filter(answer => String(answer.attempt_id) === String(row.id)).sort((a, b) => toNumber(a.question_index) - toNumber(b.question_index)).map(answer => answer.selected_answer),
            details: answers.filter(answer => String(answer.attempt_id) === String(row.id)).sort((a, b) => toNumber(a.question_index) - toNumber(b.question_index)).map(answer => ({
                points: toNumber(answer.points),
                isCorrect: Boolean(answer.is_correct),
                questionIndex: toNumber(answer.question_index),
                submittedAt: toDateValue(answer.submitted_at)
            }))
        };
    }

    function mapCompetitionRows(compRows, teamRows, memberRows, attemptRows, answerRows, resultRows) {
        const teamsByCompetition = new Map();
        const membersByTeam = new Map();
        const attemptsByTeam = new Map();
        const resultsByCompetition = new Map();

        memberRows.forEach(member => {
            const key = String(member.team_id);
            if (!membersByTeam.has(key)) membersByTeam.set(key, []);
            membersByTeam.get(key).push(member);
        });
        attemptRows.forEach(attempt => attemptsByTeam.set(String(attempt.team_id), mapAttemptRow(attempt, answerRows)));
        resultRows.forEach(result => {
            const key = String(result.competition_id);
            if (!resultsByCompetition.has(key)) resultsByCompetition.set(key, []);
            resultsByCompetition.get(key).push({
                id: result.id,
                competitionId: result.competition_id,
                teamId: result.team_id,
                username: result.username,
                individualScore: toNumber(result.individual_score),
                teamRank: toNumber(result.team_rank),
                recordedAt: toDateValue(result.created_at)
            });
        });
        teamRows.forEach(row => {
            const key = String(row.competition_id);
            if (!teamsByCompetition.has(key)) teamsByCompetition.set(key, []);
            const members = (membersByTeam.get(String(row.id)) || []).sort((a, b) => toNumber(a.position) - toNumber(b.position));
            const memberUsernames = members.map(member => String(member.username));
            const attempt = attemptsByTeam.get(String(row.id));
            teamsByCompetition.get(key).push({
                id: String(row.id),
                name: row.name,
                memberUsernames,
                // Draft rows use an internal placeholder because the current
                // schema requires leader_username even before a roster is complete.
                leaderUsername: memberUsernames.includes(String(row.leader_username || '')) ? String(row.leader_username) : '',
                examId: row.exam_id || null,
                targetMemberCount: row.target_member_count === null ? null : toNumber(row.target_member_count),
                status: row.status || 'pending',
                score: toNumber(row.score),
                submittedCount: toNumber(row.submitted_count),
                correctCount: toNumber(row.correct_count),
                startedAt: toDateValue(row.started_at),
                completedAt: toDateValue(row.completed_at),
                lockedAt: toDateValue(row.locked_at),
                durationSeconds: row.duration_seconds === null ? null : toNumber(row.duration_seconds),
                attempt: attempt || null
            });
        });

        return compRows.map(row => {
            const teams = (teamsByCompetition.get(String(row.id)) || []).sort((a, b) => {
                const left = teamRows.find(item => String(item.id) === String(a.id));
                const right = teamRows.find(item => String(item.id) === String(b.id));
                return toNumber(left?.position) - toNumber(right?.position);
            });
            const attempts = {};
            teams.forEach(team => { if (team.attempt) attempts[team.id] = team.attempt; });
            const classlevel = String(row.classlevel || '').replace(/^Lớp\s*/i, '').trim();
            const className = String(row.class_name || '').trim();
            const roster = Array.isArray(app.data?.users) ? app.data.users : [];
            const eligibleStudentUsernames = new Set(roster
                .filter(user => String(user.role || '').toLowerCase() !== 'admin' && user.approved !== false)
                .filter(user => !classlevel || String(user.classlevel || '').replace(/^Lớp\s*/i, '').trim() === classlevel)
                .filter(user => !className || String(user.class_name || '').trim() === className)
                .map(user => String(user.username || '').trim())
                .filter(Boolean));
            const assignedStudentUsernames = new Set(teams.flatMap(team => team.memberUsernames));
            return api.normalizeCompetition({
                id: String(row.id),
                name: row.name,
                classlevel: row.classlevel,
                className,
                participantMode: row.participant_mode,
                questionMode: row.question_mode,
                commonExamId: row.common_exam_id || null,
                presentationTheme: row.presentation_theme || 'speed-race',
                presentationTeamIdentity: row.presentation_team_identity || {},
                timeLimitMinutes: row.time_limit_minutes === null ? null : toNumber(row.time_limit_minutes),
                status: row.status,
                createdAt: toDateValue(row.created_at) || Date.now(),
                updatedAt: toDateValue(row.updated_at) || Date.now(),
                startedAt: toDateValue(row.started_at),
                endedAt: toDateValue(row.ended_at),
                version: toNumber(row.version, 1),
                teams,
                teamCount: teams.length,
                selectedStudentUsernames: teams.flatMap(team => team.memberUsernames),
                excludedStudentUsernames: Array.from(eligibleStudentUsernames).filter(username => !assignedStudentUsernames.has(username)),
                attempts,
                results: resultsByCompetition.get(String(row.id)) || []
            });
        });
    }

    function remoteError(error) {
        if (!error) return null;
        const text = `${error.code || ''} ${error.message || error.details || error.hint || error}`.trim();
        if (String(error.code || '') === '42883' && /uuid_generate_v4/i.test(text)) {
            const setupError = new Error('Máy chủ thi đua chưa có bản vá UUID. Hãy triển khai migration 20260916_team_competition_uuid_defaults.sql rồi thử lại.');
            setupError.code = 'team_competition_uuid_setup_required';
            setupError.cause = error;
            return setupError;
        }
        const result = new Error(text || 'Supabase request failed');
        result.code = error.code;
        result.details = error.details;
        result.cause = error;
        return result;
    }

    async function checkDraftSession(client, refresh = false) {
        if (!client.auth?.getSession) return;
        const expected = app.data.currentUser?.auth_user_id;
        const {data, error} = await (refresh ? client.auth.refreshSession() : client.auth.getSession());
        const id = data?.session?.user?.id;
        if (error || !id || !expected || id !== expected || !isAdmin() || client !== state.client
            || expected !== app.data.currentUser?.auth_user_id) {
            throw Object.assign(new Error('Admin session mismatch'), {code:'admin_session_changed'});
        }
    }

    async function requireResult(result) {
        const response = await result;
        if (response?.error) throw remoteError(response.error);
        return response?.data;
    }

    async function fetchRows(table, columns = '') {
        const projection = String(columns || '').trim() || TEAM_COMPETITION_PROJECTIONS[table];
        if (!projection) throw new Error(`Thiếu projection cho bảng thi đua: ${table}`);
        return requireResult(state.client.from(table).select(projection));
    }

    async function invoke(name, args) {
        return requireResult(state.client.rpc(name, args));
    }

    function resolveQuestionsForTeam(competition, team) {
        const examId = competition.questionMode === 'same' ? competition.commonExamId : team.examId;
        const exam = (app.data.exams || []).find(item => String(item.id) === String(examId));
        if (exam?.questions?.length) return copy(exam.questions);
        const remoteCached = api.getQuestionsForTeam?.(competition, team) || [];
        return remoteCached.length ? copy(remoteCached) : [];
    }

    async function writeLegacySteps(candidate, skipUpsert = false, runStep = null) {
        const exec = runStep || ((_step, fn) => fn());
        const client = state.client;
        const row = {
            id: candidate.id,
            name: candidate.name,
            classlevel: candidate.classlevel,
            class_name: candidate.className || null,
            participant_mode: candidate.participantMode,
            question_mode: candidate.questionMode,
            common_exam_id: candidate.questionMode === 'same' ? toRemoteExamUuid(candidate.commonExamId) : null,
            presentation_theme: candidate.presentationTheme,
            presentation_team_identity: candidate.presentationTeamIdentity,
            time_limit_minutes: candidate.timeLimitMinutes,
            status: 'draft',
            version: candidate.version || 1
        };
        if (!skipUpsert) {
            await exec('thông tin trận', () => requireResult(client.from('team_competitions').upsert(row, { onConflict: 'id' })));
        }
        await exec('thành viên', () => requireResult(client.from('team_competition_members').delete().eq('competition_id', candidate.id)));
        await exec('danh sách đội', () => requireResult(client.from('team_competition_teams').delete().eq('competition_id', candidate.id)));
        const teamRows = candidate.teams.map((team, index) => ({
            id: team.id,
            competition_id: candidate.id,
            name: team.name,
            position: index + 1,
            target_member_count: team.targetMemberCount,
            leader_username: team.leaderUsername || draftLeaderUsername(team.id),
            exam_id: toRemoteExamUuid(candidate.questionMode === 'same' ? candidate.commonExamId : team.examId),
            status: 'pending'
        }));
        if (teamRows.length) await exec('danh sách đội', () => requireResult(client.from('team_competition_teams').insert(teamRows)));
        const memberRows = candidate.teams.flatMap(team => team.memberUsernames.map((username, index) => ({
            competition_id: candidate.id,
            team_id: team.id,
            username,
            position: index + 1
        })));
        if (memberRows.length) await exec('thành viên', () => requireResult(client.from('team_competition_members').insert(memberRows)));

        for (const team of candidate.teams) {
            const questions = resolveQuestionsForTeam(candidate, team);
            if (questions.length) {
                await exec('câu hỏi thi đua', () => invoke('team_competition_save_questions', { p_team_id: team.id, p_questions: questions }));
            }
        }
    }

    function scheduleSync() {
        if (!state.enabled || state.syncTimer) return;
        state.syncTimer = setTimeout(() => {
            state.syncTimer = null;
            remote.syncRemote({ silent: true });
        }, 120);
    }

    function installRealtime() {
        if (!state.client?.channel || state.channel) return;
        try {
            const realtimeEpoch = state.lifecycleEpoch;
            state.realtime = 'connecting';
            remote.realtime = state.realtime;
            let channel = state.client.channel('team-competition-live');
            ['team_competitions', 'team_competition_teams', 'team_competition_members', 'team_competition_questions', 'team_competition_attempts', 'team_competition_answers', 'team_competition_results'].forEach(table => {
                channel = channel.on('postgres_changes', { event: '*', schema: 'public', table }, scheduleSync);
            });
            state.channel = channel.subscribe(status => {
                if (realtimeEpoch !== state.lifecycleEpoch || !state.enabled) return;
                if (status === 'SUBSCRIBED') state.realtime = 'connected';
                else if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') state.realtime = 'error';
                else if (status === 'CLOSED') state.realtime = 'disconnected';
                remote.realtime = state.realtime;
            });
        } catch (error) {
            state.realtime = 'error';
            remote.realtime = state.realtime;
            console.warn('Không thể đăng ký realtime thi đua nhóm:', error);
        }
    }

    async function loadRemoteQuestions(epoch = state.lifecycleEpoch) {
        const rows = await fetchRows('team_competition_questions', 'id,competition_id,team_id,question_index,question_payload,question_type,answer_count,part_answer_counts');
        if (epoch !== state.lifecycleEpoch || !state.enabled) return [];
        api.clearRemoteQuestions();
        rows.forEach(row => {
            const key = `${row.competition_id}:${row.team_id}`;
            if (!loadRemoteQuestions.cache.has(key)) loadRemoteQuestions.cache.set(key, []);
            loadRemoteQuestions.cache.get(key).push({
                ...(row.question_payload || {}),
                type: row.question_payload?.type || row.question_type,
                partAnswerCounts: row.question_payload?.partAnswerCounts || row.part_answer_counts || undefined,
                remoteQuestionId: row.id,
                questionIndex: toNumber(row.question_index)
            });
        });
        loadRemoteQuestions.cache.forEach((questions, key) => {
            questions.sort((a, b) => a.questionIndex - b.questionIndex);
            const [competitionId, teamId] = key.split(':');
            api.setRemoteQuestions(competitionId, teamId, questions);
        });
        loadRemoteQuestions.cache.clear();
        return rows;
    }
    loadRemoteQuestions.cache = new Map();

    const remote = {
        // The domain module delegates leader actions here when this adapter is
        // enabled. Remote methods never call those public hooks recursively.
        _delegating: false,
        client: null,
        enabled: false,
        status: 'offline',
        realtime: 'disconnected',
        isReady() { return state.enabled && state.status === 'ready'; },
        isRealtimeReady() { return state.enabled && state.realtime === 'connected'; },
        getStatus() { return state.status; },
        getError() { return state.error; },
        getSaveErrorMessage() {
            const error = state.error;
            const errorCode = String(error?.code || '').trim();
            if (errorCode === 'admin_session_changed') return 'Phiên Admin đã hết hạn hoặc trình duyệt đang dùng tài khoản khác. Bản nháp vẫn được giữ trên máy. Hãy đăng nhập lại đúng tài khoản Admin.';
            const codeNote = errorCode ? ` (mã ${errorCode})` : '';
            const detail = [error?.message, error?.details, error?.cause?.hint].filter(Boolean).join(' ');
            const missingPresentation = ['42703', 'PGRST204'].includes(error?.code)
                && /\bpresentation_(theme|team_identity)\b/.test(detail);
            const missingThemeCheck = String(error?.code || '') === '23514';
            const unsupportedGroupedAnswers = error?.code === 'P0001'
                && /\bunsupported_question_answer_count\b/.test(detail);
            const versionConflict = /\bversion_conflict\b/i.test(detail);
            const duplicateTeamName = errorCode === '23505' || /\bduplicate_team_name\b/i.test(detail);
            const invalidExamUuid = ['22P02', '23503'].includes(errorCode);
            const missingUuidDefaults = error?.code === 'team_competition_uuid_setup_required'
                || (error?.code === '42883' && /\buuid_generate_v4\b/i.test(detail));
            const permissionDenied = ['401', '403', '42501', 'PGRST301'].includes(errorCode)
                || /(permission denied|row-level security|not authorized|jwt|auth session)/i.test(detail);
            if (missingPresentation) {
                return 'Không thể lưu trận thi đua vì Supabase còn thiếu cột cấu hình giao diện. Bản nháp vẫn được giữ trên máy. Quản trị viên cần áp dụng migration 20260915_team_competition_presentations.sql vào đúng dự án Supabase, rồi thử lưu lại.';
            }
            if (missingThemeCheck) {
                return 'Không thể lưu trận thi đua vì Supabase chưa cập nhật cho phép giao diện mới (mã 23514). Bản nháp vẫn được giữ trên máy. Quản trị viên cần áp dụng migration 20260924_team_competition_knowledge_garden.sql vào đúng dự án Supabase, rồi thử lưu lại.';
            }
            if (unsupportedGroupedAnswers) {
                return 'Không thể lưu trận thi đua vì Supabase chưa hỗ trợ câu hỏi có nhiều đáp án trong cùng một ý. Bản nháp vẫn được giữ trên máy. Quản trị viên cần áp dụng migration 20260916_team_competition_grouped_answers.sql vào đúng dự án Supabase, rồi thử lưu lại.';
            }
            if (missingUuidDefaults) {
                return 'Không thể lưu trận thi đua vì Supabase chưa có cấu hình UUID cần thiết. Bản nháp vẫn được giữ trên máy. Quản trị viên cần áp dụng migration 20260916_team_competition_uuid_defaults.sql vào đúng dự án Supabase, rồi thử lưu lại.';
            }
            if (versionConflict) {
                return 'Trận thi đua vừa được cập nhật trên thiết bị khác. Bản nháp vẫn được giữ trên máy; hãy tải lại danh sách trận trước khi lưu đè.';
            }
            if (duplicateTeamName) {
                return 'Tên các đội trong cùng một trận thi đua không được trùng nhau. Bản nháp vẫn được giữ trên máy; hãy đổi tên đội rồi lưu lại.';
            }
            if (invalidExamUuid) {
                return `Không thể lưu trận thi đua vì đề thi đã chọn chưa được đồng bộ lên Supabase${codeNote}. Bản nháp vẫn được giữ trên máy; hãy lưu đề thi lên máy chủ trước rồi thử lại.`;
            }
            if (permissionDenied) {
                return `Supabase từ chối quyền lưu ${error?.draftStep || 'trận thi đua'}${codeNote}. Bản nháp vẫn được giữ trên máy. Hãy kiểm tra tài khoản Admin đang đăng nhập.`;
            }
            return `Không thể lưu trận thi đua lên Supabase${codeNote}. Bản nháp vẫn được giữ trên máy; hãy kiểm tra kết nối và cấu hình Supabase rồi thử lại.`;
        },
        configure(client) {
            if (state.client === client && state.enabled) {
                if (!state.channel) installRealtime();
                return this;
            }
            if (state.channel) this.shutdown();
            state.client = client;
            state.enabled = isClient(client) && Boolean(root.supabase);
            state.status = state.enabled ? 'pending' : 'offline';
            state.error = null;
            this.client = client;
            this.enabled = state.enabled;
            this.status = state.status;
            if (state.enabled) installRealtime();
            return this;
        },
        shutdown() {
            state.lifecycleEpoch += 1;
            if (state.syncTimer) clearTimeout(state.syncTimer);
            state.syncTimer = null;
            state.syncPromise = null;
            state.syncing = false;
            const channel = state.channel;
            state.channel = null;
            if (channel) {
                try {
                    if (typeof state.client?.removeChannel === 'function') state.client.removeChannel(channel);
                    else if (typeof channel.unsubscribe === 'function') channel.unsubscribe();
                } catch (error) {
                    console.warn('Không thể dọn realtime thi đua nhóm:', error);
                }
            }
            state.enabled = false;
            state.status = 'offline';
            state.realtime = 'disconnected';
            state.error = null;
            state.confirmedSnapshots.clear();
            api.clearRemoteQuestions?.();
            this.enabled = false;
            this.status = state.status;
            this.realtime = state.realtime;
            return true;
        },
        async syncRemote(options = {}) {
            if (!state.enabled || !app.data?.currentUser) return [];
            if (state.syncPromise) return state.syncPromise;
            const syncEpoch = state.lifecycleEpoch;
            let syncPromise;
            syncPromise = (async () => {
                try {
                    const [compRows, teamRows, memberRows, attemptRows, answerRows, resultRows] = await Promise.all([
                        fetchRows('team_competitions'),
                        fetchRows('team_competition_teams'),
                        fetchRows('team_competition_members'),
                        fetchRows('team_competition_attempts'),
                        fetchRows('team_competition_answers'),
                        fetchRows('team_competition_results')
                    ]);
                    if (syncEpoch !== state.lifecycleEpoch || !state.enabled || !app.data?.currentUser) return [];
                    await loadRemoteQuestions(syncEpoch);
                    if (syncEpoch !== state.lifecycleEpoch || !state.enabled || !app.data?.currentUser) return [];
                    const competitions = mapCompetitionRows(compRows || [], teamRows || [], memberRows || [], attemptRows || [], answerRows || [], resultRows || []);
                    state.syncing = true;
                    originalStore.clear();
                    api.attemptStore.clear?.();
                    state.confirmedSnapshots.clear();
                    competitions.forEach(item => {
                        originalStore.upsert(item);
                        state.confirmedSnapshots.set(item.id, copy(item));
                    });
                    competitions.forEach(item => Object.values(item.attempts || {}).forEach(attempt => api.attemptStore.upsert(attempt)));
                    state.syncing = false;
                    state.status = 'ready';
                    state.error = null;
                    remote.status = state.status;
                    if (!options.silent) {
                        if (isAdmin() && document.getElementById('treasure-modal')?.classList.contains('active') && app.admin?.currentContext === 'admin-settings' && app.admin?.questMode === 'team') {
                            app.admin.renderQuests(document.getElementById('treasure-content-area'));
                        }
                        if (!isAdmin() && document.getElementById('quest-modal')?.classList.contains('active')) app.quest?.render();
                    }
                    return competitions;
                } catch (error) {
                    state.syncing = false;
                    state.error = error;
                    state.status = 'schema_missing';
                    remote.status = state.status;
                    app.logger?.warn('team_competition', 'syncRemote_failed', error);
                    console.warn('Chưa đồng bộ được thi đua nhóm từ Supabase:', error.message || error);
                    return originalStore.list();
                } finally {
                    if (state.syncPromise === syncPromise) state.syncPromise = null;
                }
            })();
            state.syncPromise = syncPromise;
            return syncPromise;
        },
        flush() { return state.pendingWrite; },
        async persistCompetition(input) {
            if (!state.enabled || !isAdmin()) return input;
            const writeEpoch = state.lifecycleEpoch;
            const candidate = normalizeForRemote(input);
            if (candidate.status === api.STATUS.ACTIVE) return this.startCompetition(candidate.id);
            if (candidate.status === api.STATUS.ENDED) return this.endCompetition(candidate.id);

            const client = state.client;
            const write = async (draftStep, operation) => {
                await checkDraftSession(client);
                try {
                    return await operation();
                } catch (error) {
                    error.draftStep = draftStep;
                    if (!client.auth?.refreshSession || !['401', '42501', 'PGRST301', 'PGRST303'].includes(String(error.code))) throw error;
                    await checkDraftSession(client, true);
                    try { return await operation(); }
                    catch (retryError) { retryError.draftStep = draftStep; throw retryError; }
                }
            };

            await checkDraftSession(client);

            const previousConfirmed = state.confirmedSnapshots.get(candidate.id) || null;
            const expectedVersion = previousConfirmed ? toNumber(previousConfirmed.version, null) : null;

            // Stage 1.3: Prefer single-transaction atomic Postgres RPC when deployed.
            const atomicPayload = {
                id: candidate.id,
                name: candidate.name,
                classlevel: candidate.classlevel,
                class_name: candidate.className || null,
                participant_mode: candidate.participantMode,
                question_mode: candidate.questionMode,
                common_exam_id: candidate.questionMode === 'same' ? toRemoteExamUuid(candidate.commonExamId) : null,
                presentation_theme: candidate.presentationTheme,
                presentation_team_identity: candidate.presentationTeamIdentity,
                time_limit_minutes: candidate.timeLimitMinutes,
                prepare: candidate.status === api.STATUS.PREPARED,
                teams: candidate.teams.map((team, index) => ({
                    id: team.id,
                    name: team.name,
                    position: index + 1,
                    target_member_count: team.targetMemberCount,
                    leader_username: team.leaderUsername || draftLeaderUsername(team.id),
                    exam_id: toRemoteExamUuid(candidate.questionMode === 'same' ? candidate.commonExamId : team.examId),
                    member_usernames: team.memberUsernames,
                    questions: resolveQuestionsForTeam(candidate, team)
                }))
            };
            let atomicResponse = await client.rpc('team_competition_save_atomic', {
                p_payload: atomicPayload,
                p_expected_version: expectedVersion
            });
            if (atomicResponse?.error && client.auth?.refreshSession && ['401', '42501', 'PGRST301', 'PGRST303'].includes(String(atomicResponse.error.code))) {
                await checkDraftSession(client, true);
                atomicResponse = await client.rpc('team_competition_save_atomic', {
                    p_payload: atomicPayload,
                    p_expected_version: expectedVersion
                });
            }
            const atomicRow = firstRow(atomicResponse?.data);
            if (atomicResponse?.error) {
                const errCode = String(atomicResponse.error.code || '');
                const errMsg = String(atomicResponse.error.message || '');
                const missingAtomicRpc = ['PGRST202', '42883'].includes(errCode) && /team_competition_save_atomic/i.test(errMsg);
                if (!missingAtomicRpc) {
                    const thrown = remoteError(atomicResponse.error);
                    thrown.draftStep = 'trận thi đua';
                    throw thrown;
                }
            } else if (atomicRow && atomicRow.atomic === true) {
                const nextVersion = toNumber(atomicRow.version, candidate.version || 1);
                candidate.version = nextVersion;
                state.syncing = true;
                originalStore.upsert(candidate);
                state.syncing = false;
                if (candidate.status === api.STATUS.PREPARED) {
                    await this.syncRemote({ silent: true });
                } else {
                    state.confirmedSnapshots.set(candidate.id, copy(candidate));
                }
                if (writeEpoch === state.lifecycleEpoch && state.enabled) {
                    state.error = null;
                    state.status = 'ready';
                    this.status = state.status;
                }
                return candidate;
            }

            // Fallback multi-step path when atomic RPC is not yet deployed on Supabase:
            const row = {
                id: candidate.id,
                name: candidate.name,
                classlevel: candidate.classlevel,
                class_name: candidate.className || null,
                participant_mode: candidate.participantMode,
                question_mode: candidate.questionMode,
                common_exam_id: candidate.questionMode === 'same' ? toRemoteExamUuid(candidate.commonExamId) : null,
                presentation_theme: candidate.presentationTheme,
                presentation_team_identity: candidate.presentationTeamIdentity,
                time_limit_minutes: candidate.timeLimitMinutes,
                status: 'draft',
                version: candidate.version || 1
            };
            await write('thông tin trận', () => requireResult(client.from('team_competitions').upsert(row, { onConflict: 'id' })));
            try {
                await writeLegacySteps(candidate, true, write);
                if (candidate.status === api.STATUS.PREPARED) {
                    await this.prepareCompetition(candidate.id);
                    await this.syncRemote({ silent: true });
                } else {
                    state.confirmedSnapshots.set(candidate.id, copy(candidate));
                }
            } catch (stepError) {
                if (previousConfirmed) {
                    try {
                        await writeLegacySteps(previousConfirmed, false, write);
                        if (previousConfirmed.status === api.STATUS.PREPARED) {
                            await this.prepareCompetition(previousConfirmed.id);
                        }
                    } catch (rollbackError) {
                        app.logger?.error('team_competition', 'legacy_rollback_failed', rollbackError);
                    }
                }
                throw stepError;
            }
            if (writeEpoch === state.lifecycleEpoch && state.enabled) {
                state.error = null;
                state.status = 'ready';
                this.status = state.status;
            }
            return candidate;
        },
        async prepareCompetition(id) {
            const data = await invoke('team_competition_prepare', { p_competition_id: id });
            return firstRow(data);
        },
        async startCompetition(id) {
            const data = await invoke('team_competition_start', { p_competition_id: id });
            await this.syncRemote({ silent: true });
            return firstRow(data);
        },
        async endCompetition(id) {
            const data = await invoke('team_competition_end', { p_competition_id: id });
            await this.syncRemote({ silent: true });
            return firstRow(data);
        },
        async deleteCompetition(id) {
            if (!state.enabled || !isAdmin()) return;
            await requireResult(state.client.from('team_competitions').delete().eq('id', id));
            state.confirmedSnapshots.delete(id);
        },
        async openLeaderAttempt(competitionId) {
            const user = app.data?.currentUser;
            if (!user || String(user.role || '').toLowerCase() === 'admin') return alert('Chỉ tài khoản học sinh được chỉ định làm trưởng nhóm mới có thể vào lượt.');
            const competition = api.store.get(competitionId);
            if (!competition || competition.status !== api.STATUS.ACTIVE) return alert('Trận thi đua chưa bắt đầu hoặc đã kết thúc.');
            const team = competition.teams.find(item => String(item.leaderUsername) === String(user.username));
            if (!team) return alert('Tài khoản này không phải trưởng nhóm của trận.');
            let existing = api.attemptStore.get(competition.id, team.id);
            if (!api.getQuestionsForTeam(competition, team).length) {
                try {
                    const rows = await fetchRows('team_competition_questions');
                    const questions = rows.filter(row => String(row.team_id) === String(team.id)).sort((a, b) => toNumber(a.question_index) - toNumber(b.question_index)).map(row => ({ ...(row.question_payload || {}), type: row.question_payload?.type || row.question_type, partAnswerCounts: row.question_payload?.partAnswerCounts || row.part_answer_counts || undefined, questionIndex: toNumber(row.question_index) }));
                    api.setRemoteQuestions(competition.id, team.id, questions);
                } catch (error) {
                    return alert(error.message || 'Không thể tải bộ câu hỏi của đội.');
                }
            }
            if (api.shouldOfferAttemptResume?.(existing)) {
                api.state.activeCompetitionId = competition.id;
                api.state.activeAttempt = existing;
                const shouldContinue = await api.confirmLeaderResume(existing, api.getQuestionsForTeam(competition, team).length || existing.questionCount);
                if (!shouldContinue) return api.state.activeAttempt;
            }
            const sessionId = existing?.sessionId || null;
            try {
                const data = await invoke('team_competition_start_attempt', {
                    p_competition_id: competition.id,
                    p_team_id: team.id,
                    p_session_id: sessionId
                });
                const attempt = mapAttemptRow(firstRow(data));
                if (!attempt) throw new Error('Máy chủ không trả về lượt làm.');
                api.state.activeCompetitionId = competition.id;
                api.state.activeAttempt = api.attemptStore.upsert(attempt);
                api.updateCompetitionTeamFromAttempt(attempt);
                api.installBeforeUnload();
                const questModal = document.getElementById('quest-modal');
                if (questModal) {
                    app.modal?.close(questModal, { restoreFocus: false });
                    questModal.style.display = 'none';
                    questModal.classList.remove('active');
                }
                api.openLeaderPracticeSurface?.(competition, team);
                if (attempt.status === api.ATTEMPT_STATUS.ACTIVE) api.renderLeaderQuestion();
                else api.renderLeaderLocked('Lượt của đội đã được khóa trước đó.');
                return attempt;
            } catch (error) {
                return alert(error.message || 'Không thể mở lượt thi đua đội.');
            }
        },
        async submitCurrentQuestion(isRetry = false) {
            if (state.submitPending && !isRetry) return;
            let attempt = api.state.activeAttempt;
            if (!attempt || attempt.status !== api.ATTEMPT_STATUS.ACTIVE) return;
            if (!isRetry) {
                await this.syncRemote({ silent: true });
            }
            const canonicalAttempt = api.attemptStore.get(attempt.competitionId, attempt.teamId);
            if (canonicalAttempt && canonicalAttempt.status !== api.ATTEMPT_STATUS.ACTIVE) {
                const localQuestions = (() => {
                    try {
                        const comp = api.store.get(canonicalAttempt.competitionId);
                        const t = comp?.teams.find(item => String(item.id) === String(canonicalAttempt.teamId));
                        return api.getQuestionsForTeam?.(comp, t) || [];
                    } catch (_) { return []; }
                })();
                if (canonicalAttempt.status === api.ATTEMPT_STATUS.COMPLETED
                    && localQuestions.length > canonicalAttempt.questionCount
                    && attempt.currentIndex < localQuestions.length) {
                    console.warn(
                        '[TÊN NHÓM][team-competition] Phát hiện lỗi question_count trên máy chủ: ' +
                        `DB có ${canonicalAttempt.questionCount} câu, local có ${localQuestions.length} câu. ` +
                        'Tiếp tục chấm điểm local. Hãy gọi lại team_competition_save_questions để sửa.'
                    );
                } else {
                    return api.renderLeaderLocked('Lượt nhóm đã kết thúc.');
                }
            }
            attempt = canonicalAttempt || attempt;
            api.state.activeAttempt = attempt;
            const competition = api.store.get(attempt.competitionId);
            const team = competition?.teams.find(item => String(item.id) === String(attempt.teamId));
            const questions = api.getQuestionsForTeam(competition, team);
            const index = Number(attempt.currentIndex || 0);
            const question = questions[index];
            const selected = api.readLeaderAnswer?.(question, index);
            if (!question || selected === null || selected === undefined || selected === '') return;
            const scoreBefore = Number(attempt.score || 0);
            state.submitPending = true;
            const button = (typeof document !== 'undefined')
                ? (document.getElementById('submit-ans-btn') || document.getElementById('team-play-submit'))
                : null;
            if (button) button.disabled = true;
            try {
                const data = await invoke('team_competition_submit_answer', {
                    p_attempt_id: attempt.id,
                    p_question_index: index,
                    p_selected_answer: selected,
                    p_session_id: attempt.sessionId
                });
                const updated = mapAttemptRow(firstRow(data));
                if (!updated) throw new Error('Máy chủ không trả về kết quả câu trả lời.');
                const answerFeedback = firstRow(await invoke('team_competition_get_answer_feedback', {
                    p_attempt_id: attempt.id,
                    p_question_index: index,
                    p_session_id: attempt.sessionId
                }));
                if (!answerFeedback?.answerKey) throw new Error('Máy chủ chưa trả về đáp án để hiển thị kết quả.');
                await this.syncRemote({ silent: true });
                const confirmed = api.attemptStore.get(updated.competitionId, updated.teamId) || updated;
                api.state.activeAttempt = api.attemptStore.upsert(confirmed);
                api.updateCompetitionTeamFromAttempt(confirmed);
                api.removeBeforeUnload?.();
                api.renderLeaderPracticeFeedback(competition, team, confirmed, question, {
                    questionIndex: index,
                    scoreBefore,
                    answerKey: answerFeedback.answerKey,
                    points: Number(answerFeedback.points || 0),
                    isCorrect: Boolean(answerFeedback.isCorrect)
                });
                return updated;
            } catch (error) {
                const errCode = String(error.code || '').trim();
                const errMsg = String(error.message || '').trim();
                const isTimeout = /team_competition_timeout/i.test(errCode) || /team_competition_timeout/i.test(errMsg);
                const isInactive = /competition_is_not_active/i.test(errCode) || /competition_is_not_active/i.test(errMsg);
                const isSessionMismatch = /attempt_session_mismatch/i.test(errCode) || /attempt_session_mismatch/i.test(errMsg);

                if (isTimeout) {
                    await this.syncRemote({ silent: true });
                    const locked = { ...attempt, status: api.ATTEMPT_STATUS.LOCKED, lockReason: 'timeout' };
                    api.attemptStore.upsert(locked);
                    api.state.activeAttempt = locked;
                    api.removeBeforeUnload?.();
                    api.clearPlayTimer?.();
                    const timeoutMsg = 'Hết giờ làm bài! Hệ thống đã ghi nhận đầy đủ điểm các câu nhóm đã hoàn thành.';
                    api.renderLeaderLocked(timeoutMsg);
                    if (typeof alert === 'function') alert(timeoutMsg);
                    return;
                } else if (isInactive) {
                    await this.syncRemote({ silent: true });
                    const locked = { ...attempt, status: api.ATTEMPT_STATUS.LOCKED, lockReason: 'competition_closed' };
                    api.attemptStore.upsert(locked);
                    api.state.activeAttempt = locked;
                    api.removeBeforeUnload?.();
                    api.clearPlayTimer?.();
                    const closedMsg = 'Trận thi đua đã kết thúc bởi Giáo viên.';
                    api.renderLeaderLocked(closedMsg);
                    if (typeof alert === 'function') alert(closedMsg);
                    return;
                } else if (isSessionMismatch) {
                    await this.syncRemote({ silent: true });
                    const refreshed = api.attemptStore.get(attempt.competitionId, attempt.teamId);
                    if (!isRetry && refreshed && refreshed.status === api.ATTEMPT_STATUS.ACTIVE && refreshed.sessionId && refreshed.sessionId !== attempt.sessionId) {
                        api.state.activeAttempt = refreshed;
                        state.submitPending = false;
                        return await this.submitCurrentQuestion(true);
                    }
                    const isTerminal = refreshed && [api.ATTEMPT_STATUS.LOCKED, api.ATTEMPT_STATUS.COMPLETED].includes(refreshed.status);
                    if (isTerminal) {
                        api.state.activeAttempt = refreshed;
                        api.removeBeforeUnload?.();
                        api.clearPlayTimer?.();
                        api.renderLeaderLocked(refreshed.status === api.ATTEMPT_STATUS.COMPLETED
                            ? 'Nhóm đã nộp đủ bài; các câu đã nộp vẫn được tính điểm.'
                            : 'Lượt đội đã bị khóa từ thiết bị khác; các câu đã nộp vẫn được tính điểm.');
                        return;
                    }
                    api.state.activeAttempt = refreshed || attempt;
                    api.renderLeaderQuestion?.();
                    if (typeof alert === 'function') alert('Phiên làm bài có sự thay đổi. Lượt của nhóm vẫn đang mở, hãy nộp lại.');
                    return;
                } else {
                    await this.syncRemote({ silent: true });
                    const refreshed = api.attemptStore.get(attempt.competitionId, attempt.teamId);
                    const isTerminal = refreshed && [api.ATTEMPT_STATUS.LOCKED, api.ATTEMPT_STATUS.COMPLETED].includes(refreshed.status);
                    if (isTerminal) {
                        api.state.activeAttempt = refreshed;
                        api.removeBeforeUnload?.();
                        api.clearPlayTimer?.();
                        api.renderLeaderLocked(refreshed.status === api.ATTEMPT_STATUS.COMPLETED
                            ? 'Nhóm đã nộp đủ bài; các câu đã nộp vẫn được tính điểm.'
                            : 'Lượt đội đã bị khóa; các câu đã nộp vẫn được tính điểm.');
                    } else {
                        api.state.activeAttempt = refreshed || attempt;
                        api.renderLeaderQuestion?.();
                        if (typeof alert === 'function') alert(error.message || 'Chưa thể lưu câu trả lời trên máy chủ. Hãy thử nộp lại.');
                    }
                }
            } finally {
                state.submitPending = false;
                if (button && api.state.activeAttempt?.status === api.ATTEMPT_STATUS.ACTIVE) button.disabled = false;
            }
        },
        async lockAttempt(attempt, reason = 'leader_exit') {
            if (!attempt) return attempt;
            const data = await invoke('team_competition_lock_attempt', {
                p_attempt_id: attempt.id,
                p_session_id: attempt.sessionId,
                p_reason: reason
            });
            const locked = mapAttemptRow(firstRow(data)) || { ...attempt, status: api.ATTEMPT_STATUS.LOCKED, lockReason: reason };
            api.attemptStore.upsert(locked);
            api.updateCompetitionTeamFromAttempt(locked);
            return locked;
        },
        async lockActiveAttempt(reason = 'leader_exit') {
            const attempt = api.state.activeAttempt;
            if (!attempt || attempt.status !== api.ATTEMPT_STATUS.ACTIVE) return attempt;
            const locked = await this.lockAttempt(attempt, reason);
            api.state.activeAttempt = locked;
            api.clearPlayTimer();
            api.removeBeforeUnload();
            api.renderLeaderLocked(reason === 'timeout' ? 'Hết giờ — lượt đội đã tự động khóa.' : 'Lượt đội đã khóa và không thể làm tiếp.');
            return locked;
        }
    };

    // Wrap local writes so existing UI handlers stay synchronous while the
    // authenticated admin's mutation is serialized to the server in order.
    api.store.upsert = function (input) {
        const candidate = state.enabled && isAdmin() && !state.syncing ? normalizeForRemote(input) : input;
        const result = originalStore.upsert(candidate);
        if (state.enabled && isAdmin() && !state.syncing) {
            state.pendingWrite = state.pendingWrite
                .catch(() => {})
                .then(() => remote.persistCompetition(result))
                .catch(error => {
                    state.error = error;
                    state.status = 'error';
                    remote.status = state.status;
                    app.logger?.error('team_competition', 'persistCompetition_failed', error, { id: result?.id });
                    console.error('Không thể lưu thi đua nhóm lên Supabase:', error);
                });
        }
        return result;
    };
    api.store.remove = function (id) {
        const backup = originalStore.get(id);
        const result = originalStore.remove(id);
        if (state.enabled && isAdmin() && !state.syncing) {
            state.pendingWrite = state.pendingWrite
                .catch(() => {})
                .then(() => remote.deleteCompetition(mapId(id, 'competition')))
                .catch(error => {
                    if (backup) {
                        state.syncing = true;
                        originalStore.upsert(backup);
                        state.syncing = false;
                    }
                    state.error = error;
                    state.status = 'error';
                    remote.status = state.status;
                    app.logger?.error('team_competition', 'deleteCompetition_failed', error, { id });
                    console.error('Không thể xóa trận thi đua trên Supabase:', error);
                });
        }
        return result;
    };
    api.store.clear = function () { return originalStore.clear(); };

    api.remote = remote;
    api.configureSupabase = client => remote.configure(client);
    api.syncRemote = options => remote.syncRemote(options);

    if (app.data?.supabaseClient) remote.configure(app.data.supabaseClient);
})(typeof globalThis !== 'undefined' ? globalThis : this);
