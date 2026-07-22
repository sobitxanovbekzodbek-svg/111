/* ==========================================================================
   MONOCHROME INTERACTIVE SCRIPT ENGINE
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
    initThemeSystem();
    initParticles();
    initTypewriter();
    initCounters();
    initCustomCursor();
    init3DTilt();
});

/* ==========================================================================
   THEME SWITCH SYSTEM (DARK / LIGHT)
   ========================================================================== */
function initThemeSystem() {
    const toggleBtn = document.getElementById('themeToggle');
    const root = document.documentElement;

    // Load saved theme or default to dark
    const savedTheme = localStorage.getItem('mono-theme') || 'dark';
    root.setAttribute('data-theme', savedTheme);

    toggleBtn.addEventListener('click', () => {
        const currentTheme = root.getAttribute('data-theme');
        const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
        
        root.setAttribute('data-theme', newTheme);
        localStorage.setItem('mono-theme', newTheme);
    });
}

/* ==========================================================================
   MONOCHROME PARTICLES
   ========================================================================== */
function initParticles() {
    const canvas = document.getElementById('monoCanvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let particles = [];
    let mouse = { x: -1000, y: -1000 };

    function resize() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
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
            this.vx = (Math.random() - 0.5) * 0.4;
            this.vy = (Math.random() - 0.5) * 0.4;
            this.size = Math.random() * 2 + 0.5;
            this.alpha = Math.random() * 0.4 + 0.1;
        }
        update() {
            this.x += this.vx;
            this.y += this.vy;

            // Repel from mouse
            const dx = this.x - mouse.x;
            const dy = this.y - mouse.y;
            const dist = Math.sqrt(dx * dx + dy * dy);
            if (dist < 120) {
                const force = (120 - dist) / 120;
                this.x += (dx / dist) * force * 2;
                this.y += (dy / dist) * force * 2;
            }

            // Boundary wrap
            if (this.x < 0) this.x = canvas.width;
            if (this.x > canvas.width) this.x = 0;
            if (this.y < 0) this.y = canvas.height;
            if (this.y > canvas.height) this.y = 0;
        }
        draw() {
            // Get current theme text color
            const isLight = document.documentElement.getAttribute('data-theme') === 'light';
            const colorVal = isLight ? 0 : 255;
            
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(${colorVal}, ${colorVal}, ${colorVal}, ${this.alpha})`;
            ctx.fill();
        }
    }

    const count = Math.min(60, Math.floor((canvas.width * canvas.height) / 18000));
    for (let i = 0; i < count; i++) {
        particles.push(new Particle());
    }

    function animate() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        // Connections
        const isLight = document.documentElement.getAttribute('data-theme') === 'light';
        const colorVal = isLight ? 0 : 255;

        for (let i = 0; i < particles.length; i++) {
            particles[i].update();
            particles[i].draw();

            for (let j = i + 1; j < particles.length; j++) {
                const dx = particles[i].x - particles[j].x;
                const dy = particles[i].y - particles[j].y;
                const dist = Math.sqrt(dx * dx + dy * dy);

                if (dist < 100) {
                    const alpha = (1 - dist / 100) * 0.08;
                    ctx.beginPath();
                    ctx.moveTo(particles[i].x, particles[i].y);
                    ctx.lineTo(particles[j].x, particles[j].y);
                    ctx.strokeStyle = `rgba(${colorVal}, ${colorVal}, ${colorVal}, ${alpha})`;
                    ctx.lineWidth = 0.5;
                    ctx.stroke();
                }
            }
        }

        requestAnimationFrame(animate);
    }
    animate();

    document.addEventListener('mousemove', e => {
        mouse.x = e.clientX;
        mouse.y = e.clientY;
    });

    document.addEventListener('mouseleave', () => {
        mouse.x = -1000;
        mouse.y = -1000;
    });
}

/* ==========================================================================
   TYPEWRITER EFFECT (UZBEK LANGUAGE)
   ========================================================================== */
function initTypewriter() {
    const el = document.getElementById('tagline');
    if (!el) return;

    const phrases = [
        'Developer • Creator • Tech Enthusiast',
        'Minimalizm va zamonaviy kod arxitekturasi 💻',
        'Muammolarga chiroyli yechimlar izlovchi 🚀',
        'Sun\'iy intellekt ishqibozi 🧠',
    ];

    let pIndex = 0;
    let charIndex = 0;
    let isDeleting = false;
    let speed = 60;

    function type() {
        const current = phrases[pIndex];

        if (isDeleting) {
            el.textContent = current.substring(0, charIndex - 1);
            charIndex--;
            speed = 30;
        } else {
            el.textContent = current.substring(0, charIndex + 1);
            charIndex++;
            speed = 60 + Math.random() * 40;
        }

        if (!isDeleting && charIndex === current.length) {
            speed = 2500; // Pause at end of phrase
            isDeleting = true;
        } else if (isDeleting && charIndex === 0) {
            isDeleting = false;
            pIndex = (pIndex + 1) % phrases.length;
            speed = 400; // Pause before new phrase
        }

        setTimeout(type, speed);
    }

    setTimeout(type, 1000);
}

/* ==========================================================================
   COUNTERS
   ========================================================================== */
function initCounters() {
    const counters = document.querySelectorAll('.stat-num[data-target]');
    let hasCounted = false;

    const observer = new IntersectionObserver(entries => {
        entries.forEach(entry => {
            if (entry.isIntersecting && !hasCounted) {
                hasCounted = true;
                counters.forEach(c => {
                    const target = parseInt(c.dataset.target);
                    animateCounter(c, target);
                });
            }
        });
    }, { threshold: 0.5 });

    counters.forEach(c => observer.observe(c));
}

function animateCounter(el, target) {
    const duration = 2000;
    const start = performance.now();

    function update(now) {
        const elapsed = now - start;
        const progress = Math.min(elapsed / duration, 1);
        const ease = 1 - Math.pow(1 - progress, 3); // Ease out cubic
        const value = Math.floor(ease * target);

        if (target >= 1000) {
            el.textContent = (value / 1000).toFixed(1) + 'K';
        } else {
            el.textContent = value + '+';
        }

        if (progress < 1) {
            requestAnimationFrame(update);
        } else {
            el.textContent = target >= 1000 ? (target / 1000).toFixed(1) + 'K' : target + '+';
        }
    }
    requestAnimationFrame(update);
}

/* ==========================================================================
   CUSTOM MONOCHROME CURSOR
   ========================================================================== */
function initCustomCursor() {
    if (window.matchMedia('(max-width: 768px)').matches) return;

    const cursor = document.getElementById('monoCursor');
    if (!cursor) return;

    let cx = 0, cy = 0;
    let mx = 0, my = 0;

    document.addEventListener('mousemove', e => {
        mx = e.clientX;
        my = e.clientY;
    });

    function update() {
        cx += (mx - cx) * 0.15;
        cy += (my - cy) * 0.15;
        cursor.style.left = cx + 'px';
        cursor.style.top = cy + 'px';
        requestAnimationFrame(update);
    }
    update();

    // Hover states
    const hoverables = document.querySelectorAll('a, button, .interest-card, .skill-tag');
    hoverables.forEach(el => {
        el.addEventListener('mouseenter', () => {
            cursor.style.width = '40px';
            cursor.style.height = '40px';
        });
        el.addEventListener('mouseleave', () => {
            cursor.style.width = '24px';
            cursor.style.height = '24px';
        });
    });
}

/* ==========================================================================
   3D TILT EFFECT
   ========================================================================== */
function init3DTilt() {
    const cards = document.querySelectorAll('[data-tilt]');

    cards.forEach(card => {
        card.addEventListener('mousemove', e => {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;

            const cx = rect.width / 2;
            const cy = rect.height / 2;

            const rotateX = ((cy - y) / cy) * 8;
            const rotateY = ((x - cx) / cx) * 8;

            card.style.transform = `perspective(800px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
            
            // Set local custom properties for link cards border glow positions
            if (card.classList.contains('link-item')) {
                const px = (x / rect.width) * 100;
                const py = (y / rect.height) * 100;
                card.style.setProperty('--mouse-x', `${px}%`);
                card.style.setProperty('--mouse-y', `${py}%`);
            }
        });

        card.addEventListener('mouseleave', () => {
            card.style.transform = 'perspective(800px) rotateX(0) rotateY(0)';
            card.style.transition = 'transform 0.5s cubic-bezier(0.16, 1, 0.3, 1)';
        });

        card.addEventListener('mouseenter', () => {
            card.style.transition = 'none';
        });
    });
}
