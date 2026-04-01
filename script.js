const targetDate = new Date("2026-05-02T19:30:00");

/* GİRİŞ -> ANA SAYFA */
const girisScreen = document.getElementById("girisScreen");
const girisEnterBtn = document.getElementById("girisEnterBtn");
const siteShell = document.getElementById("siteShell");

function enterInvitation() {
  if (!girisScreen || !siteShell) return;

  girisScreen.classList.add("is-leaving");
  siteShell.classList.add("is-visible");
  siteShell.setAttribute("aria-hidden", "false");

  setTimeout(() => {
    girisScreen.style.display = "none";
  }, 550);
}

if (girisEnterBtn) {
  girisEnterBtn.addEventListener("click", enterInvitation);
}

function pad(num) {
  return String(num).padStart(2, "0");
}

function updateCountdown() {
  const now = new Date();
  const diff = targetDate - now;

  if (diff <= 0) {
    document.getElementById("days").textContent = "00";
    document.getElementById("hours").textContent = "00";
    document.getElementById("minutes").textContent = "00";
    document.getElementById("seconds").textContent = "00";
    return;
  }

  const totalSeconds = Math.floor(diff / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  document.getElementById("days").textContent = pad(days);
  document.getElementById("hours").textContent = pad(hours);
  document.getElementById("minutes").textContent = pad(minutes);
  document.getElementById("seconds").textContent = pad(seconds);
}

updateCountdown();
setInterval(updateCountdown, 1000);

/* TOOLBAR + SHEETS */
const items = document.querySelectorAll(".floating-nav .list");
const panelOrder = ["location", "whatsapp", "memory", "design"];
let currentPanelKey = null;

const panels = {
  location: {
    sheet: document.getElementById("locationSheet"),
    overlay: document.getElementById("locationOverlay"),
    bodyClass: "location-open"
  },
  whatsapp: {
    sheet: document.getElementById("whatsappSheet"),
    overlay: document.getElementById("whatsappOverlay"),
    bodyClass: "whatsapp-open"
  },
  memory: {
    sheet: document.getElementById("memorySheet"),
    overlay: document.getElementById("memoryOverlay"),
    bodyClass: "memory-open"
  },
  design: {
    sheet: document.getElementById("designSheet"),
    overlay: document.getElementById("designOverlay"),
    bodyClass: "design-open"
  }
};

function clearActiveItems() {
  items.forEach((li) => li.classList.remove("active"));
}

function setActiveItem(activeItem) {
  clearActiveItems();
  if (activeItem) activeItem.classList.add("active");
}

function resetSheetClasses(sheet) {
  if (!sheet) return;
  sheet.classList.remove("slide-from-right", "slide-from-left", "slide-out-left", "slide-out-right");
}

function showOverlay(panelKey) {
  Object.entries(panels).forEach(([key, panel]) => {
    if (!panel.overlay) return;
    panel.overlay.classList.toggle("show", key === panelKey);
  });
}

function closeAllPanels() {
  Object.values(panels).forEach((panel) => {
    if (panel.sheet) {
      panel.sheet.classList.remove("open", "slide-from-right", "slide-from-left", "slide-out-left", "slide-out-right");
      panel.sheet.setAttribute("aria-hidden", "true");
    }
    if (panel.overlay) {
      panel.overlay.classList.remove("show");
    }
    document.body.classList.remove(panel.bodyClass);
  });

  currentPanelKey = null;
}

function openPanel(panelKey, direction = "up") {
  const panel = panels[panelKey];
  if (!panel || !panel.sheet) return;

  resetSheetClasses(panel.sheet);

  if (direction === "right") panel.sheet.classList.add("slide-from-right");
  if (direction === "left") panel.sheet.classList.add("slide-from-left");

  panel.sheet.setAttribute("aria-hidden", "false");
  panel.sheet.classList.add("open");
  document.body.classList.add(panel.bodyClass);
  showOverlay(panelKey);

  requestAnimationFrame(() => {
    panel.sheet.classList.remove("slide-from-right", "slide-from-left");
  });

  currentPanelKey = panelKey;
}

function transitionPanels(fromKey, toKey) {
  if (fromKey === toKey) return;

  const fromPanel = panels[fromKey];
  const toPanel = panels[toKey];
  if (!toPanel || !toPanel.sheet) return;

  const fromIndex = panelOrder.indexOf(fromKey);
  const toIndex = panelOrder.indexOf(toKey);
  const goRight = toIndex > fromIndex;

  if (fromPanel && fromPanel.sheet) {
    resetSheetClasses(fromPanel.sheet);
    fromPanel.sheet.classList.add(goRight ? "slide-out-left" : "slide-out-right");
    fromPanel.sheet.classList.remove("open");
    fromPanel.sheet.setAttribute("aria-hidden", "true");
    document.body.classList.remove(fromPanel.bodyClass);
  }

  openPanel(toKey, goRight ? "right" : "left");

  if (fromPanel && fromPanel.sheet) {
    setTimeout(() => {
      resetSheetClasses(fromPanel.sheet);
    }, 420);
  }
}

function handlePanelNavigation(targetKey, clickedItem) {
  if (!targetKey || targetKey === "home") {
    closeAllPanels();
    clearActiveItems();
    return;
  }

  setActiveItem(clickedItem);

  if (!currentPanelKey) {
    openPanel(targetKey, "up");
    return;
  }

  if (currentPanelKey === targetKey) {
    closeAllPanels();
    clearActiveItems();
    return;
  }

  transitionPanels(currentPanelKey, targetKey);
}

items.forEach((item) => {
  item.addEventListener("click", function (e) {
    e.preventDefault();
    const panelKey = this.dataset.panel;
    handlePanelNavigation(panelKey, this);
  });
});

Object.values(panels).forEach((panel) => {
  if (panel.overlay) {
    panel.overlay.addEventListener("click", () => {
      closeAllPanels();
      clearActiveItems();
    });
  }
});

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    closeAllPanels();
    clearActiveItems();
  }
});

/* HATIRA */
const mediaUpload = document.getElementById("mediaUpload");
const mediaMeta = document.getElementById("mediaMeta");
const audioMeta = document.getElementById("audioMeta");

const totalSelectedEl = document.getElementById("totalSelected");
const uploadedCountEl = document.getElementById("uploadedCount");
const remainingCountEl = document.getElementById("remainingCount");
const memoryProgressBar = document.getElementById("memoryProgressBar");
const memoryProgressText = document.getElementById("memoryProgressText");
const startUploadBtn = document.getElementById("startUploadBtn");

const recordBtn = document.getElementById("recordBtn");
const pauseBtn = document.getElementById("pauseBtn");
const resumeBtn = document.getElementById("resumeBtn");
const stopBtn = document.getElementById("stopBtn");

let selectedMediaFiles = [];
let selectedAudioFiles = [];

let mediaRecorder = null;
let audioChunks = [];
let recordingStream = null;

function setRecorderState(state) {
  if (!recordBtn || !pauseBtn || !resumeBtn || !stopBtn) return;

  [recordBtn, pauseBtn, resumeBtn, stopBtn].forEach((btn) => {
    btn.classList.remove("is-active");
  });

  if (state === "idle") {
    recordBtn.disabled = false;
    pauseBtn.disabled = true;
    resumeBtn.disabled = true;
    stopBtn.disabled = true;
  }

  if (state === "recording") {
    recordBtn.disabled = true;
    pauseBtn.disabled = false;
    resumeBtn.disabled = true;
    stopBtn.disabled = false;
    recordBtn.classList.add("is-active");
  }

  if (state === "paused") {
    recordBtn.disabled = true;
    pauseBtn.disabled = true;
    resumeBtn.disabled = false;
    stopBtn.disabled = false;
    pauseBtn.classList.add("is-active");
  }

  if (state === "resumed") {
    recordBtn.disabled = true;
    pauseBtn.disabled = false;
    resumeBtn.disabled = true;
    stopBtn.disabled = false;
    resumeBtn.classList.add("is-active");
  }

  if (state === "stopped") {
    recordBtn.disabled = false;
    pauseBtn.disabled = true;
    resumeBtn.disabled = true;
    stopBtn.disabled = true;
    stopBtn.classList.add("is-active");

    setTimeout(() => {
      stopBtn.classList.remove("is-active");
    }, 700);
  }
}

function updateSelectionUI() {
  if (
    !mediaMeta ||
    !audioMeta ||
    !totalSelectedEl ||
    !uploadedCountEl ||
    !remainingCountEl ||
    !memoryProgressBar ||
    !memoryProgressText ||
    !startUploadBtn
  ) {
    return;
  }

  const photoCount = selectedMediaFiles.filter((file) => file.type.startsWith("image/")).length;
  const videoCount = selectedMediaFiles.filter((file) => file.type.startsWith("video/")).length;
  const audioCount = selectedAudioFiles.length;

  const totalSelected = photoCount + videoCount + audioCount;

  mediaMeta.textContent = `${photoCount} fotoğraf • ${videoCount} video seçildi`;

  if (audioCount === 0) {
    audioMeta.textContent = "Henüz kayıt yok";
  } else {
    audioMeta.textContent = `${audioCount} ses kaydı hazır`;
  }

  totalSelectedEl.textContent = totalSelected;
  uploadedCountEl.textContent = "0";
  remainingCountEl.textContent = totalSelected;
  memoryProgressBar.style.width = "0%";

  if (totalSelected === 0) {
    memoryProgressText.textContent = "Henüz dosya seçilmedi.";
    startUploadBtn.disabled = true;
  } else {
    memoryProgressText.textContent = `${totalSelected} dosya seçildi. Yüklemeye hazır.`;
    startUploadBtn.disabled = false;
  }
}

if (mediaUpload) {
  mediaUpload.addEventListener("change", (e) => {
    selectedMediaFiles = Array.from(e.target.files || []);
    updateSelectionUI();
  });
}

async function startRecording() {
  if (!audioMeta) return;

  try {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      audioMeta.textContent = "Bu cihazda mikrofon desteği yok.";
      return;
    }

    recordingStream = await navigator.mediaDevices.getUserMedia({ audio: true });
    mediaRecorder = new MediaRecorder(recordingStream);
    audioChunks = [];

    mediaRecorder.ondataavailable = (event) => {
      if (event.data && event.data.size > 0) {
        audioChunks.push(event.data);
      }
    };

    mediaRecorder.onstop = () => {
      const recordedBlob = new Blob(audioChunks, { type: "audio/webm" });

      const recordedFile = new File(
        [recordedBlob],
        `ses-kaydi-${Date.now()}.webm`,
        { type: "audio/webm" }
      );

      selectedAudioFiles = [recordedFile];
      audioMeta.textContent = "Ses kaydı hazır ✔";
      updateSelectionUI();
      setRecorderState("stopped");

      if (recordingStream) {
        recordingStream.getTracks().forEach((track) => track.stop());
      }
    };

    mediaRecorder.start();
    audioMeta.textContent = "Kayıt başladı...";
    setRecorderState("recording");
  } catch (error) {
    audioMeta.textContent = "Mikrofon izni verilmedi veya kayıt başlatılamadı.";
    setRecorderState("idle");
  }
}

if (recordBtn) {
  recordBtn.addEventListener("click", startRecording);
}

if (pauseBtn) {
  pauseBtn.addEventListener("click", () => {
    if (mediaRecorder && mediaRecorder.state === "recording") {
      mediaRecorder.pause();
      if (audioMeta) audioMeta.textContent = "Kayıt duraklatıldı.";
      setRecorderState("paused");
    }
  });
}

if (resumeBtn) {
  resumeBtn.addEventListener("click", () => {
    if (mediaRecorder && mediaRecorder.state === "paused") {
      mediaRecorder.resume();
      if (audioMeta) audioMeta.textContent = "Kayıt devam ediyor...";
      setRecorderState("resumed");
    }
  });
}

if (stopBtn) {
  stopBtn.addEventListener("click", () => {
    if (mediaRecorder && (mediaRecorder.state === "recording" || mediaRecorder.state === "paused")) {
      if (audioMeta) audioMeta.textContent = "Kayıt bitiriliyor...";
      mediaRecorder.stop();
    }
  });
}

async function simulateUpload() {
  const allFiles = [...selectedMediaFiles, ...selectedAudioFiles];
  const total = allFiles.length;

  if (!total || !startUploadBtn || !memoryProgressText) return;

  startUploadBtn.disabled = true;
  let uploaded = 0;

  memoryProgressText.textContent = "Yükleme başlatıldı...";

  for (const file of allFiles) {
    const displayName = file.name || "dosya";
    memoryProgressText.textContent = `"${displayName}" yükleniyor...`;

    await new Promise((resolve) => setTimeout(resolve, 600));

    uploaded += 1;
    const remaining = total - uploaded;
    const percent = Math.round((uploaded / total) * 100);

    if (uploadedCountEl) uploadedCountEl.textContent = uploaded;
    if (remainingCountEl) remainingCountEl.textContent = remaining;
    if (memoryProgressBar) memoryProgressBar.style.width = `${percent}%`;
    memoryProgressText.textContent = `${uploaded} / ${total} dosya tamamlandı • %${percent}`;
  }

  memoryProgressText.textContent = `Tüm dosyalar tamamlandı. Toplam ${total} dosya işlendi.`;
  startUploadBtn.disabled = false;
}

if (startUploadBtn) {
  startUploadBtn.addEventListener("click", simulateUpload);
}

setRecorderState("idle");
updateSelectionUI();