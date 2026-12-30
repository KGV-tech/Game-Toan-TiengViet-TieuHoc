// D1: app.safeStorage — truy cập localStorage an toàn khi bị chặn, kèm phản hồi boolean & JSON helper.
;(function (root) {
    if (!root.app) root.app = {};
    root.app.safeStorage = {
        getItem(key) {
            try {
                return localStorage.getItem(key);
            } catch (e) {
                console.warn('localStorage is blocked:', e);
                return null;
            }
        },
        setItem(key, value) {
            try {
                localStorage.setItem(key, value);
                return true;
            } catch (e) {
                console.warn('localStorage is blocked:', e);
                return false;
            }
        },
        trySetItem(key, value) {
            try {
                localStorage.setItem(key, value);
                return true;
            } catch (e) {
                console.warn('localStorage write failed:', e);
                return false;
            }
        },
        removeItem(key) {
            try {
                localStorage.removeItem(key);
                return true;
            } catch (e) {
                console.warn('localStorage is blocked:', e);
                return false;
            }
        },
        getJSON(key, fallback = null) {
            const raw = this.getItem(key);
            if (!raw) return fallback;
            try {
                return JSON.parse(raw);
            } catch (_) {
                return fallback;
            }
        },
        setJSON(key, value) {
            try {
                return this.trySetItem(key, JSON.stringify(value));
            } catch (_) {
                return false;
            }
        }
    };
})(typeof globalThis !== 'undefined' ? globalThis : this);
