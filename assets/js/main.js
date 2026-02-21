document.addEventListener('DOMContentLoaded', () => {
    const navbar = document.querySelector('.navbar');

    // Splash Screen Logic (Session-based persistence)
    const splash = document.getElementById('splash-screen');
    const hasShownSplash = sessionStorage.getItem('splashShown');

    if (splash) {
        if (hasShownSplash) {
            // Already shown in this session, remove immediately
            splash.style.display = 'none';
            splash.remove();
        } else {
            // First time in this session, show animation
            setTimeout(() => {
                splash.classList.add('hidden');
                setTimeout(() => {
                    splash.remove();
                    sessionStorage.setItem('splashShown', 'true');
                }, 1200);
            }, 4500);
        }
    }

    // Navbar Scroll Effect
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
    });

    // Gallery Filtering
    const tabBtns = document.querySelectorAll('.tab-btn');
    const galleryItems = document.querySelectorAll('.gallery-item');

    tabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            tabBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            const filter = btn.getAttribute('data-filter');

            galleryItems.forEach(item => {
                if (filter === 'all' || item.getAttribute('data-category') === filter) {
                    item.style.display = 'block';
                    setTimeout(() => item.style.opacity = '1', 10);
                } else {
                    item.style.opacity = '0';
                    setTimeout(() => item.style.display = 'none', 500);
                }
            });
        });
    });

    // Modal Handling (Lightbox & Trust)
    const modalOverlay = document.getElementById('modal-overlay');
    const modalBody = document.getElementById('modal-body');
    const closeModal = document.querySelector('.close-modal');

    function openModal(content) {
        modalBody.innerHTML = content;
        modalOverlay.classList.add('active');
        document.body.style.overflow = 'hidden';
    }

    closeModal.addEventListener('click', () => {
        modalOverlay.classList.remove('active');
        document.body.style.overflow = 'auto';
    });

    // Lightbox for Gallery Images
    document.querySelectorAll('.gallery-item img').forEach(img => {
        img.addEventListener('click', () => {
            openModal(`<div class="lightbox-content"><img src="${img.src}" alt="Gallery Item"></div>`);
        });
    });

    // WhatsApp Inquiry with Name Prompt
    window.initiateInquiry = function (productName, productImg) {
        const name = prompt("Please enter your name to proceed with the inquiry:");
        if (name) {
            const message = `Namaste! I am ${name}. I am interested in knowing more about the ${productName}. 
            Product Reference: ${productImg}`;
            const whatsappUrl = `https://wa.me/919850096951?text=${encodeURIComponent(message)}`;
            window.open(whatsappUrl, '_blank');
        }
    };

    // Trust Pop-up Trigger
    window.showTrustInfo = function () {
        const trustContent = `
            <div class="trust-popup-card">
                <h2>The Mark of Purity</h2>
                <p>At Shri Gajendra Jewellers, every ornament tells a story of trust and heritage.</p>
                <div class="purity-select">
                    <div class="purity-option">
                        <h4>22 Karat (91.6)</h4>
                        <p>Perfect for heavy handcrafted bridal necklaces and daily wear ornaments. Highly durable and classic.</p>
                    </div>
                    <div class="purity-option">
                        <h4>24 Karat (99.9)</h4>
                        <p>The purest form of gold. Ideal for investment coins, bars, and certain traditional Vedic jewellery.</p>
                    </div>
                </div>
                <p style="margin-top: 20px; color: var(--gold);">*All our gold is BIS Hallmarked for guaranteed purity.</p>
            </div>
        `;
        openModal(trustContent);
    };

    // Ripple Effect (Existing)
    document.addEventListener('click', (e) => {
        const ripple = document.createElement('div');
        ripple.className = 'ripple';
        const target = e.target.closest('a, button, .product-card, .gallery-item');
        if (!target) return;
        const rect = target.getBoundingClientRect();
        const size = Math.max(rect.width, rect.height);
        ripple.style.width = ripple.style.height = `${size}px`;
        ripple.style.left = `${e.clientX - rect.left - size / 2}px`;
        ripple.style.top = `${e.clientY - rect.top - size / 2}px`;
        target.appendChild(ripple);
        setTimeout(() => ripple.remove(), 600);
    });

    // Smooth Scrolling (Existing)
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const targetId = this.getAttribute('href');
            if (targetId === '#') return;
            const targetElement = document.querySelector(targetId);
            if (targetElement) {
                window.scrollTo({ top: targetElement.offsetTop - 80, behavior: 'smooth' });
            }
        });
    });

    // Intersection Observer for Fade-up Animation
    const observerOptions = {
        threshold: 0.1
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('fade-in');
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);

    // Cinematic Background - Golden Particles Generation
    function createParticles() {
        const containers = document.querySelectorAll('.particles-container');
        containers.forEach(container => {
            for (let i = 0; i < 20; i++) {
                const particle = document.createElement('div');
                particle.className = 'particle';

                // Randomize particle properties
                const size = Math.random() * 3 + 1;
                const left = Math.random() * 100;
                const animDuration = Math.random() * 5 + 5;
                const animDelay = Math.random() * 8;

                particle.style.width = `${size}px`;
                particle.style.height = `${size}px`;
                particle.style.left = `${left}%`;
                particle.style.animationDuration = `${animDuration}s`;
                particle.style.animationDelay = `${animDelay}s`;

                container.appendChild(particle);
            }
        });
    }
    createParticles();
});

// Helper for Fade-in style (normally in CSS but adding here for dynamic elements)
const style = document.createElement('style');
style.textContent = `
    .fade-in {
        opacity: 1 !important;
        transform: translateY(0) !important;
    }
    .ripple {
        position: absolute;
        border-radius: 50%;
        background: rgba(212, 175, 55, 0.3);
        transform: scale(0);
        animation: rippleEffect 0.6s linear;
        pointer-events: none;
    }
    @keyframes rippleEffect {
        to {
            transform: scale(4);
            opacity: 0;
        }
    }
    .product-card { position: relative; overflow: hidden; }
`;
document.head.appendChild(style);
