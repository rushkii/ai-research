(function () {
    'use strict';

    const CHARACTERS = {
        vanguard: {
            tag: 'VANGUARD // FRONTEND',
            name: 'The Vanguard',
            title: 'Frontend Warrior',
            bio: 'A fierce frontline combatant who shapes the visible realm. Masters of reactive frameworks and pixel-perfect precision, they turn visions into living interfaces with devastating speed.',
            stats: { atk: 95, def: 72, spd: 88, tec: 92, luk: 70, wis: 80 },
            projects: '50+', years: '5+', clients: '30+',
            color: '#c93545',
        },
        archon: {
            tag: 'ARCHON // BACKEND',
            name: 'The Archon',
            title: 'Backend Sovereign',
            bio: 'A supreme architect of invisible systems. Commands servers, databases, and APIs with absolute authority. Their code runs silently — but powers everything you see.',
            stats: { atk: 80, def: 95, spd: 75, tec: 90, luk: 65, wis: 92 },
            projects: '45+', years: '5+', clients: '28+',
            color: '#d4a853',
        },
        phantom: {
            tag: 'PHANTOM // FULL-STACK',
            name: 'The Phantom',
            title: 'Full-Stack Operative',
            bio: 'A ghost in the machine. Moves effortlessly between frontend and backend, leaving no trace except working code. The most versatile fighter in the arena.',
            stats: { atk: 88, def: 85, spd: 90, tec: 87, luk: 78, wis: 86 },
            projects: '60+', years: '5+', clients: '35+',
            color: '#8a9bb2',
        },
        wraith: {
            tag: 'WRAITH // UI-UX',
            name: 'The Wraith',
            title: 'Design Assassin',
            bio: 'Strikes with precision aesthetics and lethal user experiences. Sees what others cannot — the invisible threads connecting users to interfaces. Beauty is their weapon.',
            stats: { atk: 75, def: 68, spd: 82, tec: 78, luk: 90, wis: 95 },
            projects: '40+', years: '4+', clients: '25+',
            color: '#e8d1a0',
        },
    };

    const STAT_LABELS = ['ATK', 'DEF', 'SPD', 'TEC', 'LUK', 'WIS'];
    const STAT_KEYS = ['atk', 'def', 'spd', 'tec', 'luk', 'wis'];

    let selectedChar = null;
    let currentCharIndex = -1;
    const charKeys = Object.keys(CHARACTERS);

    const mouse = { x: 0, y: 0 };
    let rafId = null;

    function lerp(a, b, t) { return a + (b - a) * t; }

    function initBackgroundCanvas() {
        const canvas = document.getElementById('bg-canvas');
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        const particles = [];
        const PARTICLE_COUNT = 60;

        function resize() {
            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;
        }
        resize();
        window.addEventListener('resize', resize);

        class P {
            constructor() { this.reset(); }
            reset() {
                this.x = Math.random() * canvas.width;
                this.y = Math.random() * canvas.height;
                this.vx = (Math.random() - 0.5) * 0.3;
                this.vy = (Math.random() - 0.5) * 0.3;
                this.size = Math.random() * 1.5 + 0.3;
                this.alpha = Math.random() * 0.15 + 0.03;
            }
            update() {
                this.x += this.vx;
                this.y += this.vy;
                if (this.x < 0 || this.x > canvas.width) this.vx *= -1;
                if (this.y < 0 || this.y > canvas.height) this.vy *= -1;
            }
            draw() {
                ctx.beginPath();
                ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
                ctx.fillStyle = `rgba(212, 168, 83, ${this.alpha})`;
                ctx.fill();
            }
        }

        for (let i = 0; i < PARTICLE_COUNT; i++) particles.push(new P());

        function animate() {
            ctx.clearRect(0, 0, canvas.width, canvas.height);

            const grad = ctx.createRadialGradient(
                mouse.x || canvas.width / 2,
                mouse.y || canvas.height / 2,
                0,
                mouse.x || canvas.width / 2,
                mouse.y || canvas.height / 2,
                canvas.width * 0.5
            );
            grad.addColorStop(0, 'rgba(212, 168, 83, 0.015)');
            grad.addColorStop(1, 'rgba(10, 10, 10, 0)');
            ctx.fillStyle = grad;
            ctx.fillRect(0, 0, canvas.width, canvas.height);

            particles.forEach(p => { p.update(); p.draw(); });

            for (let i = 0; i < particles.length; i++) {
                for (let j = i + 1; j < particles.length; j++) {
                    const dx = particles[i].x - particles[j].x;
                    const dy = particles[i].y - particles[j].y;
                    const dist = Math.sqrt(dx * dx + dy * dy);
                    if (dist < 150) {
                        ctx.beginPath();
                        ctx.moveTo(particles[i].x, particles[i].y);
                        ctx.lineTo(particles[j].x, particles[j].y);
                        ctx.strokeStyle = `rgba(212, 168, 83, ${0.03 * (1 - dist / 150)})`;
                        ctx.lineWidth = 0.5;
                        ctx.stroke();
                    }
                }
            }
            rafId = requestAnimationFrame(animate);
        }
        animate();
    }

    function initLoader() {
        const loader = document.getElementById('loader');
        const loadBar = document.getElementById('load-bar');
        const loadPct = document.getElementById('load-pct');
        if (!loader) return;

        let progress = 0;
        const interval = setInterval(() => {
            progress += Math.random() * 12 + 4;
            if (progress > 100) progress = 100;
            if (loadBar) loadBar.style.width = progress + '%';
            if (loadPct) loadPct.textContent = Math.floor(progress) + '%';

            if (progress >= 100) {
                clearInterval(interval);
                setTimeout(() => {
                    loader.style.transition = 'opacity 0.8s ease, transform 0.8s ease';
                    loader.style.opacity = '0';
                    loader.style.transform = 'scale(1.02)';
                    setTimeout(() => {
                        loader.style.display = 'none';
                        revealArena();
                        showNav();
                    }, 800);
                }, 300);
            }
        }, 180);
    }

    function revealArena() {
        const header = document.getElementById('arena-header');
        const hint = document.getElementById('arena-hint');
        const slots = document.querySelectorAll('.character-slot');

        if (header) {
            setTimeout(() => {
                header.style.transition = 'opacity 0.8s ease, transform 0.8s ease';
                header.style.opacity = '1';
                header.style.transform = 'translateY(0)';
            }, 100);
        }

        slots.forEach((slot, i) => {
            setTimeout(() => {
                slot.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
                slot.style.opacity = '1';
                slot.style.transform = 'translateY(0)';
            }, 400 + i * 120);
        });

        if (hint) {
            setTimeout(() => {
                hint.style.transition = 'opacity 0.6s ease';
                hint.style.opacity = '1';
            }, 1000);
        }
    }

    function showNav() {
        const nav = document.getElementById('main-nav');
        if (nav) {
            setTimeout(() => {
                nav.style.opacity = '1';
                nav.style.transform = 'translateY(0)';
            }, 600);
        }
    }

    function initCharacterSelect() {
        const slots = document.querySelectorAll('.character-slot');

        slots.forEach((slot, index) => {
            slot.addEventListener('click', () => selectCharacter(index));
            slot.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    selectCharacter(index);
                }
            });
        });

        document.addEventListener('keydown', (e) => {
            if (document.getElementById('profile').classList.contains('open')) {
                if (e.key === 'Escape') closeProfile();
                return;
            }

            if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA' || e.target.tagName === 'SELECT') return;

            if (e.key === 'ArrowLeft') {
                e.preventDefault();
                const next = currentCharIndex <= 0 ? charKeys.length - 1 : currentCharIndex - 1;
                selectCharacter(next);
            } else if (e.key === 'ArrowRight') {
                e.preventDefault();
                const next = currentCharIndex >= charKeys.length - 1 ? 0 : currentCharIndex + 1;
                selectCharacter(next);
            } else if (e.key === 'Escape') {
                deselectAll();
            }
        });
    }

    function selectCharacter(index) {
        const slots = document.querySelectorAll('.character-slot');
        const char = CHARACTERS[charKeys[index]];
        if (!char) return;

        currentCharIndex = index;
        selectedChar = charKeys[index];

        slots.forEach((s, i) => {
            s.classList.toggle('active', i === index);
        });

        openProfile(char);
    }

    function deselectAll() {
        const slots = document.querySelectorAll('.character-slot');
        slots.forEach(s => s.classList.remove('active'));
        currentCharIndex = -1;
        selectedChar = null;
    }

    function openProfile(char) {
        const profile = document.getElementById('profile');
        const left = document.getElementById('profile-left');
        const right = document.getElementById('profile-right');

        document.getElementById('profile-tag').textContent = char.tag;
        document.getElementById('profile-name').textContent = char.name;
        document.getElementById('profile-title').textContent = char.title;
        document.getElementById('profile-bio').textContent = char.bio;
        document.getElementById('stat-projects').textContent = char.projects;
        document.getElementById('stat-years').textContent = char.years;
        document.getElementById('stat-clients').textContent = char.clients;

        STAT_KEYS.forEach((key, i) => {
            const labelEl = document.getElementById('radar-' + STAT_LABELS[i].toLowerCase());
            if (labelEl) labelEl.textContent = char.stats[key];
        });

        profile.style.pointerEvents = 'auto';
        profile.style.opacity = '1';
        profile.classList.add('open', 'visible');

        setTimeout(() => {
            if (left) {
                left.style.opacity = '1';
                left.style.transform = 'translateX(0)';
            }
        }, 100);
        setTimeout(() => {
            if (right) {
                right.style.opacity = '1';
                right.style.transform = 'translateX(0)';
            }
        }, 250);

        drawRadarChart(char.stats, char.color);
    }

    function closeProfile() {
        const profile = document.getElementById('profile');
        const left = document.getElementById('profile-left');
        const right = document.getElementById('profile-right');

        profile.classList.remove('visible');

        if (left) {
            left.style.opacity = '0';
            left.style.transform = 'translateX(-40px)';
        }
        if (right) {
            right.style.opacity = '0';
            right.style.transform = 'translateX(40px)';
        }

        setTimeout(() => {
            profile.style.opacity = '0';
            profile.style.pointerEvents = 'none';
            profile.classList.remove('open');
        }, 300);
    }

    function drawRadarChart(stats, accentColor) {
        const canvas = document.getElementById('radar-chart');
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        const dpr = window.devicePixelRatio || 1;
        const displayW = canvas.clientWidth;
        const displayH = canvas.clientHeight;
        canvas.width = displayW * dpr;
        canvas.height = displayH * dpr;
        ctx.scale(dpr, dpr);

        const cx = displayW / 2;
        const cy = displayH / 2;
        const maxR = Math.min(cx, cy) * 0.7;
        const sides = 6;
        const angleStep = (Math.PI * 2) / sides;
        const startAngle = -Math.PI / 2;

        ctx.clearRect(0, 0, displayW, displayH);

        for (let ring = 1; ring <= 4; ring++) {
            const r = maxR * (ring / 4);
            ctx.beginPath();
            for (let i = 0; i <= sides; i++) {
                const angle = startAngle + i * angleStep;
                const x = cx + Math.cos(angle) * r;
                const y = cy + Math.sin(angle) * r;
                if (i === 0) ctx.moveTo(x, y);
                else ctx.lineTo(x, y);
            }
            ctx.closePath();
            ctx.strokeStyle = `rgba(42, 42, 42, ${0.3 + ring * 0.1})`;
            ctx.lineWidth = 0.5;
            ctx.stroke();
        }

        for (let i = 0; i < sides; i++) {
            const angle = startAngle + i * angleStep;
            ctx.beginPath();
            ctx.moveTo(cx, cy);
            ctx.lineTo(cx + Math.cos(angle) * maxR, cy + Math.sin(angle) * maxR);
            ctx.strokeStyle = 'rgba(42, 42, 42, 0.3)';
            ctx.lineWidth = 0.5;
            ctx.stroke();
        }

        const values = STAT_KEYS.map(k => stats[k] / 100);

        let animProgress = 0;
        const animDuration = 800;
        const animStart = performance.now();

        function animateRadar(now) {
            const elapsed = now - animStart;
            animProgress = Math.min(elapsed / animDuration, 1);
            const eased = 1 - Math.pow(1 - animProgress, 3);

            ctx.clearRect(0, 0, displayW, displayH);

            for (let ring = 1; ring <= 4; ring++) {
                const r = maxR * (ring / 4);
                ctx.beginPath();
                for (let j = 0; j <= sides; j++) {
                    const angle = startAngle + j * angleStep;
                    const x = cx + Math.cos(angle) * r;
                    const y = cy + Math.sin(angle) * r;
                    if (j === 0) ctx.moveTo(x, y);
                    else ctx.lineTo(x, y);
                }
                ctx.closePath();
                ctx.strokeStyle = 'rgba(42, 42, 42, 0.4)';
                ctx.lineWidth = 0.5;
                ctx.stroke();
            }

            for (let j = 0; j < sides; j++) {
                const angle = startAngle + j * angleStep;
                ctx.beginPath();
                ctx.moveTo(cx, cy);
                ctx.lineTo(cx + Math.cos(angle) * maxR, cy + Math.sin(angle) * maxR);
                ctx.strokeStyle = 'rgba(42, 42, 42, 0.3)';
                ctx.lineWidth = 0.5;
                ctx.stroke();
            }

            ctx.beginPath();
            for (let j = 0; j <= sides; j++) {
                const idx = j % sides;
                const angle = startAngle + idx * angleStep;
                const r = maxR * values[idx] * eased;
                const x = cx + Math.cos(angle) * r;
                const y = cy + Math.sin(angle) * r;
                if (j === 0) ctx.moveTo(x, y);
                else ctx.lineTo(x, y);
            }
            ctx.closePath();

            const grd = ctx.createRadialGradient(cx, cy, 0, cx, cy, maxR);
            const baseColor = accentColor || '#d4a853';
            grd.addColorStop(0, baseColor + '20');
            grd.addColorStop(1, baseColor + '08');
            ctx.fillStyle = grd;
            ctx.fill();
            ctx.strokeStyle = baseColor + 'aa';
            ctx.lineWidth = 1.5;
            ctx.stroke();

            for (let j = 0; j < sides; j++) {
                const angle = startAngle + j * angleStep;
                const r = maxR * values[j] * eased;
                const x = cx + Math.cos(angle) * r;
                const y = cy + Math.sin(angle) * r;

                ctx.beginPath();
                ctx.arc(x, y, 3, 0, Math.PI * 2);
                ctx.fillStyle = baseColor;
                ctx.fill();

                ctx.beginPath();
                ctx.arc(x, y, 6, 0, Math.PI * 2);
                ctx.fillStyle = baseColor + '15';
                ctx.fill();

                const lx = cx + Math.cos(angle) * (maxR + 18);
                const ly = cy + Math.sin(angle) * (maxR + 18);
                ctx.fillStyle = 'rgba(138, 155, 178, 0.4)';
                ctx.font = '9px IBM Plex Mono';
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                ctx.fillText(STAT_LABELS[j], lx, ly);
            }

            if (animProgress < 1) {
                requestAnimationFrame(animateRadar);
            }
        }
        requestAnimationFrame(animateRadar);
    }

    function initScrollAnimations() {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('revealed');
                    animateElement(entry.target);
                }
            });
        }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });

        document.querySelectorAll('.section-reveal, .skill-hex, .history-card').forEach(el => {
            observer.observe(el);
        });
    }

    function animateElement(el) {
        const children = el.parentElement ? Array.from(el.parentElement.children) : [];
        const index = children.indexOf(el);

        el.style.transition = `opacity 0.6s ease ${index * 0.08}s, transform 0.6s ease ${index * 0.08}s`;
        el.style.opacity = '1';

        if (el.classList.contains('skill-hex')) {
            el.style.transform = 'translateY(0) scale(1)';
        } else if (el.classList.contains('history-card')) {
            el.style.transform = 'translateY(0)';
        } else {
            el.style.transform = 'translateY(0)';
        }

        if (el.classList.contains('skill-hex')) {
            const bar = el.querySelector('.skill-bar');
            if (bar) {
                const level = bar.dataset.level;
                setTimeout(() => {
                    bar.style.transition = 'width 0.8s cubic-bezier(0.16, 1, 0.3, 1)';
                    bar.style.width = level + '%';
                }, 200 + index * 80);
            }
        }
    }

    function initScrollProgress() {
        const bar = document.getElementById('scroll-progress');
        window.addEventListener('scroll', () => {
            const scrollTop = window.scrollY;
            const docH = document.documentElement.scrollHeight - window.innerHeight;
            const pct = (scrollTop / docH) * 100;
            if (bar) bar.style.width = pct + '%';
        });
    }

    function initNavTracking() {
        const sections = document.querySelectorAll('section[id]');
        const links = document.querySelectorAll('.nav-link');

        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const id = entry.target.id;
                    links.forEach(link => {
                        const href = link.getAttribute('href');
                        link.classList.toggle('active', href === '#' + id);
                    });
                }
            });
        }, { threshold: 0.3 });

        sections.forEach(s => observer.observe(s));
    }

    function initSmoothScroll() {
        document.querySelectorAll('a[href^="#"]').forEach(a => {
            a.addEventListener('click', (e) => {
                e.preventDefault();
                const target = document.querySelector(a.getAttribute('href'));
                if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
            });
        });
    }

    function initProfileClose() {
        const closeBtn = document.getElementById('profile-close');
        const backdrop = document.getElementById('profile-backdrop');
        if (closeBtn) closeBtn.addEventListener('click', closeProfile);
        if (backdrop) backdrop.addEventListener('click', closeProfile);
    }

    function initForm() {
        const form = document.getElementById('challenge-form');
        if (!form) return;
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            const btn = form.querySelector('button[type="submit"] span');
            const orig = btn.textContent;
            btn.textContent = 'TRANSMITTING...';
            setTimeout(() => {
                btn.textContent = 'CHALLENGE SENT';
                setTimeout(() => {
                    btn.textContent = orig;
                    form.reset();
                }, 2000);
            }, 1500);
        });
    }

    function initMouseTracker() {
        document.addEventListener('mousemove', (e) => {
            mouse.x = e.clientX;
            mouse.y = e.clientY;
        });
    }

    function init() {
        initMouseTracker();
        initBackgroundCanvas();
        initLoader();
        initCharacterSelect();
        initProfileClose();
        initScrollAnimations();
        initScrollProgress();
        initNavTracking();
        initSmoothScroll();
        initForm();
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
