/* ==========================================================================
   Portfolio Morph — Adaptive Light/Dark Theme Manager
   Loaded early in <head> to prevent theme flash on initial render.
   ========================================================================== */
(function () {
    const STORAGE_KEY = 'appTheme';

    function getSystemTheme() {
        try {
            return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches
                ? 'dark'
                : 'light';
        } catch (_) {
            return 'light';
        }
    }

    function getStoredTheme() {
        try {
            const value = localStorage.getItem(STORAGE_KEY);
            return value === 'dark' || value === 'light' ? value : null;
        } catch (_) {
            return null;
        }
    }

    function applyTheme(theme) {
        const resolved = theme === 'dark' ? 'dark' : 'light';
        document.documentElement.setAttribute('data-theme', resolved);
        document.querySelectorAll('[data-theme-toggle]').forEach((btn) => {
            btn.setAttribute('aria-pressed', resolved === 'dark' ? 'true' : 'false');
            btn.setAttribute('title', resolved === 'dark' ? 'Switch to light mode' : 'Switch to dark mode');
        });
        window.dispatchEvent(new CustomEvent('appThemeChange', { detail: { theme: resolved } }));
        return resolved;
    }

    // Apply immediately before first paint
    applyTheme(getStoredTheme() || getSystemTheme());

    window.getAppTheme = function () {
        return document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
    };

    window.setAppTheme = function (theme) {
        const resolved = theme === 'dark' ? 'dark' : 'light';
        try {
            localStorage.setItem(STORAGE_KEY, resolved);
        } catch (_) { /* ignore storage errors */ }
        return applyTheme(resolved);
    };

    window.toggleAppTheme = function () {
        return window.setAppTheme(window.getAppTheme() === 'dark' ? 'light' : 'dark');
    };

    window.themeToggleButtonHTML = function () {
        const isDark = window.getAppTheme() === 'dark';
        return `<button type="button" class="theme-toggle-btn" data-theme-toggle aria-label="Toggle color theme" aria-pressed="${isDark}" title="${isDark ? 'Switch to light mode' : 'Switch to dark mode'}">
            <svg class="icon-sun" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <circle cx="12" cy="12" r="4"></circle>
                <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"></path>
            </svg>
            <svg class="icon-moon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path>
            </svg>
        </button>`;
    };

    // Event delegation so dynamically injected header buttons work automatically
    document.addEventListener('click', (event) => {
        const btn = event.target.closest('[data-theme-toggle]');
        if (btn) {
            window.toggleAppTheme();
        }
    });

    // Follow OS theme changes only when user hasn't picked a preference
    try {
        const mq = window.matchMedia('(prefers-color-scheme: dark)');
        const onChange = (e) => {
            if (!getStoredTheme()) {
                applyTheme(e.matches ? 'dark' : 'light');
            }
        };
        if (mq.addEventListener) mq.addEventListener('change', onChange);
        else if (mq.addListener) mq.addListener(onChange);
    } catch (_) { /* ignore */ }
})();
