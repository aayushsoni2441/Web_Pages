const currentYearElement = document.getElementById('currentYear');
if (currentYearElement) {
    currentYearElement.textContent = new Date().getFullYear();
}

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ── SCROLL: navbar state + scroll-to-top progress ── */
(function () {
    const nav = document.getElementById('mainNav');
    const btn = document.getElementById('scrollTopBtn');
    const circle = document.getElementById('scrollProgress');
    const circumference = 138;
    let maxScroll = 0;
    let ticking = false;

    function measure() {
        maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
    }

    function update() {
        ticking = false;
        const y = window.scrollY;

        if (nav) nav.classList.toggle('is-scrolled', y > 24);

        if (btn && circle) {
            const progress = maxScroll > 0 ? Math.min(1, y / maxScroll) : 0;
            circle.style.strokeDashoffset = circumference - progress * circumference;
            btn.classList.toggle('visible', y > 300);
        }
    }

    function onScroll() {
        if (ticking) return;
        ticking = true;
        window.requestAnimationFrame(update);
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', function () { measure(); onScroll(); }, { passive: true });
    window.addEventListener('load', function () { measure(); update(); });

    if ('ResizeObserver' in window) new ResizeObserver(measure).observe(document.body);

    if (btn) {
        btn.addEventListener('click', function () {
            window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
        });
    }

    measure();
    update();
})();

const galleryImgs = [
    'assets/images/g1.jpg',
    'assets/images/g2.jpg',
    'assets/images/g3.jpg',
    'assets/images/g4.jpg',
    'assets/images/g5.jpg',
    'assets/images/g6.jpg'
];

/* ── MOBILE MENU ── */
(function () {
    const menu = document.getElementById('mobileMenu');
    const backdrop = document.getElementById('mobileMenuBackdrop');
    const burger = document.getElementById('navBurger');
    const closeBtn = document.getElementById('mobileMenuClose');
    if (!menu || !burger) return;

    const root = document.documentElement;

    function setMenu(open) {
        const wasOpen = menu.classList.contains('open');
        if (open === wasOpen) return;

        menu.classList.toggle('open', open);
        if (backdrop) backdrop.classList.toggle('open', open);
        root.classList.toggle('menu-open', open);
        burger.setAttribute('aria-expanded', open ? 'true' : 'false');
        menu.setAttribute('aria-hidden', open ? 'false' : 'true');

        if (open) {
            if (closeBtn) closeBtn.focus({ preventScroll: true });
        } else if (menu.contains(document.activeElement)) {
            burger.focus({ preventScroll: true });
        }
    }

    window.closeMobileMenu = function () { setMenu(false); };

    burger.addEventListener('click', function () { setMenu(!menu.classList.contains('open')); });
    burger.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            setMenu(!menu.classList.contains('open'));
        }
    });

    if (closeBtn) closeBtn.addEventListener('click', function () { setMenu(false); });
    if (backdrop) backdrop.addEventListener('click', function () { setMenu(false); });
    menu.querySelectorAll('.mobile-menu-btn').forEach(function (b) {
        b.addEventListener('click', function () { setMenu(false); });
    });

    document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape') setMenu(false);
    });

    const desktopMQ = window.matchMedia('(min-width: 901px)');
    desktopMQ.addEventListener('change', function (e) {
        if (e.matches) setMenu(false);
    });

    // Swipe right to dismiss
    let sx = 0, sy = 0;
    menu.addEventListener('touchstart', function (e) {
        sx = e.changedTouches[0].clientX;
        sy = e.changedTouches[0].clientY;
    }, { passive: true });
    menu.addEventListener('touchend', function (e) {
        const dx = e.changedTouches[0].clientX - sx;
        const dy = e.changedTouches[0].clientY - sy;
        if (dx > 70 && Math.abs(dx) > Math.abs(dy) * 1.5) setMenu(false);
    }, { passive: true });
})();

/* ── SMOOTH ANCHOR SCROLL ── */
(function () {
    document.querySelectorAll('a[href^="#"]').forEach(function (a) {
        a.addEventListener('click', function (e) {
            const hash = a.getAttribute('href');
            if (!hash || hash.length < 2) return;
            const target = document.querySelector(hash);
            if (!target) return;

            e.preventDefault();
            if (window.closeMobileMenu) window.closeMobileMenu();

            window.requestAnimationFrame(function () {
                target.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth', block: 'start' });
                try { history.replaceState(null, '', hash); } catch (err) { /* ignore */ }
            });
        });
    });
})();

/* ── ACTIVE SECTION HIGHLIGHT (navbar + drawer) ──
   'contact' is included, and when the page is scrolled to the very bottom Contact is forced active:
   the contact section is the last one, so it can end up never crossing the observer's middle band. */
(function () {
    if (!('IntersectionObserver' in window)) return;

    const links = document.querySelectorAll('.nav-links a, .mobile-menu-link');
    const sections = ['home', 'overview', 'pricing', 'floorplan', 'amenities', 'gallery', 'virtual-tour', 'location', 'contact']
        .map(function (id) { return document.getElementById(id); })
        .filter(Boolean);
    if (!sections.length) return;

    function setActive(id) {
        links.forEach(function (l) {
            const on = l.getAttribute('href') === '#' + id;
            l.classList.toggle('active', on);
            if (on) l.setAttribute('aria-current', 'true'); else l.removeAttribute('aria-current');
        });
    }

    const io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
            if (en.isIntersecting) setActive(en.target.id);
        });
    }, { rootMargin: '-40% 0px -55% 0px' });

    sections.forEach(function (s) { io.observe(s); });

    let bottomTicking = false;
    function checkBottom() {
        bottomTicking = false;
        const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
        if (atBottom) setActive('contact');
    }
    window.addEventListener('scroll', function () {
        if (bottomTicking) return;
        bottomTicking = true;
        window.requestAnimationFrame(checkBottom);
    }, { passive: true });
})();

/* ── HERO SLIDER ──
   The dots fade in last (CSS delay INTRO_MS), so the first slide change waits the same time.
   That way the first dot's progress bar and the first slide change line up. */
(function () {
    const slides = document.querySelectorAll('.hero-slide');
    const dots = document.querySelectorAll('.hero-dot');
    const dotsWrap = document.getElementById('heroSliderDots');
    const lazyImgs = document.querySelectorAll('.hero-slide-img[data-src]');
    if (!slides.length) return;

    const INTRO_MS = 1900;   // keep in sync with .hero-slide-dots animation-delay in style.css
    let current = 0;
    let timer;
    let introTimer;
    let restLoaded = false;

    function loadRest() {
        if (restLoaded) return;
        restLoaded = true;
        lazyImgs.forEach(function (img) {
            img.src = img.dataset.src;
            img.removeAttribute('data-src');
        });
    }

    function whenIdle(fn) {
        if ('requestIdleCallback' in window) window.requestIdleCallback(fn, { timeout: 2000 });
        else setTimeout(fn, 200);
    }

    if (document.readyState === 'complete') whenIdle(loadRest);
    else window.addEventListener('load', function () { whenIdle(loadRest); }, { once: true });

    function setActiveDot(idx) {
        dots.forEach(function (d) {
            d.classList.toggle('active', parseInt(d.dataset.idx, 10) === idx);
        });
    }

    function goTo(idx) {
        loadRest();
        // after the first change the intro delay no longer applies to the dot fill
        if (dotsWrap) dotsWrap.classList.remove('is-intro');
        slides[current].classList.remove('active');
        current = (idx + slides.length) % slides.length;
        slides[current].classList.add('active');
        setActiveDot(current);
    }

    function next() { goTo(current + 1); }

    function startTimer() {
        clearInterval(timer);
        timer = setInterval(next, 5000);
    }

    dots.forEach(function (dot) {
        dot.addEventListener('click', function () {
            clearTimeout(introTimer);
            goTo(parseInt(this.dataset.idx, 10));
            startTimer();
        });
    });

    document.addEventListener('visibilitychange', function () {
        if (document.hidden) {
            clearTimeout(introTimer);
            clearInterval(timer);
        } else if (!dotsWrap || !dotsWrap.classList.contains('is-intro')) {
            startTimer();
        }
    });

    // first auto-advance starts together with the dots' entrance
    introTimer = setTimeout(startTimer, INTRO_MS);
})();

/* ── SCROLL REVEAL ── */
const srObs = new IntersectionObserver(entries => {
    entries.forEach(e => {
        if (e.isIntersecting) {
            e.target.classList.add('visible');
            srObs.unobserve(e.target);
        }
    });
}, { threshold: .08 });
document.querySelectorAll('.sr').forEach(el => srObs.observe(el));

/* ── CURSOR SPOTLIGHT ──
   Hero stat tiles and overview highlight cards: the pointer position is written to
   --mx / --my so the CSS can draw a soft glow and a lit edge that follow the cursor. */
(function () {
    if (!window.matchMedia('(hover: hover)').matches) return;
    document.querySelectorAll('.spot').forEach(function (el) {
        el.addEventListener('pointermove', function (e) {
            const r = el.getBoundingClientRect();
            el.style.setProperty('--mx', (e.clientX - r.left).toFixed(1) + 'px');
            el.style.setProperty('--my', (e.clientY - r.top).toFixed(1) + 'px');
        }, { passive: true });
    });
})();

/* ── FLOOR PLAN TABS: floating pill slides under the active tab ── */
function placeFpThumb() {
    const wrap = document.querySelector('.floorplan-tabs');
    if (!wrap) return;
    const thumb = wrap.querySelector('.fp-tab-thumb');
    const active = wrap.querySelector('.fp-tab.active');
    if (!thumb || !active) return;
    thumb.style.width = active.offsetWidth + 'px';
    thumb.style.transform = 'translateX(' + active.offsetLeft + 'px)';
}

document.querySelectorAll('.fp-tab').forEach(tab => {
    tab.addEventListener('click', function () {
        const activeTab = document.querySelector('.fp-tab.active');
        const activeContent = document.querySelector('.fp-content.active');
        const nextContent = document.getElementById(this.dataset.tab);

        if (activeTab === this || !nextContent) return;

        document.querySelectorAll('.fp-tab').forEach(t => {
            t.classList.remove('active');
            t.setAttribute('aria-selected', 'false');
        });
        this.classList.add('active');
        this.setAttribute('aria-selected', 'true');
        placeFpThumb();

        activeContent.style.opacity = '0';
        activeContent.style.transform = 'translateY(18px) scale(.985)';
        activeContent.style.pointerEvents = 'none';

        setTimeout(() => {
            activeContent.classList.remove('active');
            activeContent.style.opacity = '';
            activeContent.style.transform = '';
            activeContent.style.pointerEvents = '';
            nextContent.classList.add('active');
        }, 300);
    });
});

window.addEventListener('resize', placeFpThumb);
window.addEventListener('load', placeFpThumb);
if (document.fonts && document.fonts.ready) document.fonts.ready.then(placeFpThumb);
placeFpThumb();

/* ── CONNECTIVITY TABS ── */
document.querySelectorAll('.conn-tab-btn').forEach(btn => {
    btn.addEventListener('click', function () {
        const targetId = this.dataset.panel;
        const currentPanel = document.querySelector('.conn-panel.active');
        const nextPanel = document.getElementById(targetId);

        if (!nextPanel || currentPanel === nextPanel) return;

        document.querySelectorAll('.conn-tab-btn').forEach(b => b.classList.remove('active'));
        this.classList.add('active');

        currentPanel.style.opacity = '0';
        currentPanel.style.transform = 'translateY(10px)';

        setTimeout(() => {
            currentPanel.classList.remove('active');
            currentPanel.style.opacity = '';
            currentPanel.style.transform = '';
            nextPanel.classList.add('active');
        }, 260);
    });
});

/* ── GALLERY: cinematic slider (directional slide + parallax + Ken Burns, autoplay progress, thumbs, swipe) ──
   Hidden slides are repositioned instantly whenever the direction changes, so they never sweep across the stage.
   Autoplay only runs while the slider is on screen, the tab is visible and the pointer is not over it. */
(function () {
    const root = document.getElementById('galSlider');
    if (!root) return;
    const stage = root.querySelector('.gs-stage');
    const slides = Array.from(root.querySelectorAll('.gs-slide'));
    const thumbs = Array.from(root.querySelectorAll('.gs-thumb'));
    const cnt = root.querySelector('.gs-count');
    const bar = root.querySelector('.gs-progress i');
    const n = slides.length, DUR = 4800;
    let idx = 0, el = 0, last = 0, raf = null, paused = false, visible = false, sx = 0, down = false, swiped = false;

    // load the remaining images once the page is idle so slides never appear blank
    window.addEventListener('load', function () {
        slides.forEach(function (s) { const im = s.querySelector('img'); if (im) im.loading = 'eager'; });
    });

    // open the lightbox from a slide
    slides.forEach(function (s) {
        s.addEventListener('click', function () {
            const i = +s.dataset.lb;
            openLb(galleryImgs[i], galleryImgs, i);
        });
    });

    function pad(v) { return String(v).padStart(2, '0'); }

    function go(to, dir) {
        to = (to + n) % n;
        if (to === idx) return;
        const forward = dir ? dir > 0 : to > idx;

        // 1) reposition every non-visible slide instantly for the new direction
        root.classList.add('snap');
        root.classList.toggle('back', !forward);
        slides.forEach(function (s) { s.classList.remove('is-prev'); });
        void root.offsetWidth;
        root.classList.remove('snap');

        // 2) animate: current -> previous position, target -> active
        slides[idx].classList.remove('is-active');
        slides[idx].classList.add('is-prev');
        slides[to].classList.add('is-active');

        thumbs.forEach(function (t, i) { t.classList.toggle('active', i === to); });
        const at = thumbs[to];
        if (at && at.parentNode) {
            const w = at.parentNode;
            w.scrollTo({ left: at.offsetLeft - (w.clientWidth - at.clientWidth) / 2, behavior: 'smooth' });
        }
        if (cnt) cnt.innerHTML = '<b>' + pad(to + 1) + '</b><em>/ ' + pad(n) + '</em>';
        idx = to; el = 0;
        if (bar) bar.style.transform = 'scaleX(0)';
    }

    function frame(now) {
        raf = null;
        if (prefersReducedMotion || paused || !visible || document.hidden) return;
        const dt = Math.min(now - last, 100); last = now;
        el += dt;
        if (el >= DUR) go(idx + 1, 1);
        if (bar) bar.style.transform = 'scaleX(' + Math.min(1, el / DUR).toFixed(3) + ')';
        raf = requestAnimationFrame(frame);
    }
    function sync() {
        if (!raf && !prefersReducedMotion && !paused && visible && !document.hidden) {
            last = performance.now();
            raf = requestAnimationFrame(frame);
        }
    }

    root.querySelector('.gs-prev').addEventListener('click', function () { go(idx - 1, -1); });
    root.querySelector('.gs-next').addEventListener('click', function () { go(idx + 1, 1); });
    thumbs.forEach(function (t, i) { t.addEventListener('click', function () { go(i); }); });

    stage.addEventListener('pointerdown', function (e) { down = true; swiped = false; sx = e.clientX; });
    window.addEventListener('pointerup', function (e) {
        if (!down) return;
        down = false;
        const dx = e.clientX - sx;
        if (Math.abs(dx) > 50) { swiped = true; go(idx + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1); }
    });
    window.addEventListener('pointercancel', function () { down = false; });
    // a swipe must not also open the lightbox
    stage.addEventListener('click', function (e) { if (swiped) { e.preventDefault(); e.stopPropagation(); swiped = false; } }, true);

    root.addEventListener('mouseenter', function () { paused = true; });
    root.addEventListener('mouseleave', function () { paused = false; sync(); });
    document.addEventListener('visibilitychange', sync);
    if ('IntersectionObserver' in window) {
        new IntersectionObserver(function (en) { visible = en[0].isIntersecting; sync(); }).observe(root);
    } else { visible = true; sync(); }
})();

/* ── MODAL ── */
function openModal(t) {
    document.getElementById('modalTitle').textContent = t || 'Enquire Now';
    document.getElementById('modalSource').value = t || 'Enquire Now';

    const popupForm = document.getElementById('popupForm');
    if (popupForm && popupForm._initIti) popupForm._initIti();

    document.getElementById('modalOverlay').classList.add('open');
    document.body.style.overflow = 'hidden';
}

function closeModal() {
    document.getElementById('modalOverlay').classList.remove('open');
    document.body.style.overflow = '';
}

function closeModalOutside(e) {
    if (e.target === document.getElementById('modalOverlay')) closeModal();
}

/* ── LIGHTBOX ── */
let lbSrcs = [], lbIdx = 0, lbToken = 0;

function openSingleLb(src) {
    lbSrcs = [src];
    lbIdx = 0;
    _lbOpen();
}

function openLb(src, srcs, idx) {
    lbSrcs = srcs ? [...srcs] : [src];
    lbIdx = idx !== undefined ? idx : 0;
    _lbOpen();
}

function _lbOpen() {
    _lbBuildThumbs();
    document.getElementById('lbImg').src = lbSrcs[lbIdx];
    _lbUpdateUI();
    document.getElementById('lbOverlay').classList.add('open');
    document.body.style.overflow = 'hidden';
}

function _lbBuildThumbs() {
    const wrap = document.getElementById('lbThumbs');
    wrap.innerHTML = '';
    if (lbSrcs.length < 2) return;

    lbSrcs.forEach((src, i) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'lb-thumb';
        b.setAttribute('aria-label', 'Go to image ' + (i + 1));
        b.innerHTML = '<img src="' + src + '" alt="" loading="lazy" decoding="async">';
        b.addEventListener('click', () => lbGo(i));
        wrap.appendChild(b);
    });
}

/* End arrows use aria-disabled (not the disabled attribute) so a tap on them
   never falls through to the overlay behind and closes the lightbox. */
function _lbUpdateUI() {
    const total = lbSrcs.length;
    const multi = total > 1;
    const prev = document.getElementById('lbPrev');
    const next = document.getElementById('lbNext');

    document.getElementById('lbCounter').textContent = multi ? (lbIdx + 1) + ' / ' + total : '';

    prev.style.display = multi ? '' : 'none';
    next.style.display = multi ? '' : 'none';
    prev.setAttribute('aria-disabled', lbIdx === 0 ? 'true' : 'false');
    next.setAttribute('aria-disabled', lbIdx === total - 1 ? 'true' : 'false');

    document.querySelectorAll('.lb-thumb').forEach((t, i) => {
        const on = i === lbIdx;
        t.classList.toggle('active', on);
        if (on) t.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
    });
}

function _lbSwap(dir) {
    const img = document.getElementById('lbImg');
    const token = ++lbToken;

    img.classList.remove('in-next', 'in-prev');
    img.classList.add(dir > 0 ? 'out-next' : 'out-prev');

    setTimeout(() => {
        if (token !== lbToken) return;
        const src = lbSrcs[lbIdx];
        const pre = new Image();
        const show = () => {
            if (token !== lbToken) return;
            img.src = src;
            img.classList.remove('out-next', 'out-prev');
            img.classList.add(dir > 0 ? 'in-next' : 'in-prev');
            void img.offsetWidth;
            img.classList.remove('in-next', 'in-prev');
        };
        pre.onload = show;
        pre.onerror = show;
        pre.src = src;
    }, 200);
}

function lbGo(i) {
    if (i < 0 || i >= lbSrcs.length || i === lbIdx) return;
    const dir = i > lbIdx ? 1 : -1;
    lbIdx = i;
    _lbUpdateUI();
    _lbSwap(dir);
}

/* Small "rubber-band" nudge on the first / last image */
function _lbBump(dir) {
    if (lbSrcs.length < 2) return;
    const img = document.getElementById('lbImg');
    const cls = dir > 0 ? 'bump-next' : 'bump-prev';
    img.classList.remove('bump-next', 'bump-prev');
    void img.offsetWidth;
    img.classList.add(cls);
    setTimeout(() => img.classList.remove(cls), 360);
}

/* No wrap-around: stays on the first / last image and nudges instead */
function lbStep(dir) {
    const target = lbIdx + dir;
    if (target < 0 || target >= lbSrcs.length) {
        _lbBump(dir);
        return;
    }
    lbGo(target);
}

function closeLb() {
    lbToken++;
    document.getElementById('lbOverlay').classList.remove('open');
    document.body.style.overflow = '';
}

function lbClickOutside(e) {
    if (!e.target.closest('.lb-img, .lb-arrow, .lb-thumbs, .lb-close-btn, .lb-counter')) closeLb();
}

/* Swipe left / right on touch devices */
(function () {
    const overlay = document.getElementById('lbOverlay');
    let startX = 0, startY = 0;

    overlay.addEventListener('touchstart', e => {
        startX = e.changedTouches[0].clientX;
        startY = e.changedTouches[0].clientY;
    }, { passive: true });

    overlay.addEventListener('touchend', e => {
        const dx = e.changedTouches[0].clientX - startX;
        const dy = e.changedTouches[0].clientY - startY;
        if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) lbStep(dx < 0 ? 1 : -1);
    }, { passive: true });
})();

/* ── KEYBOARD ── */
document.addEventListener('keydown', e => {
    if (e.key === 'Escape') { closeModal(); closeLb(); }
    if (document.getElementById('lbOverlay').classList.contains('open')) {
        if (e.key === 'ArrowLeft') lbStep(-1);
        if (e.key === 'ArrowRight') lbStep(1);
    }
});

/* ── FORM VALIDATION ── */

const patterns = {
    name: /^[a-zA-Z\s]{3,}$/,
    email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/
};

function validateField(input, type, iti = null) {
    const wrapper = input.closest('.input-wrapper');
    if (!wrapper) return false;

    const val = input.value.trim();

    if (val === '') {
        setFieldState(wrapper, 'error');
        return false;
    }

    let isValid;
    if (type === 'phone') {
        isValid = iti ? iti.isValidNumber() : /^\d{7,15}$/.test(val);
    } else {
        isValid = patterns[type].test(val);
    }

    setFieldState(wrapper, isValid ? 'success' : 'error');
    return isValid;
}

function setFieldState(wrapper, state) {
    wrapper.classList.remove('error', 'success');
    if (state) wrapper.classList.add(state);
}

function initITI(phoneInput) {
    if (!phoneInput || !window.intlTelInput) return null;
    return window.intlTelInput(phoneInput, {
        initialCountry: 'in',
        separateDialCode: true,
        loadUtils: () => import('https://cdn.jsdelivr.net/npm/intl-tel-input@25.11.3/build/js/utils.js')
    });
}

/**
 * @param {boolean} lazyPhone - when true, the phone widget is created on first
 *   use instead of at page load (used for the hidden popup form).
 */
function setupFormValidation(formId, nameId, phoneId, emailId, lazyPhone = false) {
    const form = document.getElementById(formId);
    if (!form) return;

    const nameInput = document.getElementById(nameId);
    const phoneInput = document.getElementById(phoneId);
    const emailInput = document.getElementById(emailId);

    if (!nameInput || !phoneInput || !emailInput) return;

    let iti = null;
    const ensureIti = () => (iti || (iti = initITI(phoneInput)));
    form._initIti = ensureIti;
    if (!lazyPhone) ensureIti();

    nameInput.addEventListener('input', e => {
        e.target.value = e.target.value.replace(/[^a-zA-Z\s]/g, '');
        if (nameInput.value.length > 0) {
            validateField(nameInput, 'name');
        } else {
            setFieldState(nameInput.closest('.input-wrapper'), null);
        }
    });

    phoneInput.addEventListener('input', e => {
        e.target.value = e.target.value.replace(/\D/g, '');
        if (e.target.value.length > 10) e.target.value = e.target.value.slice(0, 10);
        if (phoneInput.value.length > 0) {
            validateField(phoneInput, 'phone', ensureIti());
        } else {
            setFieldState(phoneInput.closest('.input-wrapper'), null);
        }
    });

    emailInput.addEventListener('input', () => {
        if (emailInput.value.length > 0) {
            validateField(emailInput, 'email');
        } else {
            setFieldState(emailInput.closest('.input-wrapper'), null);
        }
    });

    nameInput.addEventListener('blur', () => { if (nameInput.value.trim()) validateField(nameInput, 'name'); });
    phoneInput.addEventListener('blur', () => { if (phoneInput.value.trim()) validateField(phoneInput, 'phone', ensureIti()); });
    emailInput.addEventListener('blur', () => { if (emailInput.value.trim()) validateField(emailInput, 'email'); });

    form.addEventListener('submit', function (e) {
        e.preventDefault();

        const itiInstance = ensureIti();
        const nameOk = validateField(nameInput, 'name');
        const phoneOk = validateField(phoneInput, 'phone', itiInstance);
        const emailOk = validateField(emailInput, 'email');

        if (nameOk && phoneOk && emailOk) {
            const sb = form.querySelector('button[type="submit"]');
            if (sb) {
                sb.disabled = true;
                const sp = sb.querySelector('span.btn-text');
                if (sp) sp.textContent = 'Submitting...';
                const ic = sb.querySelector('i.btn-icon');
                if (ic) { ic.className = 'fas fa-spinner fa-spin btn-icon'; }
            }

            if (itiInstance) {
                const hidden = document.createElement('input');
                hidden.type = 'hidden';
                hidden.name = phoneInput.getAttribute('name');
                hidden.value = itiInstance.getNumber();
                phoneInput.removeAttribute('name');
                form.appendChild(hidden);
            }

            form.submit();
        } else {
            const firstError = form.querySelector('.input-wrapper.error');
            if (firstError) {
                firstError.scrollIntoView({ behavior: 'smooth', block: 'center' });
                const inp = firstError.querySelector('input');
                if (inp) inp.focus();
            }
        }
    });
}

// Hero/contact form is visible straight away, so its phone widget is created now.
// The popup form is hidden until opened, so its widget waits (see openModal).
document.addEventListener('DOMContentLoaded', () => {
    setupFormValidation('heroForm', 'heroName', 'heroPhone', 'heroEmail');
    setupFormValidation('popupForm', 'popupName', 'popupPhone', 'popupEmail', true);
});

/* ── WELCOME POPUP ── */
setTimeout(() => {
    if (!sessionStorage.getItem('popupShown')) {
        openModal('Welcome - Godrej Bandra Bay');
        sessionStorage.setItem('popupShown', 'true');
    }
}, 10000);

// ===== VIRTUAL TOUR =====
function openVirtualTour() {
    openModal('Virtual Tour');
}
