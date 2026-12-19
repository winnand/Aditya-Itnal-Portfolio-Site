/* Portfolio site scripts - vanilla, no dependencies */
(function () {
    'use strict';

    const $ = (s, r = document) => r.querySelector(s);
    const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const mobileMq = window.matchMedia('(max-width: 800px)');

    /* sentinel helper: calls cb(passed) when sentinel scrolls above viewport */
    function sentinel(parent, top, cb) {
        const el = document.createElement('div');
        el.setAttribute('aria-hidden', 'true');
        el.style.cssText = 'position:absolute;left:0;width:1px;height:1px;pointer-events:none;' + top;
        parent.appendChild(el);
        new IntersectionObserver(entries => {
            const e = entries[entries.length - 1];
            cb(e.boundingClientRect.top < 0 && !e.isIntersecting);
        }).observe(el);
    }

    /* sticky header */
    const header = $('.s-header');
    const intro = $('#intro');
    if (header && intro) {
        sentinel(intro, 'bottom:170px;', on => header.classList.toggle('sticky', on));
        sentinel(intro, 'bottom:150px;', on => header.classList.toggle('offset', on));
        sentinel(intro, 'bottom:20px;', on => header.classList.toggle('scrolling', on));
    }

    /* mobile menu */
    const toggle = $('.s-header__menu-toggle');
    const nav = $('#header-nav');
    function setMenu(open) {
        if (!toggle || !nav) return;
        toggle.classList.toggle('is-clicked', open);
        document.body.classList.toggle('menu-is-open', open);
        toggle.setAttribute('aria-expanded', String(open));
        nav.inert = mobileMq.matches && !open;
    }
    if (toggle && nav) {
        setMenu(false);
        toggle.addEventListener('click', () => setMenu(toggle.getAttribute('aria-expanded') !== 'true'));
        mobileMq.addEventListener('change', () => setMenu(false));
        document.addEventListener('keydown', e => {
            if (e.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
                setMenu(false);
                toggle.focus();
            }
        });
        $$('a', nav).forEach(a => a.addEventListener('click', () => {
            if (mobileMq.matches) setMenu(false);
        }));
    }

    /* scrollspy */
    const navLinks = $$('.s-header__menu-links a[href^="#"]');
    if (navLinks.length) {
        const setCurrent = link => navLinks.forEach(a => {
            const on = a === link;
            a.parentElement.classList.toggle('current', on);
            if (on) a.setAttribute('aria-current', 'location'); else a.removeAttribute('aria-current');
        });
        const map = new Map();
        navLinks.forEach(a => {
            const s = $(a.getAttribute('href'));
            if (s) map.set(s, a);
        });
        const io = new IntersectionObserver(entries => {
            entries.forEach(e => { if (e.isIntersecting) setCurrent(map.get(e.target)); });
        }, { rootMargin: '-45% 0px -45% 0px' });
        map.forEach((_, s) => io.observe(s));
    }

    /* project dialogs */
    function closeDialog(dialog) {
        const video = $('video', dialog);
        if (video) video.pause();
        if (!dialog.open) return;
        if (!reduceMotion.matches && window.CSS && CSS.supports('transition-behavior: allow-discrete')) {
            dialog.setAttribute('data-closing', '');
            const done = () => {
                dialog.removeAttribute('data-closing');
                if (dialog.open) dialog.close();
            };
            requestAnimationFrame(() => {
                const anims = dialog.getAnimations({ subtree: true });
                Promise.race([
                    Promise.allSettled(anims.map(a => a.finished)),
                    new Promise(r => setTimeout(r, 500))
                ]).then(done);
            });
        } else {
            dialog.close();
        }
    }

    $$('[data-dialog]').forEach(btn => {
        btn.addEventListener('click', () => {
            const dialog = document.getElementById(btn.dataset.dialog);
            if (!dialog) return;
            dialog.showModal();
            const video = $('video', dialog);
            if (video && !reduceMotion.matches) video.play().catch(() => {});
        });
    });

    $$('dialog.folio-dialog').forEach(dialog => {
        $('.folio-dialog__close', dialog).addEventListener('click', () => closeDialog(dialog));
        dialog.addEventListener('cancel', e => { e.preventDefault(); closeDialog(dialog); });
        dialog.addEventListener('close', () => {
            const video = $('video', dialog);
            if (video) video.pause();
        });
        if (!('closedBy' in HTMLDialogElement.prototype)) {
            dialog.addEventListener('click', e => { if (e.target === dialog) closeDialog(dialog); });
        }
    });

    /* back to top */
    const goTop = $('.ss-go-top');
    if (goTop) {
        const host = $('#page') || document.body;
        if (getComputedStyle(host).position === 'static') host.style.position = 'relative';
        sentinel(host, 'top:900px;', on => goTop.classList.toggle('link-is-visible', on));
    }
})();
