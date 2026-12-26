document.getElementById('currentYear').textContent = new Date().getFullYear();

// Popup
const popupOverlay = document.getElementById('popupOverlay');
const popupModal = document.getElementById('popupModal');
const popupClose = document.getElementById('popupClose');

function openPopup() {
    popupOverlay.classList.add('active');
    popupModal.classList.add('active');
    document.body.style.overflow = 'hidden';
}

function closePopup() {
    popupOverlay.classList.remove('active');
    popupModal.classList.remove('active');
    document.body.style.overflow = '';
}

popupOverlay.addEventListener('click', closePopup);
popupClose.addEventListener('click', closePopup);

document.querySelectorAll('#earlyAccessBtn, #startJourneyBtn, #enquireBtn').forEach(btn => {
    if (btn) {
        btn.addEventListener('click', e => {
            e.preventDefault();
            openPopup();
        });
    }
});

document.querySelectorAll('.enquire-trigger').forEach(btn => btn.addEventListener('click', openPopup));

document.addEventListener('keydown', e => {
    if (e.key === 'Escape') closePopup();
});

window.addEventListener('load', () => {
    setTimeout(() => {
        if (!popupModal.classList.contains('active')) openPopup();
    }, 10000);
});

// Mobile menu
function toggleMenu() {
    document.getElementById('mobileMenu').classList.toggle('active');
    document.querySelector('.mobile-menu-btn').classList.toggle('active');
}

function toggleServicesAccordion() {
    document.getElementById('servicesAccordion').classList.toggle('open');
    document.getElementById('servicesArrow').classList.toggle('open');
}

document.querySelectorAll('#mobileMenu a').forEach(l => {
    l.addEventListener('click', () => {
        document.getElementById('mobileMenu').classList.remove('active');
        document.querySelector('.mobile-menu-btn').classList.remove('active');
    })
});

// Navbar scroll
window.addEventListener('scroll', () => {
    document.querySelector('.navbar').classList.toggle('scrolled', window.scrollY > 50);
});

// Scroll to top
const scrollBtn = document.getElementById('scrollToTop');
window.addEventListener('scroll', () => {
    scrollBtn.classList.toggle('show', window.pageYOffset > 400);
});
scrollBtn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

// WhatsApp
function openWhatsAppChat() {
    window.open(`https://wa.me/919986307130?text=${encodeURIComponent('Hi! I am interested in Insync Realty Services. Please share the details.')}`, '_blank');
}
document.getElementById('whatsappBtn').addEventListener('click', openWhatsAppChat);

const mWa = document.getElementById('mobileWhatsappBtn');
if (mWa) {
    mWa.addEventListener('click', openWhatsAppChat);
}

// ============================================================
// HERO ANIMATION — WITH INLINE-BLOCK WORD WRAP FIX
// ============================================================
document.addEventListener("DOMContentLoaded", () => {

    function injectChars(el, segments, baseDelay, stagger) {
        let idx = 0;
        segments.forEach(({ text, gradient }) => {
            let parent = el;
            if (gradient) {
                parent = document.createElement('span');
                parent.className = 'gradient-text';
                parent.style.display = 'inline';
                el.appendChild(parent);
            }

            const words = text.split(' ');

            words.forEach((word, wordIndex) => {
                if (!word) return;

                const wordWrap = document.createElement('span');
                wordWrap.style.display = 'inline-block';
                wordWrap.style.whiteSpace = 'nowrap';
                parent.appendChild(wordWrap);

                for (const ch of word) {
                    const span = document.createElement('span');
                    span.className = gradient ? 'char-anim gradient-text' : 'char-anim';
                    span.style.animationDelay = `${(baseDelay + idx * stagger).toFixed(3)}s`;
                    span.textContent = ch;
                    wordWrap.appendChild(span);
                    idx++;
                }

                if (wordIndex < words.length - 1) {
                    const spaceNode = document.createTextNode(' ');
                    parent.appendChild(spaceNode);
                    idx++; 
                }
            });
        });
        return baseDelay + idx * stagger;
    }

    const h1El = document.getElementById('hero-h1');
    h1El.innerHTML = '';
    h1El.classList.remove('opacity-0');

    // --- Line 1: Static Animated Text ---
    const line1 = document.createElement('span');
    line1.style.display = 'block';
    h1El.appendChild(line1);

    // --- Line 2: Typewriter Wrapper ---
    const line2Wrapper = document.createElement('span');
    line2Wrapper.style.display = 'block';
    line2Wrapper.style.minHeight = '1.2em'; 
    h1El.appendChild(line2Wrapper);

    const line2 = document.createElement('span');
    line2.className = 'gradient-text';
    line2Wrapper.appendChild(line2);

    const cursor = document.createElement('span');
    cursor.className = 'gradient-text typewriter-cursor';
    cursor.textContent = '|';
    cursor.style.display = 'none'; 
    line2Wrapper.appendChild(cursor);

    // Animate Line 1
    let afterH1 = injectChars(line1, [{ text: 'We Solve The Real Problem In Real Estate', gradient: false }], 0.4, 0.025);

    // --- Paragraph Animation ---
    const pEl = document.getElementById('hero-p');
    pEl.innerHTML = '';
    pEl.classList.remove('opacity-0');

    const paraText = 'A curated platform for strategic solutions that accelerate project sales, maximize inventory turnover, and deliver exceptional investor returns across all residential segments.';
    const paraStart = afterH1 + 0.3; 
    const paraEnd = injectChars(pEl, [{ text: paraText, gradient: false }], paraStart, 0.008);

    // --- Button Animations ---
    const buttonsDelay = (paraEnd + 0.3).toFixed(2);
    const animBtns = document.querySelector('.anim-buttons');
    if (animBtns) {
        animBtns.style.animationDelay = buttonsDelay + 's';
    }

    // --- SMOOTH Typewriter Logic ---
    const typeWords = ["Accountability", "Market Expertise", "Sales Velocity", "Cashflow Certainty"];
    let wordIdx = 0;
    let charIdx = 0;
    let isDeleting = false;

    function typeWriterEffect() {
        const currentWord = typeWords[wordIdx];
        
        if (isDeleting) {
            charIdx--;
        } else {
            charIdx++;
        }

        line2.textContent = currentWord.substring(0, charIdx);

        // ORGANIC SPEED MANAGEMENT
        // Base speeds: 75ms for typing (snappy but readable), 30ms for deleting (fast and smooth)
        let typeSpeed = isDeleting ? 30 : 75; 

        // Add slight randomness (between 0ms and 40ms) to typing to make it feel human and fluid
        if (!isDeleting) {
            typeSpeed += Math.random() * 40; 
        }

        if (!isDeleting && charIdx === currentWord.length) {
            // Word is finished typing. Pause for exactly 2 seconds so the user can read it.
            typeSpeed = 2000; 
            isDeleting = true;
        } else if (isDeleting && charIdx === 0) {
            // Word is finished deleting. Quick 0.4s pause before the next word starts.
            isDeleting = false;
            wordIdx = (wordIdx + 1) % typeWords.length;
            typeSpeed = 400; 
        }

        requestAnimationFrame(() => {
            setTimeout(typeWriterEffect, typeSpeed);
        });
    }

    // --- Start Typewriter EXACTLY when Heading 1 ends ---
    const typeWriterStartDelay = (afterH1 * 1000) + 100; 
    
    setTimeout(() => {
        cursor.style.display = 'inline'; 
        typeWriterEffect();              
    }, typeWriterStartDelay);

    // --- Hero Slide Rotation ---
    let currentSlide = 0;
    const slides = document.querySelectorAll('.bg-slide');
    const dots = document.querySelectorAll('.slide-dot');

    function showSlide(i) {
        slides.forEach((s, j) => {
            s.classList.remove('active');
            dots[j].classList.remove('active');
        });
        slides[i].classList.add('active');
        dots[i].classList.add('active');
    }

    setInterval(() => {
        currentSlide = (currentSlide + 1) % slides.length;
        showSlide(currentSlide);
    }, 6000);

    dots.forEach((dot, i) => {
        dot.addEventListener('click', () => {
            currentSlide = i;
            showSlide(i);
        });
    });
});

// Scroll reveal
document.addEventListener("DOMContentLoaded", () => {
    const obs = new IntersectionObserver((entries, o) => {
        entries.forEach(e => {
            if (e.isIntersecting) {
                e.target.classList.add('active');
                o.unobserve(e.target);
            }
        });
    }, { threshold: 0.5 });

    document.querySelectorAll('.reveal-element').forEach(el => obs.observe(el));

    const og = document.querySelector('#overview .grid');
    if (og) {
        const io = new IntersectionObserver((entries, o) => {
            entries.forEach(e => {
                if (e.isIntersecting) {
                    document.querySelectorAll('.overview-img-wrap').forEach(w => w.classList.add('active'));
                    o.unobserve(e.target);
                }
            });
        }, { threshold: 0.3 });
        io.observe(og);
    }

    const pho = new IntersectionObserver((entries, o) => {
        entries.forEach(e => {
            if (e.isIntersecting) {
                e.target.classList.add('active');
                o.unobserve(e.target);
            }
        });
    }, { threshold: 0.5 });

    document.querySelectorAll('.props-header-reveal').forEach(el => pho.observe(el));

    const pro = new IntersectionObserver((entries, o) => {
        entries.forEach(e => {
            if (e.isIntersecting) {
                e.target.classList.add('active');
                o.unobserve(e.target);
            }
        });
    }, { threshold: 0.3 });

    document.querySelectorAll('.property-reveal').forEach(el => pro.observe(el));

    const co = new IntersectionObserver((entries, o) => {
        entries.forEach(e => {
            if (e.isIntersecting) {
                e.target.classList.add('active');
                o.unobserve(e.target);
            }
        });
    }, { threshold: 0.45 });

    document.querySelectorAll('.contact-header-reveal, .contact-map-reveal, .contact-form-reveal').forEach(el => co.observe(el));
});

// Smooth scroll
document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', function (e) {
        e.preventDefault();
        const t = document.querySelector(this.getAttribute('href'));
        if (t) {
            window.scrollTo({
                top: t.offsetTop - 80,
                behavior: 'smooth'
            });
        }
    });
});

// Form validation
const patterns = {
    name: /^[a-zA-Z\s]{3,}$/,
    email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/
};

function validateField(input, type, iti = null) {
    const wrapper = input.closest('.input-wrapper');
    let isValid = type === 'phone' ? (iti ? iti.isValidNumber() : false) : patterns[type].test(input.value.trim());

    if (input.value.trim() === '') {
        wrapper.classList.remove('success');
        wrapper.classList.add('error');
        return false;
    }

    if (isValid) {
        wrapper.classList.remove('error');
        wrapper.classList.add('success');
    } else {
        wrapper.classList.remove('success');
        wrapper.classList.add('error');
    }
    return isValid;
}

function setupFormValidation(formId, nameId, phoneId, emailId) {
    const form = document.getElementById(formId),
        nameInput = document.getElementById(nameId),
        phoneInput = document.getElementById(phoneId),
        emailInput = document.getElementById(emailId);

    if (!form) return;

    let iti;
    if (phoneInput) {
        iti = window.intlTelInput(phoneInput, {
            initialCountry: "in",
            separateDialCode: true,
            loadUtils: () => import("https://cdn.jsdelivr.net/npm/intl-tel-input@25.11.3/build/js/utils.js")
        });
    }

    nameInput.addEventListener('input', e => {
        e.target.value = e.target.value.replace(/[^a-zA-Z\s]/g, '');
        nameInput.value.length > 0 ? validateField(nameInput, 'name') : nameInput.closest('.input-wrapper').classList.remove('error', 'success');
    });

    phoneInput.addEventListener('input', e => {
        e.target.value = e.target.value.replace(/\D/g, '');
        if (e.target.value.length > 10) e.target.value = e.target.value.slice(0, 10);
        phoneInput.value.length > 0 ? validateField(phoneInput, 'phone', iti) : phoneInput.closest('.input-wrapper').classList.remove('error', 'success');
    });

    emailInput.addEventListener('input', () => {
        emailInput.value.length > 0 ? validateField(emailInput, 'email') : emailInput.closest('.input-wrapper').classList.remove('error', 'success');
    });

    nameInput.addEventListener('blur', () => validateField(nameInput, 'name'));
    phoneInput.addEventListener('blur', () => validateField(phoneInput, 'phone', iti));
    emailInput.addEventListener('blur', () => validateField(emailInput, 'email'));

    form.addEventListener('submit', function (e) {
        e.preventDefault();
        const ok = validateField(nameInput, 'name') & validateField(phoneInput, 'phone', iti) & validateField(emailInput, 'email');

        if (ok) {
            const sb = form.querySelector('button[type="submit"]');
            sb.disabled = true;
            sb.style.opacity = '0.6';

            const sp = sb.querySelector('span.btn-text');
            if (sp) sp.textContent = 'Submitting...';

            if (iti) {
                const hidden = document.createElement('input');
                hidden.type = 'hidden';
                hidden.name = phoneInput.getAttribute('name');
                hidden.value = iti.getNumber();
                phoneInput.removeAttribute('name');
                form.appendChild(hidden);
            }

            form.submit();
        }
    });
}

setupFormValidation('contactForm', 'contactName', 'contactPhone', 'contactEmail');
setupFormValidation('popupForm', 'popupName', 'popupPhone', 'popupEmail');
