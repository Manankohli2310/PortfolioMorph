// Shared helper to clear only authentication keys while preserving theme preferences.
const AUTH_STORAGE_KEYS = ['userStatus', 'googleUserId', 'userName', 'userEmail', 'userPicture'];

function clearAuthSession() {
    AUTH_STORAGE_KEYS.forEach((key) => {
        try {
            localStorage.removeItem(key);
        } catch (_) { /* ignore storage errors */ }
    });
    if (window.google?.accounts?.id?.disableAutoSelect) {
        try {
            window.google.accounts.id.disableAutoSelect();
        } catch (_) { /* ignore GSI errors */ }
    }
}

window.clearAuthSession = clearAuthSession;

// Decode a Google ID token (base64url-encoded JWT) safely with full UTF-8 support.
function decodeJwtPayload(token) {
    if (!token || typeof token !== 'string') {
        throw new Error('Missing Google credential token.');
    }
    const parts = token.split('.');
    if (parts.length < 2) {
        throw new Error('Invalid Google credential token format.');
    }
    const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), '=');
    const binary = atob(padded);
    const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
    const json = new TextDecoder('utf-8').decode(bytes);
    return JSON.parse(json);
}

function showAuthError(message) {
    const errorEl = document.getElementById('auth-error-msg');
    if (errorEl) {
        errorEl.textContent = message;
        errorEl.classList.remove('hidden');
    }
}

function clearAuthError() {
    const errorEl = document.getElementById('auth-error-msg');
    if (errorEl) {
        errorEl.textContent = '';
        errorEl.classList.add('hidden');
    }
}

// This function MUST be defined in the global scope for Google Sign-In.
function handleCredentialResponse(response) {
    clearAuthError();
    try {
        const userInfo = decodeJwtPayload(response?.credential);

        if (!userInfo || !userInfo.sub) {
            throw new Error('Google account details were incomplete.');
        }

        const userName = userInfo.name || userInfo.given_name || userInfo.email || 'User';
        const userEmail = userInfo.email || '';
        const userPicture = userInfo.picture || '';

        localStorage.setItem('userStatus', 'loggedIn');
        localStorage.setItem('googleUserId', userInfo.sub);
        localStorage.setItem('userName', userName);
        localStorage.setItem('userEmail', userEmail);
        localStorage.setItem('userPicture', userPicture);

        // Verify persistence before redirecting (guards against blocked storage).
        if (localStorage.getItem('userStatus') !== 'loggedIn') {
            throw new Error('Browser storage is blocked. Please allow local storage and try again.');
        }

        window.location.href = 'index.html';
    } catch (error) {
        console.error('Google Sign-In failed while processing credential:', error);
        showAuthError('Could not complete Google Sign-In. Please try again or continue as guest.');
    }
}

window.handleCredentialResponse = handleCredentialResponse;

let googleInitDone = false;
let googleButtonRendered = false;

function renderGoogleButtonIfReady() {
    const buttonTarget = document.getElementById('google-button-target');
    if (!buttonTarget || !window.google?.accounts?.id || googleButtonRendered) {
        return;
    }

    const container = document.getElementById('google-button-container');
    const clientId = container?.dataset.clientId;
    if (!clientId) {
        console.error('Google OAuth client ID is missing on #google-button-container.');
        showAuthError('Google Sign-In is not configured properly.');
        return;
    }

    if (!googleInitDone) {
        window.google.accounts.id.initialize({
            client_id: clientId,
            callback: handleCredentialResponse,
            context: 'signin',
            ux_mode: 'popup',
            auto_prompt: false,
        });
        googleInitDone = true;
    }

    buttonTarget.innerHTML = '';
    window.google.accounts.id.renderButton(buttonTarget, {
        type: 'standard',
        shape: 'pill',
        theme: 'outline',
        text: 'continue_with',
        size: 'large',
        logo_alignment: 'left',
        width: 260,
    });
    googleButtonRendered = true;
}

window.onGoogleLibraryLoad = renderGoogleButtonIfReady;

document.addEventListener('DOMContentLoaded', () => {
    const getStartedBtn = document.getElementById('get-started-btn');
    const guestQuickBtn = document.getElementById('guest-quick-btn');
    const loginModal = document.getElementById('login-modal');
    const closeModalBtn = document.querySelector('.close-btn');
    const skipLink = document.querySelector('.skip-link-modal');

    const openModal = () => {
        clearAuthError();
        loginModal.classList.remove('hidden');
        renderGoogleButtonIfReady();
    };

    const closeModal = () => {
        loginModal.classList.add('hidden');
        clearAuthError();
    };

    // Attempt early render if GSI is already cached/loaded.
    renderGoogleButtonIfReady();

    // Matches original behavior: only bypass the modal if already logged in with Google.
    getStartedBtn.addEventListener('click', () => {
        const userStatus = localStorage.getItem('userStatus');
        if (userStatus === 'loggedIn') {
            window.location.href = 'index.html';
        } else {
            openModal();
        }
    });

    if (guestQuickBtn) {
        guestQuickBtn.addEventListener('click', () => {
            clearAuthSession();
            localStorage.setItem('userStatus', 'skipped');
            window.location.href = 'index.html';
        });
    }

    closeModalBtn.addEventListener('click', closeModal);

    loginModal.addEventListener('click', (event) => {
        if (event.target === loginModal) {
            closeModal();
        }
    });

    document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape' && !loginModal.classList.contains('hidden')) {
            closeModal();
        }
    });

    skipLink.addEventListener('click', (event) => {
        event.preventDefault();
        clearAuthSession();
        localStorage.setItem('userStatus', 'skipped');
        window.location.href = 'index.html';
    });
});
