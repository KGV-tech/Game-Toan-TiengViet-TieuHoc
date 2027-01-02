/* Optional-at-login resources load without holding the auth bindings. They
   become required before opening gameplay after successful authentication. */
(function () {
    let resolveTemplates;
    window.gameTemplatesReady = new Promise(resolve => { resolveTemplates = resolve; });

    function promoteDeferredStylesheet(link) {
        if (!link || link.dataset.loadError === 'true') return false;
        if (link.media && link.media !== 'all') {
            link.media = 'all';
        }
        return true;
    }

    const trackedStyleLinks = [...document.querySelectorAll('link[rel="stylesheet"][onload]')]
        .filter(link => (link.getAttribute('href') || '').startsWith('./src/'));

    window.gameStylesReady = Promise.all(
        trackedStyleLinks.map(link => new Promise(resolve => {
            if (link.dataset.loadError === 'true') return resolve(false);
            if (link.sheet) {
                promoteDeferredStylesheet(link);
                return resolve(true);
            }
            link.addEventListener('load', () => {
                promoteDeferredStylesheet(link);
                resolve(true);
            }, { once: true });
            link.addEventListener('error', () => resolve(false), { once: true });
        }))
    ).then(results => results.every(Boolean));

    window.waitForGameAssets = async (timeoutMs = 15000) => {
        let timeout;
        try {
            return await Promise.race([
                Promise.all([window.gameTemplatesReady, window.gameStylesReady]).then(results => results.every(Boolean)),
                new Promise(resolve => { timeout = window.setTimeout(() => resolve(false), timeoutMs); })
            ]);
        } finally {
            window.clearTimeout(timeout);
        }
    };

    const ready = new Set();
    const pending = new Map();
    const groups = { math: [], vietnamese: [], shared: [] };
    const registryReady = subject => subject === 'shared' || typeof (subject === 'math'
        ? window.Grade4MathTemplates : window.Grade4VietnameseTemplates)?.generateQuestion === 'function';
    function loadGroup(subject) {
        if (ready.has(subject)) return Promise.resolve(true);
        if (pending.has(subject)) return pending.get(subject);
        const sources = groups[subject];
        const requests = sources.map(src => new Promise(resolve => {
            const script = document.createElement('script');
            script.async = false;
            script.src = src;
            script.onload = () => resolve(true);
            script.onerror = () => resolve(false);
            document.head.appendChild(script);
        }));
        const result = Promise.all(requests).then(results => {
            pending.delete(subject);
            const firstError = results.indexOf(false);
            if (firstError !== -1) {
                // Reload dependent scripts after their missing prerequisite.
                groups[subject] = sources.slice(firstError);
                return false;
            }
            if (!registryReady(subject)) return false;
            ready.add(subject);
            return true;
        });
        pending.set(subject, result);
        return result;
    }
    window.isSubjectReady = subject => ready.has(subject);
    window.retrySubjectAssets = subject => ['math', 'vietnamese'].includes(subject)
        ? loadGroup(subject) : Promise.resolve(false);
    const load = () => {
        trackedStyleLinks.forEach(link => {
            if (link.sheet) promoteDeferredStylesheet(link);
        });
        for (const source of document.querySelectorAll('script[type="application/x-game-template"]')) {
            const src = source.dataset.src;
            const group = src.includes('vietnamese') ? 'vietnamese' : src.includes('/math/') ? 'math' : 'shared';
            groups[group].push(src);
        }
        Promise.all([loadGroup('shared'), loadGroup('math'), loadGroup('vietnamese')])
            .then(([shared, math, vietnamese]) => resolveTemplates(shared && (math || vietnamese)));
    };

    window.addEventListener('load', () => {
        trackedStyleLinks.forEach(link => {
            if (link.sheet) promoteDeferredStylesheet(link);
        });
    }, { once: true });

    // Deferred scripts run while readyState is "interactive", before the DOM
    // event. Starting here would compete with the still-downloading shell.
    if (document.readyState !== 'complete') document.addEventListener('DOMContentLoaded', load, { once: true });
    else load();
})();
