/**
 * PORTFOLIO CLIENT SIDE LOGIC - MARIO MICHOAGAN
 * Vanilla ES6 JavaScript
 */

/**
 * Initialise ou ré-initialise toutes les icônes Lucide du DOM.
 * Défensif : ne plante pas si lucide n'est pas encore chargé.
 */
function initIcons() {
    if (typeof lucide !== 'undefined' && typeof lucide.createIcons === 'function') {
        lucide.createIcons();
    }
}

document.addEventListener('DOMContentLoaded', () => {
    // Initialisation des icônes Lucide
    initIcons();

    // 1. ÉCRAN DE CHARGEMENT (Loader)
    window.addEventListener('load', () => {
        const loader = document.getElementById('loader');
        setTimeout(() => {
            loader.style.opacity = '0';
            setTimeout(() => {
                loader.style.visibility = 'hidden';
                document.body.classList.add('loaded');
            }, 500);
        }, 1000); // Temps minimal pour admirer le loader premium
    });

    // 2. CANVAS DE PARTICULES (Arrière-plan interactif)
    const canvas = document.getElementById('bg-canvas');
    const ctx = canvas.getContext('2d');

    let particles = [];
    const maxParticles = 60;
    const connectionDist = 120;
    const mouse = { x: null, y: null, radius: 150 };

    // Redimensionnement
    function resizeCanvas() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    }
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    // Suivi de la souris
    window.addEventListener('mousemove', (e) => {
        mouse.x = e.clientX;
        mouse.y = e.clientY;
    });

    window.addEventListener('mouseleave', () => {
        mouse.x = null;
        mouse.y = null;
    });

    // Classe Particule
    class Particle {
        constructor() {
            this.x = Math.random() * canvas.width;
            this.y = Math.random() * canvas.height;
            this.vx = (Math.random() - 0.5) * 0.35; // Vitesse très lente
            this.vy = (Math.random() - 0.5) * 0.35;
            this.radius = Math.random() * 2 + 1; // Petits points discrets
        }

        update() {
            // Déplacement
            this.x += this.vx;
            this.y += this.vy;

            // Collision avec les bords
            if (this.x < 0 || this.x > canvas.width) this.vx = -this.vx;
            if (this.y < 0 || this.y > canvas.height) this.vy = -this.vy;

            // Attraction légère vers la souris
            if (mouse.x !== null && mouse.y !== null) {
                const dx = mouse.x - this.x;
                const dy = mouse.y - this.y;
                const dist = Math.hypot(dx, dy);
                if (dist < mouse.radius) {
                    const force = (mouse.radius - dist) / mouse.radius;
                    this.x += (dx / dist) * force * 0.4;
                    this.y += (dy / dist) * force * 0.4;
                }
            }
        }

        draw() {
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
            ctx.fillStyle = 'rgba(0, 242, 254, 0.45)';
            ctx.fill();
        }
    }

    // Initialisation
    function initParticles() {
        particles = [];
        for (let i = 0; i < maxParticles; i++) {
            particles.push(new Particle());
        }
    }
    initParticles();

    // Boucle d'animation
    function animateParticles() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        // Mise à jour et dessin
        particles.forEach(p => {
            p.update();
            p.draw();
        });

        // Connexions entre particules
        for (let i = 0; i < particles.length; i++) {
            for (let j = i + 1; j < particles.length; j++) {
                const dx = particles[i].x - particles[j].x;
                const dy = particles[i].y - particles[j].y;
                const dist = Math.hypot(dx, dy);

                if (dist < connectionDist) {
                    // Opacité décroissante avec la distance
                    const alpha = (1 - (dist / connectionDist)) * 0.15;
                    ctx.beginPath();
                    ctx.moveTo(particles[i].x, particles[i].y);
                    ctx.lineTo(particles[j].x, particles[j].y);
                    ctx.strokeStyle = `rgba(0, 242, 254, ${alpha})`;
                    ctx.lineWidth = 0.8;
                    ctx.stroke();
                }
            }

            // Connexions avec la souris
            if (mouse.x !== null && mouse.y !== null) {
                const dx = particles[i].x - mouse.x;
                const dy = particles[i].y - mouse.y;
                const dist = Math.hypot(dx, dy);

                if (dist < mouse.radius) {
                    const alpha = (1 - (dist / mouse.radius)) * 0.2;
                    ctx.beginPath();
                    ctx.moveTo(particles[i].x, particles[i].y);
                    ctx.lineTo(mouse.x, mouse.y);
                    ctx.strokeStyle = `rgba(127, 0, 255, ${alpha})`;
                    ctx.lineWidth = 0.8;
                    ctx.stroke();
                }
            }
        }

        requestAnimationFrame(animateParticles);
    }
    animateParticles();

    // 3. BURGER MENU (Mobile)
    const burgerMenu = document.querySelector('.burger-menu');
    const navLinksContainer = document.querySelector('.nav-links');
    const navLinks = document.querySelectorAll('.nav-link');

    burgerMenu.addEventListener('click', () => {
        burgerMenu.classList.toggle('active');
        navLinksContainer.classList.toggle('active');
    });

    // Fermeture du menu mobile au clic sur un lien
    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            burgerMenu.classList.remove('active');
            navLinksContainer.classList.remove('active');
        });
    });

    // 4. ANIMATION NAVBAR AU SCROLL & TRACKING SECTION ACTIVE
    const navbar = document.querySelector('.navbar');
    const sections = document.querySelectorAll('section');

    window.addEventListener('scroll', () => {
        // Changement de style navbar
        if (window.scrollY > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }

        // Section active dans le menu
        let currentSection = '';
        sections.forEach(sec => {
            const secTop = sec.offsetTop - 120; // compensation pour la hauteur de la navbar
            const secHeight = sec.clientHeight;
            if (window.scrollY >= secTop && window.scrollY < secTop + secHeight) {
                currentSection = sec.getAttribute('id');
            }
        });

        if (currentSection) {
            navLinks.forEach(link => {
                link.classList.remove('active');
                if (link.getAttribute('data-section') === currentSection) {
                    link.classList.add('active');
                }
            });
        }
    });

    // 5. ANIMATIONS AU SCROLL & INTERSECTION OBSERVER
    const revealElements = document.querySelectorAll('.scroll-reveal');

    const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('revealed');
                
                // Si c'est la section à propos, démarrer les compteurs
                if (entry.target.id === 'about') {
                    startCounters();
                }
                
                // Si c'est la section compétences, charger les barres de progression
                if (entry.target.id === 'skills') {
                    loadProgressBars();
                }

                // Cesser d'observer après révélation
                revealObserver.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.15 // l'élément doit être visible à 15% pour s'activer
    });

    revealElements.forEach(el => revealObserver.observe(el));

    // 6. COMPTEURS ANIMÉS (Stats)
    let countersStarted = false;

    function startCounters() {
        if (countersStarted) return;
        countersStarted = true;

        const statNumbers = document.querySelectorAll('.stat-number');
        statNumbers.forEach(num => {
            const target = parseInt(num.getAttribute('data-target'));
            let current = 0;
            const duration = 1500; // 1.5s
            const increment = target / (duration / 16); // ~60fps

            const updateCount = () => {
                current += increment;
                if (current < target) {
                    num.innerText = Math.floor(current);
                    requestAnimationFrame(updateCount);
                } else {
                    num.innerText = target;
                }
            };
            updateCount();
        });
    }

    // 7. BARRES DE PROGRESSION DES COMPÉTENCES
    function loadProgressBars() {
        const progressBars = document.querySelectorAll('.progress-bar');
        progressBars.forEach(bar => {
            const val = bar.getAttribute('data-val');
            bar.style.width = val;
        });
    }

    // 8. ACCORDÉON FAQ
    const faqQuestions = document.querySelectorAll('.faq-question');

    faqQuestions.forEach(question => {
        question.addEventListener('click', () => {
            const faqItem = question.parentElement;
            const faqAnswer = faqItem.querySelector('.faq-answer');
            const isActive = faqItem.classList.contains('active');

            // Fermer tous les autres accordéons
            document.querySelectorAll('.faq-item').forEach(item => {
                item.classList.remove('active');
                item.querySelector('.faq-answer').style.maxHeight = null;
            });

            // Ouvrir l'actuel
            if (!isActive) {
                faqItem.classList.add('active');
                faqAnswer.style.maxHeight = faqAnswer.scrollHeight + 'px';
            }
        });
    });

    // 9. CARROUSEL TÉMOIGNAGES
    const testimonialCards = document.querySelectorAll('.testimonial-card');
    const testimonialNavBtns = document.querySelectorAll('.t-nav-btn');
    let currentTestimonial = 0;
    let testimonialInterval;

    function showTestimonial(index) {
        testimonialCards.forEach(card => card.classList.remove('active'));
        testimonialNavBtns.forEach(btn => btn.classList.remove('active'));

        testimonialCards[index].classList.add('active');
        testimonialNavBtns[index].classList.add('active');
        currentTestimonial = index;
    }

    testimonialNavBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const slide = parseInt(btn.getAttribute('data-slide'));
            showTestimonial(slide);
            resetTestimonialTimer();
        });
    });

    function resetTestimonialTimer() {
        clearInterval(testimonialInterval);
        testimonialInterval = setInterval(() => {
            let nextIndex = (currentTestimonial + 1) % testimonialCards.length;
            showTestimonial(nextIndex);
        }, 6000); // Change toutes les 6 secondes
    }
    resetTestimonialTimer();

    // 10. MODALES DES PROJETS DÉTAILLÉS
    const projectCards = document.querySelectorAll('.project-card');
    const projectModal = document.getElementById('project-modal');
    const modalCloseBtn = document.querySelector('.modal-close');
    const modalBody = document.querySelector('.modal-body');
    const modalOverlay = document.querySelector('.modal-overlay');

    function openModal(projectId) {
        const template = document.getElementById(`tmpl-${projectId}`);
        if (!template) return;

        // Insère le template
        modalBody.innerHTML = template.innerHTML;

        // Active les icônes lucide injectées dynamiquement
        initIcons();

        // Affiche la modale
        projectModal.classList.add('active');
        document.body.style.overflow = 'hidden'; // bloque le scroll du fond
    }

    function closeModal() {
        projectModal.classList.remove('active');
        document.body.style.overflow = 'auto'; // débloque le scroll du fond
        setTimeout(() => {
            modalBody.innerHTML = '';
        }, 400); // Attendre la fin de la transition d'opacité
    }

    projectCards.forEach(card => {
        card.addEventListener('click', () => {
            const projectId = card.getAttribute('data-project');
            openModal(projectId);
        });
    });

    modalCloseBtn.addEventListener('click', closeModal);
    modalOverlay.addEventListener('click', closeModal);
    window.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && projectModal.classList.contains('active')) {
            closeModal();
        }
    });

    // 11. FORMULAIRE DE CONTACT AVEC VALIDATION ET MOCK ENVOI
    const contactForm = document.getElementById('contact-form');
    const formStatus = document.getElementById('form-status');

    contactForm.addEventListener('submit', (e) => {
        e.preventDefault();

        // Récupération des valeurs
        const name = document.getElementById('form-name').value.trim();
        const email = document.getElementById('form-email').value.trim();
        const subject = document.getElementById('form-subject').value.trim();
        const message = document.getElementById('form-message').value.trim();

        // Double vérification client
        if (!name || !email || !subject || !message) {
            formStatus.className = 'form-status error';
            formStatus.innerText = 'Veuillez remplir tous les champs requis.';
            return;
        }

        // Effet de chargement
        const submitBtn = contactForm.querySelector('button[type="submit"]');
        const submitBtnText = submitBtn.querySelector('span');
        const originalText = submitBtnText.innerText;
        submitBtnText.innerText = 'Envoi en cours...';
        submitBtn.disabled = true;

        // Simulation d'envoi réseau
        setTimeout(() => {
            submitBtnText.innerText = originalText;
            submitBtn.disabled = false;
            
            // Succès
            formStatus.className = 'form-status success';
            formStatus.innerText = 'Votre message a été envoyé avec succès ! Je reviendrai vers vous rapidement.';
            contactForm.reset();

            // Effacer le statut après 5 secondes
            setTimeout(() => {
                formStatus.innerText = '';
                formStatus.className = 'form-status';
            }, 5000);
        }, 1500);
    });

    // 12. RETOUR EN HAUT (Back-to-top)
    const backToTopBtn = document.getElementById('back-to-top');

    window.addEventListener('scroll', () => {
        if (window.scrollY > 400) {
            backToTopBtn.style.opacity = '1';
            backToTopBtn.style.pointerEvents = 'auto';
        } else {
            backToTopBtn.style.opacity = '0';
            backToTopBtn.style.pointerEvents = 'none';
        }
    });

    backToTopBtn.addEventListener('click', () => {
        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    });
});
