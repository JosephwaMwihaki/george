/* 
========================================================================
   WORLDSTRIDE TOURS & TRAVEL - UPGRADE LOGIC SYSTEM
   Handles: Multi-page Safe Navigation, Filters, Sliders,
            Lightboxes, Dynamic Calculations, and WhatsApp Redirects.
========================================================================
*/

document.addEventListener('DOMContentLoaded', () => {
    // 1. FLOATING NAVIGATION SCROLL EFFECT
    const header = document.getElementById('main-header');
    if (header) {
        window.addEventListener('scroll', () => {
            if (window.scrollY > 50) {
                header.classList.add('scrolled');
            } else {
                header.classList.remove('scrolled');
            }
        });
        
        // Initial load check in case page starts scrolled
        if (window.scrollY > 50) {
            header.classList.add('scrolled');
        }
    }

    // 2. ACTIVE NAV LINK HIGHLIGHT (MULTI-PAGE PATH CHECK)
    const navLinks = document.querySelectorAll('.nav-link');
    const currentPath = window.location.pathname;
    const currentFilename = currentPath.substring(currentPath.lastIndexOf('/') + 1);

    navLinks.forEach(link => {
        const linkHref = link.getAttribute('href');
        link.classList.remove('active');
        
        // Highlight active page
        if (currentFilename === '' || currentFilename === 'index.html') {
            if (linkHref === 'index.html' || linkHref === '#home') {
                link.classList.add('active');
            }
        } else if (linkHref && linkHref.includes(currentFilename)) {
            link.classList.add('active');
        }
    });

    // 3. MOBILE MENU SIDEBAR PANEL TOGGLE
    const mobileMenuTrigger = document.getElementById('mobile-menu-trigger');
    const mobileMenuPanel = document.getElementById('mobile-menu-panel');
    const mobileMenuClose = document.getElementById('mobile-menu-close');
    const mobileMenuOverlay = document.getElementById('mobile-menu-overlay');

    if (mobileMenuTrigger && mobileMenuPanel) {
        function openMobileMenu() {
            mobileMenuPanel.classList.add('active');
            mobileMenuOverlay.classList.add('active');
            document.body.style.overflow = 'hidden';
        }

        function closeMobileMenu() {
            mobileMenuPanel.classList.remove('active');
            mobileMenuOverlay.classList.remove('active');
            document.body.style.overflow = 'auto';
        }

        mobileMenuTrigger.addEventListener('click', openMobileMenu);
        if (mobileMenuClose) mobileMenuClose.addEventListener('click', closeMobileMenu);
        if (mobileMenuOverlay) mobileMenuOverlay.addEventListener('click', closeMobileMenu);
        window.closeMobileMenu = closeMobileMenu; // Global reference for inline onclicks
    }

    // 4. ANIMATION ON SCROLL (Intersection Observer)
    const fadeElements = document.querySelectorAll('.anim-fade-up');
    if (fadeElements.length > 0) {
        const fadeObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('animated');
                    fadeObserver.unobserve(entry.target);
                }
            });
        }, { threshold: 0.05 });

        fadeElements.forEach(el => fadeObserver.observe(el));
    }

    // 5. STATS ANIMATED COUNTERS
    const statNums = document.querySelectorAll('.stat-num');
    const statsSection = document.getElementById('stats');
    let countersStarted = false;

    if (statsSection && statNums.length > 0) {
        const statsObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting && !countersStarted) {
                    countersStarted = true;
                    statNums.forEach(counter => {
                        const target = parseInt(counter.getAttribute('data-val'));
                        let current = 0;
                        const duration = 1500; // 1.5s animation
                        const steps = 60;
                        const increment = target / steps;
                        const stepTime = duration / steps;

                        const timer = setInterval(() => {
                            current += increment;
                            if (current >= target) {
                                counter.innerText = target;
                                clearInterval(timer);
                            } else {
                                counter.innerText = Math.floor(current);
                            }
                        }, stepTime);
                    });
                    statsObserver.unobserve(entry.target);
                }
            });
        }, { threshold: 0.1 });

        statsObserver.observe(statsSection);
    }

    // 6. TESTIMONIAL SLIDER IMPLEMENTATION
    const slider = document.getElementById('testimonial-slider');
    const dots = document.querySelectorAll('.dot');
    
    if (slider && dots.length > 0) {
        let currentSlideIndex = 0;
        const totalSlides = dots.length;

        window.setSlide = function(index) {
            currentSlideIndex = index;
            slider.style.transform = `translateX(-${index * 100}%)`;
            dots.forEach((dot, idx) => {
                dot.classList.remove('active');
                if (idx === index) dot.classList.add('active');
            });
        };

        // Auto-advance slide every 6 seconds
        let autoSlideInterval = setInterval(() => {
            let nextIndex = (currentSlideIndex + 1) % totalSlides;
            setSlide(nextIndex);
        }, 6000);

        // Reset slide interval on manual dot click
        dots.forEach((dot, idx) => {
            dot.addEventListener('click', () => {
                clearInterval(autoSlideInterval);
                setSlide(idx);
            });
        });
    }

    // 7. MULTI-PAGE TOUR FILTER LOGIC
    // Used on packages.html toolbar or index.html search widget
    const filterButtons = document.querySelectorAll('.filter-btn');
    
    if (filterButtons.length > 0) {
        filterButtons.forEach(btn => {
            btn.addEventListener('click', () => {
                // Remove active classes
                filterButtons.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                
                const filterVal = btn.getAttribute('data-filter');
                applySimpleFilter(filterVal);
            });
        });
    }

    function applySimpleFilter(filterVal) {
        const cards = document.querySelectorAll('.package-card');
        cards.forEach(card => {
            const cardDest = card.getAttribute('data-dest');
            
            if (filterVal === 'all' || cardDest === filterVal) {
                card.style.display = 'flex';
                setTimeout(() => card.style.opacity = '1', 50);
            } else {
                card.style.opacity = '0';
                setTimeout(() => card.style.display = 'none', 300);
            }
        });
    }

    // Search Widget Submissions
    const searchForm = document.getElementById('search-form');
    if (searchForm) {
        window.handleSearch = function() {
            const destVal = document.getElementById('search-dest').value;
            const durationVal = document.getElementById('search-duration').value;
            const budgetVal = document.getElementById('search-budget').value;
            
            // Redirect to packages.html with search parameters
            window.location.href = `packages.html?dest=${destVal}&duration=${durationVal}&budget=${budgetVal}`;
        };
    }

    // Retrieve and apply search parameters on packages page load
    if (window.location.pathname.includes('packages.html')) {
        const urlParams = new URLSearchParams(window.location.search);
        const destParam = urlParams.get('dest');
        const durationParam = urlParams.get('duration');
        const budgetParam = urlParams.get('budget');
        
        if (destParam || durationParam || budgetParam) {
            // Apply select filters if elements exist
            setTimeout(() => {
                applyComplexFilters(destParam || 'all', durationParam || 'all', budgetParam || 'all');
                
                // Highlight corresponding filter button if direct category match
                if (destParam && !durationParam && !budgetParam) {
                    const matchedBtn = document.querySelector(`.filter-btn[data-filter=\"${destParam}\"]`);
                    if (matchedBtn) {
                        filterButtons.forEach(b => b.classList.remove('active'));
                        matchedBtn.classList.add('active');
                    }
                }
            }, 100);
        }
    }

    function applyComplexFilters(dest, duration, budget) {
        const cards = document.querySelectorAll('.package-card');
        
        cards.forEach(card => {
            const cardDest = card.getAttribute('data-dest');
            const cardDuration = card.getAttribute('data-duration');
            const cardPrice = parseInt(card.getAttribute('data-price'));
            
            let destMatch = (dest === 'all' || cardDest === dest);
            
            let durationMatch = true;
            if (duration !== 'all') {
                durationMatch = (cardDuration === duration);
            }
            
            let budgetMatch = true;
            if (budget !== 'all') {
                const maxBudget = parseInt(budget);
                budgetMatch = (cardPrice <= maxBudget);
            }
            
            if (destMatch && durationMatch && budgetMatch) {
                card.style.display = 'flex';
                setTimeout(() => card.style.opacity = '1', 50);
            } else {
                card.style.opacity = '0';
                setTimeout(() => card.style.display = 'none', 300);
            }
        });
    }

    // 8. GALLERY LIGHTBOX POPUP
    const galleryItems = document.querySelectorAll('.gallery-item img');
    
    if (galleryItems.length > 0) {
        // Create Lightbox Container dynamically if not in HTML
        let lightbox = document.getElementById('gallery-lightbox');
        if (!lightbox) {
            lightbox = document.createElement('div');
            lightbox.id = 'gallery-lightbox';
            lightbox.className = 'lightbox';
            lightbox.innerHTML = `
                <span class="lightbox-close">&times;</span>
                <img class="lightbox-content" src="" alt="Zoomed Photo">
            `;
            document.body.appendChild(lightbox);
        }

        const lightboxImg = lightbox.querySelector('.lightbox-content');
        const lightboxClose = lightbox.querySelector('.lightbox-close');

        galleryItems.forEach(img => {
            img.style.cursor = 'pointer';
            img.addEventListener('click', () => {
                lightboxImg.src = img.src;
                lightboxImg.alt = img.alt;
                lightbox.style.display = 'flex';
                document.body.style.overflow = 'hidden';
            });
        });

        lightboxClose.addEventListener('click', () => {
            lightbox.style.display = 'none';
            document.body.style.overflow = 'auto';
        });

        lightbox.addEventListener('click', (e) => {
            if (e.target === lightbox) {
                lightbox.style.display = 'none';
                document.body.style.overflow = 'auto';
            }
        });
    }

    // 9. INTERACTIVE BOOKING MODAL & PRICING
    const modalOverlay = document.getElementById('booking-modal-overlay');
    const modalTitle = document.getElementById('modal-package-title');
    const modalBasePriceInput = document.getElementById('modal-base-price');
    const modalEstimatedPrice = document.getElementById('modal-estimated-price');
    const modalAccommodation = document.getElementById('modal-accommodation');
    const modalTravelers = document.getElementById('modal-travelers');
    const modalPackageField = document.getElementById('form-package');

    if (modalOverlay) {
        window.openBookingModal = function(packageName, basePrice = 0) {
            modalTitle.innerText = `Book ${packageName}`;
            modalBasePriceInput.value = basePrice;
            
            // Populate standard select dropdowns where applicable
            if (modalPackageField) {
                const options = Array.from(modalPackageField.options);
                const matchedOption = options.find(opt => opt.value.toLowerCase().includes(packageName.slice(0, 10).toLowerCase()));
                if (matchedOption) {
                    modalPackageField.value = matchedOption.value;
                } else {
                    modalPackageField.value = "General Inquiry";
                }
            }
            
            // Reset inputs
            if (modalTravelers) modalTravelers.value = 1;
            if (modalAccommodation) modalAccommodation.value = 'Standard';
            
            recalculateModalPrice();
            modalOverlay.classList.add('active');
        };

        window.closeBookingModal = function() {
            modalOverlay.classList.remove('active');
        };

        window.recalculateModalPrice = function() {
            if (!modalBasePriceInput || !modalEstimatedPrice) return;
            
            const base = parseFloat(modalBasePriceInput.value);
            if (base === 0) {
                modalEstimatedPrice.innerText = "Custom Quote";
                return;
            }

            const count = Math.max(1, parseInt(modalTravelers.value) || 1);
            const accom = modalAccommodation.value;
            
            let multiplier = 1.0;
            if (accom === 'Luxury') multiplier = 1.3;
            else if (accom === 'Budget') multiplier = 0.85;
            
            const total = base * count * multiplier;
            modalEstimatedPrice.innerText = `$${Math.round(total)} USD`;
        };

        if (modalTravelers) modalTravelers.addEventListener('input', recalculateModalPrice);
        if (modalAccommodation) modalAccommodation.addEventListener('change', recalculateModalPrice);
    }

    // 10. WHATSAPP ENCODED MESSAGE REDIRECTS
    const whatsappMainNum = '254790262268'; // George's main phone number

    function openWhatsAppChat(msg) {
        const encodedMsg = encodeURIComponent(msg);
        const url = `https://wa.me/${whatsappMainNum}?text=${encodedMsg}`;
        window.open(url, '_blank');
    }

    // Booking modal WhatsApp Form Submit
    const modalBookingForm = document.getElementById('modal-booking-form');
    if (modalBookingForm) {
        window.submitModalBooking = function() {
            const name = document.getElementById('modal-name').value;
            const email = document.getElementById('modal-email').value;
            const phone = document.getElementById('modal-phone').value;
            const date = document.getElementById('modal-date').value;
            const travelers = document.getElementById('modal-travelers').value;
            const accom = document.getElementById('modal-accommodation').value;
            const title = modalTitle.innerText.replace('Book ', '');
            const cost = modalEstimatedPrice.innerText;

            const message = `*NEW SAFARI BOOKING INQUIRY*
----------------------------
*Package:* ${title}
*Full Name:* ${name}
*Email:* ${email}
*Phone/WhatsApp:* ${phone}
*Departure Date:* ${date || 'TBD'}
*Travelers:* ${travelers}
*Accommodation Level:* ${accom}
*Estimated Price:* ${cost}

Hello Worldstride Tours & Travel, I would like to book this tour. Please check availability for these dates.`;

            openWhatsAppChat(message);
            closeBookingModal();
        };
    }

    // Main Contact page inquiry form submission
    const contactForm = document.getElementById('booking-inquiry-form');
    if (contactForm) {
        window.submitInquiry = function() {
            const name = document.getElementById('form-name').value;
            const email = document.getElementById('form-email').value;
            const phone = document.getElementById('form-phone').value;
            const packageChoice = document.getElementById('form-package').value;
            const date = document.getElementById('form-date').value;
            const travelers = document.getElementById('form-travelers').value;
            const msg = document.getElementById('form-msg').value;

            const message = `*WORLDSTRIDE WEB INQUIRY*
----------------------------
*Full Name:* ${name}
*Email:* ${email}
*Phone/WhatsApp:* ${phone}
*Selected Program:* ${packageChoice}
*Departure Date:* ${date || 'Not specified'}
*Travelers:* ${travelers}
*Notes/Requirements:* ${msg || 'None'}

Hi George, I am looking to plan a trip with Worldstride Tours. Please provide options and pricing!`;

            openWhatsAppChat(message);
            contactForm.reset();
        };
    }

    // Newsletter signup
    const newsletterForm = document.getElementById('newsletter-form');
    if (newsletterForm) {
        window.handleNewsletter = function() {
            const emailInput = document.getElementById('newsletter-email');
            const email = emailInput.value;
            if (email) {
                alert(`Asante! Thank you for subscribing, ${email}. We will keep you updated with the latest events and safaris!`);
                emailInput.value = '';
            }
        };
    }
});
