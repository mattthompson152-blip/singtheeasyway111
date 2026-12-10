/** 
 * GDPR Cookie Consent Manager
 * Handles consent-gated Google Analytics
 */

(function() {
    'use strict';
    window.singTheEasyWayMarketingDenied = true;

    // Cookie names
    const CONSENT_COOKIE = 'SingTheEasyWay_Consent';
    const ANALYTICS_COOKIE = 'SingTheEasyWay_Analytics';
    const CONSENT_VERSION = 1;
    
    // Google Analytics ID
    const GA_ID = 'G-72QBZSZZBP';
    const ATTRIBUTION_STATUS_NOTICE = window.BOOKING_ATTRIBUTION_ENABLED === true
        ? ''
        : '<p class="booking-source-status-note">Booking-source capture and UTM handoff are currently disabled. This choice records a preference only; it does not collect or pass UTM values. Separately consented advertising identifiers remain controlled by the advertising setting.</p>';
    
    // Initialize when DOM is ready
    document.addEventListener('DOMContentLoaded', function() {
        initCookieConsent();
    });
    document.addEventListener('click', function(event) {
        const anchor = event.target.closest && event.target.closest('a[href]');
        if (!anchor || !window.gaScriptLoaded || window['ga-disable-' + GA_ID]) return;

        const destination = new URL(anchor.href, window.location.href);
        const bookingUrl = 'https://pci.jotform.com/form/262622799830063';
        let eventName;
        if (destination.origin + destination.pathname === bookingUrl) {
            eventName = 'paid_service_booking_click';
        } else if (destination.href === 'https://form.jotform.com/263014255269052') {
            eventName = 'general_enquiry_click';
        } else if (destination.href === 'https://form.jotform.com/263013855697062') {
            eventName = 'professional_enquiry_click';
        }

        if (eventName) {
            window.gtag('event', eventName, {
                service_type: anchor.dataset.bookingOption || 'unspecified'
            });
        }
    });
    
    function initCookieConsent() {
        // Check if user has already given consent
        const consent = getCookie(CONSENT_COOKIE);

        if (!consent) {
            // Show banner if no consent yet
            applyConsentPreferences(normalizePreferences({}));
            showCookieBanner();
        } else {
            // Apply stored preferences
            try {
                const saved = JSON.parse(consent);
                const preferences = normalizePreferences(saved);
                applyConsentPreferences(preferences);
                if (saved && saved.consentVersion !== undefined && preferences.consentVersion === null) {
                    showCookieBanner();
                }
            } catch (error) {
                console.warn('Saved cookie preferences could not be read; optional settings remain off.', error);
                applyConsentPreferences(normalizePreferences({}));
                showCookieBanner();
            }
        }

        // The settings box must exist for everyone, not only first time
        // visitors, otherwise the Cookie Settings link in the footer does
        // nothing for anyone who has already made a choice.
        if (!document.getElementById('cookie-settings-modal')) {
            createSettingsModal();
        }

        // Add footer link handler
        addFooterLinkHandler();
    }
    
    function showCookieBanner() {
        // Create banner HTML
        const banner = document.createElement('div');
        banner.id = 'cookie-banner';
        banner.className = 'cookie-banner';
        banner.innerHTML = `
            <div class="cookie-banner-container">
                <div class="cookie-banner-text">
                    <h3>🍪 We value your privacy</h3>
                    <p>Analytics is optional. After you choose analytics, Google Analytics may receive the page URL, including campaign parameters such as UTMs. Google Ads click identifiers are removed from that analytics URL and require the separate advertising choice before they may be passed to the paid Jotform form. Analytics does not enable the separate booking-source handoff or booking and revenue matching.</p>
                    <h4>Optional booking source tracking</h4>
                    <p>If this feature is separately enabled, and you choose it, supported campaign details from the link you followed may be stored in this browser session and passed to the paid Jotform form.</p>
                    <p>If you submit a booking, those values may be associated with the submission and verified payment records to report source and revenue.</p>
                    <p>This choice is optional and is not required to book. Analytics and advertising identifiers are separate choices.</p>
                    <p>You can withdraw your permission through our cookie settings. Please see our <a href="/privacy-policy.html">Privacy Policy</a> for further details.</p>
                    ${ATTRIBUTION_STATUS_NOTICE}
                    <p>Google Ads click identifiers are a separate optional choice in Cookie Settings and remain off unless selected. This choice does not enable personalized advertising.</p>
                </div>
                <div class="cookie-banner-buttons">
                    <button class="cookie-btn cookie-btn-accept" onclick="acceptAllCookies()">Accept analytics</button>
                    <button class="cookie-btn cookie-btn-settings" onclick="openCookieSettings()">Cookie Settings</button>
                    <button class="cookie-btn cookie-btn-reject" onclick="rejectAllCookies()">Reject All</button>
                </div>
            </div>
        `;
        document.body.appendChild(banner);
        
        // Create settings modal
        if (!document.getElementById('cookie-settings-modal')) {
            createSettingsModal();
        }
    }
    
    function createSettingsModal() {
        const modal = document.createElement('div');
        modal.id = 'cookie-settings-modal';
        modal.className = 'cookie-settings-modal';
        modal.setAttribute('role', 'dialog');
        modal.setAttribute('aria-modal', 'true');
        modal.setAttribute('aria-labelledby', 'cookie-settings-title');
        modal.setAttribute('tabindex', '-1');
        modal.innerHTML = `
            <div class="cookie-settings-content">
                <h2 id="cookie-settings-title">Cookie and optional tracking preferences</h2>
                <p>Choose analytics, booking-source analysis and advertising identifiers separately. Each is optional; advertising identifiers are off unless you select them.</p>
                
                <div class="cookie-category">
                    <div class="cookie-category-header">
                        <div>
                            <h3>Essential Cookies</h3>
                            <p>Required for the website to function. Cannot be disabled.</p>
                        </div>
                        <label class="cookie-toggle">
                            <input type="checkbox" checked disabled aria-label="Essential cookies are always on">
                            <span class="cookie-toggle-slider"></span>
                        </label>
                    </div>
                    <p style="color: #666; font-size: 0.8rem; margin-top: 10px;">
                        Includes: the first-party consent preference cookie, which remembers your choices.
                    </p>
                </div>
                
                <div class="cookie-category">
                    <div class="cookie-category-header">
                        <div>
                            <h3>Analytics Cookies</h3>
                            <p>Help us understand how visitors interact with our website.</p>
                        </div>
                        <label class="cookie-toggle">
                            <input type="checkbox" id="analytics-toggle" aria-label="Optional analytics cookies">
                            <span class="cookie-toggle-slider"></span>
                        </label>
                    </div>
                    <p style="color: #666; font-size: 0.8rem; margin-top: 10px;">
                        Optional website usage measurement using Google Analytics. The page URL, including campaign parameters such as UTMs, may be included, but Google Ads click identifiers are removed from the analytics URL. This choice does not enable the separate booking-source handoff to Jotform or advertising identifiers.
                    </p>
                </div>

                <div class="cookie-category">
                    <div class="cookie-category-header">
                        <div>
                            <h3>Optional booking source tracking</h3>
                            <p>If separately enabled, this choice allows supported campaign information from the link you followed to be stored in this browser session and passed to the paid Jotform booking form. It may be associated with your submission and verified payment records to report bookings and revenue by source. You can book without it. The browser preference and any Jotform-reported status are not independent proof or an audit record of consent.</p>
                            ${ATTRIBUTION_STATUS_NOTICE}
                        </div>
                        <label class="cookie-toggle">
                            <input type="checkbox" id="booking-source-toggle" aria-label="Optional booking source tracking">
                            <span class="cookie-toggle-slider"></span>
                        </label>
                    </div>
                </div>

                <div class="cookie-category">
                    <div class="cookie-category-header">
                        <div>
                            <h3>Advertising identifiers</h3>
                            <p>Optional Google Ads click identifiers for the paid booking link. This choice is separate from analytics and booking-source analysis and does not enable personalized advertising.</p>
                        </div>
                        <label class="cookie-toggle">
                            <input type="checkbox" id="advertising-toggle" aria-label="Optional advertising identifiers">
                            <span class="cookie-toggle-slider"></span>
                        </label>
                    </div>
                </div>

                <div class="cookie-settings-footer">
                    <button type="button" class="cookie-btn cookie-btn-reject" onclick="rejectAllCookies()">Reject optional</button>
                    <button type="button" class="cookie-btn cookie-btn-settings" onclick="closeCookieSettings()">Cancel</button>
                    <button type="button" class="cookie-btn cookie-btn-accept" onclick="saveCookiePreferences()">Save selected preferences</button>
                </div>
            </div>
        `;
        document.body.appendChild(modal);
        modal.addEventListener('keydown', function (event) {
            if (event.key === 'Escape') {
                event.preventDefault();
                closeCookieSettings();
                return;
            }
            if (event.key !== 'Tab') return;
            const focusable = Array.from(modal.querySelectorAll('button:not(:disabled), input:not(:disabled), a[href]'));
            if (!focusable.length) return;
            const first = focusable[0];
            const last = focusable[focusable.length - 1];
            if (event.shiftKey && document.activeElement === first) {
                event.preventDefault();
                last.focus();
            } else if (!event.shiftKey && document.activeElement === last) {
                event.preventDefault();
                first.focus();
            }
        });
        
        // Close modal on outside click
        modal.addEventListener('click', function(e) {
            if (e.target === modal) {
                closeCookieSettings();
            }
        });
    }
    
    // Global functions
    window.acceptAllCookies = function() {
        const previous = storedPreferences();
        const preferences = {
            essential: true,
            analytics: true,
            consentVersion: CONSENT_VERSION,
            bookingSourceAnalysis: previous.bookingSourceAnalysis === true,
            bookingSourceChoiceMade: previous.bookingSourceChoiceMade === true,
            advertising: previous.advertising === true,
            advertisingChoiceMade: previous.advertisingChoiceMade === true,
            timestamp: new Date().toISOString()
        };
        savePreferences(preferences, previous);
        hideCookieBanner();
    };
    
    window.rejectAllCookies = function() {
        const preferences = {
            essential: true,
            analytics: false,
            consentVersion: CONSENT_VERSION,
            bookingSourceAnalysis: false,
            bookingSourceChoiceMade: true,
            advertising: false,
            advertisingChoiceMade: true,
            timestamp: new Date().toISOString()
        };
        savePreferences(preferences, storedPreferences());
        const modal = document.getElementById('cookie-settings-modal');
        if (modal && modal.classList.contains('active')) closeCookieSettings();
        hideCookieBanner();
    };
    
    window.openCookieSettings = function() {
        const modal = document.getElementById('cookie-settings-modal');
        if (modal) {
            // Load current preferences
            const consent = getCookie(CONSENT_COOKIE);
            let prefs = normalizePreferences({});
            if (consent) {
                try {
                    prefs = normalizePreferences(JSON.parse(consent));
                } catch (error) {
                    console.warn('Saved cookie preferences could not be loaded into settings.', error);
                }
                document.getElementById('analytics-toggle').checked = prefs.analytics;
                document.getElementById('booking-source-toggle').checked = prefs.bookingSourceAnalysis;
                document.getElementById('advertising-toggle').checked = prefs.advertising;
            }
            previousSettingsFocus = document.activeElement;
            modal.classList.add('active');
            document.getElementById('analytics-toggle').focus();
        }
    };
    
    window.closeCookieSettings = function() {
        const modal = document.getElementById('cookie-settings-modal');
        if (modal) {
            modal.classList.remove('active');
        }
        if (previousSettingsFocus && typeof previousSettingsFocus.focus === 'function') {
            previousSettingsFocus.focus();
        }
    };
    
    window.saveCookiePreferences = function() {
        const previous = storedPreferences();
        const preferences = {
            essential: true,
            consentVersion: CONSENT_VERSION,
            analytics: document.getElementById('analytics-toggle').checked,
            bookingSourceAnalysis: document.getElementById('booking-source-toggle').checked,
            bookingSourceChoiceMade: true,
            advertising: document.getElementById('advertising-toggle').checked,
            advertisingChoiceMade: true,
            timestamp: new Date().toISOString()
        };
        savePreferences(preferences, previous);
        closeCookieSettings();
        hideCookieBanner();
    };

    let previousSettingsFocus = null;

    function isCurrentConsentRecord(value) {
        return Boolean(value && value.consentVersion === CONSENT_VERSION && isValidTimestamp(value.timestamp));
    }

    function isValidTimestamp(value) {
        if (typeof value !== 'string') return false;
        const timestamp = new Date(value);
        return Number.isFinite(timestamp.getTime()) && timestamp.toISOString() === value;
    }

    function normalizePreferences(value) {
        const currentRecord = isCurrentConsentRecord(value);
        const legacyAnalyticsOnly = Boolean(value && value.consentVersion === undefined
            && (value.timestamp === undefined || isValidTimestamp(value.timestamp)));
        const bookingSourceChoiceMade = Boolean(currentRecord && value.bookingSourceChoiceMade === true
            && typeof value.bookingSourceAnalysis === 'boolean');
        const advertisingChoiceMade = Boolean(currentRecord && value.advertisingChoiceMade === true
            && typeof value.advertising === 'boolean');
        return {
            essential: true,
            analytics: (currentRecord || legacyAnalyticsOnly) && value.analytics === true,
            consentVersion: currentRecord ? CONSENT_VERSION : null,
            bookingSourceAnalysis: bookingSourceChoiceMade && value.bookingSourceAnalysis === true,
            bookingSourceChoiceMade,
            advertising: advertisingChoiceMade && value.advertising === true,
            advertisingChoiceMade,
            timestamp: currentRecord ? value.timestamp : null
        };
    }

    function storedPreferences() {
        try {
            const value = getCookie(CONSENT_COOKIE);
            return value ? normalizePreferences(JSON.parse(value)) : normalizePreferences({});
        } catch (error) {
            return normalizePreferences({});
        }
    }

    function savePreferences(preferences, previous) {
        setCookie(CONSENT_COOKIE, JSON.stringify(preferences), 365);
        applyConsentPreferences(preferences);
        if (preferences.bookingSourceAnalysis) {
            if (!previous.bookingSourceAnalysis) {
                document.dispatchEvent(new CustomEvent('booking-source-consent-granted'));
            }
        } else {
            document.dispatchEvent(new CustomEvent('booking-source-consent-revoked'));
        }
        if (preferences.advertising) {
            if (!previous.advertising) {
                document.dispatchEvent(new CustomEvent('advertising-consent-granted'));
            }
        } else {
            document.dispatchEvent(new CustomEvent('advertising-consent-revoked'));
        }
    }
    
    function applyConsentPreferences(preferences) {
        // Handle Google Analytics
        if (preferences.analytics) {
            enableGoogleAnalytics();
        } else {
            disableGoogleAnalytics();
        }
        
        updateAdConsent(preferences.advertising);
    }
    
    function enableGoogleAnalytics() {
        // The page head defines a Consent Mode default stub, so checking
        // window.gtag would incorrectly imply that gtag.js is already loaded.
        window.dataLayer = window.dataLayer || [];
        window.gtag = window.gtag || function(){window.dataLayer.push(arguments);};

        // Analytics storage is independent of the separately saved ad choice.
        gtag('consent', 'update', {
            analytics_storage: 'granted'
        });

        if (!window.gaScriptLoaded) {
            window.gaScriptLoaded = true;

            const script = document.createElement('script');
            script.async = true;
            script.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA_ID;
            document.head.appendChild(script);

            gtag('js', new Date());
            gtag('config', GA_ID, {
                allow_google_signals: false,
                allow_ad_personalization_signals: false,
                page_location: analyticsPageLocation()
            });
        }

        // Lets other site scripts act only once analytics consent exists.
        document.dispatchEvent(new CustomEvent('analytics-consent-granted'));

        window['ga-disable-' + GA_ID] = false;
        setCookie(ANALYTICS_COOKIE, 'enabled', 365);
    }

    function analyticsPageLocation() {
        const pageUrl = new URL(window.location.href);
        ['gclid', 'gbraid', 'wbraid'].forEach(function (name) {
            pageUrl.searchParams.delete(name);
        });
        return pageUrl.href;
    }
    
    function disableGoogleAnalytics() {
        // Disable Google Analytics
        window['ga-disable-' + GA_ID] = true;

        // Tell Consent Mode the visitor has denied analytics storage.
        // Preserve the separately selected advertising state.
        if (typeof window.gtag === 'function') {
            window.gtag('consent', 'update', {
                analytics_storage: 'denied'
            });
        }
        
        // Remove existing GA cookies
        deleteCookie('_ga');
        deleteCookie('_gid');
        deleteCookie('_gat');
        deleteCookie(ANALYTICS_COOKIE);
        document.dispatchEvent(new CustomEvent('analytics-consent-revoked'));
    }
    
    function updateAdConsent(advertising) {
        window.singTheEasyWayMarketingDenied = advertising !== true;
        window.dataLayer = window.dataLayer || [];
        window.gtag = window.gtag || function(){window.dataLayer.push(arguments);};
        window.gtag('consent', 'update', {
            ad_storage: advertising ? 'granted' : 'denied',
            ad_user_data: 'denied',
            ad_personalization: 'denied'
        });
        if (!advertising) {
            ['_gcl_aw', '_gcl_gb', '_gcl_au'].forEach(deleteCookie);
        }
    }
    
    function hideCookieBanner() {
        const banner = document.getElementById('cookie-banner');
        if (banner) {
            banner.classList.add('hidden');
        }
    }
    
    function addFooterLinkHandler() {
        // Find and update privacy policy cookie settings link
        const links = document.querySelectorAll('a[href="#cookie-settings"]');
        links.forEach(link => {
            link.addEventListener('click', function(e) {
                e.preventDefault();
                openCookieSettings();
            });
        });
    }
    
    // Cookie utility functions
    function setCookie(name, value, days) {
        const date = new Date();
        date.setTime(date.getTime() + (days * 24 * 60 * 60 * 1000));
        const expires = "expires=" + date.toUTCString();
        document.cookie = name + "=" + encodeURIComponent(value) + ";" + expires + ";path=/;SameSite=Lax";
    }
    
    function getCookie(name) {
        const cookieName = name + "=";
        let decodedCookie = document.cookie;
        try {
            decodedCookie = decodeURIComponent(document.cookie);
        } catch (error) {
            // Leave malformed values intact so preference parsing fails closed.
        }
        const cookieArray = decodedCookie.split(';');
        for(let i = 0; i < cookieArray.length; i++) {
            let cookie = cookieArray[i].trim();
            if (cookie.indexOf(cookieName) === 0) {
                return cookie.substring(cookieName.length, cookie.length);
            }
        }
        return null;
    }
    
    function deleteCookie(name) {
        document.cookie = name + "=;expires=Thu, 01 Jan 1970 00:00:00 UTC;path=/;";
    }
    
})();
