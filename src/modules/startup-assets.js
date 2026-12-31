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

    const load = () => {
        trackedStyleLinks.forEach(link => {
            if (link.sheet) promoteDeferredStylesheet(link);
        });
        const scripts = [...document.querySelectorAll('script[type="application/x-game-template"]')];
        const pending = scripts.map(source => new Promise(resolve => {
            const script = document.createElement('script');
            script.async = false;
            script.src = source.dataset.src;
            script.addEventListener('load', () => resolve(true), { once: true });
            script.addEventListener('error', () => resolve(false), { once: true });
            document.head.appendChild(script);
        }));
        Promise.all(pending).then(results => resolveTemplates(
            results.every(Boolean)
            && typeof window.Grade4MathTemplates?.generateQuestion === 'function'
            && (!window.app?.scope?.isSubjectActive('vietnamese') || typeof window.Grade4VietnameseTemplates?.generateQuestion === 'function')
            && (!window.app?.scope?.isClassActive('5') || typeof window.Grade5PracticeTemplates?.generateQuestion === 'function')
        ));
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
