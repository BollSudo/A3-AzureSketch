//import './bootstrap.js';
import './styles/app.css';
import './js/flash.js';

const THEME_STORAGE_KEY = 'dessinator-theme';

const getCurrentTheme = () => {
    if (typeof document === 'undefined') {
        return 'light';
    }
    return document.documentElement.getAttribute('data-theme') || 'light';
};

const applyTheme = (theme) => {
    if (typeof document === 'undefined') {
        return;
    }
    document.documentElement.setAttribute('data-theme', theme);
    try {
        localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch (error) {
        // Ignore storage errors (private mode, navigation privée, etc.)
    }
};

const initialiseThemeToggle = () => {
    if (typeof document === 'undefined') {
        return;
    }
    const toggleBtn = document.getElementById('theme-toggle');
    if (!toggleBtn) {
        return;
    }

    const updateButtonState = () => {
        const theme = getCurrentTheme();
        toggleBtn.setAttribute('aria-pressed', theme === 'dark');
        toggleBtn.setAttribute('title', theme === 'dark' ? 'Activer le thème clair' : 'Activer le thème sombre');
    };

    toggleBtn.addEventListener('click', () => {
        const nextTheme = getCurrentTheme() === 'dark' ? 'light' : 'dark';
        applyTheme(nextTheme);
        updateButtonState();
    });

    updateButtonState();
};

document.addEventListener('DOMContentLoaded', () => {
    initialiseThemeToggle();
});

console.log('This log comes from assets/app.js - welcome to AssetMapper! 🎉');
