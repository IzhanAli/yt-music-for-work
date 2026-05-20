(function () {
  "use strict";

  const toggleEl     = document.getElementById("toggle");
  const statusEl     = document.getElementById("status");
  const notYtmEl     = document.getElementById("not-ytm");
  const mainRowEl    = document.getElementById("main-row");
  const opacityEl    = document.getElementById("opacity");
  const opacityValEl = document.getElementById("opacity-value");
  const opacityRowEl = document.getElementById("opacity-row");
  const blurEl       = document.getElementById("blur");
  const blurValEl    = document.getElementById("blur-value");
  const blurRowEl    = document.getElementById("blur-row");

  const DEFAULTS = { thumbnailsHidden: false, thumbnailOpacity: 100, thumbnailBlur: 12 };

  function getActiveTab(cb) {
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => cb(tabs[0] || null));
  }

  function isYtmTab(tab) {
    return tab && tab.url && tab.url.startsWith("https://music.youtube.com/");
  }

  function sendToTab(message) {
    getActiveTab((tab) => {
      if (!isYtmTab(tab)) return;
      chrome.tabs.sendMessage(tab.id, message, () => {
        void chrome.runtime.lastError;
      });
    });
  }

  function setEnabled(enabled) {
    chrome.storage.sync.set({ thumbnailsHidden: enabled });
    sendToTab({ action: "setState", enabled });
    statusEl.textContent = enabled ? "Thumbnails hidden" : "Thumbnails visible";
    updateOpacityRowState(enabled);
  }

  function setOpacity(value) {
    chrome.storage.sync.set({ thumbnailOpacity: value });
    sendToTab({ action: "setOpacity", opacity: value });
    opacityValEl.textContent = value + "%";
  }

  function setBlur(value) {
    chrome.storage.sync.set({ thumbnailBlur: value });
    sendToTab({ action: "setBlur", blur: value });
    blurValEl.textContent = value + "px";
    if(value === 0 && opacityEl.value === "100"){
      statusEl.textContent = "Thumbnails visible";
    }else{
      statusEl.textContent = "Thumbnails hidden";
    }
  }

  function updateOpacityRowState(enabled) {
    opacityRowEl.classList.toggle("disabled", !enabled);
    blurRowEl.classList.toggle("disabled", !enabled);
  }

  chrome.storage.sync.get(DEFAULTS, (r) => {
    toggleEl.checked = r.thumbnailsHidden;
    statusEl.textContent = r.thumbnailsHidden ? "Thumbnails hidden" : "Thumbnails visible";
    opacityEl.value = r.thumbnailOpacity;
    opacityValEl.textContent = r.thumbnailOpacity + "%";
    blurEl.value = r.thumbnailBlur;
    blurValEl.textContent = r.thumbnailBlur + "px";
    updateOpacityRowState(r.thumbnailsHidden);
  });

  getActiveTab((tab) => {
    if (!isYtmTab(tab)) {
      mainRowEl.style.opacity = "0.4";
      mainRowEl.style.pointerEvents = "none";
      opacityRowEl.classList.add("disabled");
      blurRowEl.classList.add("disabled");
      notYtmEl.style.display = "block";
      statusEl.style.display = "none";
    }
  });

  toggleEl.addEventListener("change", () => setEnabled(toggleEl.checked));
  opacityEl.addEventListener("input", () => setOpacity(Number(opacityEl.value)));
  blurEl.addEventListener("input", () => setBlur(Number(blurEl.value)));
})();
