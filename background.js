// Returns the URL with view=Fit in its fragment, or null if it should be left alone.
function fitUrl(url) {
  const u = new URL(url);
  const hash = u.hash.slice(1);
  if (!hash) u.hash = 'view=Fit';
  else if (/(^|&)(view|zoom)=/i.test(hash) || !hash.includes('=')) return null;
  else u.hash = hash + '&view=Fit';
  return u.href;
}

async function refit(tabId) {
  const tab = await chrome.tabs.get(tabId);
  const target = fitUrl(tab.pendingUrl || tab.url);
  if (target) chrome.tabs.update(tabId, { url: target });
}

// http(s): detect by response Content-Type.
chrome.webRequest.onHeadersReceived.addListener(
  (d) => {
    if (d.method !== 'GET' || d.tabId < 0) return;
    const h = (name) =>
      d.responseHeaders.find((x) => x.name.toLowerCase() === name)?.value || '';
    if (!/^application\/pdf\b/i.test(h('content-type'))) return;
    if (/^\s*attachment/i.test(h('content-disposition'))) return; // Don't refit what would be a download rather than a view.
    refit(d.tabId);
  },
  { urls: ['http://*/*', 'https://*/*'], types: ['main_frame'] },
  ['responseHeaders']
);

// file://: no headers, detect by extension. Needs "Allow access to file URLs".
chrome.webNavigation.onBeforeNavigate.addListener(
  (d) => {
    if (d.frameId === 0) refit(d.tabId);
  },
  { url: [{ schemes: ['file'], pathSuffix: '.pdf' }, { schemes: ['file'], pathSuffix: '.PDF' }] }
);
