(function () {
    var root = document.documentElement;
    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    if (!reduce) root.classList.add('anim');

    function ready(fn) {
        if (document.readyState !== 'loading') fn();
        else document.addEventListener('DOMContentLoaded', fn);
    }

    ready(function () {
        var year = document.querySelectorAll('[data-year]');
        for (var y = 0; y < year.length; y++) year[y].textContent = String(new Date().getFullYear());

        setupMenu();
        if (reduce) return;
        heroEntrance();
        counters();
        reveals();
        scramble();
        cards();
        magnets();
        filters();
        progress();
        cursorGlow();
        particles();
    });

    function setupMenu() {
        var btn = document.querySelector('.mobile-menu');
        var links = document.querySelector('.nav-links');
        if (!btn || !links) return;
        new MutationObserver(function () {
            var open = links.classList.contains('active');
            btn.setAttribute('aria-expanded', open ? 'true' : 'false');
            btn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
        }).observe(links, { attributes: true, attributeFilter: ['class'] });
        links.addEventListener('click', function (e) {
            if (e.target.closest('a') && links.classList.contains('active')) btn.click();
        });
        document.addEventListener('keydown', function (e) {
            if (e.key === 'Escape' && links.classList.contains('active')) { btn.click(); btn.focus(); }
        });
    }

    function heroEntrance() {
        var hero = document.querySelector('.hero-wrap');
        if (!hero) return;
        var h1 = hero.querySelector('h1');
        var d = 250;
        if (h1) {
            var caret = h1.querySelector('.terminal-cursor');
            if (caret) caret.remove();
            h1.setAttribute('aria-label', h1.textContent.replace(/\s+/g, ' ').trim());
            var words = h1.textContent.trim().split(/\s+/);
            h1.textContent = '';
            words.forEach(function (w, i) {
                var s = document.createElement('span');
                s.className = 'w';
                s.setAttribute('aria-hidden', 'true');
                s.textContent = w;
                s.style.setProperty('--d', d + i * 70);
                h1.appendChild(s);
                if (i < words.length - 1) h1.appendChild(document.createTextNode(' '));
            });
            d += words.length * 70 + 120;
            if (caret) h1.appendChild(caret);
        }
        var seq = hero.querySelectorAll('.section-label, .hero-sub, .hero-badges .badge, .hero-actions > *, .hero-stat');
        seq[0] && seq[0].style.setProperty('--d', 0);
        for (var i = 1; i < seq.length; i++) {
            seq[i].style.setProperty('--d', d);
            d += seq[i].classList.contains('badge') ? 60 : 110;
        }
        hero.querySelectorAll('.section-label, .hero-sub, .hero-badges .badge, .hero-actions > *, .hero-stat').forEach(function (el) {
            el.addEventListener('animationend', function (ev) {
                if (ev.target !== el || ev.animationName !== 'rise') return;
                el.style.opacity = '1';
                el.style.animation = 'none';
                if (el.classList.contains('btn-primary')) el.style.animation = 'ring 2.8s ease-out 1s infinite';
            });
        });
        var cta = hero.querySelector('.btn-primary');

        var avatar = hero.querySelector('.avatar-container');
        if (avatar && !avatar.querySelector('.avatar-glow')) {
            var g = document.createElement('span');
            g.className = 'avatar-glow';
            g.setAttribute('aria-hidden', 'true');
            avatar.insertBefore(g, avatar.firstChild);
        }
    }

    function counters() {
        var nums = document.querySelectorAll('.hero-stat-num');
        nums.forEach(function (el, idx) {
            var m = el.textContent.trim().match(/^(\d+)(.*)$/);
            if (!m) return;
            var end = parseInt(m[1], 10), suffix = m[2];
            el.setAttribute('aria-label', el.textContent.trim());
            el.textContent = '0' + suffix;
            var delay = 900 + idx * 150, dur = 1400, start = null;
            setTimeout(function () {
                function step(t) {
                    if (start === null) start = t;
                    var p = Math.min(1, (t - start) / dur);
                    var e = 1 - Math.pow(1 - p, 4);
                    el.textContent = Math.round(end * e) + suffix;
                    if (p < 1) requestAnimationFrame(step);
                }
                requestAnimationFrame(step);
            }, delay);
        });
    }

    function reveals() {
        var groups = [
            '.section:not(.hero-wrap) .section-label', '.section:not(.hero-wrap) .section-head h2', '.section:not(.hero-wrap) .section-desc',
            '.about-text > *', '.about-points li', '.scope-card', '.category-card', '.skill-card', '.tweet-card',
            '.cards-grid > .card', '.placeholder-card', '.portfolio-filter', '.contact-actions > *', '.available-badge'
        ];
        var pending = Array.prototype.slice.call(document.querySelectorAll(groups.join(',')));
        pending.forEach(function (el) { el.classList.add('rv'); });
        var ticking = false;
        function check() {
            ticking = false;
            var limit = window.innerHeight * 0.9, batch = [];
            pending = pending.filter(function (el) {
                var r = el.getBoundingClientRect();
                if (r.top < limit) { batch.push(el); return false; }
                return true;
            });
            batch.forEach(function (el, i) {
                var d = Math.min(i, 8) * 80;
                el.style.setProperty('--d', d);
                el.classList.add('in');
                setTimeout(function () { el.classList.remove('rv', 'in'); el.style.removeProperty('--d'); }, 1500 + d);
            });
            if (!pending.length) {
                window.removeEventListener('scroll', onScroll);
                window.removeEventListener('resize', onScroll);
            }
        }
        function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(check); } }
        window.addEventListener('scroll', onScroll, { passive: true });
        window.addEventListener('resize', onScroll);
        requestAnimationFrame(function () { requestAnimationFrame(check); });
    }

    function scramble() {
        var chars = '!<>-_\\/[]{}=+*^?#01';
        var labels = document.querySelectorAll('.section-label');
        if (!('IntersectionObserver' in window)) return;
        var io = new IntersectionObserver(function (entries) {
            entries.forEach(function (e) {
                if (!e.isIntersecting) return;
                io.unobserve(e.target);
                var el = e.target, text = el.textContent, frame = 0, total = 22;
                el.setAttribute('aria-label', text);
                (function tick() {
                    var out = '';
                    for (var i = 0; i < text.length; i++) {
                        var reveal = (i / text.length) * total;
                        out += frame >= reveal || text[i] === ' ' || text[i] === '/' ? text[i] : chars[(Math.random() * chars.length) | 0];
                    }
                    el.textContent = out;
                    if (frame++ < total) requestAnimationFrame(tick); else el.textContent = text;
                })();
            });
        }, { threshold: 0.5 });
        labels.forEach(function (l) { io.observe(l); });
    }

    function cards() {
        var list = document.querySelectorAll('.card, .category-card, .skill-card, .scope-card, .tweet-thumb');
        list.forEach(function (el) {
            el.classList.add('glow');
            el.addEventListener('pointermove', function (e) {
                var r = el.getBoundingClientRect();
                el.style.setProperty('--mx', (e.clientX - r.left) + 'px');
                el.style.setProperty('--my', (e.clientY - r.top) + 'px');
            });
        });
        if (!finePointer) return;
        document.querySelectorAll('.card, .category-card').forEach(function (el) {
            el.classList.add('tilt');
            var raf = 0;
            el.addEventListener('pointermove', function (e) {
                if (el.classList.contains('rv')) return;
                var r = el.getBoundingClientRect();
                var x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
                cancelAnimationFrame(raf);
                raf = requestAnimationFrame(function () {
                    el.classList.add('tilting');
                    el.style.transform = 'perspective(900px) rotateX(' + (-y * 6).toFixed(2) + 'deg) rotateY(' + (x * 6).toFixed(2) + 'deg) translateY(-6px)';
                });
            });
            el.addEventListener('pointerleave', function () {
                cancelAnimationFrame(raf);
                el.classList.remove('tilting');
                el.style.transform = '';
            });
        });
    }

    function magnets() {
        if (!finePointer) return;
        document.querySelectorAll('.btn-primary, .nav-cta, .btn-secondary').forEach(function (el) {
            el.classList.add('magnet');
            el.addEventListener('pointermove', function (e) {
                var r = el.getBoundingClientRect();
                var x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height / 2;
                el.style.transform = 'translate(' + (x * 0.18).toFixed(1) + 'px,' + (y * 0.3 - 2).toFixed(1) + 'px)';
            });
            el.addEventListener('pointerleave', function () { el.style.transform = ''; });
        });
    }

    function filters() {
        document.querySelectorAll('.portfolio-filter').forEach(function (group) {
            group.addEventListener('click', function (e) {
                if (!e.target.closest('.filter-btn')) return;
                var grid = group.nextElementSibling;
                if (!grid) return;
                var shown = Array.prototype.filter.call(grid.querySelectorAll('.card'), function (c) { return c.style.display !== 'none'; });
                shown.forEach(function (c, i) {
                    c.classList.remove('pop', 'rv', 'in');
                    void c.offsetWidth;
                    c.style.setProperty('--d', Math.min(i, 8) * 55);
                    c.classList.add('pop');
                });
            });
        });
    }

    function progress() {
        var bar = document.createElement('div');
        bar.className = 'fx-progress';
        bar.setAttribute('aria-hidden', 'true');
        document.body.appendChild(bar);
        var ticking = false;
        function update() {
            var h = document.documentElement.scrollHeight - window.innerHeight;
            bar.style.setProperty('--p', h > 0 ? (window.scrollY / h).toFixed(4) : 0);
            ticking = false;
        }
        window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
        update();
    }

    function cursorGlow() {
        if (!finePointer) return;
        var g = document.createElement('div');
        g.className = 'fx-cursor';
        g.setAttribute('aria-hidden', 'true');
        document.body.insertBefore(g, document.body.firstChild);
        var tx = -999, ty = -999, x = -999, y = -999, running = false;
        function loop() {
            x += (tx - x) * 0.12; y += (ty - y) * 0.12;
            g.style.setProperty('--cx', x.toFixed(1) + 'px');
            g.style.setProperty('--cy', y.toFixed(1) + 'px');
            if (Math.abs(tx - x) > 0.5 || Math.abs(ty - y) > 0.5) requestAnimationFrame(loop); else running = false;
        }
        window.addEventListener('pointermove', function (e) {
            if (x === -999) { x = e.clientX; y = e.clientY; }
            tx = e.clientX; ty = e.clientY;
            g.classList.add('on');
            if (!running) { running = true; requestAnimationFrame(loop); }
        }, { passive: true });
        document.addEventListener('pointerleave', function () { g.classList.remove('on'); });
    }

    function particles() {
        var c = document.createElement('canvas');
        c.className = 'fx-canvas';
        c.setAttribute('aria-hidden', 'true');
        document.body.insertBefore(c, document.body.firstChild);
        var ctx = c.getContext('2d');
        if (!ctx) return;
        var dpr = Math.min(window.devicePixelRatio || 1, 2), w = 0, h = 0, parts = [], raf = 0, last = 0;
        function size() {
            w = window.innerWidth; h = window.innerHeight;
            c.width = w * dpr; c.height = h * dpr;
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            var n = Math.round(Math.min(46, w * h / 28000));
            while (parts.length < n) parts.push(make(true));
            parts.length = n;
        }
        function make(anywhere) {
            return {
                x: Math.random() * w,
                y: anywhere ? Math.random() * h : h + 10,
                s: 2 + Math.round(Math.random() * 3),
                v: 8 + Math.random() * 22,
                drift: (Math.random() - 0.5) * 8,
                a: 0.15 + Math.random() * 0.45,
                tw: Math.random() * Math.PI * 2
            };
        }
        function draw(t) {
            var dt = last ? Math.min(0.05, (t - last) / 1000) : 0.016;
            last = t;
            ctx.clearRect(0, 0, w, h);
            for (var i = 0; i < parts.length; i++) {
                var p = parts[i];
                p.y -= p.v * dt; p.x += p.drift * dt; p.tw += dt * 2;
                if (p.y < -10) parts[i] = p = make(false);
                var alpha = p.a * (0.6 + 0.4 * Math.sin(p.tw)) * Math.min(1, p.y / (h * 0.25));
                ctx.fillStyle = 'rgba(64,164,223,' + alpha.toFixed(3) + ')';
                ctx.fillRect(Math.round(p.x), Math.round(p.y), p.s, p.s);
            }
            raf = requestAnimationFrame(draw);
        }
        size();
        window.addEventListener('resize', size);
        document.addEventListener('visibilitychange', function () {
            if (document.hidden) { cancelAnimationFrame(raf); raf = 0; }
            else if (!raf) { last = 0; raf = requestAnimationFrame(draw); }
        });
        raf = requestAnimationFrame(draw);
    }
})();
