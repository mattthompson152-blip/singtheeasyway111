// ======================================
// MAIN GLOBAL SCRIPT - Sing The Easy Way
// ======================================

// Keep the new campaign handoff off until its consent basis is approved.
var BOOKING_ATTRIBUTION_ENABLED = false;
var BOOKING_CONSENT_VERSION = 1;
var attributionSourcePromise = BOOKING_ATTRIBUTION_ENABLED
    ? import('/assets/js/attribution-source.mjs').catch(function () {
        console.warn('Booking attribution could not be loaded; booking remains available.');
        return null;
    })
    : Promise.resolve(null);

document.addEventListener('DOMContentLoaded', function() {
    
    // ======================================
    // FADE-IN ANIMATIONS ON SCROLL
    // ======================================
    const fadeElements = document.querySelectorAll('.fade-in');
    
    function checkFade() {
        fadeElements.forEach(element => {
            const elementTop = element.getBoundingClientRect().top;
            const windowHeight = window.innerHeight;
            
            if (elementTop < windowHeight - 100) {
                element.classList.add('visible');
            }
        });
    }
    
    // Check on load
    checkFade();
    
    // Check on scroll
    window.addEventListener('scroll', checkFade);
    
    // ======================================
    // MOBILE MENU TOGGLE
    // ======================================
    const mobileMenuToggle = document.getElementById('mobileMenuToggle');
    const mainNav = document.getElementById('mainNav');
    
    if (mobileMenuToggle && mainNav) {
        function closeMenu(returnFocus) {
            mobileMenuToggle.classList.remove('active');
            mainNav.classList.remove('active');
            mobileMenuToggle.setAttribute('aria-expanded', 'false');
            if (returnFocus) {
                mobileMenuToggle.focus();
            }
        }

        mobileMenuToggle.addEventListener('click', function() {
            this.classList.toggle('active');
            mainNav.classList.toggle('active');
            this.setAttribute('aria-expanded', mainNav.classList.contains('active') ? 'true' : 'false');
        });
        
        // Close menu when clicking a link
        const navLinks = mainNav.querySelectorAll('a');
        navLinks.forEach(link => {
            link.addEventListener('click', function() {
                closeMenu(false);
            });
        });

        document.addEventListener('keydown', function(event) {
            if (event.key === 'Escape' && mainNav.classList.contains('active')) {
                closeMenu(true);
            }
        });
    }
    
    // ======================================
    // SMOOTH SCROLL FOR ANCHOR LINKS
    // ======================================
    const anchorLinks = document.querySelectorAll('a[href^="#"]');
    
    anchorLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            const targetId = this.getAttribute('href');
            if (targetId === '#') return;
            
            const targetElement = document.querySelector(targetId);
            if (targetElement) {
                e.preventDefault();
                targetElement.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });
    
    // ======================================
    // NAVBAR BACKGROUND ON SCROLL
    // ======================================
    const navbar = document.querySelector('nav');
    
    function updateNavbar() {
        if (window.scrollY > 50) {
            navbar.style.background = 'rgba(13, 13, 13, 0.98)';
        } else {
            navbar.style.background = 'rgba(13, 13, 13, 0.95)';
        }
    }
    
    window.addEventListener('scroll', updateNavbar);
    
    // ======================================
    // FLOATING CTA VISIBILITY
    // Hides the floating button when the page's
    // own call to action is on screen, so the
    // same button never appears twice.
    // ======================================
    function floatingCtaVisibility() {
        var floating = document.querySelector('.floating-cta');
        if (!floating) { return; }

        var targets = document.querySelectorAll('.cta-section, footer');
        if (!targets.length || !('IntersectionObserver' in window)) { return; }

        floating.style.transition = 'opacity 0.25s ease, visibility 0.25s ease';

        var observer = new IntersectionObserver(function (entries) {
            var overlapping = entries.some(function (entry) { return entry.isIntersecting; });
            if (overlapping) {
                floating.style.opacity = '0';
                floating.style.visibility = 'hidden';
                floating.style.pointerEvents = 'none';
            } else {
                floating.style.opacity = '1';
                floating.style.visibility = 'visible';
                floating.style.pointerEvents = 'auto';
            }
        }, { threshold: 0.15 });

        targets.forEach(function (el) { observer.observe(el); });
    }

    floatingCtaVisibility();


    // ======================================
    // CONVERSION TRACKING
    // Fires GA4 events so Matt can see which
    // calls to action actually work. The head's default gtag stub may exist
    // before consent, so only dispatch after the analytics choice is granted.
    // ======================================
    function trackConversionEvents() {
        function send(name, params) {
            if (window.gaScriptLoaded && window['ga-disable-G-72QBZSZZBP'] !== true
                && typeof window.gtag === 'function') {
                window.gtag('event', name, params || {});
            }
        }

        function isBookingHref(el) {
            try {
                var url = new URL(el.getAttribute('href'), window.location.origin);
                var isLocalBooking = url.origin === window.location.origin && url.pathname === '/book-online.html';
                var isJotformBooking = url.origin === 'https://pci.jotform.com' && url.pathname === '/form/262622799830063';
                return isLocalBooking || isJotformBooking;
            } catch (e) {
                return false;
            }
        }

        // Site-wide primary booking buttons
        document.querySelectorAll('a.btn[href]').forEach(function (el) {
            if (!isBookingHref(el)) { return; }
            el.addEventListener('click', function () {
                if (el.dataset.bookingOption) { return; }
                var section = el.closest('section');
                send('book_online_click', {
                    button_text: (el.textContent || '').trim(),
                    page_path: window.location.pathname,
                    page_section: section ? (section.className || 'unknown') : 'unknown'
                });
            });
        });

        var optionEventMap = {
            consultation: 'consultation_selection',
            single_lesson: 'single_lesson_selection',
            development_programme: 'development_programme_selection'
        };
        document.querySelectorAll('a[data-booking-option]').forEach(function (el) {
            el.addEventListener('click', function () {
                var eventName = optionEventMap[el.dataset.bookingOption];
                if (!eventName) { return; }
                send(eventName, {
                    button_text: (el.textContent || '').trim(),
                    page_path: window.location.pathname
                });
            });
        });

        document.querySelectorAll('a[data-contact-fallback="true"]').forEach(function (el) {
            el.addEventListener('click', function () {
                send('contact_fallback_click', {
                    button_text: (el.textContent || '').trim(),
                    page_path: window.location.pathname
                });
            });
        });

        // Phone and email taps
        document.querySelectorAll('a[href^="tel:"]').forEach(function (el) {
            el.addEventListener('click', function () {
                send('phone_click', { page_path: window.location.pathname });
            });
        });
        document.querySelectorAll('a[href^="mailto:"]').forEach(function (el) {
            el.addEventListener('click', function () {
                send('email_click', { page_path: window.location.pathname });
            });
        });

        // Did they get as far as seeing the community signup
        var signup = document.querySelector('.signup-box');
        if (signup && 'IntersectionObserver' in window) {
            var seen = false;
            var obs = new IntersectionObserver(function (entries) {
                entries.forEach(function (entry) {
                    if (entry.isIntersecting && !seen) {
                        seen = true;
                        send('signup_viewed', { page_path: window.location.pathname });
                    }
                });
            }, { threshold: 0.4 });
            obs.observe(signup);
        }

        // Did they reach the pricing at all
        var pricing = document.querySelector('.pricing');
        if (pricing && 'IntersectionObserver' in window) {
            var pseen = false;
            var pobs = new IntersectionObserver(function (entries) {
                entries.forEach(function (entry) {
                    if (entry.isIntersecting && !pseen) {
                        pseen = true;
                        send('pricing_viewed', { page_path: window.location.pathname });
                    }
                });
            }, { threshold: 0.3 });
            pobs.observe(pricing);
        }
    }

    // ======================================
    // LEAD TRACKING (generate_lead)
    // Local support enquiry form on contact.html only.
    // Real booking generate_lead is sent server-side
    // (worker/) from the verified Jotform submission.
    // ======================================
    function trackLeadEvents() {
        var leadSent = {};

        function sendLeadOnce(key, params) {
            if (leadSent[key]) { return; }
            if (!window.gaScriptLoaded || window['ga-disable-G-72QBZSZZBP'] === true
                || typeof window.gtag !== 'function') { return; }
            leadSent[key] = true;
            window.gtag('event', 'generate_lead', params || {});
        }

        // Local support enquiry form on contact.html.
        var supportForm = document.getElementById('supportMessageForm');
        if (supportForm) {
            supportForm.addEventListener('submit', function () {
                sendLeadOnce('support-form', {
                    event_label: 'support_email_form',
                    page_path: window.location.pathname
                });
            });
        }
    }

    // ======================================
    // BOOKING LINK ATTRIBUTION
    // When (and only when) the visitor has consented, pseudonymous GA4
    // identifiers are added to the outbound Jotform booking link so the
    // server-side conversion (worker/) can be tied to the original
    // GA4 session. No consent: the link is left exactly as written.
    // Campaign parameters are supplied by the landing URL; do not place
    // personal data in campaign tags.
    // This script never sends the booking conversion itself.
    // ======================================
    function trackBookingLinkAttribution() {
        var GA_ID = 'G-72QBZSZZBP';
        var SESSION_COOKIE = '_ga_' + GA_ID.replace('G-', '');
        var CLIENT_RE = /^\d{5,12}\.\d{5,12}$/;
        var DIGITS_RE = /^\d{1,20}$/;
        var CLICK_ID_RE = /^[A-Za-z0-9_-]{10,200}$/;
        var OWN_PARAMS = ['booking_source_consent', 'consent_version', 'consent_timestamp', 'consent_receipt_id',
            'submission_id', 'customer_id', 'analytics_consent', 'ads_consent', 'ga_client_id', 'ga_session_id',
            'ga_session_number', 'gclid', 'gbraid', 'wbraid',
            'utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'utm_id'];
        var cache = {};
        var consentGeneration = 0;
        var sourceModule = null;
        function captureAttribution() {
            if (!sourceModule) { return null; }
            try {
                return sourceModule.initAttributionCapture({
                    document: document, window: window, sessionStorage: window.sessionStorage
                });
            } catch (error) {
                console.warn('Booking attribution storage is unavailable; booking remains available.');
                return null;
            }
        }
        attributionSourcePromise.then(function (module) {
            sourceModule = module;
            captureAttribution();
        });

        function readCookie(name) {
            var parts = document.cookie ? document.cookie.split(';') : [];
            for (var i = 0; i < parts.length; i++) {
                var part = parts[i].replace(/^\s+/, '');
                if (part.indexOf(name + '=') === 0) {
                    var raw = part.substring(name.length + 1);
                    try { return decodeURIComponent(raw); } catch (e) { return raw; }
                }
            }
            return '';
        }

        function consentState() {
            try {
                var prefs = JSON.parse(readCookie('SingTheEasyWay_Consent') || '{}');
                var timestamp = typeof prefs.timestamp === 'string' ? new Date(prefs.timestamp) : null;
                var validTimestamp = timestamp && Number.isFinite(timestamp.getTime())
                    && timestamp.toISOString() === prefs.timestamp;
                var currentRecord = prefs.consentVersion === BOOKING_CONSENT_VERSION && validTimestamp;
                var legacyAnalyticsOnly = prefs.consentVersion === undefined
                    && (prefs.timestamp === undefined || validTimestamp);
                var bookingSourceChoiceMade = prefs.bookingSourceChoiceMade === true
                    && typeof prefs.bookingSourceAnalysis === 'boolean' && currentRecord;
                return {
                    analytics: prefs.analytics === true && (currentRecord || legacyAnalyticsOnly),
                    bookingSourceAnalysis: bookingSourceChoiceMade && prefs.bookingSourceAnalysis === true,
                    bookingSourceConsent: bookingSourceChoiceMade
                        ? (prefs.bookingSourceAnalysis === true ? 'granted' : 'denied')
                        : null,
                    advertising: prefs.advertising === true && prefs.advertisingChoiceMade === true
                        && currentRecord && window.singTheEasyWayMarketingDenied !== true
                };
            } catch (e) {
                return {
                    analytics: false,
                    bookingSourceAnalysis: false,
                    bookingSourceConsent: null,
                    advertising: false
                };
            }
        }

        function valid(re, value) {
            value = value === undefined || value === null ? '' : String(value);
            return re.test(value) ? value : '';
        }

        function cookieIds() {
            var ids = {};
            var m = /^GA\d\.\d+\.(\d+\.\d+)$/.exec(readCookie('_ga'));
            if (m) { ids.client_id = m[1]; }
            var s = readCookie(SESSION_COOKIE);
            // GS1.1.<session_id>.<session_number>... and GS2.1.s<session_id>$o<session_number>$...
            var m1 = /^GS1\.\d+\.(\d+)\.(\d+)/.exec(s);
            var m2 = /^GS2\.\d+\.s(\d+)\$o(\d+)/.exec(s);
            var ms = m1 || m2;
            if (ms) { ids.session_id = ms[1]; ids.session_number = ms[2]; }
            return ids;
        }

        // Official API first. Callbacks are asynchronous and never block
        // navigation: links are always built synchronously from the cache
        // or the cookies, and the cache simply improves later clicks.
        function requestGtagIds() {
            if (!consentState().analytics || typeof window.gtag !== 'function' || !window.gaScriptLoaded) { return; }
            var generation = consentGeneration;
            ['client_id', 'session_id', 'session_number'].forEach(function (field) {
                try {
                    window.gtag('get', GA_ID, field, function (value) {
                        if (generation !== consentGeneration || !consentState().analytics) { return; }
                        var ok = valid(field === 'client_id' ? CLIENT_RE : DIGITS_RE, value);
                        if (ok) { cache[field] = ok; }
                    });
                } catch (e) { /* cookies remain the fallback */ }
            });
        }

        function clickId(cookieName, param, attribution) {
            var search = new URLSearchParams(window.location.search);
            var supplied = search.getAll(param);
            if (supplied.length) { return supplied.length === 1 ? valid(CLICK_ID_RE, supplied[0]) : ''; }
            var latest = attribution && attribution.latest || {};
            if (latest[param]) { return valid(CLICK_ID_RE, latest[param]); }
            if (Object.keys(latest).some(function (name) { return name.indexOf('utm_') === 0; })) { return ''; }
            if (['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'utm_id']
                .some(function (name) { return search.has(name); })) { return ''; }
            var fromCookie = (readCookie(cookieName).split('.')[2]) || '';
            return valid(CLICK_ID_RE, fromCookie);
        }

        function buildParams() {
            var consent = consentState();
            var out = {};
            var attribution = consent.bookingSourceAnalysis ? captureAttribution() : null;
            if (BOOKING_ATTRIBUTION_ENABLED) {
                if (consent.bookingSourceConsent) {
                    out.booking_source_consent = consent.bookingSourceConsent;
                }
                if (consent.bookingSourceAnalysis && attribution && attribution.state !== 'consent_denied') {
                    ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'utm_id'].forEach(function (name) {
                        if (attribution.latest[name]) { out[name] = attribution.latest[name]; }
                    });
                }
            }
            if (consent.advertising) {
                out.ads_consent = '1';
                var gclid = clickId('_gcl_aw', 'gclid', attribution);
                var gbraid = clickId('_gcl_gb', 'gbraid', attribution);
                var wbraid = clickId('', 'wbraid', attribution);
                if (gclid) { out.gclid = gclid; }
                if (gbraid) { out.gbraid = gbraid; }
                if (wbraid) { out.wbraid = wbraid; }
            }
            if (!consent.analytics || typeof window.gtag !== 'function' || !window.gaScriptLoaded) { return out; }
            var fallback = cookieIds();
            var clientId = valid(CLIENT_RE, cache.client_id) || fallback.client_id || '';
            var sessionId = valid(DIGITS_RE, cache.session_id) || fallback.session_id || '';
            var sessionNumber = valid(DIGITS_RE, cache.session_number) || fallback.session_number || '';
            out.analytics_consent = '1';
            if (clientId) { out.ga_client_id = clientId; }
            if (sessionId) { out.ga_session_id = sessionId; }
            if (sessionNumber) { out.ga_session_number = sessionNumber; }
            return out;
        }

        function isJotformBooking(el) {
            try {
                var url = new URL(el.getAttribute('href'), window.location.origin);
                return url.origin === 'https://pci.jotform.com' && url.pathname === '/form/262622799830063';
            } catch (e) {
                return false;
            }
        }

        function decorate(el) {
            try {
                var url = new URL(el.getAttribute('href'), window.location.origin);
                var hadOwn = OWN_PARAMS.some(function (name) { return url.searchParams.has(name); });
                var params = buildParams();
                if (!hadOwn && Object.keys(params).length === 0) { return; }
                OWN_PARAMS.forEach(function (name) { url.searchParams.delete(name); });
                Object.keys(params).forEach(function (name) { url.searchParams.set(name, params[name]); });
                el.setAttribute('href', url.toString());
            } catch (e) { /* never break navigation */ }
        }

        function handler(event) {
            if (event.type === 'keydown' && event.key !== 'Enter' && event.key !== ' ') { return; }
            var target = event.target && event.target.closest ? event.target.closest('a[href]') : null;
            if (!target || !isJotformBooking(target)) { return; }
            requestGtagIds();
            decorate(target);
        }

        ['mousedown', 'touchstart', 'keydown', 'contextmenu', 'click'].forEach(function (name) {
            document.addEventListener(name, handler, true);
        });
        document.addEventListener('analytics-consent-granted', function () {
            requestGtagIds();
            if (consentState().bookingSourceAnalysis) { captureAttribution(); }
        });
        document.addEventListener('booking-source-consent-granted', function () {
            if (consentState().bookingSourceAnalysis) { captureAttribution(); }
        });
        document.addEventListener('advertising-consent-granted', function () {
            if (consentState().advertising) { captureAttribution(); }
            document.querySelectorAll('a[href]').forEach(function (el) {
                if (isJotformBooking(el)) { decorate(el); }
            });
        });
        document.addEventListener('booking-source-consent-revoked', function () {
            if (sourceModule) {
                captureAttribution();
            } else {
                try {
                    window.sessionStorage.removeItem('singtheeasyway_attribution');
                } catch (error) {
                    console.warn('Booking-source attribution could not be cleared.');
                }
            }
            document.querySelectorAll('a[href]').forEach(function (el) {
                if (isJotformBooking(el)) { decorate(el); }
            });
        });
        document.addEventListener('advertising-consent-revoked', function () {
            if (sourceModule) {
                captureAttribution();
            } else {
                try {
                    window.sessionStorage.removeItem('singtheeasyway_attribution');
                } catch (error) {
                    console.warn('Advertising attribution could not be cleared.');
                }
            }
            document.querySelectorAll('a[href]').forEach(function (el) {
                if (isJotformBooking(el)) { decorate(el); }
            });
        });
        document.addEventListener('analytics-consent-revoked', function () {
            consentGeneration += 1;
            cache = {};
            if (sourceModule) {
                captureAttribution();
            } else {
                try {
                    window.sessionStorage.removeItem('singtheeasyway_attribution');
                } catch (error) {
                    console.warn('Attribution storage could not be cleared.');
                }
            }
            document.querySelectorAll('a[href]').forEach(function (el) {
                if (isJotformBooking(el)) { decorate(el); }
            });
        });
        requestGtagIds();
    }

    // ======================================
    // BLOG MAILING LIST INVITATION
    // Reuses the existing mailing list form and
    // only runs on individual blog articles.
    // ======================================
    function blogMailingListInvitation() {
        var article = document.querySelector('article.blog-article');
        if (!article) { return; }

        var storageKey = 'singtheeasyway-mailing-list-invitation-last-shown';
        var cooldown = 30 * 24 * 60 * 60 * 1000;
        var lastShown;

        try {
            var storedTimestamp = window.localStorage.getItem(storageKey);
            lastShown = storedTimestamp === null ? 0 : Number(storedTimestamp);
        } catch (error) {
            console.warn('Mailing list invitation is unavailable because its 30-day preference could not be read.', error);
            return;
        }

        if (Number.isFinite(lastShown) && new Date().getTime() - lastShown < cooldown) { return; }

        var dialog = document.createElement('dialog');
        dialog.className = 'mailing-list-invitation';
        dialog.setAttribute('aria-modal', 'true');
        dialog.setAttribute('aria-labelledby', 'mailing-list-invitation-title');
        dialog.setAttribute('aria-describedby', 'mailing-list-invitation-copy mailing-list-invitation-frequency');
        dialog.innerHTML = [
            '<button type="button" class="mailing-list-invitation__focus-guard" data-focus-guard="start" aria-label="Return to the mailing list invitation options"></button>',
            '<button type="button" class="mailing-list-invitation__close" aria-label="Close mailing list invitation">Close</button>',
            '<h2 id="mailing-list-invitation-title">Would you like to keep up with the latest articles?</h2>',
            '<p id="mailing-list-invitation-copy">Join the Sing The Easy Way mailing list and I’ll send you one email every two weeks with links to the latest articles, practical vocal insights and occasional news of UK events and workshops.</p>',
            '<p id="mailing-list-invitation-frequency">No daily emails. No spam. You can unsubscribe at any time.</p>',
            '<p class="mailing-list-invitation__privacy">See the <a href="/privacy-policy.html">privacy policy</a>.</p>',
            '<button type="button" class="mailing-list-invitation__not-now">Not now</button>',
            '<div class="mailing-list-invitation__form" role="group" aria-label="Mailing list form"></div>',
            '<button type="button" class="mailing-list-invitation__focus-guard" data-focus-guard="end" aria-label="Return to the close invitation button"></button>'
        ].join('');

        if (typeof dialog.showModal !== 'function') {
            console.error('Mailing list invitation is unavailable because this browser does not support modal dialogs.');
            return;
        }

        var frame = null;
        var previousFocus = null;
        var formContainer = dialog.querySelector('.mailing-list-invitation__form');
        var closeButton = dialog.querySelector('.mailing-list-invitation__close');
        var notNowButton = dialog.querySelector('.mailing-list-invitation__not-now');
        var hasUserScrolled = false;
        var lastScrollY = window.scrollY;
        var opened = false;

        function closeDialog() {
            if (dialog.open) { dialog.close(); }
        }

        function initializeEmbedHandler() {
            var selector = 'iframe[id="JotFormIFrame-261037482331047-invitation"]';

            function registerHandler() {
                if (typeof window.jotformEmbedHandler === 'function') {
                    window.jotformEmbedHandler(selector, 'https://form.jotform.com/');
                } else {
                    console.error('The Jotform embed handler did not expose its expected initialization function.');
                }
            }

            if (typeof window.jotformEmbedHandler === 'function') {
                registerHandler();
                return;
            }

            var handlerScript = document.createElement('script');
            handlerScript.src = 'https://cdn.jotfor.ms/s/umd/latest/for-form-embed-handler.js';
            handlerScript.onload = registerHandler;
            handlerScript.onerror = function (error) {
                console.error('The Jotform embed handler could not be loaded; the form remains available at its default height.', error);
            };
            document.head.appendChild(handlerScript);
        }

        function createFrame() {
            frame = document.createElement('iframe');
            frame.id = 'JotFormIFrame-261037482331047-invitation';
            frame.title = 'Join the Sing The Easy Way mailing list';
            frame.setAttribute('allowtransparency', 'true');
            frame.setAttribute('frameborder', '0');
            frame.setAttribute('scrolling', 'no');
            frame.style.cssText = 'min-width:100%;max-width:100%;height:420px;border:none;';
            frame.src = 'https://form.jotform.com/261037482331047';
        }

        function stopReadingProgressTracking() {
            window.removeEventListener('scroll', checkReadingProgress);
            document.removeEventListener('wheel', markUserScroll);
            document.removeEventListener('touchmove', markUserScroll);
            document.removeEventListener('pointerdown', markUserScroll);
            document.removeEventListener('keydown', markKeyboardScroll, true);
        }

        function openDialog() {
            if (opened) { return; }
            var shownAt = new Date().getTime();

            try {
                var latestTimestamp = window.localStorage.getItem(storageKey);
                var latestShown = latestTimestamp === null ? 0 : Number(latestTimestamp);
                if (Number.isFinite(latestShown) && shownAt - latestShown < cooldown) {
                    opened = true;
                    stopReadingProgressTracking();
                    return;
                }
                window.localStorage.setItem(storageKey, String(shownAt));
            } catch (error) {
                console.warn('Mailing list invitation was not opened because its 30-day preference could not be saved.', error);
                opened = true;
                stopReadingProgressTracking();
                return;
            }

            opened = true;
            stopReadingProgressTracking();

            previousFocus = document.activeElement;
            createFrame();
            formContainer.appendChild(frame);
            document.body.appendChild(dialog);

            try {
                dialog.showModal();
            } catch (error) {
                console.error('The mailing list invitation could not be opened.', error);
                frame.remove();
                dialog.remove();
                try {
                    if (window.localStorage.getItem(storageKey) === String(shownAt)) {
                        window.localStorage.removeItem(storageKey);
                    }
                } catch (storageError) {
                    console.warn('The mailing list invitation cooldown could not be cleared after an opening error.', storageError);
                }
                return;
            }

            initializeEmbedHandler();
            closeButton.focus();
        }

        function markUserScroll() {
            hasUserScrolled = true;
        }

        function markKeyboardScroll(event) {
            if (['ArrowDown', 'PageDown', 'End', ' '].indexOf(event.key) !== -1) {
                hasUserScrolled = true;
            }
        }

        function checkReadingProgress() {
            var currentScrollY = window.scrollY;
            var articleTop = article.getBoundingClientRect().top + currentScrollY;
            var triggerScrollY = articleTop + article.offsetHeight * 0.6;
            var movingDown = currentScrollY > lastScrollY;
            lastScrollY = currentScrollY;

            if (hasUserScrolled && movingDown && currentScrollY >= triggerScrollY) {
                openDialog();
            }
        }

        dialog.addEventListener('cancel', function (event) {
            event.preventDefault();
            closeDialog();
        });
        dialog.addEventListener('close', function () {
            if (frame && frame.parentNode) { frame.remove(); }
            if (previousFocus && previousFocus.isConnected && typeof previousFocus.focus === 'function') {
                previousFocus.focus();
            }
        });
        dialog.querySelector('[data-focus-guard="start"]').addEventListener('focus', function () {
            notNowButton.focus();
        });
        dialog.querySelector('[data-focus-guard="end"]').addEventListener('focus', function () {
            closeButton.focus();
        });
        closeButton.addEventListener('click', closeDialog);
        notNowButton.addEventListener('click', closeDialog);

        document.addEventListener('wheel', markUserScroll, { passive: true });
        document.addEventListener('touchmove', markUserScroll, { passive: true });
        document.addEventListener('pointerdown', markUserScroll, { passive: true });
        document.addEventListener('keydown', markKeyboardScroll, true);
        window.addEventListener('scroll', checkReadingProgress, { passive: true });
    }

    trackConversionEvents();
    trackLeadEvents();
    trackBookingLinkAttribution();
    blogMailingListInvitation();

});
