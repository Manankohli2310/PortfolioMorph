document.addEventListener('DOMContentLoaded', () => {
    const userStatus = localStorage.getItem('userStatus');
    const header = document.querySelector('.main-header');

    if (!header) {
        console.error('Header element (.main-header) not found on index.html');
        return;
    }

    const brandHTML = `
        <div class="header-left">
            <a href="index.html" class="brand-link">
                <span class="brand-mark-tile">
                    <img src="mainlogo.png" alt="Portfolio Morph">
                </span>
                <span class="site-title">Portfolio<span>Morph</span></span>
            </a>
        </div>
    `;

    const themeBtn = window.themeToggleButtonHTML ? window.themeToggleButtonHTML() : '';

    const escapeAuthClear = () => {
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
            : 'mainlogo.png';

        header.innerHTML = `
            ${brandHTML}
            <div class="header-right">
                ${themeBtn}
                <div class="user-info">
                    <img src="${avatarSrc}" alt="Profile Picture" class="profile-picture" referrerpolicy="no-referrer">
                    <div class="welcome-message">
                        Hi, <span id="user-name"></span>
                    </div>
                </div>
                <button id="logout-btn" class="logout-button">Logout</button>
            </div>
        `;

        const userNameEl = document.getElementById('user-name');
        if (userNameEl) userNameEl.textContent = userName;
        const avatarImg = header.querySelector('.profile-picture');
        if (avatarImg) {
            avatarImg.addEventListener('error', () => {
                avatarImg.src = 'mainlogo.png';
            }, { once: true });
        }

        document.getElementById('logout-btn').addEventListener('click', () => {
            escapeAuthClear();
            window.location.href = 'login.html';
        });
    } else if (userStatus === 'skipped') {
        header.innerHTML = `
            ${brandHTML}
            <div class="header-right">
                ${themeBtn}
                <a href="login.html" id="login-btn" class="login-button">Login</a>
            </div>
        `;

        document.getElementById('login-btn').addEventListener('click', (event) => {
            event.preventDefault();
            localStorage.removeItem('userStatus');
            window.location.href = 'login.html';
        });
    } else {
        window.location.href = 'login.html';
        return;
    }

    // --- 2. TEMPLATE PREVIEW THEME LOGIC ---
    function setTemplatePreviewTheme(theme) {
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
            setTemplatePreviewTheme(btn.dataset.theme);
        });
    });

    // --- 3. INITIALIZATION ---
    const savedTheme = localStorage.getItem('selectedTheme') || 'light';
    setTemplatePreviewTheme(savedTheme);
});
