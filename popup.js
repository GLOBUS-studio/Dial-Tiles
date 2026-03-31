document.addEventListener('DOMContentLoaded', () => {
  const openDialButton = document.getElementById('openDial');

  if (openDialButton) {
    openDialButton.addEventListener('click', () => {
      chrome.tabs.create({ url: chrome.runtime.getURL('dial.html') });
    });
  }
});