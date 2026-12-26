/* ===== Shahrukhz Residences by Danube — script.js ===== */
const currentYearElement = document.getElementById('currentYear');
if (currentYearElement) currentYearElement.textContent = new Date().getFullYear();

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

/* ── SCROLL: navbar state + scroll-to-top progress ── */
(function () {
    const nav = document.getElementById('mainNav');
    const btn = document.getElementById('scrollTopBtn');
    const circle = document.getElementById('scrollProgress');
    const circumference = 138;
    let maxScroll = 0, ticking = false;

    function measure() { maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight); }
    function update() {
        ticking = false;
        const y = window.scrollY;
        if (nav) nav.classList.toggle('is-scrolled', y > 60);
        if (btn && circle) {
            const progress = maxScroll > 0 ? Math.min(1, y / maxScroll) : 0;
            circle.style.strokeDashoffset = circumference - progress * circumference;
            btn.classList.toggle('visible', y > 300);
        }
    }
    function onScroll() { if (ticking) return; ticking = true; window.requestAnimationFrame(update); }

    let resizeTimer;
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', function () { clearTimeout(resizeTimer); resizeTimer = setTimeout(function () { measure(); onScroll(); }, 120); }, { passive: true });
    window.addEventListener('load', function () { measure(); update(); });
    if ('ResizeObserver' in window) new ResizeObserver(measure).observe(document.body);
    if (btn) btn.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' }); });
    measure(); update();
})();

/* ── MOBILE MENU ── */
(function () {
    const menu = document.getElementById('mobileMenu');
    const backdrop = document.getElementById('mobileMenuBackdrop');
    const burger = document.getElementById('navBurger');
    if (!menu || !burger) return;
    const root = document.documentElement;

    function setMenu(open) {
        if (open === menu.classList.contains('open')) return;
        menu.classList.toggle('open', open);
        if (backdrop) backdrop.classList.toggle('open', open);
        root.classList.toggle('menu-open', open);
        burger.setAttribute('aria-expanded', open ? 'true' : 'false');
        menu.setAttribute('aria-hidden', open ? 'false' : 'true');
        const nav = document.getElementById('mainNav');
        if (nav) nav.classList.toggle('menu-forced-solid', open);
    }
    window.closeMobileMenu = function () { setMenu(false); };

    burger.addEventListener('click', function () { setMenu(!menu.classList.contains('open')); });
    burger.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setMenu(!menu.classList.contains('open')); }
    });
    if (backdrop) backdrop.addEventListener('click', function () { setMenu(false); });
    menu.querySelectorAll('.mobile-menu-link').forEach(function (b) { b.addEventListener('click', function () { setMenu(false); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });
    window.matchMedia('(min-width: 1101px)').addEventListener('change', function (e) { if (e.matches) setMenu(false); });

    let sx = 0, sy = 0;
    menu.addEventListener('touchstart', function (e) { sx = e.changedTouches[0].clientX; sy = e.changedTouches[0].clientY; }, { passive: true });
    menu.addEventListener('touchend', function (e) {
        const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy;
        if (dx > 70 && Math.abs(dx) > Math.abs(dy) * 1.5) setMenu(false);
    }, { passive: true });
})();

/* ── SMOOTH ANCHOR SCROLL ── */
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

/* ── ACTIVE SECTION HIGHLIGHT ── */
(function () {
    if (!('IntersectionObserver' in window)) return;
    const links = document.querySelectorAll('.nav-links a, .mobile-menu-link');
    const sections = ['home', 'about', 'why', 'explore', 'amenities', 'gallery', 'location', 'faq', 'contact']
        .map(function (id) { return document.getElementById(id); }).filter(Boolean);
    function setActive(id) {
        links.forEach(function (l) {
            const on = l.getAttribute('href') === '#' + id;
            l.classList.toggle('active', on);
            if (on) l.setAttribute('aria-current', 'true'); else l.removeAttribute('aria-current');
        });
    }
    const io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) { if (en.isIntersecting) setActive(en.target.id); });
    }, { rootMargin: '-40% 0px -55% 0px' });
    sections.forEach(function (s) { io.observe(s); });
})();

/* ── SCROLL REVEAL ── */
const srObs = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('visible'); srObs.unobserve(e.target); } });
}, { threshold: .08 });
document.querySelectorAll('.sr').forEach(el => srObs.observe(el));

/* ── EXPLORE: full-screen, scroll-triggered steps (name only) ──
   Scroll position only decides WHICH slide should be showing. Slides change one at a time, each with
   a fixed-duration eased hop and a short hold, so every image is shown with consistent timing.
   Extra "hold" scroll distance is added before the first and after the last image, so those two images
   stay pinned on screen and are fully seen before the page moves to the previous / next section. */
(function () {
    const sec = document.getElementById('explore');
    const media = document.getElementById('hxMedia');
    if (!sec || !media) return;
    if (prefersReducedMotion) { sec.classList.add('hx-native'); return; }

    /* ===== TIMING & SPEED SETTINGS (edit these) ===== */
    const HOP_MS = 1000; // duration of one image change (higher = slower, calmer)
    const FAST_MS = 650;  // duration per change when the user scrolled several images ahead
    const HOLD_MS = 220;  // pause on each image while catching up
    const STEP_VH = 0.9;  // scroll distance per image, in screen heights
    const TRIGGER = 0.4;  // how far into a step the scroll must be before the next image starts
    const PAD_START = 0.5;  // extra pinned scroll (screen heights) on the FIRST image before it moves on
    const PAD_END = 0.8;  // extra pinned scroll (screen heights) on the LAST image before the page moves on
    /* ================================================= */

    const slides = Array.from(media.querySelectorAll('.hx-slide'));
    const imgs = slides.map(function (s) { return s.querySelector('img'); });
    const copies = Array.from(sec.querySelectorAll('.hx-copy'));
    const n = slides.length;
    const dotsWrap = document.getElementById('hxDots');
    const easeIO = function (t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
    const easeSlide = function (t) { return t * t * (3 - 2 * t); };
    const keys = slides.map(function () { return ''; });

    const dots = slides.map(function (s, i) {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'hx-dot';
        b.setAttribute('aria-label', 'Show ' + (copies[i] ? copies[i].textContent.trim() : 'step ' + (i + 1)));
        b.addEventListener('click', function () { jump(i); });
        if (dotsWrap) dotsWrap.appendChild(b);
        return b;
    });

    let vh = window.innerHeight, lastW = window.innerWidth, step = 0, padStart = 0, padEnd = 0;
    let cur = 0;
    let from = 0, dest = 0;
    let target = 0;
    let t0 = 0, dur = HOP_MS, raf = null, active = -1, inited = false;

    function render(pos) {
        for (let i = 0; i < n; i++) {
            const enter = i === 0 ? 1 : clamp(pos - (i - 1), 0, 1);
            const cover = i === n - 1 ? 0 : clamp(pos - i, 0, 1);
            const e = easeSlide(enter), c = easeSlide(cover);
            const y = ((1 - e) * 100).toFixed(2);
            const sc = (1 - 0.06 * c).toFixed(3);
            const py = ((1 - e) * -5 + c * 5).toFixed(2);
            const d = (0.5 * c).toFixed(2);
            const vis = ((i > 0 && enter === 0) || cover === 1) ? 'hidden' : 'visible';
            const key = y + '|' + sc + '|' + py + '|' + d + '|' + vis;
            if (keys[i] === key) continue;
            keys[i] = key;
            const s = slides[i];
            s.style.transform = 'translate3d(0,' + y + '%,0) scale(' + sc + ')';
            imgs[i].style.transform = 'translate3d(0,' + py + '%,0)';
            s.style.setProperty('--d', d);
            s.style.visibility = vis;
        }
        const best = clamp(Math.round(pos), 0, n - 1);
        if (best !== active) {
            active = best;
            copies.forEach(function (c, i) {
                c.classList.toggle('is-active', i === best);
                c.classList.toggle('is-past', i < best);
            });
            dots.forEach(function (d, i) { d.classList.toggle('on', i === best); d.classList.toggle('past', i < best); });
        }
    }

    function neighbour(dir) { return dir > 0 ? Math.floor(cur + 1e-6) + 1 : Math.ceil(cur - 1e-6) - 1; }

    function startHop(dir, delay) {
        dest = clamp(neighbour(dir), 0, n - 1);
        from = cur;
        const dist = Math.abs(dest - from);
        if (dist < 0.001) { cur = dest; return false; }
        const behind = Math.abs(target - dest) >= 1;
        const base = behind ? FAST_MS : HOP_MS;
        dur = Math.max(280, base * dist);
        t0 = performance.now() + (delay || 0);
        return true;
    }

    function tick(now) {
        raf = null;
        const p = clamp((now - t0) / dur, 0, 1);
        cur = p >= 1 ? dest : from + (dest - from) * easeIO(p);
        render(cur);
        if (p < 1) { raf = requestAnimationFrame(tick); return; }
        if (cur !== target) {
            if (startHop(target > cur ? 1 : -1, HOLD_MS)) raf = requestAnimationFrame(tick);
        }
    }

    function setTarget(i) {
        i = clamp(i, 0, n - 1);
        if (i === target) return;
        target = i;
        if (!raf) {
            if (startHop(target > cur ? 1 : -1, 0)) raf = requestAnimationFrame(tick);
            return;
        }
        const movingUp = dest > from;
        const wantUp = target > cur;
        if (wantUp !== movingUp && target !== dest) {
            startHop(wantUp ? 1 : -1, 0);
        }
    }

    // scroll progress in "step" units, measured AFTER the start hold distance
    function progress() {
        const top = sec.getBoundingClientRect().top;
        return step > 0 ? clamp((-top - padStart) / step, 0, n - 1) : 0;
    }

    function readTarget() { setTarget(Math.floor(progress() + TRIGGER)); }

    function measure() {
        vh = window.innerHeight; lastW = window.innerWidth;
        step = vh * STEP_VH;
        padStart = vh * PAD_START;
        padEnd = vh * PAD_END;
        sec.style.height = Math.round(vh + padStart + step * (n - 1) + padEnd) + 'px';
        if (!inited) {
            const i = clamp(Math.floor(progress() + TRIGGER), 0, n - 1);
            cur = from = dest = target = i;
            render(cur);
            inited = true;
        } else {
            readTarget();
        }
    }

    function jump(i) {
        const y = sec.getBoundingClientRect().top + window.scrollY + padStart + i * step;
        window.scrollTo({ top: y, behavior: 'smooth' });
    }

    window.addEventListener('scroll', readTarget, { passive: true });
    let rt;
    window.addEventListener('resize', function () {
        clearTimeout(rt);
        rt = setTimeout(function () {
            if (window.innerWidth !== lastW || Math.abs(window.innerHeight - vh) > 150) measure();
        }, 120);
    });
    window.addEventListener('load', measure);
    measure();
})();

/* ── AMENITIES: landscape sliding carousel (drag, swipe, arrows, keys, autoplay) ──
   Centre card is full size, neighbours peek in at the sides. Only the title shows while sliding;
   the description appears on hover (desktop) or tap (touch) of the centre card. */
(function () {
    const root = document.getElementById('amCf');
    if (!root) return;
    const stage = root.querySelector('.cf-stage');
    const cards = Array.from(root.querySelectorAll('.cf-card'));
    const dotsWrap = root.querySelector('.cf-dots');
    const n = cards.length;
    let idx = 0, paused = false, visible = true, sx = 0, down = false, swiped = false, moveTimer = null;

    const dots = cards.map(function () { const d = document.createElement('i'); dotsWrap.appendChild(d); return d; });

    function offsetOf(i) {
        let o = i - idx;
        if (o > n / 2) o -= n;
        if (o < -n / 2) o += n;
        return o;
    }

    function layout() {
        const w = cards[0].offsetWidth;
        const gap = window.innerWidth < 640 ? 12 : 28;
        cards.forEach(function (c, i) {
            const o = offsetOf(i), a = Math.abs(o);
            const wrapped = c._o !== undefined && Math.abs(o - c._o) > 2;
            const opacity = a === 0 ? 1 : (a === 1 ? 0.75 : 0);
            const tf = 'translate3d(calc(-50% + ' + (o * (w + gap)).toFixed(1) + 'px),0,0) scale(' + (a === 0 ? 1 : 0.88) + ')';

            if (wrapped) {
                // jump to the other side while invisible
                c.style.transition = 'none';
                c.style.opacity = 0;
                c.style.transform = tf;
                void c.offsetWidth;
                c.style.transition = '';
                c.style.opacity = opacity;
            } else {
                c.style.transform = tf;
                c.style.opacity = opacity;
            }
            c._o = o;
            c.style.zIndex = 10 - a;
            c.style.pointerEvents = a > 1 ? 'none' : '';
            c.classList.toggle('far', a > 1);
            c.style.setProperty('--dim', a === 0 ? 0 : 0.35);
            c.classList.toggle('is-active', o === 0);
            c.setAttribute('aria-hidden', o === 0 ? 'false' : 'true');
        });
        dots.forEach(function (d, i) { d.classList.toggle('on', i === idx); });
    }
    function go(i) {
        idx = (i + n) % n;
        // hide any description while the cards are sliding
        root.classList.add('moving');
        cards.forEach(function (c) { c.classList.remove('show-desc'); });
        clearTimeout(moveTimer);
        moveTimer = setTimeout(function () { root.classList.remove('moving'); }, 700);
        layout();
    }

    root.querySelector('.cf-prev').addEventListener('click', function () { go(idx - 1); });
    root.querySelector('.cf-next').addEventListener('click', function () { go(idx + 1); });
    cards.forEach(function (c, i) {
        c.addEventListener('click', function () {
            if (swiped) return;
            if (i !== idx) go(i);
            else c.classList.toggle('show-desc');           // tap on touch devices
        });
    });
    root.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowLeft') go(idx - 1);
        if (e.key === 'ArrowRight') go(idx + 1);
    });

    stage.addEventListener('pointerdown', function (e) { down = true; swiped = false; sx = e.clientX; });
    window.addEventListener('pointerup', function (e) {
        if (!down) return;
        down = false;
        const dx = e.clientX - sx;
        if (Math.abs(dx) > 50) { swiped = true; go(idx + (dx < 0 ? 1 : -1)); setTimeout(function () { swiped = false; }, 80); }
    });
    window.addEventListener('pointercancel', function () { down = false; });

    root.addEventListener('mouseenter', function () { paused = true; });
    root.addEventListener('mouseleave', function () { paused = false; });
    root.addEventListener('focusin', function () { paused = true; });
    root.addEventListener('focusout', function () { paused = false; });
    if ('IntersectionObserver' in window) new IntersectionObserver(function (en) { visible = en[0].isIntersecting; }).observe(root);
    if (!prefersReducedMotion) setInterval(function () { if (!paused && visible && !document.hidden) go(idx + 1); }, 4200);

    let rt;
    window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(layout, 100); });
    window.addEventListener('load', layout);
    layout();
})();

/* ── GALLERY: cinematic slider — directional slide + parallax + Ken Burns (autoplay progress, thumbs, swipe) ──
   Hidden slides are repositioned instantly whenever the direction changes, so they never sweep across the stage.
   The autoplay loop only runs while the slider is on screen, the tab is visible and the pointer is not over it. */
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
    stage.addEventListener('click', function (e) { if (swiped) { e.preventDefault(); e.stopPropagation(); swiped = false; } }, true);

    root.addEventListener('mouseenter', function () { paused = true; });
    root.addEventListener('mouseleave', function () { paused = false; sync(); });
    document.addEventListener('visibilitychange', sync);
    if ('IntersectionObserver' in window) {
        new IntersectionObserver(function (en) { visible = en[0].isIntersecting; sync(); }).observe(root);
    } else { visible = true; sync(); }
})();

/* ── CONNECTIVITY TABS ── */
document.querySelectorAll('.conn-tab-btn').forEach(btn => {
    btn.addEventListener('click', function () {
        const current = document.querySelector('.conn-panel.active');
        const next = document.getElementById(this.dataset.panel);
        if (!next || current === next) return;
        document.querySelectorAll('.conn-tab-btn').forEach(b => b.classList.remove('active'));
        this.classList.add('active');
        current.style.opacity = '0';
        current.style.transform = 'translateY(10px)';
        setTimeout(() => {
            current.classList.remove('active');
            current.style.opacity = '';
            current.style.transform = '';
            next.classList.add('active');
        }, 260);
    });
});

/* ── FAQ ACCORDION (one open at a time) ── */
(function () {
    const items = document.querySelectorAll('.faq-item');
    if (!items.length) return;
    function closeItem(item) { const a = item.querySelector('.faq-a'); item.classList.remove('open'); if (a) a.style.maxHeight = '0px'; }
    function openItem(item) { const a = item.querySelector('.faq-a'); item.classList.add('open'); if (a) a.style.maxHeight = a.scrollHeight + 'px'; }
    items.forEach(item => {
        const q = item.querySelector('.faq-q');
        if (!q) return;
        q.setAttribute('aria-expanded', 'false');
        q.addEventListener('click', () => {
            const isOpen = item.classList.contains('open');
            items.forEach(i => { closeItem(i); i.querySelector('.faq-q').setAttribute('aria-expanded', 'false'); });
            if (!isOpen) { openItem(item); q.setAttribute('aria-expanded', 'true'); }
        });
    });
    let t;
    window.addEventListener('resize', () => {
        clearTimeout(t);
        t = setTimeout(() => {
            const p = document.querySelector('.faq-item.open .faq-a');
            if (p) p.style.maxHeight = p.scrollHeight + 'px';
        }, 120);
    });
})();

/* ── OVERLAYS (enquiry modal + all-amenities popup) ── */
function anyOverlayOpen() {
    return ['modalOverlay', 'amOverlay', 'lbOverlay'].some(id => {
        const el = document.getElementById(id);
        return el && el.classList.contains('open');
    });
}
function closeOverlay(id) {
    const el = document.getElementById(id);
    if (el) el.classList.remove('open');
    if (!anyOverlayOpen()) document.body.style.overflow = '';
}
function closeOverlayOutside(e, id) { if (e.target === document.getElementById(id)) closeOverlay(id); }

function openModal(t) {
    document.getElementById('modalTitle').textContent = t || 'Enquire Now';
    const popupForm = document.getElementById('popupForm');
    const src = popupForm.querySelector('[name="source"]');
    if (src) src.value = t || 'Enquire Now';
    if (popupForm._initIti) popupForm._initIti();
    document.getElementById('modalOverlay').classList.add('open');
    document.body.style.overflow = 'hidden';
}
function closeModal() { closeOverlay('modalOverlay'); }

/* Popup form re-uses the contact form fields (same fields, unique ids) */
(function () {
    const src = document.getElementById('contactForm');
    const popup = document.getElementById('popupForm');
    if (!src || !popup) return;
    popup.innerHTML = src.innerHTML.replace(/\b(id|for)="(\w+)"/g, '$1="p$2"');
})();

/* ── ALL AMENITIES POPUP ── */
const AMENITIES = ['Aqua Lounge', 'Aquatic Gym', 'Badminton Court', 'Basketball', 'BBQ Area', 'Business Center', 'Cabana Seating', 'Cigar Lounge', 'Club House', 'Cricket', 'Cricket Court', 'Cryo Therapy', 'Drone Docking Station', 'Golf Simulator', 'Health Club', 'Ice Bath', 'Indoor Games', 'Indoor Gym', 'Infinity Pool', 'Kids Day Care', 'Kids Play Area', 'Kids Pool', 'Kids Splash Pool', 'Kids Wall Climbing', 'Mini Basketball', 'Padel Tennis', 'Party Hall', 'Pool', 'Prayer Hall', 'Running Track', 'Serenity Pool', 'Snooker', 'SPA', 'Tennis Court', 'Trampoline Area', 'Water Feature', 'Water Sunken Seating'];
const AMENITY_ICONS = [[/kids|day care/i, 'child'], [/pool|aqua lounge/i, 'water-ladder'], [/ice|cryo/i, 'snowflake'], [/golf/i, 'golf-ball-tee'], [/party/i, 'champagne-glasses'], [/club house/i, 'house-flag'], [/water feature/i, 'droplet'], [/gym|health/i, 'dumbbell'], [/basketball/i, 'basketball'], [/cricket/i, 'baseball-bat-ball'], [/court|tennis|padel|badminton/i, 'table-tennis-paddle-ball'], [/track|running/i, 'person-running'], [/bbq/i, 'fire'], [/business/i, 'briefcase'], [/prayer/i, 'mosque'], [/spa/i, 'spa'], [/drone/i, 'plane'], [/seating|cabana|lounge|cigar/i, 'couch'], [/games|snooker|trampoline/i, 'dice']];

(function () {
    const grid = document.getElementById('amGrid');
    if (!grid) return;
    grid.innerHTML = AMENITIES.map(name => {
        const hit = AMENITY_ICONS.find(r => r[0].test(name));
        return '<div class="am-item"><i class="fa-solid fa-' + (hit ? hit[1] : 'star') + '" aria-hidden="true"></i><span>' + name + '</span></div>';
    }).join('');
})();

function openAmenities() {
    document.getElementById('amOverlay').classList.add('open');
    document.body.style.overflow = 'hidden';
}

/* ── LIGHTBOX (gallery) ── */
const galleryImgs = [
    'assets/images/gallery/gallery-img-1.jpg',
    'assets/images/gallery/gallery-img-2.jpg',
    'assets/images/gallery/gallery-img-3.jpg',
    'assets/images/gallery/gallery-img-4.jpg',
    'assets/images/gallery/gallery-img-5.jpg'
];
document.querySelectorAll('[data-lb]').forEach(b => {
    b.addEventListener('click', () => { const i = +b.dataset.lb; openLb(galleryImgs[i], galleryImgs, i); });
});

let lbSrcs = [], lbIdx = 0, lbToken = 0;

function openLb(src, srcs, idx) {
    lbSrcs = srcs && srcs.length ? [...srcs] : [src];
    lbIdx = idx !== undefined ? idx : 0;
    lbToken++;
    const overlay = document.getElementById('lbOverlay');
    const img = document.getElementById('lbImg');
    img.classList.remove('out-next', 'out-prev', 'in-next', 'in-prev');
    img.src = lbSrcs[lbIdx];
    overlay.classList.toggle('lb-single', lbSrcs.length < 2);
    _lbBuildThumbs(); _lbUpdateUI(); _lbPreload();
    overlay.classList.add('open');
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

function _lbUpdateUI() {
    const total = lbSrcs.length;
    document.getElementById('lbCounter').textContent = total > 1 ? (lbIdx + 1) + ' / ' + total : '';
    document.getElementById('lbPrev').disabled = lbIdx === 0;
    document.getElementById('lbNext').disabled = lbIdx === total - 1;
    document.querySelectorAll('.lb-thumb').forEach((t, i) => {
        const on = i === lbIdx;
        t.classList.toggle('active', on);
        if (on) t.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
    });
}

function _lbPreload() {
    [lbIdx - 1, lbIdx + 1].forEach(i => { if (i >= 0 && i < lbSrcs.length) new Image().src = lbSrcs[i]; });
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
        pre.onload = show; pre.onerror = show; pre.src = src;
    }, 200);
}

function lbGo(i) {
    if (i < 0 || i >= lbSrcs.length || i === lbIdx) return;
    const dir = i > lbIdx ? 1 : -1;
    lbIdx = i; _lbUpdateUI(); _lbPreload(); _lbSwap(dir);
}
function lbStep(dir) { lbGo(lbIdx + dir); }

function closeLb() {
    lbToken++;
    document.getElementById('lbOverlay').classList.remove('open');
    if (!anyOverlayOpen()) document.body.style.overflow = '';
}
function lbClickOutside(e) {
    if (!e.target.closest('.lb-img, .lb-arrow, .lb-thumbs, .lb-close-btn, .lb-counter')) closeLb();
}

(function () {
    const overlay = document.getElementById('lbOverlay');
    if (!overlay) return;
    let sx = 0, sy = 0;
    overlay.addEventListener('touchstart', e => { sx = e.changedTouches[0].clientX; sy = e.changedTouches[0].clientY; }, { passive: true });
    overlay.addEventListener('touchend', e => {
        if (lbSrcs.length < 2) return;
        const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy;
        if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) lbStep(dx < 0 ? 1 : -1);
    }, { passive: true });
})();

document.addEventListener('keydown', e => {
    if (e.key === 'Escape') { closeOverlay('modalOverlay'); closeOverlay('amOverlay'); closeLb(); }
    if (document.getElementById('lbOverlay').classList.contains('open')) {
        if (e.key === 'ArrowLeft') lbStep(-1);
        if (e.key === 'ArrowRight') lbStep(1);
    }
});

/* ── FORM VALIDATION ── */
const patterns = { name: /^[a-zA-Z\s]{3,}$/, email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/ };

function setFieldState(wrapper, state) {
    wrapper.classList.remove('error', 'success');
    if (state) wrapper.classList.add(state);
}

function validateField(input, type, iti = null) {
    const wrapper = input.closest('.input-wrapper');
    if (!wrapper) return false;
    const val = input.value.trim();
    if (val === '') { setFieldState(wrapper, 'error'); return false; }
    const isValid = type === 'phone' ? (iti ? iti.isValidNumber() : /^\d{7,15}$/.test(val)) : patterns[type].test(val);
    setFieldState(wrapper, isValid ? 'success' : 'error');
    return isValid;
}

function initITI(phoneInput) {
    if (!phoneInput || !window.intlTelInput) return null;
    return window.intlTelInput(phoneInput, {
        initialCountry: 'ae',
        separateDialCode: true,
        loadUtils: () => import('https://cdn.jsdelivr.net/npm/intl-tel-input@25.11.3/build/js/utils.js')
    });
}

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
        if (nameInput.value.length > 0) validateField(nameInput, 'name');
        else setFieldState(nameInput.closest('.input-wrapper'), null);
    });
    phoneInput.addEventListener('input', e => {
        e.target.value = e.target.value.replace(/\D/g, '');
        if (e.target.value.length > 10) e.target.value = e.target.value.slice(0, 10);
        if (phoneInput.value.length > 0) validateField(phoneInput, 'phone', ensureIti());
        else setFieldState(phoneInput.closest('.input-wrapper'), null);
    });
    emailInput.addEventListener('input', () => {
        if (emailInput.value.length > 0) validateField(emailInput, 'email');
        else setFieldState(emailInput.closest('.input-wrapper'), null);
    });
    nameInput.addEventListener('blur', () => { if (nameInput.value.trim()) validateField(nameInput, 'name'); });
    phoneInput.addEventListener('blur', () => { if (phoneInput.value.trim()) validateField(phoneInput, 'phone', ensureIti()); });
    emailInput.addEventListener('blur', () => { if (emailInput.value.trim()) validateField(emailInput, 'email'); });

    // Required selects: budget, unit type, purchase timeline
    form.querySelectorAll('select').forEach(s => {
        s.addEventListener('change', () => setFieldState(s.closest('.input-wrapper'), s.value ? 'success' : 'error'));
    });

    form.addEventListener('submit', function (e) {
        e.preventDefault();
        const itiInstance = ensureIti();
        const nameOk = validateField(nameInput, 'name');
        const phoneOk = validateField(phoneInput, 'phone', itiInstance);
        const emailOk = validateField(emailInput, 'email');
        let selectsOk = true;
        form.querySelectorAll('select').forEach(s => {
            const ok = !!s.value;
            setFieldState(s.closest('.input-wrapper'), ok ? 'success' : 'error');
            if (!ok) selectsOk = false;
        });

        if (nameOk && phoneOk && emailOk && selectsOk) {
            const sb = form.querySelector('button[type="submit"]');
            if (sb) {
                sb.disabled = true;
                const sp = sb.querySelector('span.btn-text');
                if (sp) sp.textContent = 'Submitting...';
                const ic = sb.querySelector('i.btn-icon');
                if (ic) ic.className = 'fas fa-spinner fa-spin btn-icon';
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
                const inp = firstError.querySelector('input, select');
                if (inp) inp.focus();
            }
        }
    });
}

document.addEventListener('DOMContentLoaded', () => {
    setupFormValidation('contactForm', 'cName', 'cPhone', 'cEmail');
    setupFormValidation('popupForm', 'pcName', 'pcPhone', 'pcEmail', true);
});

/* ── WELCOME POPUP ── */
setTimeout(() => {
    if (!sessionStorage.getItem('popupShown')) {
        openModal('Welcome - Shahrukhz By Danube');
        sessionStorage.setItem('popupShown', 'true');
    }
}, 12000);
