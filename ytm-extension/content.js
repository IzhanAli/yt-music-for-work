(function () {
  "use strict";

  const CLASS = "ytm-no-thumbnails";
  const STYLE_ID = "ytm-hider-style";
  const CSS = `
    .ytm-no-thumbnails yt-img-shadow,
    .ytm-no-thumbnails ytmusic-thumbnail,
    .ytm-no-thumbnails ytmusic-immersive-header-renderer,
    .ytm-no-thumbnails .thumbnail-image-wrapper.ytmusic-player-bar {
      overflow: hidden !important;
    }
    .ytm-no-thumbnails yt-img-shadow img,
    .ytm-no-thumbnails ytmusic-thumbnail img,
    .ytm-no-thumbnails ytmusic-immersive-header-renderer img,
    .ytm-no-thumbnails .thumbnail-image-wrapper.ytmusic-player-bar img {
      filter: blur(var(--ytm-thumb-blur, 12px)) saturate(1.6) !important;
      transform: scale(1.4) !important;
      opacity: var(--ytm-thumb-opacity, 1) !important;
      transition: filter 200ms ease, transform 200ms ease, opacity 150ms ease !important;
    }
    .ytm-no-thumbnails ytmusic-logo {
      display: none !important;
    }
    .ytm-no-thumbnails .title.ytmusic-carousel-shelf-basic-header-renderer {
      font-size: 18px !important;
    }

    .ytm-no-thumbnails .subtitle.ytmusic-two-row-item-renderer,
    .ytm-no-thumbnails .third-title.ytmusic-two-row-item-renderer,
    .ytm-no-thumbnails .title.ytmusic-two-row-item-renderer {
      font-size: 12px !important;
    }
  `;

  function injectStyles() {
    if (document.getElementById(STYLE_ID)) return;
    const style = document.createElement("style");
    style.id = STYLE_ID;
    style.textContent = CSS;
    (document.head || document.documentElement).appendChild(style);
  }

  function applyState(enabled) {
    document.documentElement.classList.toggle(CLASS, enabled);
  }

  function applyOpacity(value) {
    const clamped = Math.max(0, Math.min(100, Number(value) || 0));
    document.documentElement.style.setProperty("--ytm-thumb-opacity", String(clamped / 100));
  }

  function applyBlur(value) {
    const clamped = Math.max(0, Math.min(100, Number(value) || 0));
    document.documentElement.style.setProperty("--ytm-thumb-blur", clamped + "px");
  }

  // Re-inject <style> if YTM's SPA router replaces <head>
  function watchForHeadChanges() {
    new MutationObserver(() => {
      if (!document.getElementById(STYLE_ID)) injectStyles();
    }).observe(document.documentElement, { childList: true, subtree: false });
  }

  chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
    if (message.action === "setState") {
      applyState(message.enabled);
      sendResponse({ ok: true });
    } else if (message.action === "setOpacity") {
      applyOpacity(message.opacity);
      sendResponse({ ok: true });
    } else if (message.action === "setBlur") {
      applyBlur(message.blur);
      sendResponse({ ok: true });
    }
  });

  injectStyles();
  watchForHeadChanges();
  chrome.storage.sync.get(
    { thumbnailsHidden: false, thumbnailOpacity: 100, thumbnailBlur: 12 },
    (r) => {
      applyOpacity(r.thumbnailOpacity);
      applyBlur(r.thumbnailBlur);
      applyState(r.thumbnailsHidden);
    }
  );
})();
