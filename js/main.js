/* ═══════════════════════════════════════════════════════════
   Enny's Luxury — Main JavaScript
   ═══════════════════════════════════════════════════════════ */

/* ── Cart ───────────────────────────────────────────────────── */
function getCart() {
    try { return JSON.parse(localStorage.getItem('ennyCart')) || []; }
    catch { return []; }
}
function saveCart(cart) {
    localStorage.setItem('ennyCart', JSON.stringify(cart));
}
function updateCartCount() {
    const count = getCart().reduce((s, i) => s + (i.qty || 1), 0);
    document.querySelectorAll('#cart-count').forEach(el => el.textContent = count);
}
function showToast(name) {
    const toast = document.getElementById('cart-toast');
    if (!toast) return;
    const strong = toast.querySelector('strong');
    if (strong) strong.textContent = name ? `${name} added` : 'Added to cart';
    toast.classList.add('show');
    setTimeout(() => toast.classList.remove('show'), 2800);
}
function addToCart(name, price, img) {
    const cart = getCart();
    const idx = cart.findIndex(i => i.name === name);
    if (idx > -1) { cart[idx].qty = (cart[idx].qty || 1) + 1; }
    else { cart.push({ name, price, img, qty: 1 }); }
    saveCart(cart);
    updateCartCount();
    showToast(name);
}
window.addToCart = addToCart;

/* ── Header scroll effect ───────────────────────────────────── */
const header = document.getElementById('main-header');
if (header) {
    const onScroll = () => header.classList.toggle('scrolled', window.scrollY > 40);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
}

/* ── Mobile Nav ─────────────────────────────────────────────── */
const hamburger = document.getElementById('hamburger');
const navLinks   = document.getElementById('nav-links');
if (hamburger && navLinks) {
    hamburger.addEventListener('click', () => {
        hamburger.classList.toggle('open');
        navLinks.classList.toggle('open');
        document.body.style.overflow = navLinks.classList.contains('open') ? 'hidden' : '';
    });
    navLinks.querySelectorAll('a').forEach(a => {
        a.addEventListener('click', () => {
            hamburger.classList.remove('open');
            navLinks.classList.remove('open');
            document.body.style.overflow = '';
        });
    });
    document.addEventListener('click', e => {
        if (!hamburger.contains(e.target) && !navLinks.contains(e.target)) {
            hamburger.classList.remove('open');
            navLinks.classList.remove('open');
            document.body.style.overflow = '';
        }
    });
}

/* ── Hero Carousel ──────────────────────────────────────────── */
(function initCarousel() {
    const track  = document.getElementById('carouselTrack');
    const dots   = document.querySelectorAll('.dot');
    const slides = document.querySelectorAll('.carousel-slide');
    if (!track || slides.length === 0) return;

    let current   = 0;
    let autoTimer = null;
    const INTERVAL = 5500;

    function goTo(idx) {
        slides[current].querySelectorAll('.slide-content > *').forEach(el => {
            el.style.animation = 'none';
        });
        current = (idx + slides.length) % slides.length;
        track.style.transform = `translateX(-${current * 100}%)`;
        dots.forEach((d, i) => d.classList.toggle('active', i === current));

        // Replay animations on entering slide
        const entering = slides[current];
        entering.querySelectorAll('.slide-content > *').forEach((el, i) => {
            el.style.animation = 'none';
            void el.offsetHeight; // force reflow
            el.style.animation = '';
            el.style.animationDelay = `${i * 0.15}s`;
        });
    }

    function startAuto() {
        stopAuto();
        autoTimer = setInterval(() => goTo(current + 1), INTERVAL);
    }
    function stopAuto() {
        clearInterval(autoTimer);
    }

    document.getElementById('prevBtn')?.addEventListener('click', () => { goTo(current - 1); startAuto(); });
    document.getElementById('nextBtn')?.addEventListener('click', () => { goTo(current + 1); startAuto(); });
    dots.forEach(dot => dot.addEventListener('click', () => { goTo(+dot.dataset.index); startAuto(); }));

    // Touch/swipe support
    let touchStartX = 0;
    track.addEventListener('touchstart', e => { touchStartX = e.touches[0].clientX; }, { passive: true });
    track.addEventListener('touchend', e => {
        const dx = touchStartX - e.changedTouches[0].clientX;
        if (Math.abs(dx) > 50) { goTo(dx > 0 ? current + 1 : current - 1); startAuto(); }
    }, { passive: true });

    // Pause on hover
    track.addEventListener('mouseenter', stopAuto);
    track.addEventListener('mouseleave', startAuto);

    // Keyboard
    document.addEventListener('keydown', e => {
        if (e.key === 'ArrowLeft')  { goTo(current - 1); startAuto(); }
        if (e.key === 'ArrowRight') { goTo(current + 1); startAuto(); }
    });

    goTo(0);
    startAuto();
})();

/* ── Animated counters ──────────────────────────────────────── */
function animateCounter(el) {
    const target = +el.dataset.target;
    const duration = 1800;
    const step = 16;
    const increment = target / (duration / step);
    let current = 0;
    const timer = setInterval(() => {
        current += increment;
        if (current >= target) { el.textContent = target.toLocaleString(); clearInterval(timer); }
        else { el.textContent = Math.floor(current).toLocaleString(); }
    }, step);
}

const counterObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            animateCounter(entry.target);
            counterObserver.unobserve(entry.target);
        }
    });
}, { threshold: 0.5 });

document.querySelectorAll('.stat-number').forEach(el => counterObserver.observe(el));

/* ── Scroll reveal ──────────────────────────────────────────── */
const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.style.animationPlayState = 'running';
            revealObserver.unobserve(entry.target);
        }
    });
}, { threshold: 0.15 });

document.querySelectorAll('.reveal-left, .reveal-right, .feature-card, .testimonial-card, .cat-card, .stat-item').forEach(el => {
    el.style.animationPlayState = 'paused';
    revealObserver.observe(el);
});

/* ── Back to top ────────────────────────────────────────────── */
const backToTop = document.getElementById('backToTop');
if (backToTop) {
    window.addEventListener('scroll', () => {
        backToTop.classList.toggle('visible', window.scrollY > 500);
    }, { passive: true });
    backToTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
}

/* ── Newsletter ─────────────────────────────────────────────── */
const nlForm = document.getElementById('newsletterForm');
if (nlForm) {
    nlForm.addEventListener('submit', e => {
        e.preventDefault();
        const email = document.getElementById('nlEmail')?.value;
        if (email) {
            const btn = nlForm.querySelector('button');
            if (btn) { btn.textContent = '✓ Subscribed!'; btn.style.background = '#22c55e'; }
            setTimeout(() => {
                if (btn) { btn.textContent = 'Subscribe'; btn.style.background = ''; }
                nlForm.reset();
            }, 3000);
        }
    });
}

/* ── Active nav highlight on scroll ─────────────────────────── */
const sections = document.querySelectorAll('section[id], div[id]');
const navItems = document.querySelectorAll('#nav-links li a');
const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            navItems.forEach(a => {
                a.classList.toggle('active', a.getAttribute('href') === `#${entry.target.id}`);
            });
        }
    });
}, { threshold: 0.4 });
sections.forEach(s => sectionObserver.observe(s));

/* ── Init cart count ─────────────────────────────────────────── */
updateCartCount();
