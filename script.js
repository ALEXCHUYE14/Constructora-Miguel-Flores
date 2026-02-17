document.addEventListener('DOMContentLoaded', function() {
    AOS.init({ duration: 900, once: true });

    // Navbar scroll
    const navbar = document.getElementById('navbar');
    window.addEventListener('scroll', () => {
        if (window.scrollY > 80) navbar.classList.add('scrolled'); else navbar.classList.remove('scrolled');
    });

    // Burger / Mobile menu
    const burger = document.getElementById('burger');
    const navLinks = document.getElementById('navLinks');
    burger.addEventListener('click', () => {
        const isOpen = navLinks.classList.toggle('show');
        burger.classList.toggle('open', isOpen);
        // prevent body scroll when menu is open
        document.body.classList.toggle('menu-open', isOpen);
    });
    // Close menu on link click (mobile)
    navLinks.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
        navLinks.classList.remove('show');
        burger.classList.remove('open');
        document.body.classList.remove('menu-open');
    }));

    // Calculadora de Presupuesto
    window.calcularPresupuesto = function() {
        const precioBase = parseFloat(document.getElementById('tipo-obra').value);
        const metros = parseFloat(document.getElementById('metros').value);
        const resultadoSpan = document.querySelector('#resultado-presupuesto span');

        if (isNaN(metros) || metros <= 0) {
            alert('Por favor, ingresa un número válido de metros cuadrados.');
            return;
        }

        const total = precioBase * metros;
        let start = 0;
        const end = Math.round(total);
        const duration = 900;
        const step = Math.max(1, Math.floor(end / (duration / 16)));

        const counter = setInterval(() => {
            start += step;
            if (start >= end) {
                resultadoSpan.innerText = `$${end.toLocaleString('es-MX', {minimumFractionDigits: 2})} MXN`;
                clearInterval(counter);
            } else {
                resultadoSpan.innerText = `$${start.toLocaleString('es-MX')} MXN`;
            }
        }, 16);
    };

    // Testimonios carrusel
    let currentSlideIndex = 0;
    const slides = Array.from(document.querySelectorAll('.testimonial-card'));
    const dots = Array.from(document.querySelectorAll('.dot'));
    function showSlide(index) {
        slides.forEach(s => s.classList.remove('active'));
        dots.forEach(d => d.classList.remove('active'));
        slides[index].classList.add('active');
        dots[index].classList.add('active');
    }
    function nextSlide() { currentSlideIndex = (currentSlideIndex + 1) % slides.length; showSlide(currentSlideIndex); }
    dots.forEach((dot, i) => dot.addEventListener('click', () => { currentSlideIndex = i; showSlide(i); }));
    if (slides.length > 0) setInterval(nextSlide, 3500);

    // Formulario WhatsApp
    const whatsappForm = document.getElementById('whatsappContactForm');
    if (whatsappForm) {
        whatsappForm.addEventListener('submit', function(e) {
            e.preventDefault();
            const name = document.getElementById('contactName').value;
            const email = document.getElementById('contactEmail').value;
            const message = document.getElementById('contactMessage').value;
            const phoneNumber = '+51 944455738';
            const whatsappMessage = `Hola Miguel, soy ${name}. Mi correo es ${email}. Mensaje: ${message}`;
            const encodedMessage = encodeURIComponent(whatsappMessage);
            const whatsappUrl = `https://wa.me/${phoneNumber}?text=${encodedMessage}`;
            window.open(whatsappUrl, '_blank');
        });
    }

    // Galería: lightbox para imágenes y vídeos
    const lightbox = document.getElementById('lightbox');
    const lightboxContent = document.getElementById('lightboxContent');
    const lightboxClose = document.getElementById('lightboxClose');

    function openLightbox(content) {
        lightboxContent.innerHTML = '';
        lightboxContent.appendChild(content);
        lightbox.classList.remove('hidden');
        lightbox.setAttribute('aria-hidden', 'false');
    }
    function closeLightbox() {
        lightbox.classList.add('hidden');
        lightboxContent.innerHTML = '';
        lightbox.setAttribute('aria-hidden', 'true');
    }
    document.querySelectorAll('.portfolio-item').forEach(item => {
        item.addEventListener('click', () => {
            const type = item.getAttribute('data-type');
            if (type === 'video') {
                const videoEl = item.querySelector('video');
                const videoSrc = videoEl?.getAttribute('data-src') || videoEl?.getAttribute('src');
                if (!videoSrc) return;
                const v = document.createElement('video');
                v.src = videoSrc;
                v.controls = true;
                v.autoplay = true;
                v.style.maxHeight = '90vh';
                openLightbox(v);
            } else {
                const imgEl = item.querySelector('img');
                const imgSrc = imgEl?.getAttribute('src');
                if (!imgSrc) return;
                const img = document.createElement('img');
                img.src = imgSrc;
                img.alt = imgEl?.alt || '';
                openLightbox(img);
            }
        });
    });
    lightboxClose.addEventListener('click', closeLightbox);
    lightbox.addEventListener('click', (e) => { if (e.target === lightbox) closeLightbox(); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeLightbox(); });

    // Preferir WebP si hay archivos .webp disponibles (mejora de rendimiento)
    function supportsWebP() {
        try {
            const canvas = document.createElement('canvas');
            return canvas.toDataURL('image/webp').indexOf('data:image/webp') === 0;
        } catch (e) { return false; }
    }

    async function preferWebPForPictures() {
        if (!supportsWebP()) return;
        const pictures = document.querySelectorAll('picture');
        for (const pic of pictures) {
            // for each <picture>, try to replace source/srcset patterns with .webp if file exists
            const img = pic.querySelector('img');
            if (!img) continue;
            const base = img.getAttribute('src') || '';
            const webpPath = base.replace(/\.(svg|jpg|jpeg|png)$/i, '.webp');
            try {
                const res = await fetch(webpPath, { method: 'HEAD' });
                if (res && res.ok) {
                    // create or update webp source at the top
                    const existing = pic.querySelector('source[type="image/webp"]');
                    if (!existing) {
                        const s = document.createElement('source');
                        s.type = 'image/webp';
                        s.srcset = webpPath;
                        pic.insertBefore(s, pic.firstChild);
                    } else {
                        existing.srcset = webpPath;
                    }
                }
            } catch (e) {
                // ignore if fetch fails (local file scheme may block HEAD)
            }
        }
    }
    preferWebPForPictures();

    // Lazy-load videos: set src only when visible or clicked
    const lazyVideos = document.querySelectorAll('video[data-src]');
    if ('IntersectionObserver' in window) {
        const obs = new IntersectionObserver((entries, o) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const v = entry.target;
                    if (!v.getAttribute('src')) v.src = v.getAttribute('data-src');
                    o.unobserve(v);
                }
            });
        }, { rootMargin: '200px' });
        lazyVideos.forEach(v => obs.observe(v));
    } else {
        // fallback: load all
        lazyVideos.forEach(v => { if (!v.getAttribute('src')) v.src = v.getAttribute('data-src'); });
    }

    // --- Internacionalización (i18n) simple ---
    const translations = {
        es: {
            'nav.inicio': 'Inicio', 'nav.servicios': 'Servicios', 'nav.proyectos': 'Proyectos', 'nav.clientes': 'Clientes', 'nav.contacto': 'Contacto',
            'hero.badge': 'Construyendo Legados', 'hero.title': 'TRANSFORMAMOS VISIONES EN <span>REALIDAD</span>', 'hero.title.highlight': 'REALIDAD', 'hero.lead': 'Diseño, ejecución y acabados de alta calidad para proyectos residenciales y comerciales.', 'hero.cta1': 'Calcular Presupuesto', 'hero.cta2': 'Contacto Directo',
            'services.title': 'Nuestros Servicios', 'services.s1.title': 'Obra Civil & Estructuras', 'services.s1.desc': 'Cimentaciones, estructuras y obra gruesa con calidad garantizada.',
            'services.s2.title': 'Remodelaciones Integrales', 'services.s2.desc': 'Renovaciones que transforman espacios, desde concepto hasta entrega.',
            'services.s3.title': 'Acabados de Lujo', 'services.s3.desc': 'Materiales premium y mano de obra especializada para resultados impecables.',
            'projects.title': 'Proyectos Recientes', 'projects.p1.title':'Edificio Corporativo','projects.p1.desc':'Construcción de 5 pisos, Ciudad de México.',
            'projects.p2.title':'Video: Desarrollo Urbano','projects.p2.desc':'Proceso constructivo y avances.','projects.p3.title':'Remodelación de Villa','projects.p3.desc':'Transformación completa de interiores.','projects.p4.title':'Video: Proceso de Obra','projects.p4.desc':'Nuestra metodología de trabajo en acción.',
            'testimonials.title':'Lo que dicen nuestros clientes','testimonials.t1.text':'"El equipo superó mis expectativas. Calidad y cumplimiento en tiempos."','testimonials.t1.author':'- Arq. Sofía Ramírez','testimonials.t2.text':'"Excelente comunicación y resultados, entregaron en tiempo y forma."','testimonials.t2.author':'- Carlos Mendoza','testimonials.t3.text':'"Recomiendo para proyectos de alto estándar y atención detallada."','testimonials.t3.author':'- Dra. Elena Torres',
            'budget.title':'Estima tu Proyecto','budget.tipo':'Tipo de Obra:','budget.metros':'Metros Cuadrados:','budget.placeholder.metros':'Ej: 150','budget.button':'Calcular Estimado','budget.result':'Total Estimado: <span>$0.00 MXN</span>','budget.note':'*Costo referencial. El presupuesto final requiere una visita técnica.',
            'contact.title':'Hablemos de tu Próximo Proyecto','contact.formTitle':'Envía un Mensaje Directo','contact.placeholder.name':'Tu Nombre Completo','contact.placeholder.email':'Tu Correo Electrónico','contact.placeholder.message':'Describe tu proyecto...','contact.button':'Enviar por WhatsApp'
        },
        en: {
            'nav.inicio': 'Home', 'nav.servicios': 'Services', 'nav.proyectos': 'Projects', 'nav.clientes': 'Clients', 'nav.contacto': 'Contact',
            'hero.badge': 'Building Legacies', 'hero.title': 'WE TURN VISIONS INTO <span>REALITY</span>', 'hero.title.highlight': 'REALITY', 'hero.lead': 'Design, execution and premium finishes for residential and commercial projects.', 'hero.cta1':'Estimate Project', 'hero.cta2':'Contact Us',
            'services.title': 'Our Services', 'services.s1.title': 'Civil Works & Structures', 'services.s1.desc': 'Foundations, structures and quality construction services.',
            'services.s2.title': 'Full Renovations', 'services.s2.desc': 'Renovations that transform spaces from concept to delivery.',
            'services.s3.title': 'Premium Finishes', 'services.s3.desc': 'Premium materials and skilled labor for impeccable results.',
            'projects.title': 'Recent Projects', 'projects.p1.title':'Corporate Building','projects.p1.desc':'5-floor construction, Mexico City.','projects.p2.title':'Video: Urban Development','projects.p2.desc':'Construction process and progress.','projects.p3.title':'Villa Renovation','projects.p3.desc':'Complete interior transformation.','projects.p4.title':'Video: Work Process','projects.p4.desc':'Our methodology in action.',
            'testimonials.title':'What Our Clients Say','testimonials.t1.text':'"The team exceeded my expectations. Quality and on-time delivery."','testimonials.t1.author':'- Arch. Sofía Ramírez','testimonials.t2.text':'"Excellent communication and results, delivered on time."','testimonials.t2.author':'- Carlos Mendoza','testimonials.t3.text':'"I recommend them for high-standard projects and attention to detail."','testimonials.t3.author':'- Dr. Elena Torres',
            'budget.title':'Estimate Your Project','budget.tipo':'Type of Work:','budget.metros':'Square Meters:','budget.placeholder.metros':'E.g.: 150','budget.button':'Get Estimate','budget.result':'Estimated Total: <span>$0.00 MXN</span>','budget.note':'*Reference cost. Final estimate requires a site visit.',
            'contact.title':'Let’s talk about your next project','contact.formTitle':'Send a Direct Message','contact.placeholder.name':'Full Name','contact.placeholder.email':'Your Email','contact.placeholder.message':'Describe your project...','contact.button':'Send via WhatsApp'
        }
    };

    function setLanguage(lang) {
        const all = document.querySelectorAll('[data-i18n]');
        all.forEach(el => {
            const key = el.getAttribute('data-i18n');
            const text = translations[lang] && translations[lang][key];
            if (text !== undefined) {
                el.innerHTML = text;
            }
        });
        // placeholders
        document.querySelectorAll('[data-i18n-placeholder]').forEach(inp => {
            const key = inp.getAttribute('data-i18n-placeholder');
            const text = translations[lang] && translations[lang][key];
            if (text !== undefined) inp.placeholder = text;
        });
        // update active class on buttons
        document.querySelectorAll('.lang-toggle .lang').forEach(btn => {
            btn.classList.toggle('active', btn.getAttribute('data-lang') === lang);
        });
        localStorage.setItem('site_lang', lang);
    }

    // Init language from localStorage or browser
    const saved = localStorage.getItem('site_lang') || (navigator.language && navigator.language.startsWith('en') ? 'en' : 'es');
    setLanguage(saved);

    // Bind language buttons
    document.querySelectorAll('.lang-toggle .lang').forEach(btn => btn.addEventListener('click', () => setLanguage(btn.getAttribute('data-lang'))));
});