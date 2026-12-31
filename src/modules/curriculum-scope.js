// Quản lý phạm vi Khối lớp & Môn học đang kích hoạt trong runtime.
// Mặc định chỉ kích hoạt Lớp 4 · Môn Toán để giảm tải dữ liệu trình duyệt và tập trung hoàn thiện.
// Khi khôi phục các gói trong archive/curricula/, gọi app.scope.activateCurriculum(...) để mở rộng tự động.
;(function (root) {
    if (!root.app) root.app = {};

    const SUBJECT_LABELS = Object.freeze({
        math: 'Toán',
        vietnamese: 'Tiếng Việt'
    });

    const activeClassSet = new Set(['4']);
    const activeSubjectSet = new Set(['math', 'vietnamese']);

    const normalizeClassNumber = value => {
        const match = String(value ?? '').trim().match(/^(?:Cấp\s*lớp\s*|Lớp\s*)?([1-5])$/i);
        return match ? match[1] : '';
    };

    const normalizeSubjectKey = value => {
        const normalized = String(value ?? '').trim().normalize('NFC').toLocaleLowerCase('vi-VN');
        if (!normalized) return '';
        if (normalized === 'toán' || normalized === 'toán học' || normalized === 'math') return 'math';
        if (normalized === 'tiếng việt' || normalized === 'vietnamese') return 'vietnamese';
        if (normalized === 'any' || normalized === 'bất kỳ') return 'any';
        return '';
    };

    const classLabelOf = classNum => {
        const normalized = normalizeClassNumber(classNum);
        return normalized ? `Lớp ${normalized}` : '';
    };

    const subjectLabelOf = subject => {
        const key = normalizeSubjectKey(subject);
        return SUBJECT_LABELS[key] || '';
    };

    const scope = {
        defaultClass: '4',
        defaultClassLabel: 'Lớp 4',
        defaultSubjectKey: 'math',
        defaultSubjectLabel: 'Toán',
        normalizeClassNumber,
        normalizeSubjectKey,
        classLabelOf,
        subjectLabelOf,
        getActiveClassNumbers() {
            return [...activeClassSet].sort();
        },
        getActiveClassLabels() {
            return this.getActiveClassNumbers().map(num => `Lớp ${num}`);
        },
        getActiveSubjectKeys() {
            return [...activeSubjectSet];
        },
        getActiveSubjectLabels() {
            return this.getActiveSubjectKeys().map(key => SUBJECT_LABELS[key]).filter(Boolean);
        },
        isClassActive(value) {
            const num = normalizeClassNumber(value);
            return Boolean(num && activeClassSet.has(num));
        },
        isSubjectActive(value) {
            const key = normalizeSubjectKey(value);
            return Boolean(key && activeSubjectSet.has(key));
        },
        activateCurriculum({ classes = [], subjects = [] } = {}) {
            for (const cls of classes) {
                const num = normalizeClassNumber(cls);
                if (num) activeClassSet.add(num);
            }
            for (const sub of subjects) {
                const key = normalizeSubjectKey(sub);
                if (key && key !== 'any') activeSubjectSet.add(key);
            }
            return {
                classes: this.getActiveClassNumbers(),
                subjects: this.getActiveSubjectKeys()
            };
        },
        isRecordActive(record, {
            allowEmptyClass = false,
            allowEmptySubject = false,
            allowAnySubject = false
        } = {}) {
            if (!record || typeof record !== 'object') return false;
            const rawClass = record.classlevel ?? record.target_classlevel ?? record.curriculum?.classlevel ?? '';
            const rawSubject = record.subject ?? record.target_subject ?? record.curriculum?.subject ?? '';

            const hasRawClass = String(rawClass ?? '').trim().length > 0;
            if (hasRawClass) {
                if (!this.isClassActive(rawClass)) return false;
            } else if (!allowEmptyClass) {
                return false;
            }

            const hasRawSubject = String(rawSubject ?? '').trim().length > 0;
            if (hasRawSubject) {
                const subKey = normalizeSubjectKey(rawSubject);
                if (subKey === 'any') {
                    if (!allowAnySubject) return false;
                } else if (!this.isSubjectActive(rawSubject)) {
                    return false;
                }
            } else if (!allowEmptySubject) {
                return false;
            }

            return true;
        },
        filterRecords(records, options = {}) {
            if (!Array.isArray(records)) return [];
            return records.filter(record => this.isRecordActive(record, options));
        },
        getSupabaseScopeFilters(table) {
            const classes = this.getActiveClassNumbers();
            const classLabels = this.getActiveClassLabels();
            const subjectLabels = this.getActiveSubjectLabels();
            const filters = [];

            if (['game_questions', 'question_templates', 'game_exams', 'game_worksheets'].includes(table)) {
                if (classes.length > 0 && classes.length < 5) {
                    const values = [...new Set([...classes, ...classLabels])];
                    filters.push({ col: 'classlevel', op: values.length === 1 ? 'eq' : 'in', val: values.length === 1 ? values[0] : values });
                }
                if (subjectLabels.length > 0 && subjectLabels.length < 2) {
                    filters.push({ col: 'subject', op: subjectLabels.length === 1 ? 'eq' : 'in', val: subjectLabels.length === 1 ? subjectLabels[0] : subjectLabels });
                }
            }
            return filters;
        }
    };

    root.app.scope = scope;
    if (typeof module === 'object' && module.exports) module.exports = scope;
})(typeof globalThis !== 'undefined' ? globalThis : this);
