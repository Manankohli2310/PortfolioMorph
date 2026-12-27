// /js/builder.js

// --- GLOBAL SHARED FUNCTIONS ---
window.sendFullUpdate = function () {
    const mainPreviewFrame = document.getElementById('main-preview-frame');
    if (mainPreviewFrame?.contentWindow) {
        mainPreviewFrame.contentWindow.postMessage({ type: 'fullUpdate', data: window.portfolioData }, '*');
    }
}

window.setObjectValue = function (obj, path, value) {
    const keys = path.split('.');
    const lastKey = keys.pop();
    const target = keys.reduce((acc, part) => {
        if (acc && typeof acc[part] !== 'undefined') { return acc[part]; }
        return {};
    }, obj);
    if (target && typeof target === 'object') { target[lastKey] = value; }
}

// --- MAIN BUILDER SCRIPT ---
document.addEventListener('DOMContentLoaded', () => {

    // --- 1. ELEMENT SELECTION ---
    const header = document.querySelector('.main-header');
    const mainPreviewFrame = document.getElementById('main-preview-frame');
    const editPanelBtn = document.getElementById('edit-panel-btn');
    const editingPanel = document.getElementById('editing-panel');
    const closePanelBtn = document.getElementById('close-panel-btn');
    const panelBackdrop = document.getElementById('panel-backdrop');
    const formControlsContainer = document.getElementById('form-controls');
    const submitBtn = document.getElementById('submit-btn');
    const downloadFabContainer = document.getElementById('download-fab-container');
    const downloadCodeBtn = document.getElementById('download-code-btn');
    const downloadOverlay = document.getElementById('download-overlay');
    const popupLoadingState = document.getElementById('popup-loading-state');
    const popupReadyState = document.getElementById('popup-ready-state');
    const finalDownloadLink = document.getElementById('final-download-link');
    const loadingMessagesContainer = document.getElementById('loading-messages');
    const closePopupBtn = document.getElementById('close-popup-btn');

    // --- 2. TEMPLATE CONFIG & DATA ---
    window.isFormDirty = false;
    window.portfolioData = {
        template: 'template1',
        theme: localStorage.getItem('selectedTheme') || 'light',
        navigation: { logoText: null },
        hero: { name: null, subtitle: null, resumeUrl: 'your-resume.pdf', profileImageUrl: 'profile.jpg' },
        about: { description: null, enabled: true },
        skills: { list: [], enabled: true, iconsEnabled: true, globalIconOverride: null },
        experience: { list: [], enabled: true },
        projects: { list: [], enabled: true, imagesEnabled: true },
        contact: { enabled: true, intro: null, email: null, phone: null, location: null, socialsEnabled: true, social: [], buttonText: null, isPopulated: false },
        footer: { enabled: true, year: null, name: null, customText: null },
    };

    // --- 3. MASTER FORM BUILDER ---
    async function buildForm() {
        formControlsContainer.innerHTML = '';
        const iframeDoc = mainPreviewFrame.contentDocument;

        const modulesToLoad = [
            './forms/template1/hero.js', './forms/template1/about.js', './forms/template1/skills.js',
            './forms/template1/experience.js', './forms/template1/projects.js', './forms/template1/contact.js',
            './forms/template1/footer.js',
        ];

        const modulePromises = modulesToLoad.map(path => import(path).catch(e => console.error(`Failed to load ${path}`, e)));
        const modules = await Promise.all(modulePromises);

        modules.forEach(module => {
            if (module && module.default) {
                module.default(formControlsContainer, window.portfolioData, iframeDoc);
            }
        });

        const heroSection = formControlsContainer.querySelector('[data-section-key="hero"]');
        if (heroSection) {
            heroSection.classList.add('active');
        }
    }

    // --- 4. THEME, HEADER, PANEL LOGIC ---
    function buildHeader(userStatus) {
        const loginPageUrl = '../login.html';
        const themeBtn = window.themeToggleButtonHTML ? window.themeToggleButtonHTML() : '';
        const leftHTML = `
            <div class="header-left">
                <a href="../index.html" class="header-back-btn" title="Back to Templates">
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="19" y1="12" x2="5" y2="12"></line><polyline points="12 19 5 12 12 5"></polyline></svg>
                    <span>Templates</span>
                </a>
                <span class="header-divider" aria-hidden="true"></span>
                <a href="../index.html" class="brand-link">
                    <span class="brand-mark-tile">
                        <img src="../mainlogo.png" alt="Portfolio Morph">
                    </span>
                    <span class="site-title">Portfolio<span>Morph</span></span>
                </a>
                <span class="header-page-badge">Modern Minimalist</span>
            </div>
        `;
        const viewportHTML = `
            <div class="viewport-switcher" role="group" aria-label="Preview viewport size">
                <button type="button" class="viewport-btn active" data-viewport="desktop" title="Desktop preview" aria-label="Desktop preview" aria-pressed="true">
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="3" width="20" height="14" rx="2" ry="2"></rect><line x1="8" y1="21" x2="16" y2="21"></line><line x1="12" y1="17" x2="12" y2="21"></line></svg>
                </button>
                <button type="button" class="viewport-btn" data-viewport="tablet" title="Tablet preview" aria-label="Tablet preview" aria-pressed="false">
                    <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="2" width="16" height="20" rx="2" ry="2"></rect><line x1="12" y1="18" x2="12.01" y2="18"></line></svg>
                </button>
                <button type="button" class="viewport-btn" data-viewport="mobile" title="Mobile preview" aria-label="Mobile preview" aria-pressed="false">
                    <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="6" y="2" width="12" height="20" rx="2" ry="2"></rect><line x1="12" y1="18" x2="12.01" y2="18"></line></svg>
                </button>
            </div>
        `;
        let rightHTML = '';
        if (userStatus === 'loggedIn') {
            const userPicture = localStorage.getItem('userPicture') || '';
            const avatarSrc = (userPicture && userPicture !== 'undefined' && userPicture !== 'null')
                ? userPicture
                : '../mainlogo.png';
            rightHTML = `<div class="header-right">${themeBtn}<div class="user-info"><img src="${avatarSrc}" alt="Profile Picture" class="profile-picture" referrerpolicy="no-referrer"><div class="welcome-message">Hi, <span id="user-name"></span></div></div><button id="logout-btn" class="logout-button">Logout</button></div>`;
        } else {
            rightHTML = `<div class="header-right">${themeBtn}<a href="${loginPageUrl}" id="login-btn" class="login-button">Login</a></div>`;
        }
        header.innerHTML = `${leftHTML}${viewportHTML}${rightHTML}`;
        if (userStatus === 'loggedIn') {
            const userNameEl = document.getElementById('user-name');
            if (userNameEl) userNameEl.textContent = localStorage.getItem('userName') || 'User';
            const avatarImg = header.querySelector('.profile-picture');
            if (avatarImg) {
                avatarImg.addEventListener('error', () => {
                    avatarImg.src = '../mainlogo.png';
                }, { once: true });
            }
            document.getElementById('logout-btn').addEventListener('click', () => {
                ['userStatus', 'googleUserId', 'userName', 'userEmail', 'userPicture'].forEach((k) => localStorage.removeItem(k));
                window.location.href = loginPageUrl;
            });
        } else {
            document.getElementById('login-btn').addEventListener('click', (event) => {
                event.preventDefault();
                localStorage.removeItem('userStatus');
                window.location.href = loginPageUrl;
            });
        }

        // Wire viewport switcher buttons
        const previewStage = document.getElementById('preview-stage');
        const sizeLabel = document.getElementById('preview-size-label');
        const labelMap = { desktop: 'Desktop', tablet: 'Tablet · 780px', mobile: 'Mobile · 396px' };
        header.querySelectorAll('.viewport-btn').forEach((btn) => {
            btn.addEventListener('click', () => {
                const vp = btn.dataset.viewport;
                if (previewStage) previewStage.dataset.viewport = vp;
                if (sizeLabel) sizeLabel.textContent = labelMap[vp] || vp;
                header.querySelectorAll('.viewport-btn').forEach((b) => {
                    const active = b === btn;
                    b.classList.toggle('active', active);
                    b.setAttribute('aria-pressed', active ? 'true' : 'false');
                });
            });
        });
    }
    const openPanel = () => { editingPanel.classList.add('visible'); panelBackdrop.classList.add('visible'); };
    const closePanel = () => { editingPanel.classList.remove('visible'); panelBackdrop.classList.remove('visible'); if (window.isFormDirty) { downloadFabContainer.classList.remove('hidden'); } };
    editPanelBtn.addEventListener('click', openPanel);
    closePanelBtn.addEventListener('click', closePanel);
    panelBackdrop.addEventListener('click', closePanel);
    submitBtn.addEventListener('click', closePanel);
    document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape') {
            if (!downloadOverlay.classList.contains('hidden')) { closePopup(); }
            else if (editingPanel.classList.contains('visible')) { closePanel(); }
        }
    });

    function setTheme(theme) {
        window.portfolioData.theme = theme;
        localStorage.setItem('selectedTheme', theme);
        document.querySelectorAll('.control-btn[data-theme]').forEach(btn => {
            const active = btn.dataset.theme === theme;
            btn.classList.toggle('active', active);
            btn.setAttribute('aria-pressed', active ? 'true' : 'false');
        });
        if (mainPreviewFrame.contentWindow) {
            mainPreviewFrame.contentWindow.postMessage({ type: 'themeChange', theme: window.portfolioData.theme }, '*');
        }
    }

    function setupThemeButtonListeners() {
        editingPanel.addEventListener('click', (event) => {
            const themeBtn = event.target.closest('.control-btn[data-theme]');
            if (themeBtn) { setTheme(themeBtn.dataset.theme); }
        });
    }

    // --- 5. INITIALIZATION & EVENT LISTENERS ---
    const userStatus = localStorage.getItem('userStatus');
    if (userStatus !== 'loggedIn' && userStatus !== 'skipped') { window.location.href = '../login.html'; return; }
    buildHeader(userStatus);
    setupThemeButtonListeners();
    downloadCodeBtn.addEventListener('click', (e) => { e.preventDefault(); startDownloadProcess(); });

    formControlsContainer.addEventListener('click', (event) => {
        const target = event.target;
        const deleteBtn = target.closest('.delete-section-btn');
        if (deleteBtn) {
            const sectionEl = deleteBtn.closest('.form-section');
            if (!sectionEl) return;
            const sectionKey = sectionEl.dataset.sectionKey;
            if (window.portfolioData[sectionKey]) {
                window.portfolioData[sectionKey].enabled = false;
                window.isFormDirty = true;
                window.sendFullUpdate();
                sectionEl.classList.add('form-section--removing');
                setTimeout(() => sectionEl.remove(), 350);
            }
            return;
        }
        const header = target.closest('.form-section-header');
        if (header) {
            const section = header.parentElement;
            const wasActive = section.classList.contains('active');
            formControlsContainer.querySelectorAll('.form-section.active').forEach(sec => sec.classList.remove('active'));
            if (!wasActive) { section.classList.add('active'); }
        }
    });

    // ================== START: CLICK-AWAY LISTENER RESTORED ==================
    // This listener checks for messages sent from the iframe's script.js
    window.addEventListener('message', (event) => {
        // If the message type is 'iframeClick' and the panel is currently visible, close it.
        if (event.data?.type === 'iframeClick' && editingPanel.classList.contains('visible')) {
            closePanel();
        }
    });
    // This listener handles clicks on the icon dialogs
    document.body.addEventListener('click', (event) => {
        const openDialog = document.querySelector('.icon-dialog');
        if (openDialog && !openDialog.contains(event.target) && !openDialog.closest('.manage-icon-btn')) {
            openDialog.remove();
        }
    });
    // =================== END: CLICK-AWAY LISTENER RESTORED ===================

    // --- 6. DOWNLOAD PROCESS ---
    let messageInterval = null;
    function closePopup() {
        downloadOverlay.classList.add('hidden');
        if (messageInterval) {
            clearInterval(messageInterval);
            messageInterval = null;
        }
    }
    closePopupBtn.addEventListener('click', closePopup);
    downloadOverlay.addEventListener('click', (event) => {
        if (event.target === downloadOverlay) {
            closePopup();
        }
    });
    async function startDownloadProcess() {
        downloadOverlay.classList.remove('hidden');
        popupLoadingState.classList.remove('hidden');
        popupReadyState.classList.add('hidden');
        finalDownloadLink.classList.add('hidden');
        popupReadyState.querySelector('h2').textContent = "Your Portfolio is Ready!";
        popupReadyState.querySelector('p').textContent = "Your personalized website has been generated successfully.";
        const messages = loadingMessagesContainer.querySelectorAll('.loading-message');
        messages.forEach(msg => msg.classList.remove('visible'));
        let currentMessageIndex = 0;
        messages[0].classList.add('visible');
        messageInterval = setInterval(() => { messages[currentMessageIndex].classList.remove('visible'); currentMessageIndex = (currentMessageIndex + 1) % messages.length; messages[currentMessageIndex].classList.add('visible'); }, 1500);
        try {
            const zipPromise = generateZip();
            const minDelayPromise = new Promise(resolve => setTimeout(resolve, 3000));
            const [zipBlob] = await Promise.all([zipPromise, minDelayPromise]);
            clearInterval(messageInterval);
            messageInterval = null;
            popupLoadingState.classList.add('hidden');
            popupReadyState.classList.remove('hidden');
            const url = URL.createObjectURL(zipBlob);
            finalDownloadLink.href = url;
            finalDownloadLink.classList.remove('hidden');
        } catch (error) {
            console.error("Failed to generate file:", error);
            clearInterval(messageInterval);
            messageInterval = null;
            if (popupLoadingState) { popupLoadingState.innerHTML = `<p style="color: red;">Error: Could not generate file.</p>`; }
        }
    }

    async function generateZip() {
        const zip = new JSZip();
        const templatePath = `templates/template1`;
        const data = window.portfolioData;
        const processedData = JSON.parse(JSON.stringify(data));
        const processFile = async (url, prefix, index, subfolder) => { if (!url) return 'assets/placeholder.png'; if (url.startsWith('data:')) { const response = await fetch(url); const blob = await response.blob(); const extension = blob.type.split('/')[1] || 'bin'; const newPath = `${subfolder}/${prefix}-${index}.${extension}`; zip.file(newPath, blob); return newPath; } try { const response = await fetch(`${templatePath}/${url}`); if (!response.ok) throw new Error('File not found'); const blob = await response.blob(); const newPath = `${subfolder}/${url.split('/').pop()}`; zip.file(newPath, blob); return newPath; } catch (e) { console.warn(`Default file not found: ${url}.`); return url; } };
        processedData.hero.profileImageUrl = await processFile(data.hero.profileImageUrl, 'profile', 0, 'images');
        processedData.hero.resumeUrl = await processFile(data.hero.resumeUrl, 'resume', 0, 'resume');
        for (const [index, project] of data.projects.list.entries()) { processedData.projects.list[index].imageUrl = await processFile(project.imageUrl, 'project', index, 'images'); }
        for (const [index, skill] of data.skills.list.entries()) { if (skill.iconClass && skill.iconClass.startsWith('data:image')) { processedData.skills.list[index].iconClass = await processFile(skill.iconClass, 'skill-icon', index, 'images'); } }
        const [styleCss, scriptJs, responsivenessCss] = await Promise.all([fetch(`${templatePath}/style.css`).then(res => res.text()), fetch(`${templatePath}/script.js`).then(res => res.text()), fetch(`${templatePath}/responsiveness.css`).then(res => res.text())]);
        const buildFinalHtml = (data) => { const buildSectionHTML = (sectionKey, id, title, contentGenerator) => { if (!data[sectionKey]?.enabled) return ''; const className = id.replace('1', '-section'); const hrId = id.replace('1', ''); return `\n        <hr id="${hrId}">\n        <section id="${id}" class="${className}">\n            <div class="container">\n                <h2 class="section-title ${hrId}">${title}</h2>\n                ${contentGenerator()}\n            </div>\n        </section>`; }; const buildSkillsContent = () => { return `<div class="skills-grid">${data.skills.list.map(skill => { let iconHTML = ''; if (data.skills.iconsEnabled && skill.name) { const finalIcon = data.skills.globalIconOverride || skill.iconClass; if (finalIcon) { iconHTML = finalIcon.includes('/') ? `<img src="${finalIcon}" alt="" class="custom-skill-icon">` : `<i class="${finalIcon}"></i>`; } } return `<div class="skill-item">${iconHTML} ${skill.name}</div>`; }).join('\n                        ')}</div>`; }; const buildExperienceContent = () => { const items = data.experience.list.map(item => { const pointsHTML = item.points.map(point => `<li>${point}</li>`).join('\n                                '); const dateRange = `${item.startYear || ''} - ${item.isPresent ? 'Present' : item.endYear || ''}`; return `<div class="timeline-item"><div class="timeline-dot"></div><div class="timeline-content"><h3>${item.title || ''}</h3><p class="company">${item.company || ''} | ${dateRange}</p><ul>${pointsHTML}</ul></div></div>`; }).join('\n                        '); return `<div class="timeline">${items}</div>`; }; const buildProjectsContent = () => { const items = data.projects.list.map(project => { const imageHTML = (data.projects.imagesEnabled && project.imageUrl) ? `<img src="${project.imageUrl}" alt="${project.title || 'Project'} Screenshot">` : ''; return `<div class="project-card">${imageHTML}<h3>${project.title || ''}</h3><p>${project.description || ''}</p><div class="project-links"><a href="${project.link || '#'}" target="_blank">View</a></div></div>`; }).join('\n                        '); return `<div class="projects-grid">${items}</div>`; }; const buildContactContent = () => { const socialLinks = data.contact.socialsEnabled ? data.contact.social.map(social => social.url ? `<a href="${social.url}" target="_blank"><i class="fab fa-${social.type}"></i></a>` : '').join('\n                        ') : ''; const socialHTML = data.contact.socialsEnabled ? `<div class="social-links"><h2>Connect With Me</h2>${socialLinks}</div>` : ''; return `<p>${data.contact.intro || ''}</p><div class="contact-info"><p><i class="fas fa-envelope"></i> Email: <a href="mailto:${data.contact.email}">${data.contact.email}</a></p><p><i class="fas fa-phone"></i> Phone: <a href="tel:${data.contact.phone}">${data.contact.phone}</a></p><p><i class="fas fa-map-marker-alt"></i> Location: ${data.contact.location}</p></div>${socialHTML}<a href="mailto:${data.contact.email}" class="btn btn-primary">${data.contact.buttonText || 'Say Hello'}</a>`; }; const buildFooterHTML = () => { if (!data.footer.enabled) return ''; const year = data.footer.year || new Date().getFullYear(); const name = data.footer.name || 'Your Name'; const copyrightText = data.footer.customText || `© ${year} ${name}. All Rights Reserved.`; return `<footer id="footer" class="footer"><div class="container"><p>${copyrightText}</p></div></footer>`; }; return `<!DOCTYPE html>\n<html lang="en">\n<head>\n    <meta charset="UTF-8">\n    <meta name="viewport" content="width=device-width, initial-scale=1.0">\n    <title>${data.navigation.logoText || 'Portfolio'} | Portfolio</title>\n    <link rel="preconnect" href="https://fonts.googleapis.com">\n    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>\n    <link href="https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600;700&display=swap" rel="stylesheet">\n    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css" integrity="sha512-iecdLmaskl7CVkqkXNQ/ZH/XLlvWZOJyj7Yy7tcenmpD1ypASozpmT/E0iPtmFIB46ZmdtAc9eNBvH0H/ZpiBw==" crossorigin="anonymous" referrerpolicy="no-referrer" />\n    <link rel="stylesheet" href="style.css">\n    <link rel="stylesheet" href="responsiveness.css">\n</head>\n<body${data.theme === 'dark' ? ' class="dark"' : ''}>\n    <header class="header">\n        <div class="container"><nav class="main-nav"><a href="#hero" class="logo">${data.navigation.logoText}</a><ul class="nav-links">${data.about.enabled ? '<li><a href="#about">About</a></li>' : ''}${data.experience.enabled ? '<li><a href="#experience">Experience</a></li>' : ''}${data.projects.enabled ? '<li><a href="#projects">Projects</a></li>' : ''}${data.contact.enabled ? '<li><a href="#contact">Contact</a></li>' : ''}</ul><div class="hamburger" onclick="toggleMenu()"><span></span><span></span><span></span></div><div class="mobile-menu" id="mobileMenu"><ul>${data.about.enabled ? '<li><a href="#about" onclick="closeMenu()">About</a></li>' : ''}${data.experience.enabled ? '<li><a href="#experience" onclick="closeMenu()">Experience</a></li>' : ''}${data.projects.enabled ? '<li><a href="#projects" onclick="closeMenu()">Projects</a></li>' : ''}${data.contact.enabled ? '<li><a href="#contact" onclick="closeMenu()">Contact</a></li>' : ''}</ul></div></nav></div>\n    </header>\n    <main>\n        <section id="hero" class="hero"><div class="container hero-content"><div class="hero-text"><h1>${data.hero.name}</h1><p class="subtitle">${data.hero.subtitle}</p><div class="hero-buttons"><a href="${data.contact.enabled ? '#contact' : '#'}" class="btn btn-primary">Get in Touch</a><a href="${data.hero.resumeUrl}" class="btn btn-secondary" download>Download Resume <i class="fas fa-download"></i></a></div></div><div class="hero-image"><img src="${data.hero.profileImageUrl}" alt="Profile photo"></div></div></section>\n        ${data.about.enabled ? `<hr id="about"><section id="about1" class="about-section"><div class="container"><h2 class="section-title about">About Me</h2><p>${data.about.description}</p></div></section>` : ''}\n        ${data.skills.enabled ? `<section id="skills" class="skills-section"><div class="container"><h2 class="section-title skills">My Skills</h2>${buildSkillsContent()}</div></section>` : ''}\n        ${buildSectionHTML('experience', 'experience1', 'Work Experience', buildExperienceContent)}\n        ${buildSectionHTML('projects', 'projects1', 'My Projects', buildProjectsContent)}\n        ${buildSectionHTML('contact', 'contact1', 'Get In Touch', buildContactContent)}\n    </main>\n    ${buildFooterHTML()}\n    <script src="script.js"></script>\n</body>\n</html>`; }
        const finalGeneratedHTML = buildFinalHtml(processedData);
        zip.file("index.html", finalGeneratedHTML); zip.file("style.css", styleCss); zip.file("script.js", scriptJs); zip.file("responsiveness.css", responsivenessCss);
        return await zip.generateAsync({ type: "blob" });
    }

    // --- 7. IFRAME INITIALIZATION ---
    const templateUrl = `templates/template1/index.html`;
    mainPreviewFrame.src = templateUrl;

    mainPreviewFrame.onload = () => {
        console.log(`Main preview for Template 1 loaded.`);
        buildForm();
        setTheme(window.portfolioData.theme);
    };
});