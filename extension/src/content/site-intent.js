let pageContext = { canIntercept: false, canAssistSaveAs: false };
let replayedLink = null;
let autoArmInFlightFor = null;
let autoArmCompletedFor = null;

async function maybeAutoArmNexusDownload() {
  const pageUrl = location.href;
  if (!globalThis.SmartDownloadLinks?.isNexusDownloadStartPage(pageUrl)) return;
  if (autoArmInFlightFor === pageUrl || autoArmCompletedFor === pageUrl) return;

  autoArmInFlightFor = pageUrl;
  try {
    const result = await chrome.runtime.sendMessage({
      type: "arm-save-as-assist",
      url: pageUrl,
      contextUrl: pageUrl
    });
    if (result?.ok) autoArmCompletedFor = pageUrl;
  } catch {
    // A later lifecycle event retries if the tab URL was not ready yet.
  } finally {
    if (autoArmInFlightFor === pageUrl) autoArmInFlightFor = null;
  }
}

async function refreshPageContext() {
  try {
    pageContext = await chrome.runtime.sendMessage({ type: "get-page-context", pageUrl: location.href });
  } catch {
    pageContext = { canIntercept: false, canAssistSaveAs: false };
  }
  maybeAutoArmNexusDownload();
}

// Run before the page builds its automatic download UI. If Brave has not yet
// updated sender.tab.url, refreshPageContext retries after the first response.
maybeAutoArmNexusDownload();
refreshPageContext();
window.addEventListener("pageshow", () => { refreshPageContext(); maybeAutoArmNexusDownload(); });
window.addEventListener("popstate", () => { refreshPageContext(); maybeAutoArmNexusDownload(); });
document.addEventListener("turbo:load", () => { refreshPageContext(); maybeAutoArmNexusDownload(); });
document.addEventListener("pjax:end", () => { refreshPageContext(); maybeAutoArmNexusDownload(); });
chrome.storage.onChanged.addListener(refreshPageContext);

document.addEventListener("click", async (event) => {
  const link = event.target.closest?.("a[href]");
  if (!link) return;
  if (replayedLink === link) return;
  chrome.runtime.sendMessage({
    type: "site-intent",
    targetUrl: link.href,
    pageUrl: location.href
  }).catch(() => {});

  const plainLeftClick = event.button === 0 && !event.shiftKey && !event.ctrlKey && !event.altKey && !event.metaKey;
  const directDownload = globalThis.SmartDownloadLinks?.isInterceptableDownload(link.href, location.href, link.hasAttribute("download"));
  if (!plainLeftClick || pageContext.pageUrl !== location.href || !directDownload) return;

  if (pageContext.canAssistSaveAs) {
    event.preventDefault();
    event.stopImmediatePropagation();
    const href = link.href;
    try {
      await chrome.runtime.sendMessage({
        type: "arm-save-as-assist",
        url: href,
        contextUrl: location.href
      });
    } catch {}
    replayedLink = link;
    if (link.isConnected) link.click();
    else location.assign(href);
    replayedLink = null;
    return;
  }

  if (!pageContext.canIntercept) return;

  event.preventDefault();
  event.stopImmediatePropagation();
  chrome.runtime.sendMessage({
    type: "smart-download",
    url: link.href,
    contextUrl: location.href
  }).catch(() => {});
}, true);
