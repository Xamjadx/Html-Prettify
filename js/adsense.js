/* ==========================================================================
   Google AdSense Manager & GDPR/EEA Cookie Consent Controller
   ========================================================================== */
window.AppAdSense = (() => {
    const CONSENT_KEY = 'html_prettify_cookie_consent_v1';

    // Default config; overridden dynamically by server.js via window.__ADSENSE_CONFIG__
    // or by setting clientId/slots directly below for static deployments.
    function getConfig() {
        const injected = window.__ADSENSE_CONFIG__ || {};
        return {
            clientId: (injected.clientId || '').trim(),
            slots: {
                top: (injected.slotTop || '').trim(),
                mid: (injected.slotMid || '').trim(),
                bottom: (injected.slotBottom || '').trim()
            }
        };
    }

    function loadAdSenseScript(clientId) {
        if (!clientId || !clientId.startsWith('ca-pub-')) return false;
        if (document.querySelector('script[data-adsense-loader="true"]')) return true;

        const script = document.createElement('script');
        script.async = true;
        script.crossOrigin = 'anonymous';
        script.dataset.adsenseLoader = 'true';
        script.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(clientId)}`;
        document.head.appendChild(script);
        return true;
    }

    function mountAdSlots(personalized = true) {
        const cfg = getConfig();
        const hasClient = cfg.clientId && cfg.clientId.startsWith('ca-pub-');
        const containers = document.querySelectorAll('.ad-slot[data-ad-position]');

        if (!hasClient) {
            containers.forEach((box) => {
                const pos = box.getAttribute('data-ad-position');
                const sizeHint = pos === 'mid' ? 'In-Article Responsive' : 'Responsive Horizontal (728×90 / Auto)';
                box.innerHTML = `
                    <div class="ad-ready-placeholder">
                        <span class="ad-ready-badge">Google AdSense Ready</span>
                        <span class="ad-ready-desc">${sizeHint} · Set <code>ADSENSE_CLIENT_ID</code> env var to activate live ads</span>
                    </div>
                `;
            });
            return;
        }

        if (!personalized) {
            window.adsbygoogle = window.adsbygoogle || [];
            window.adsbygoogle.requestNonPersonalizedAds = 1;
        }

        loadAdSenseScript(cfg.clientId);

        containers.forEach((box) => {
            if (box.dataset.adMounted === 'true') return;
            const pos = box.getAttribute('data-ad-position');
            const slotId = cfg.slots[pos] || '';

            box.innerHTML = '';
            const ins = document.createElement('ins');
            ins.className = 'adsbygoogle';
            ins.style.display = 'block';
            ins.setAttribute('data-ad-client', cfg.clientId);
            if (slotId) {
                ins.setAttribute('data-ad-slot', slotId);
            }
            ins.setAttribute('data-ad-format', pos === 'mid' ? 'fluid' : 'auto');
            if (pos === 'mid') {
                ins.setAttribute('data-ad-layout', 'in-article');
            }
            ins.setAttribute('data-full-width-responsive', 'true');
            box.appendChild(ins);
            box.dataset.adMounted = 'true';

            try {
                (window.adsbygoogle = window.adsbygoogle || []).push({});
            } catch (err) {
                // Ad blocker or script still loading
            }
        });
    }

    function initCookieBanner() {
        const banner = document.getElementById('cookieBanner');
        const acceptBtn = document.getElementById('cookieAcceptBtn');
        const essentialBtn = document.getElementById('cookieEssentialBtn');

        let saved = null;
        try {
            saved = localStorage.getItem(CONSENT_KEY);
        } catch (err) {
            saved = null;
        }

        if (saved) {
            if (banner) banner.hidden = true;
            mountAdSlots(saved === 'all');
            return;
        }

        if (banner) banner.hidden = false;
        // Mount non-personalized or placeholder until user chooses
        mountAdSlots(false);

        const saveChoice = (choice) => {
            try {
                localStorage.setItem(CONSENT_KEY, choice);
            } catch (err) {
                // ignore
            }
            if (banner) banner.hidden = true;
            mountAdSlots(choice === 'all');
        };

        if (acceptBtn) acceptBtn.addEventListener('click', () => saveChoice('all'));
        if (essentialBtn) essentialBtn.addEventListener('click', () => saveChoice('essential'));
    }

    function init() {
        initCookieBanner();
    }

    return { init, mountAdSlots, getConfig };
})();
