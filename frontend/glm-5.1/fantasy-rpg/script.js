(function() {
    'use strict';

    const state = {
        mouse: { x: 0, y: 0, targetX: 0, targetY: 0 },
        scroll: 0,
        loaded: false,
    };

    // ==================== UTILITY ====================
    function lerp(start, end, factor) {
        return start + (end - start) * factor;
    }

    // ==================== CUSTOM CURSOR ====================
    function initCursor() {
        const cursor = document.getElementById('custom-cursor');
        const ambientLight = document.getElementById('ambient-light');
        if (!cursor) return;

        document.addEventListener('mousemove', (e) => {
            state.mouse.targetX = e.clientX;
            state.mouse.targetY = e.clientY;
            if (ambientLight) {
                ambientLight.style.left = e.clientX + 'px';
                ambientLight.style.top = e.clientY + 'px';
            }
        });

        function updateCursor() {
            state.mouse.x = lerp(state.mouse.x, state.mouse.targetX, 0.12);
            state.mouse.y = lerp(state.mouse.y, state.mouse.targetY, 0.12);
            cursor.style.transform = `translate(${state.mouse.x}px, ${state.mouse.y}px)`;
            requestAnimationFrame(updateCursor);
        }
        updateCursor();
    }

    // ==================== EMBER PARTICLES ====================
    function initEmbers(canvasId, options = {}) {
        const canvas = document.getElementById(canvasId);
        if (!canvas) return null;
        const ctx = canvas.getContext('2d');
        const embers = [];
        const {
            count = 50,
            colors = ['#c9a84c', '#ff6b2b', '#e8d48b'],
            maxSize = 3,
            speed = 0.6,
        } = options;

        function resize() {
            canvas.width = canvas.parentElement ? canvas.parentElement.offsetWidth : window.innerWidth;
            canvas.height = canvas.parentElement ? canvas.parentElement.offsetHeight : window.innerHeight;
        }
        resize();
        window.addEventListener('resize', resize);

        class Ember {
            constructor() {
                this.reset();
            }
            reset() {
                this.x = Math.random() * canvas.width;
                this.y = canvas.height + Math.random() * 20;
                this.size = Math.random() * maxSize + 0.5;
                this.speedX = (Math.random() - 0.5) * speed * 0.5;
                this.speedY = -(Math.random() * speed + 0.2);
                this.opacity = Math.random() * 0.6 + 0.1;
                this.color = colors[Math.floor(Math.random() * colors.length)];
                this.wobble = Math.random() * Math.PI * 2;
                this.wobbleSpeed = Math.random() * 0.02 + 0.01;
                this.life = 1;
                this.decay = Math.random() * 0.003 + 0.001;
            }
            update() {
                this.wobble += this.wobbleSpeed;
                this.x += this.speedX + Math.sin(this.wobble) * 0.3;
                this.y += this.speedY;
                this.life -= this.decay;
                if (this.life <= 0 || this.y < -10) {
                    this.reset();
                }
            }
            draw() {
                ctx.save();
                ctx.globalAlpha = this.opacity * this.life;
                ctx.beginPath();
                ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
                ctx.fillStyle = this.color;
                ctx.fill();
                ctx.shadowBlur = this.size * 4;
                ctx.shadowColor = this.color;
                ctx.fill();
                ctx.restore();
            }
        }

        for (let i = 0; i < count; i++) {
            const ember = new Ember();
            ember.y = Math.random() * canvas.height;
            embers.push(ember);
        }

        function animate() {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            embers.forEach(e => {
                e.update();
                e.draw();
            });
            requestAnimationFrame(animate);
        }
        animate();
        return { embers, canvas };
    }

    // ==================== LOADING SCREEN ====================
    function initLoader() {
        const loader = document.getElementById('loader');
        const loadText = document.getElementById('load-text');
        if (!loader) return;

        initEmbers('loader-embers', {
            count: 30,
            maxSize: 2,
            speed: 0.4,
        });

        const messages = [
            'Summoning the ancient scrolls...',
            'Awakening the code spirits...',
            'Enchanting the interface...',
            'Forging the runes...',
            'The realm awaits...',
        ];

        let msgIndex = 0;
        const msgInterval = setInterval(() => {
            msgIndex++;
            if (msgIndex < messages.length && loadText) {
                loadText.textContent = messages[msgIndex];
            }
        }, 500);

        setTimeout(() => {
            clearInterval(msgInterval);
            if (loadText) loadText.textContent = 'The realm is ready.';
            setTimeout(() => {
                loader.style.transition = 'opacity 1s ease';
                loader.style.opacity = '0';
                setTimeout(() => {
                    loader.style.display = 'none';
                    state.loaded = true;
                    revealHero();
                    showNav();
                }, 1000);
            }, 500);
        }, 2500);
    }

    // ==================== HERO REVEAL ====================
    function revealHero() {
        const heroSection = document.getElementById('hero');
        if (!heroSection) return;

        initEmbers('hero-embers', {
            count: 40,
            maxSize: 2.5,
            speed: 0.5,
            colors: ['#c9a84c', '#ff6b2b', '#e8d48b', '#8b6914'],
        });

        const elements = heroSection.querySelectorAll('.hero-reveal');
        elements.forEach((el, i) => {
            setTimeout(() => {
                el.classList.add('animate-in');
                el.style.animationDelay = `${i * 0.15}s`;
            }, i * 200);
        });
    }

    function showNav() {
        const nav = document.querySelector('.nav-bar');
        if (nav) {
            setTimeout(() => nav.classList.add('visible'), 400);
        }
    }

    // ==================== SCROLL ANIMATIONS ====================
    function initScrollAnimations() {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('visible');
                    handleSpecialAnimations(entry.target);
                }
            });
        }, { threshold: 0.15, rootMargin: '0px 0px -50px 0px' });

        const selectors = [
            '.section-header',
            '.attribute-row',
            '.quest-card',
            '.skill-tree-branch',
            '.journey-stop',
            '.stat-value',
            '.stat-block',
        ];

        document.querySelectorAll(selectors.join(',')).forEach(el => {
            observer.observe(el);
        });
    }

    function handleSpecialAnimations(element) {
        if (element.classList.contains('attribute-row')) {
            const bar = element.querySelector('.attribute-bar');
            if (bar) {
                const width = bar.dataset.width;
                setTimeout(() => {
                    bar.style.width = width + '%';
                }, 200);
            }
        }

        if (element.classList.contains('stat-value')) {
            const target = parseInt(element.dataset.target);
            animateNumber(element, 0, target, 1500);
        }
    }

    function animateNumber(element, start, end, duration) {
        const startTime = performance.now();
        function update(currentTime) {
            const elapsed = currentTime - startTime;
            const progress = Math.min(elapsed / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3);
            const current = Math.floor(start + (end - start) * eased);
            element.textContent = current + '+';
            if (progress < 1) requestAnimationFrame(update);
        }
        requestAnimationFrame(update);
    }

    // ==================== SCROLL PROGRESS ====================
    function initScrollProgress() {
        const fill = document.getElementById('scroll-rune-fill');
        window.addEventListener('scroll', () => {
            const scrollTop = window.scrollY;
            const docHeight = document.documentElement.scrollHeight - window.innerHeight;
            const progress = (scrollTop / docHeight) * 100;
            if (fill) fill.style.width = progress + '%';
        });
    }

    // ==================== ACTIVE NAV TRACKING ====================
    function initNavTracking() {
        const sections = document.querySelectorAll('section[id]');
        const navAbilities = document.querySelectorAll('.nav-ability');

        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const id = entry.target.id;
                    navAbilities.forEach(link => {
                        link.classList.toggle('active', link.dataset.section === id);
                    });
                }
            });
        }, { threshold: 0.3 });

        sections.forEach(section => observer.observe(section));
    }

    // ==================== MAGNETIC BUTTONS ====================
    function initMagneticButtons() {
        document.querySelectorAll('.realm-btn, .nav-ability').forEach(btn => {
            btn.addEventListener('mousemove', (e) => {
                const rect = btn.getBoundingClientRect();
                const x = e.clientX - rect.left - rect.width / 2;
                const y = e.clientY - rect.top - rect.height / 2;
                btn.style.transform = `translate(${x * 0.12}px, ${y * 0.12}px)`;
            });
            btn.addEventListener('mouseleave', () => {
                btn.style.transform = '';
            });
        });
    }

    // ==================== SMOOTH SCROLL ====================
    function initSmoothScroll() {
        document.querySelectorAll('a[href^="#"]').forEach(anchor => {
            anchor.addEventListener('click', (e) => {
                e.preventDefault();
                const target = document.querySelector(anchor.getAttribute('href'));
                if (target) {
                    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }
            });
        });
    }

    // ==================== FORM HANDLER ====================
    function initForm() {
        const form = document.getElementById('contact-form');
        if (!form) return;
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            const btn = form.querySelector('.realm-btn-content');
            const originalText = btn.textContent;
            btn.textContent = 'Releasing raven...';
            setTimeout(() => {
                btn.textContent = 'Raven sent!';
                setTimeout(() => {
                    btn.textContent = originalText;
                    form.reset();
                }, 2000);
            }, 1500);
        });
    }

    // ==================== PARALLAX ====================
    function initParallax() {
        window.addEventListener('scroll', () => {
            const scrollY = window.scrollY;
            const landscape = document.querySelector('.hero-landscape');
            if (landscape) {
                landscape.style.transform = `translateY(${scrollY * 0.2}px)`;
            }
        });
    }

    // ==================== KEYBOARD NAV ====================
    function initKeyboardNav() {
        const keyMap = {
            'i': '#hero',
            'c': '#character',
            'q': '#quests',
            'k': '#skills',
            'j': '#journey',
            't': '#inn',
        };

        document.addEventListener('keydown', (e) => {
            if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
            const target = keyMap[e.key.toLowerCase()];
            if (target) {
                const section = document.querySelector(target);
                if (section) {
                    section.scrollIntoView({ behavior: 'smooth' });
                }
            }
        });
    }

    // ==================== INIT ====================
    function init() {
        initCursor();
        initLoader();
        initScrollAnimations();
        initScrollProgress();
        initNavTracking();
        initMagneticButtons();
        initSmoothScroll();
        initForm();
        initParallax();
        initKeyboardNav();
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
