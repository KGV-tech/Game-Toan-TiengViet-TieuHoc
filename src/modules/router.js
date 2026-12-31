// D1: app.router — điều hướng giữa các màn hình (tách khỏi main.js).
;(function (root) {
    if (!root.app) root.app = {};
    const app = root.app;
    const routeAssetSelectors = {
        'map-screen': ['.map-bg', '.station-img', '#map-cat'],
        'game-config-view': ['.cat-avatar', '#game-start-btn img'],
        'game-play-view': ['#play-cat-img'],
        'exam-select-screen': ['.subject-box img', '.exam-guide-mascot', '.btn-start-massive img'],
        'shop-modal': ['.shop-tabs img']
    };

    const GAMEPLAY_UI_SPRITES = [
        './public/ui/plaque_emerald_cta.webp',
        './public/ui/plaque_gold_cta.webp',
        './public/ui/plaque_question_counter.webp',
        './public/ui/gem_current.webp',
        './public/ui/gem_done.webp',
        './public/ui/gem_upcoming.webp',
        './public/ui/temple_corner_gem.webp',
        './public/ui/golden_score_gear.webp',
        './public/ui/cat_rune_halo.webp',
        './public/ui/cat_rune_halo_tv.webp',
        './public/ui/play_left_chamber.webp',
        './public/ui/play_left_chamber_tv.webp',
        './public/vietnamese_adventure_bg.webp',
        './public/ui/plaque_section_header.webp',
        './public/ui/result_sun_crest.webp',
        './public/ui/stone_pedestal_plinth.webp',
        './public/ui/result_temple_frame.webp',
        './public/gear_mini_accent.png',
        './public/robot_cat_normal.webp',
        './public/robot_cat_happy.webp',
        './public/robot_cat_sad.webp'
    ];
    let gameplaySpritesWarmed = false;

    function warmGameplaySprites() {
        if (gameplaySpritesWarmed || typeof Image === 'undefined') return;
        gameplaySpritesWarmed = true;
        const preloadAll = () => {
            GAMEPLAY_UI_SPRITES.forEach(src => {
                try {
                    const img = new Image();
                    img.decoding = 'async';
                    img.src = src;
                    img.decode?.().catch(() => {});
                } catch (_) {}
            });
        };
        if (typeof root.requestIdleCallback === 'function') {
            root.requestIdleCallback(preloadAll, { timeout: 600 });
        } else {
            setTimeout(preloadAll, 120);
        }
    }

    function isHiddenByCss(image) {
        if (typeof root.getComputedStyle !== 'function') return false;
        try {
            return root.getComputedStyle(image).display === 'none';
        } catch (_) {
            return false;
        }
    }

    function getRouteImages(routeId) {
        const container = document.getElementById(routeId);
        const selectors = routeAssetSelectors[routeId];
        if (!container || !selectors) return { container, images: [] };
        if (routeId === 'map-screen' && app.data?.currentUser?.role?.toLowerCase() === 'admin') {
            return { container, images: [] };
        }
        const images = [...new Set(selectors.flatMap(selector => [...container.querySelectorAll(selector)]))]
            .filter(image => !isHiddenByCss(image));
        return { container, images };
    }

    function getAssetStatus(container) {
        let status = container.querySelector(':scope > .route-asset-status');
        if (status) return status;
        status = document.createElement('div');
        status.className = 'route-asset-status';
        status.setAttribute('role', 'status');
        status.setAttribute('aria-live', 'polite');
        status.innerHTML = '<span class="route-asset-status__spinner" aria-hidden="true"></span><span>Đang chuẩn bị hình ảnh…</span>';
        status.hidden = true;
        container.appendChild(status);
        return status;
    }

    function markButtonImageFallback(image) {
        if (isHiddenByCss(image)) return;
        image.closest('.asset-button')?.classList.add('asset-button--image-fallback');
    }

    function waitForImage(image) {
        const button = image.closest('.asset-button');
        if (image.complete) {
            if (image.naturalWidth > 0) button?.classList.remove('asset-button--image-fallback');
            else markButtonImageFallback(image);
            return Promise.resolve(image.naturalWidth > 0);
        }

        return new Promise(resolve => {
            const finish = loaded => {
                if (loaded) button?.classList.remove('asset-button--image-fallback');
                else markButtonImageFallback(image);
                resolve(loaded);
            };
            image.addEventListener('load', () => finish(true), { once: true });
            image.addEventListener('error', () => finish(false), { once: true });
        });
    }

    function prepareRouteAssets(routeId, showStatus) {
        const { container, images } = getRouteImages(routeId);
        if (!container || !routeAssetSelectors[routeId]) return Promise.resolve([]);

        images.forEach(image => {
            image.loading = 'eager';
            image.fetchPriority = 'high';
        });

        const hasPendingImages = images.some(image => !image.complete);
        let status;
        if (showStatus) {
            status = getAssetStatus(container);
            container.setAttribute('aria-busy', String(hasPendingImages));
            status.hidden = !hasPendingImages;
        }

        if (!hasPendingImages) {
            images.forEach(image => {
                if (image.complete && image.naturalWidth === 0) markButtonImageFallback(image);
            });
            return Promise.resolve(images.map(image => image.naturalWidth > 0));
        }

        const settled = Promise.all(images.map(waitForImage));
        let timeoutId;
        const timeout = new Promise(resolve => {
            timeoutId = window.setTimeout(() => {
                images.filter(image => !image.complete).forEach(markButtonImageFallback);
                resolve(images.map(image => image.naturalWidth > 0));
            }, 8000);
        });

        return Promise.race([settled, timeout]).then(result => {
            window.clearTimeout(timeoutId);
            if (showStatus) {
                container.setAttribute('aria-busy', 'false');
                status.hidden = true;
            }
            return result;
        });
    }

    function closeLingeringResultModal() {
        if (typeof document === 'undefined') return;
        const resultModal = document.getElementById('result-modal');
        if (resultModal && resultModal.classList.contains('active')) {
            app.modal?.close?.(resultModal, { restoreFocus: false });
            resultModal.classList.remove('active');
        }
    }

    app.router = {
        open(screenId) {
            const target = document.getElementById(screenId);
            if (!target) return;
            closeLingeringResultModal();
            app.game?.pausePracticeClock?.();
            if (screenId === 'map-screen' || screenId === 'game-screen') warmGameplaySprites();
            prepareRouteAssets(screenId, true);
            app.game?.stopTimers?.();
            app.exam?.stopTimer?.();
            app.admin?.stopTeamCompetitionBoardTimer?.();
            app.teamCompetition?.clearPlayTimer?.();
            document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
            target.classList.add('active');
        },
        openGameView(viewId) {
            const target = document.getElementById(viewId);
            if (!target) return;
            closeLingeringResultModal();
            app.game?.pausePracticeClock?.();
            warmGameplaySprites();
            prepareRouteAssets(viewId, true);
            app.game?.stopTimers?.();
            app.exam?.stopTimer?.();
            app.admin?.stopTeamCompetitionBoardTimer?.();
            app.teamCompetition?.clearPlayTimer?.();
            document.querySelectorAll('.game-view').forEach(v => v.classList.remove('active'));
            target.classList.add('active');
            if (viewId === 'game-play-view') app.game?.resumePracticeClock?.();
        },
        prefetch(routeId) {
            return prepareRouteAssets(routeId, false);
        },
        prepareAssets(routeId) {
            return prepareRouteAssets(routeId, true);
        },
        warmGameplaySprites,
        animateCatTo(el, callback) {
            const catWrapper = document.getElementById('map-cat-wrapper');
            if (!catWrapper || catWrapper.hidden || getComputedStyle(catWrapper).display === 'none') return callback();

            catWrapper.style.top = el.style.top;
            catWrapper.style.left = el.style.left;

            setTimeout(() => {
                callback();
                setTimeout(() => {
                    catWrapper.style.top = '50%';
                    catWrapper.style.left = '50%';
                }, 500);
            }, 800);
        }
    };
})(typeof globalThis !== 'undefined' ? globalThis : this);
