// Main JavaScript file for shared functionality

document.addEventListener('DOMContentLoaded', () => {
    initLanguage();
    loadNavbar();
    loadFooter();
});

let currentLang = localStorage.getItem('kaftan_lang') || 'ar';
let translations = {};

async function initLanguage() {
    // Set initial direction
    updateDirection();

    // Load translations
    await loadTranslations(currentLang);

    // Apply translations
    applyTranslations();
}

function updateDirection() {
    // Update HTML attributes for CSS selectors
    document.documentElement.setAttribute('lang', currentLang);

    if (currentLang === 'ar') {
        document.documentElement.setAttribute('dir', 'rtl');
    } else {
        document.documentElement.setAttribute('dir', 'ltr');
    }
}

async function loadTranslations(lang) {
    try {
        const response = await fetch(`lang/${lang}.json`);
        translations = await response.json();
    } catch (error) {
        console.error('Error loading translations:', error);
    }
}

function applyTranslations() {
    const elements = document.querySelectorAll('[data-i18n]');
    elements.forEach(el => {
        const key = el.getAttribute('data-i18n');
        if (translations[key]) {
            // Check if it's an input placeholder
            if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') {
                el.placeholder = translations[key];
            } else {
                el.textContent = translations[key];
            }
        }
    });

    // Update dynamic elements if needed (handled by specific page scripts)
    // Dispatch event so other scripts know language loaded
    window.dispatchEvent(new CustomEvent('languageLoaded'));
}

async function switchLanguage(lang) {
    currentLang = lang;
    localStorage.setItem('kaftan_lang', lang);
    updateDirection();
    await loadTranslations(lang);
    applyTranslations();

    // Re-render navbar to update active state of lang switcher
    const navContainer = document.querySelector('.navbar');
    if (navContainer) navContainer.remove();
    loadNavbar();
}

function loadNavbar() {
    const navbarHTML = `
    <nav class="navbar">
        <div class="container">
            <a href="index.html" class="logo">Kaftan Elégance</a>
            <div class="nav-links" id="nav-links">
                <a href="index.html" data-i18n="nav_home">Home</a>
                <a href="products.html" data-i18n="nav_collection">Collection</a>
                <a href="about.html" data-i18n="nav_about">About</a>
                <a href="contact.html" data-i18n="nav_contact">Contact</a>
                <div class="lang-switcher">
                    <span class="${currentLang === 'ar' ? 'active' : ''}" onclick="switchLanguage('ar')">AR</span>
                    <span class="separator">|</span>
                    <span class="${currentLang === 'fr' ? 'active' : ''}" onclick="switchLanguage('fr')">FR</span>
                </div>
            </div>
            <div class="mobile-menu-btn" id="mobile-menu-btn">
                <i class="fas fa-bars"></i>
            </div>
        </div>
    </nav>
    `;

    // Insert navbar at the beginning of the body
    // Check if navbar already exists to avoid duplicates if called multiple times
    if (!document.querySelector('.navbar')) {
        document.body.insertAdjacentHTML('afterbegin', navbarHTML);
    } else {
        document.querySelector('.navbar').outerHTML = navbarHTML;
    }

    // Highlight active link
    const currentPage = window.location.pathname.split('/').pop() || 'index.html';
    const links = document.querySelectorAll('.nav-links a');
    links.forEach(link => {
        if (link.getAttribute('href') === currentPage) {
            link.classList.add('active');
        }
    });

    // Mobile Menu Logic
    const menuBtn = document.getElementById('mobile-menu-btn');
    const navLinks = document.getElementById('nav-links');

    if (menuBtn && navLinks) {
        // Remove old event listeners by cloning (simple way) or just re-adding if we know it's fresh
        // Since we re-render the navbar HTML, the old listeners are gone with the old elements.

        menuBtn.addEventListener('click', () => {
            navLinks.classList.toggle('active');

            // Toggle icon
            const icon = menuBtn.querySelector('i');
            if (navLinks.classList.contains('active')) {
                icon.classList.remove('fa-bars');
                icon.classList.add('fa-times');
            } else {
                icon.classList.remove('fa-times');
                icon.classList.add('fa-bars');
            }
        });

        // Close menu when clicking a link
        navLinks.querySelectorAll('a').forEach(link => {
            link.addEventListener('click', () => {
                navLinks.classList.remove('active');
                const icon = menuBtn.querySelector('i');
                icon.classList.remove('fa-times');
                icon.classList.add('fa-bars');
            });
        });
    }

    // Re-apply translations to new navbar
    if (Object.keys(translations).length > 0) {
        applyTranslations();
    }
}

function loadFooter() {
    const footerHTML = `
    <footer>
        <div class="container">
            <div class="footer-content">
                <div class="footer-col">
                    <h3>Kaftan Elégance</h3>
                    <p data-i18n="footer_desc">Bringing the finest Algerian fashion to your doorstep. Elegant, traditional, and modern styles for every occasion.</p>
                </div>
                <div class="footer-col">
                    <h3 data-i18n="quick_links">Quick Links</h3>
                    <ul>
                        <li><a href="index.html" data-i18n="nav_home">Home</a></li>
                        <li><a href="products.html" data-i18n="nav_collection">Shop All</a></li>
                        <li><a href="about.html" data-i18n="nav_about">About Us</a></li>
                        <li><a href="contact.html" data-i18n="nav_contact">Contact</a></li>
                    </ul>
                </div>
                <div class="footer-col">
                    <h3 data-i18n="contact_us">Contact Us</h3>
                    <ul>
                        <li><i class="fas fa-phone"></i> +213 555 123 456</li>
                        <li><i class="fas fa-envelope"></i> hello@kaftanelegance.dz</li>
                        <li><i class="fas fa-map-marker-alt"></i> Algiers, Algeria</li>
                    </ul>
                </div>
            </div>
            <div class="copyright">
                <p data-i18n="copyright">&copy; 2025 Kaftan Elégance. All Rights Reserved.</p>
            </div>
        </div>
    </footer>
    `;

    if (!document.querySelector('footer')) {
        document.body.insertAdjacentHTML('beforeend', footerHTML);
    }
}

// Utility function to format price
function formatPrice(price) {
    return new Intl.NumberFormat(currentLang === 'ar' ? 'ar-DZ' : 'fr-DZ', { style: 'currency', currency: 'DZD' }).format(price);
}

// Function to handle "Order Now" click
function orderNow(productId) {
    localStorage.setItem('selectedProductId', productId);
    window.location.href = 'order.html';
}

// Helper to get translation
function t(key) {
    return translations[key] || key;
}
