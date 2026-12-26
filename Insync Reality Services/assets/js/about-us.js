document.getElementById('currentYear').textContent = new Date().getFullYear();

// WhatsApp
function openWhatsAppChat() {
    window.open(`https://wa.me/919986307130?text=${encodeURIComponent('Hi! I am interested in Insync Realty Services. Please share the details.')}`, '_blank');
}
document.getElementById('whatsappBtn').addEventListener('click', openWhatsAppChat);


// Navbar Handlers
function toggleMenu() {
    document.getElementById('mobileMenu').classList.toggle('active');
    document.querySelector('.mobile-menu-btn').classList.toggle('active');
}

function toggleServicesAccordion() {
    document.getElementById('servicesAccordion').classList.toggle('open');
    document.getElementById('servicesArrow').classList.toggle('open');
}

window.addEventListener('scroll', () => {
    document.getElementById('navbar').classList.toggle('scrolled', window.scrollY > 60);
    document.getElementById('scrollToTop').classList.toggle('show', window.scrollY > 400);
});

document.getElementById('scrollToTop').addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

// Reveal Animations
function initReveal() {
    const singleObs = new IntersectionObserver((entries, obs) => {
        entries.forEach(e => {
            if (e.isIntersecting) {
                const delay = e.target.style.transitionDelay || '0s';
                setTimeout(() => e.target.classList.add('revealed'), parseFloat(delay) * 1000);
                obs.unobserve(e.target);
            }
        });
    }, { threshold: 0.12 });

    document.querySelectorAll('[data-reveal]').forEach(el => singleObs.observe(el));
}

document.addEventListener("DOMContentLoaded", () => {
    initReveal();
});