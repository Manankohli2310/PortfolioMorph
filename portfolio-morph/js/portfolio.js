document.addEventListener('DOMContentLoaded', () => {
    const userStatus = localStorage.getItem('userStatus');
    const header = document.querySelector('.main-header');

    if (!header) {
        console.error('Header element not found on this page!');
        return;
    }

    const loginPageUrl = '../login.html';
    const themeBtn = window.themeToggleButtonHTML ? window.themeToggleButtonHTML() : '';

    const leftHTML = `
        <div class="header-left">
            <a href="../index.html" class="header-back-btn" title="Back to Dashboard">
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="19" y1="12" x2="5" y2="12"></line><polyline points="12 19 5 12 12 5"></polyline></svg>
                <span>Dashboard</span>
            </a>
            <span class="header-divider" aria-hidden="true"></span>
            <a href="portfolio-morph.html" class="brand-link">
                <span class="brand-mark-tile">
                    <img src="../mainlogo.png" alt="Portfolio Morph">
                </span>
                <span class="site-title">Portfolio<span>Morph</span></span>
            </a>
        </div>
    `;

    const clearAuthKeys = () => {
        ['userStatus', 'googleUserId', 'userName', 'userEmail', 'userPicture'].forEach((k) => {
            localStorage.removeItem(k);
        });
    };

    // --- 1. HEADER LOGIC ---
    if (userStatus === 'loggedIn') {
        const userName = localStorage.getItem('userName') || 'User';
        const userPicture = localStorage.getItem('userPicture') || '';
        const avatarSrc = (userPicture && userPicture !== 'undefined' && userPicture !== 'null')
            ? userPicture
            : '../mainlogo.png';
        header.innerHTML = `
            ${leftHTML}
            <div class="header-right">
                ${themeBtn}
                <div class="user-info">
                    <img src="${avatarSrc}" alt="Profile Picture" class="profile-picture" referrerpolicy="no-referrer">
                    <div class="welcome-message">Hi, <span id="user-name"></span></div>
                </div>
                <button id="logout-btn" class="logout-button">Logout</button>
            </div>
        `;

        const userNameEl = document.getElementById('user-name');
        if (userNameEl) userNameEl.textContent = userName;
        const avatarImg = header.querySelector('.profile-picture');
        if (avatarImg) {
            avatarImg.addEventListener('error', () => {
                avatarImg.src = '../mainlogo.png';
            }, { once: true });
        }

        document.getElementById('logout-btn').addEventListener('click', () => {
            clearAuthKeys();
            window.location.href = loginPageUrl;
        });
    } else if (userStatus === 'skipped') {
        header.innerHTML = `
            ${leftHTML}
            <div class="header-right">
                ${themeBtn}
                <a href="${loginPageUrl}" id="login-btn" class="login-button">Login</a>
            </div>
        `;

        document.getElementById('login-btn').addEventListener('click', (event) => {
            event.preventDefault();
            localStorage.removeItem('userStatus');
            window.location.href = loginPageUrl;
        });
    } else {
        window.location.href = loginPageUrl;
        return;
    }

    // --- 2. GLOBAL TEMPLATE THEME LOGIC (FOR PREVIEW IMAGES) ---
    function setTheme(theme) {
        localStorage.setItem('selectedTheme', theme);

        document.querySelectorAll('#global-theme-controls .control-btn').forEach((btn) => {
            const isActive = btn.dataset.theme === theme;
            btn.classList.toggle('active', isActive);
            btn.setAttribute('aria-pressed', isActive ? 'true' : 'false');
        });

        document.querySelectorAll('.template-card[data-template-id]').forEach((card) => {
            const lightImage = card.querySelector('.card-preview-image[data-theme-img="light"]');
            const darkImage = card.querySelector('.card-preview-image[data-theme-img="dark"]');

            if (lightImage && darkImage) {
                lightImage.classList.toggle('active', theme === 'light');
                darkImage.classList.toggle('active', theme === 'dark');
            }
        });
    }

    document.querySelectorAll('#global-theme-controls .control-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
            setTheme(btn.dataset.theme);
        });
    });

    // --- 3. INITIALIZATION ---
    const savedTheme = localStorage.getItem('selectedTheme') || 'light';
    setTheme(savedTheme);
});
