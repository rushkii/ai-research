(function() {
    'use strict';

    const state = {
        mouse: { x: 0, y: 0, targetX: 0, targetY: 0 },
        scroll: 0,
        loaded: false,
        soundEnabled: false,
        fps: 0,
        lastFrameTime: performance.now(),
        frameCount: 0,
        lastFpsUpdate: 0,
    };

    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*';
    const loadMessages = [
        'INITIALIZING SYSTEMS...',
        'LOADING NEURAL NETWORK...',
        'CALIBRATING VISUALS...',
        'CONNECTING TO GRID...',
        'RENDERING INTERFACE...',
        'SYSTEM READY.',
    ];

    // ==================== UTILITY ====================
    function lerp(start, end, factor) {
        return start + (end - start) * factor;
    }

    function randomChar() {
        return chars[Math.floor(Math.random() * chars.length)];
    }

    function scrambleText(element, finalText, duration) {
        const length = finalText.length;
        let frame = 0;
        const totalFrames = duration / 16;
        const interval = setInterval(() => {
            let result = '';
            for (let i = 0; i < length; i++) {
                if (i < (frame / totalFrames) * length) {
                    result += finalText[i];
                } else {
                    result += randomChar();
                }
            }
            element.textContent = result;
            frame++;
            if (frame > totalFrames) {
                element.textContent = finalText;
                clearInterval(interval);
            }
        }, 16);
    }

    // ==================== CUSTOM CURSOR ====================
    function initCursor() {
        const cursor = document.getElementById('custom-cursor');
        if (!cursor) return;

        document.addEventListener('mousemove', (e) => {
            state.mouse.targetX = e.clientX;
            state.mouse.targetY = e.clientY;
        });

        function updateCursor() {
            state.mouse.x = lerp(state.mouse.x, state.mouse.targetX, 0.15);
            state.mouse.y = lerp(state.mouse.y, state.mouse.targetY, 0.15);
            cursor.style.transform = `translate(${state.mouse.x}px, ${state.mouse.y}px)`;
            requestAnimationFrame(updateCursor);
        }
        updateCursor();
    }

    // ==================== PARTICLE SYSTEM ====================
    function initParticles(canvasId, options = {}) {
        const canvas = document.getElementById(canvasId);
        if (!canvas) return null;
        const ctx = canvas.getContext('2d');
        const particles = [];
        const {
            count = 80,
            color = '0, 240, 255',
            maxSize = 2,
            speed = 0.5,
            connectDistance = 120,
            direction = 'up',
        } = options;

        function resize() {
            canvas.width = canvas.parentElement ? canvas.parentElement.offsetWidth : window.innerWidth;
            canvas.height = canvas.parentElement ? canvas.parentElement.offsetHeight : window.innerHeight;
        }
        resize();
        window.addEventListener('resize', resize);

        class Particle {
            constructor() {
                this.reset();
            }
            reset() {
                this.x = Math.random() * canvas.width;
                this.y = Math.random() * canvas.height;
                this.size = Math.random() * maxSize + 0.5;
                this.speedX = (Math.random() - 0.5) * speed;
                this.speedY = direction === 'up'
                    ? -(Math.random() * speed + 0.2)
                    : (Math.random() - 0.5) * speed;
                this.opacity = Math.random() * 0.5 + 0.1;
            }
            update() {
                this.x += this.speedX;
                this.y += this.speedY;
                if (this.x < 0 || this.x > canvas.width) this.speedX *= -1;
                if (this.y < 0 || this.y > canvas.height) this.reset();
            }
            draw() {
                ctx.beginPath();
                ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
                ctx.fillStyle = `rgba(${color}, ${this.opacity})`;
                ctx.fill();
            }
        }

        for (let i = 0; i < count; i++) {
            particles.push(new Particle());
        }

        function animate() {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            particles.forEach(p => {
                p.update();
                p.draw();
            });

            if (connectDistance > 0) {
                for (let i = 0; i < particles.length; i++) {
                    for (let j = i + 1; j < particles.length; j++) {
                        const dx = particles[i].x - particles[j].x;
                        const dy = particles[i].y - particles[j].y;
                        const dist = Math.sqrt(dx * dx + dy * dy);
                        if (dist < connectDistance) {
                            ctx.beginPath();
                            ctx.moveTo(particles[i].x, particles[i].y);
                            ctx.lineTo(particles[j].x, particles[j].y);
                            ctx.strokeStyle = `rgba(${color}, ${0.08 * (1 - dist / connectDistance)})`;
                            ctx.lineWidth = 0.5;
                            ctx.stroke();
                        }
                    }
                }
            }
            requestAnimationFrame(animate);
        }
        animate();
        return { particles, canvas };
    }

    // ==================== LOADING SCREEN ====================
    function initLoader() {
        const loader = document.getElementById('loader');
        const loadBar = document.getElementById('load-bar');
        const loadText = document.getElementById('load-text');
        if (!loader) return;

        initParticles('loader-particles', {
            count: 40,
            color: '0, 240, 255',
            maxSize: 1.5,
            speed: 0.3,
            connectDistance: 80,
        });

        let progress = 0;
        let msgIndex = 0;
        const interval = setInterval(() => {
            progress += Math.random() * 15 + 5;
            if (progress > 100) progress = 100;
            loadBar.style.width = progress + '%';

            const newIndex = Math.min(Math.floor(progress / (100 / loadMessages.length)), loadMessages.length - 1);
            if (newIndex !== msgIndex) {
                msgIndex = newIndex;
                loadText.textContent = loadMessages[msgIndex];
            }

            if (progress >= 100) {
                clearInterval(interval);
                loadText.textContent = loadMessages[loadMessages.length - 1];
                setTimeout(() => {
                    loader.style.transition = 'opacity 0.8s ease, transform 0.8s ease';
                    loader.style.opacity = '0';
                    loader.style.transform = 'scale(1.05)';
                    setTimeout(() => {
                        loader.style.display = 'none';
                        state.loaded = true;
                        revealHero();
                        showNav();
                        showHUD();
                    }, 800);
                }, 400);
            }
        }, 200);
    }

    // ==================== REVEAL ANIMATIONS ====================
    function revealHero() {
        const heroSection = document.getElementById('hero');
        if (!heroSection) return;

        initParticles('hero-particles', {
            count: 60,
            color: '0, 240, 255',
            maxSize: 2,
            speed: 0.4,
            connectDistance: 100,
        });

        const elements = heroSection.querySelectorAll('.hero-line, .hero-title');
        elements.forEach((el, i) => {
            setTimeout(() => {
                el.classList.add('animate-in');
                el.style.animationDelay = `${i * 0.15}s`;
            }, i * 150);
        });

        const scrambleEl = heroSection.querySelector('.scramble-text');
        if (scrambleEl) {
            setTimeout(() => scrambleText(scrambleEl, 'DEVELOPER', 800), 600);
        }
    }

    function showNav() {
        const nav = document.getElementById('main-nav');
        if (nav) {
            setTimeout(() => nav.classList.add('visible'), 200);
        }
    }

    function showHUD() {
        document.querySelectorAll('.hud-element').forEach((el, i) => {
            setTimeout(() => el.classList.add('visible'), 300 + i * 200);
        });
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

        document.querySelectorAll('.section-header, .diagnostic-item, .project-card, .skill-module, .terminal-line, .stat-number').forEach(el => {
            observer.observe(el);
        });
    }

    function handleSpecialAnimations(element) {
        if (element.classList.contains('diagnostic-item')) {
            const bar = element.querySelector('.diagnostic-bar');
            if (bar) {
                const width = bar.dataset.width;
                setTimeout(() => {
                    bar.style.setProperty('--target-width', width + '%');
                    bar.style.width = width + '%';
                }, 200);
            }
        }

        if (element.classList.contains('stat-number')) {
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
            element.textContent = current + (end >= 10 ? '+' : '+');
            if (progress < 1) requestAnimationFrame(update);
        }
        requestAnimationFrame(update);
    }

    // ==================== SCROLL PROGRESS ====================
    function initScrollProgress() {
        const progressBar = document.getElementById('scroll-progress');
        window.addEventListener('scroll', () => {
            const scrollTop = window.scrollY;
            const docHeight = document.documentElement.scrollHeight - window.innerHeight;
            const progress = (scrollTop / docHeight) * 100;
            if (progressBar) progressBar.style.width = progress + '%';
        });
    }

    // ==================== ACTIVE NAV TRACKING ====================
    function initNavTracking() {
        const sections = document.querySelectorAll('section[id]');
        const navLinks = document.querySelectorAll('.nav-link');

        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const id = entry.target.id;
                    navLinks.forEach(link => {
                        link.classList.toggle('active', link.dataset.section === id);
                    });
                }
            });
        }, { threshold: 0.3 });

        sections.forEach(section => observer.observe(section));
    }

    // ==================== HUD UPDATES ====================
    function initHUD() {
        const coordsEl = document.getElementById('hud-coords');
        const timeEl = document.getElementById('hud-time');
        const fpsEl = document.getElementById('fps-counter');

        function updateHUD() {
            if (coordsEl) {
                coordsEl.textContent = `${(state.mouse.x / window.innerWidth).toFixed(3)} / ${(state.mouse.y / window.innerHeight).toFixed(3)}`;
            }
            if (timeEl) {
                const now = new Date();
                timeEl.textContent = now.toTimeString().split(' ')[0];
            }

            state.frameCount++;
            const now = performance.now();
            if (now - state.lastFpsUpdate >= 1000) {
                state.fps = state.frameCount;
                state.frameCount = 0;
                state.lastFpsUpdate = now;
                if (fpsEl) fpsEl.textContent = state.fps;
            }

            requestAnimationFrame(updateHUD);
        }
        updateHUD();
    }

    // ==================== MAGNETIC BUTTONS ====================
    function initMagneticButtons() {
        document.querySelectorAll('.cyber-btn, .nav-link').forEach(btn => {
            btn.addEventListener('mousemove', (e) => {
                const rect = btn.getBoundingClientRect();
                const x = e.clientX - rect.left - rect.width / 2;
                const y = e.clientY - rect.top - rect.height / 2;
                btn.style.transform = `translate(${x * 0.15}px, ${y * 0.15}px)`;
            });
            btn.addEventListener('mouseleave', () => {
                btn.style.transform = '';
            });
        });
    }

    // ==================== SMOOTH SCROLL NAV ====================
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
            const btn = form.querySelector('.cyber-btn-content');
            const originalText = btn.textContent;
            btn.textContent = 'TRANSMITTING...';
            setTimeout(() => {
                btn.textContent = 'TRANSMITTED ✓';
                setTimeout(() => {
                    btn.textContent = originalText;
                    form.reset();
                }, 2000);
            }, 1500);
        });
    }

    // ==================== SOUND TOGGLE ====================
    function initSoundToggle() {
        const btn = document.getElementById('sound-toggle');
        if (!btn) return;
        btn.addEventListener('click', () => {
            state.soundEnabled = !state.soundEnabled;
            btn.style.color = state.soundEnabled ? '#00f0ff' : '';
        });
    }

    // ==================== PARALLAX ====================
    function initParallax() {
        window.addEventListener('scroll', () => {
            const scrollY = window.scrollY;
            const heroGrid = document.querySelector('.hero-grid-bg');
            if (heroGrid) {
                heroGrid.style.transform = `translateY(${scrollY * 0.3}px)`;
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
        initHUD();
        initMagneticButtons();
        initSmoothScroll();
        initForm();
        initSoundToggle();
        initParallax();
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
