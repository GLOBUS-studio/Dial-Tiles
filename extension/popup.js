'use strict';

document.addEventListener('DOMContentLoaded', async () => {
  await initI18n();
  applyI18n();

  const openDialButton = document.getElementById('openDial');
  const langSelectEl   = document.getElementById('popupLangSelect');
  const themeSelectEl  = document.getElementById('popupThemeSelect');

  // Language selector
  getSupportedLanguages().forEach(code => {
    const opt       = document.createElement('option');
    opt.value       = code;
    opt.textContent = getLangName(code);
    if (code === getCurrentLang()) opt.selected = true;
    langSelectEl.appendChild(opt);
  });

  langSelectEl.addEventListener('change', () => {
    setLanguage(langSelectEl.value);
  });

  window.addEventListener('langchange', () => {
    applyI18n();
    langSelectEl.value = getCurrentLang();
  });

  // Theme selector
  function applyThemeToDoc(theme) {
    const html = document.documentElement;
    html.removeAttribute('data-theme');
    if (theme === 'dark' || theme === 'light') {
      html.setAttribute('data-theme', theme);
    }
  }

  chrome.storage.sync.get({ theme: 'auto' }, data => {
    if (!chrome.runtime.lastError) {
      const theme = data.theme || 'auto';
      themeSelectEl.value = theme;
      applyThemeToDoc(theme);
    }
  });

  themeSelectEl.addEventListener('change', () => {
    const theme = themeSelectEl.value;
    chrome.storage.sync.set({ theme }, () => {
      if (!chrome.runtime.lastError) applyThemeToDoc(theme);
    });
  });

  // Open dial page
  if (openDialButton) {
    openDialButton.addEventListener('click', () => {
      chrome.tabs.create({ url: chrome.runtime.getURL('dial.html') });
      window.close();
    });
  }
});