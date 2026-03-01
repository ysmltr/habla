// Español Real - content script
// Listens for text selection and could show a tooltip in future versions
// For now, selected text is passed to popup via storage

document.addEventListener('mouseup', () => {
  const selected = window.getSelection().toString().trim().toLowerCase();
  if (selected && selected.split(' ').length <= 3) {
    chrome.storage.local.set({ lastSelected: selected });
  }
});
