// Giai đoạn 4.3: app.logger — Nhật ký lỗi có cấu trúc (ring-buffer), tự động ẩn thông tin nhạy cảm & hỗ trợ Admin chẩn đoán.
;(function (root) {
    if (!root.app) root.app = {};

    const STORAGE_KEY = 'game_diagnostic_error_log_v1';
    const MAX_ENTRIES = 80;
    let memoryBuffer = [];
    let globalHandlersInstalled = false;

    function redactSensitive(input) {
        const text = String(input ?? '');
        if (!text) return '';
        return text
            .replace(/Bearer\s+[A-Za-z0-9\-._~+/]+=*/gi, 'Bearer [REDACTED]')
            .replace(/eyJ[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{6,}/g, '[JWT_REDACTED]')
            .replace(/sb_(?:secret|service_role)_[A-Za-z0-9_-]+/gi, '[SECRET_REDACTED]')
            .replace(/(apikey|access_token|refresh_token|password|secret|authorization)\s*[:=]\s*["']?[^"'\s,&}]+["']?/gi, '$1=[REDACTED]')
            .replace(/[a-zA-Z0-9._%+-]+@(?:game\.local|student\.game-tieu-hoc\.internal)/gi, '[internal-account]')
            .slice(0, 600);
    }

    function sanitizeMeta(meta) {
        if (!meta || typeof meta !== 'object') return {};
        const out = {};
        for (const [key, val] of Object.entries(meta)) {
            if (/apikey|token|password|secret|authorization|cookie/i.test(key)) {
                out[key] = '[REDACTED]';
            } else if (typeof val === 'object' && val !== null) {
                out[key] = redactSensitive(JSON.stringify(val));
            } else {
                out[key] = redactSensitive(val);
            }
        }
        return out;
    }

    function readStoredEntries() {
        const storage = root.app?.safeStorage;
        if (storage && typeof storage.getJSON === 'function') {
            const parsed = storage.getJSON(STORAGE_KEY, null);
            if (Array.isArray(parsed)) return parsed.slice(-MAX_ENTRIES);
        }
        return memoryBuffer.slice(-MAX_ENTRIES);
    }

    function persistEntries(entries) {
        const trimmed = entries.slice(-MAX_ENTRIES);
        memoryBuffer = trimmed;
        const storage = root.app?.safeStorage;
        if (storage && typeof storage.setJSON === 'function') {
            storage.setJSON(STORAGE_KEY, trimmed);
        }
    }

    function detectCurrentRoute() {
        if (typeof document === 'undefined' || typeof document.querySelector !== 'function') return 'headless';
        const activeModal = document.querySelector('.modal.active');
        if (activeModal?.id) return `modal:${activeModal.id}`;
        const activeScreen = document.querySelector('.screen.active');
        const activeView = activeScreen?.querySelector?.('.game-view.active');
        if (activeScreen?.id && activeView?.id) return `${activeScreen.id}/${activeView.id}`;
        return activeScreen?.id || 'unknown';
    }

    // Supports both record(level, scope, errorOrMessage, meta) and record(level, scope, action, errorOrMessage, meta)
    function record(level, scope, arg2, arg3, arg4) {
        let action = '';
        let errorOrMessage = arg2;
        let meta = arg3;
        if (typeof arg2 === 'string' && arguments.length >= 4 && (arg3 instanceof Error || (arg3 && typeof arg3 === 'object') || arg3 === null || typeof arg3 === 'string')) {
            action = arg2;
            errorOrMessage = arg3;
            meta = arg4;
        }
        const safeMeta = (meta && typeof meta === 'object') ? meta : {};
        const isObj = errorOrMessage && typeof errorOrMessage === 'object';
        const rawMessage = isObj
            ? (errorOrMessage.message || errorOrMessage.error_description || errorOrMessage.details || JSON.stringify(errorOrMessage))
            : String(errorOrMessage ?? '');
        const code = String(safeMeta.code || (isObj && (errorOrMessage.code || errorOrMessage.status)) || 'UNSPECIFIED');
        const entry = {
            id: `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
            ts: new Date().toISOString(),
            level: String(level || 'error'),
            scope: redactSensitive(scope || 'app'),
            action: redactSensitive(action || 'event'),
            code: redactSensitive(code),
            message: redactSensitive(rawMessage),
            route: redactSensitive(safeMeta.route || detectCurrentRoute()),
            role: String(root.app?.data?.currentUser?.role || 'guest').toLowerCase(),
            online: typeof navigator !== 'undefined' ? Boolean(navigator.onLine) : true,
            meta: sanitizeMeta(safeMeta)
        };
        const next = [...readStoredEntries(), entry];
        persistEntries(next);
        return entry;
    }

    const logger = {
        MAX_ENTRIES,
        STORAGE_KEY,
        redactSensitive,
        info(scope, arg2, arg3, arg4) {
            return arguments.length >= 3 ? record('info', scope, arg2, arg3, arg4) : record('info', scope, arg2);
        },
        warn(scope, arg2, arg3, arg4) {
            return arguments.length >= 3 ? record('warn', scope, arg2, arg3, arg4) : record('warn', scope, arg2);
        },
        error(scope, arg2, arg3, arg4) {
            return arguments.length >= 3 ? record('error', scope, arg2, arg3, arg4) : record('error', scope, arg2);
        },
        getEntries() {
            return readStoredEntries();
        },
        clear() {
            memoryBuffer = [];
            root.app?.safeStorage?.removeItem?.(STORAGE_KEY);
        },
        exportDiagnosticReport() {
            const entries = readStoredEntries();
            return {
                exportedAt: new Date().toISOString(),
                appScope: 'Cùng Em Vui Học · Toán & Tiếng Việt Lớp 4',
                online: typeof navigator !== 'undefined' ? Boolean(navigator.onLine) : true,
                count: entries.length,
                entryCount: entries.length,
                entries
            };
        },
        installGlobalHandlers() {
            if (globalHandlersInstalled || typeof window === 'undefined' || typeof window.addEventListener !== 'function') return;
            globalHandlersInstalled = true;
            window.addEventListener('error', event => {
                record('error', 'window', 'onerror', event?.error || event?.message || 'Runtime script error', {
                    code: 'UNCAUGHT_ERROR'
                });
            });
            window.addEventListener('unhandledrejection', event => {
                record('error', 'window', 'unhandledrejection', event?.reason || 'Unhandled promise rejection', {
                    code: event?.reason?.code || 'UNHANDLED_REJECTION'
                });
            });
        }
    };

    root.app.logger = logger;
})(typeof globalThis !== 'undefined' ? globalThis : this);
