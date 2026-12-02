(() => {
  const ARCHIVE_OR_INSTALLER = /\.(?:7z|bz2|dmg|exe|gz|msi|rar|tar|tgz|xz|zip)(?:$|[?#])/i;

  function isNexusHost(host) {
    return host === "nexusmods.com" || host.endsWith(".nexusmods.com");
  }

  function isNexusCdnHost(host) {
    return host === "nexus-cdn.com" || host.endsWith(".nexus-cdn.com");
  }

  function isNexusDownloadStartPage(value) {
    try {
      const url = new URL(value);
      return isNexusHost(url.hostname.toLowerCase()) && Boolean(url.searchParams.get("file_id"));
    } catch {
      return false;
    }
  }

  function isInterceptableDownload(href, pageUrl, hasDownloadAttribute = false) {
    let target;
    let page;
    try {
      target = new URL(href);
      page = new URL(pageUrl);
    } catch {
      return false;
    }
    if (!/^https?:$/.test(target.protocol)) return false;
    if (hasDownloadAttribute) return true;

    const pageHost = page.hostname.toLowerCase();
    const targetHost = target.hostname.toLowerCase();
    if (pageHost === "github.com" || pageHost === "www.github.com") {
      if (targetHost !== "github.com" && targetHost !== "www.github.com") return false;
      return /^\/[^/]+\/[^/]+\/(?:releases\/(?:download\/[^/]+|latest\/download)|archive\/refs)\//i.test(target.pathname);
    }

    if (isNexusHost(pageHost)) {
      // Nexus serves final downloads from dedicated nexus-cdn.com hosts. Trust
      // those hosts only when the click originated on Nexus Mods.
      if (isNexusCdnHost(targetHost)) return true;
      if (!isNexusHost(targetHost)) return false;
      return ARCHIVE_OR_INSTALLER.test(`${target.pathname}${target.search}`) ||
        isNexusDownloadStartPage(target.href) ||
        /(?:^|\/)download(?:\/|$)/i.test(target.pathname) ||
        /downloadpopup/i.test(target.pathname);
    }
    return false;
  }

  globalThis.SmartDownloadLinks = { isInterceptableDownload, isNexusDownloadStartPage };
})();
