// Giai đoạn 1.5, 1.6 & 4.2: app.syncGateway — Chuẩn hóa phân loại lỗi Supabase/Auth, timeout & chống ghi đè cài đặt đa thiết bị.
;(function (root) {
    if (!root.app) root.app = {};

    const SETTINGS_SECTION_KEYS = [
        'hardTimeLimit',
        'examTimeLimit',
        'practicePass',
        'topicLocks',
        'lessonReleaseByClass',
        'lessonMetadata',
        'questionLessons',
        'questMetadata'
    ];

    function canonicalStringify(value) {
        return JSON.stringify(value, (key, item) => {
            if (key === '_meta') return undefined;
            if (!item || typeof item !== 'object' || Array.isArray(item)) return item;
            return Object.fromEntries(Object.keys(item).sort().map(k => [k, item[k]]));
        });
    }

    function deepClone(value) {
        if (value === undefined) return undefined;
        return JSON.parse(JSON.stringify(value));
    }

    function makeClass(category, code, retryable) {
        return { category, kind: category, code, retryable };
    }

    function classifyError(cause) {
        if (!cause) return makeClass('NONE', '', false);
        const status = Number(cause.status || cause.statusCode || 0);
        const rawCode = String(cause.code || '');
        const msg = String(cause.message || cause.error_description || cause.details || cause || '');
        const lower = msg.toLowerCase();

        if (
            (typeof navigator !== 'undefined' && navigator.onLine === false)
            || rawCode === 'TIMEOUT'
            || /failed to fetch|networkerror|network request failed|load failed|ket noi|kết nối|timeout/i.test(lower)
        ) {
            return makeClass('OFFLINE', rawCode || 'OFFLINE', true);
        }
        if (
            status === 401
            || rawCode === 'PGRST301'
            || rawCode === '401'
            || /jwt expired|invalid jwt|auth session missing|not authenticated|refresh_token_not_found|session_not_found/i.test(lower)
        ) {
            return makeClass('AUTH_EXPIRED', rawCode || '401', false);
        }
        if (
            status === 403
            || rawCode === '42501'
            || rawCode === '403'
            || /permission denied|row-level security|insufficient_privilege|not allowed/i.test(lower)
        ) {
            return makeClass('FORBIDDEN', rawCode || '42501', false);
        }
        if (
            status === 409
            || rawCode === '23505'
            || rawCode === 'SETTINGS_CONFLICT'
            || /week_conflict|section_conflict|point_conflict|version_conflict|conflict|concurrent/i.test(lower)
            || /week_conflict|section_conflict|point_conflict|version_conflict/i.test(rawCode)
        ) {
            return makeClass('CONFLICT', rawCode || 'CONFLICT', false);
        }
        if (
            ['42P01', '42703', '42883', 'PGRST202', 'PGRST204', 'PGRST205'].includes(rawCode)
            || /column .* does not exist|function .* does not exist|relation .* does not exist|schema cache/i.test(lower)
        ) {
            return makeClass('SCHEMA_MISMATCH', rawCode || 'SCHEMA_MISMATCH', false);
        }
        if (['22P02', '23502', '23503', '23514'].includes(rawCode)) {
            return makeClass('VALIDATION_ERROR', rawCode, false);
        }
        if (status >= 500 || rawCode === '57014' || /internal server error|bad gateway|service unavailable|gateway timeout/i.test(lower)) {
            return makeClass('SERVER_ERROR', rawCode || String(status || 500), true);
        }
        return makeClass('UNKNOWN', rawCode || (status ? String(status) : 'UNKNOWN'), false);
    }

    function formatUserMessage(cause, actionLabel = 'lưu dữ liệu') {
        const info = classifyError(cause);
        root.app?.logger?.warn?.('syncGateway', actionLabel, cause, { code: `${info.category}:${info.code}` });
        switch (info.category) {
            case 'AUTH_EXPIRED':
                return `Chưa thể ${actionLabel}: Phiên đăng nhập đã hết hạn (${info.code}). Vui lòng đăng nhập lại để tiếp tục.`;
            case 'FORBIDDEN':
                return `Chưa thể ${actionLabel}: Tài khoản hiện tại không đủ quyền trên máy chủ (${info.code}). Hãy kiểm tra tài khoản Admin và đăng nhập lại.`;
            case 'CONFLICT':
                return `Chưa thể ${actionLabel}: Dữ liệu vừa được cập nhật từ một thiết bị/tab khác (${info.code}). Vui lòng tải lại danh sách để tránh ghi đè dữ liệu mới.`;
            case 'OFFLINE':
                return `Chưa thể ${actionLabel}: Mất kết nối mạng hoặc máy chủ phản hồi quá hạn. Vui lòng kiểm tra Wi-Fi/Internet rồi thử lại.`;
            case 'SCHEMA_MISMATCH':
                return `Chưa thể ${actionLabel}: Máy chủ cơ sở dữ liệu chưa cập nhật đủ migration (${info.code}). Vui lòng chạy bản cập nhật SQL mới nhất trên Supabase.`;
            case 'VALIDATION_ERROR':
                return `Chưa thể ${actionLabel}: Dữ liệu chưa hợp lệ với ràng buộc máy chủ (${info.code}). Hãy kiểm tra lại các trường bắt buộc.`;
            case 'SERVER_ERROR':
                return `Chưa thể ${actionLabel}: Máy chủ Supabase đang bận hoặc gặp sự cố tạm thời (${info.code}). Vui lòng thử lại sau ít giây.`;
            default:
                return `Chưa thể ${actionLabel}: ${cause?.message || String(cause)}`;
        }
    }

    function withTimeout(promise, timeoutMs = 12000, label = 'Supabase request') {
        const ms = Number.isFinite(Number(timeoutMs)) && Number(timeoutMs) > 0 ? Number(timeoutMs) : 12000;
        return new Promise((resolve, reject) => {
            const timer = setTimeout(() => {
                const err = new Error(`Quá thời gian chờ phản hồi máy chủ (${label}).`);
                err.code = 'TIMEOUT';
                reject(err);
            }, ms);
            Promise.resolve(promise).then(
                value => { clearTimeout(timer); resolve(value); },
                error => { clearTimeout(timer); reject(error); }
            );
        });
    }

    /**
     * Trộn an toàn từng phân mục trong game_settings giữa 3 bản:
     * (baseSyncedData, remoteServerData, nextLocalData) hoặc object { lastSyncedLocalData, baseServerData, nextLocalData }.
     */
    function mergeSettingsSections(arg1, arg2, arg3, arg4 = {}) {
        let baseObj;
        let serverObj;
        let nextObj;
        let allowSameSectionOverwrite = false;

        if (arg1 && typeof arg1 === 'object' && ('baseServerData' in arg1 || 'nextLocalData' in arg1 || 'lastSyncedLocalData' in arg1)) {
            baseObj = arg1.lastSyncedLocalData && typeof arg1.lastSyncedLocalData === 'object' ? arg1.lastSyncedLocalData : null;
            serverObj = arg1.baseServerData && typeof arg1.baseServerData === 'object' ? deepClone(arg1.baseServerData) : {};
            nextObj = arg1.nextLocalData && typeof arg1.nextLocalData === 'object' ? deepClone(arg1.nextLocalData) : {};
            allowSameSectionOverwrite = Boolean(arg1.allowSameSectionOverwrite);
        } else {
            baseObj = arg1 && typeof arg1 === 'object' ? arg1 : null;
            serverObj = arg2 && typeof arg2 === 'object' ? deepClone(arg2) : {};
            nextObj = arg3 && typeof arg3 === 'object' ? deepClone(arg3) : {};
            allowSameSectionOverwrite = Boolean(arg4?.allowSameSectionOverwrite);
        }

        const serverRev = Number(serverObj?._meta?.rev || 0);
        if (!baseObj || Object.keys(serverObj).length === 0) {
            const mergedFirst = { ...serverObj, ...nextObj };
            mergedFirst._meta = { rev: serverRev + 1, updatedAt: new Date().toISOString() };
            return { ok: true, conflict: false, conflicts: [], conflictingKeys: [], merged: mergedFirst };
        }

        const allKeys = new Set([
            ...SETTINGS_SECTION_KEYS,
            ...Object.keys(baseObj),
            ...Object.keys(serverObj),
            ...Object.keys(nextObj)
        ]);
        allKeys.delete('_meta');

        const merged = deepClone(serverObj);
        const conflictingKeys = [];

        for (const key of allKeys) {
            const baseStr = canonicalStringify(baseObj[key]);
            const nextStr = canonicalStringify(nextObj[key]);
            const serverStr = canonicalStringify(serverObj[key]);

            const localChanged = nextStr !== baseStr;
            const remoteChanged = serverStr !== baseStr;

            if (localChanged && remoteChanged && nextStr !== serverStr) {
                if ((key === 'lessonMetadata' || key === 'questMetadata' || key === 'questionLessons')
                    && serverObj[key] && typeof serverObj[key] === 'object' && !Array.isArray(serverObj[key])
                    && nextObj[key] && typeof nextObj[key] === 'object' && !Array.isArray(nextObj[key])) {
                    const baseMap = (baseObj[key] && typeof baseObj[key] === 'object') ? baseObj[key] : {};
                    const combinedMap = { ...serverObj[key] };
                    let subConflict = false;
                    for (const subId of new Set([...Object.keys(baseMap), ...Object.keys(nextObj[key]), ...Object.keys(serverObj[key])])) {
                        const subBase = canonicalStringify(baseMap[subId]);
                        const subNext = canonicalStringify(nextObj[key][subId]);
                        const subSrv = canonicalStringify(serverObj[key][subId]);
                        if (subNext !== subBase && subSrv !== subBase && subNext !== subSrv && !allowSameSectionOverwrite) {
                            subConflict = true;
                            break;
                        }
                        if (subNext !== subBase) {
                            if (nextObj[key][subId] === undefined) delete combinedMap[subId];
                            else combinedMap[subId] = deepClone(nextObj[key][subId]);
                        }
                    }
                    if (!subConflict) {
                        merged[key] = combinedMap;
                        continue;
                    }
                }
                if (!allowSameSectionOverwrite) {
                    conflictingKeys.push(key);
                    continue;
                }
            }
            if (localChanged) {
                if (nextObj[key] === undefined) delete merged[key];
                else merged[key] = deepClone(nextObj[key]);
            }
        }

        merged._meta = { rev: serverRev + 1, updatedAt: new Date().toISOString() };
        const hasConflict = conflictingKeys.length > 0;
        return {
            ok: !hasConflict,
            conflict: hasConflict,
            conflicts: conflictingKeys,
            conflictingKeys,
            merged
        };
    }

    root.app.syncGateway = {
        SETTINGS_SECTION_KEYS,
        canonicalStringify,
        classifyError,
        formatUserMessage,
        withTimeout,
        mergeSettingsSections
    };
})(typeof globalThis !== 'undefined' ? globalThis : this);
