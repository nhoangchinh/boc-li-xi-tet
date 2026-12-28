/* Logic chính: Bốc Lì Xì Khai Xuân — Tết Đinh Mùi 2027 */
(function () {
  'use strict';

  const STORAGE_KEY = 'lixi_tet_dinh_mui_2027_v1';
  const MAX_POOL_ENVELOPES = 30;
  const { PRESETS, ENVELOPE_DESIGNS, WISHES, SPECIAL_WISHES, TET_2027_ISO, getNoteStyle, formatVND, formatShortVND } =
    window.LiXiData;

  // === Bộ sinh số ngẫu nhiên an toàn (crypto) & xáo trộn Fisher-Yates ===
  function randomInt(maxExclusive) {
    if (maxExclusive <= 1) return 0;
    if (window.crypto && window.crypto.getRandomValues) {
      const arr = new Uint32Array(1);
      window.crypto.getRandomValues(arr);
      return arr[0] % maxExclusive;
    }
    return Math.floor(Math.random() * maxExclusive);
  }

  function shuffleArray(list) {
    const copy = list.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = randomInt(i + 1);
      const tmp = copy[i];
      copy[i] = copy[j];
      copy[j] = tmp;
    }
    return copy;
  }

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  // === SVG họa tiết trang trí trên bao lì xì ===
  function getMotifSvg(motif) {
    if (motif === 'lotus') {
      return `<svg class="env-seal-svg" viewBox="0 0 36 36" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M18 8c-3.5 4.2-3.5 10.5 0 14.5 3.5-4 3.5-10.3 0-14.5z"/>
        <path d="M18 22.5C12.5 21 9 16 10.5 10.5c3.5 1.8 6 5.8 7.5 12z"/>
        <path d="M18 22.5c5.5-1.5 9-6.5 7.5-12-3.5 1.8-6 5.8-7.5 12z"/>
        <path d="M7 21c3.2-1 7 1.2 11 4.5 4-3.3 7.8-5.5 11-4.5-2.5 4.6-6.8 6.8-11 6.8S9.5 25.6 7 21z"/>
      </svg>`;
    }
    if (motif === 'blossom') {
      return `<svg class="env-seal-svg" viewBox="0 0 36 36" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true">
        <circle cx="18" cy="11.5" r="4.2"/>
        <circle cx="24.2" cy="16" r="4.2"/>
        <circle cx="21.8" cy="23.2" r="4.2"/>
        <circle cx="14.2" cy="23.2" r="4.2"/>
        <circle cx="11.8" cy="16" r="4.2"/>
        <circle cx="18" cy="18" r="2.2" fill="currentColor"/>
      </svg>`;
    }
    if (motif === 'cloud') {
      return `<svg class="env-seal-svg" viewBox="0 0 36 36" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M8 22c0-3 2.5-5.2 5.4-4.8C14.4 13.4 17.5 11 21 11c4 0 7.2 3.1 7.2 7 2.2.4 3.8 2.2 3.8 4.4 0 2.5-2.1 4.6-4.7 4.6H12.5C10 27 8 24.8 8 22z"/>
        <path d="M13 22h10"/>
      </svg>`;
    }
    // coin
    return `<svg class="env-seal-svg" viewBox="0 0 36 36" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true">
      <circle cx="18" cy="18" r="11"/>
      <rect x="13.5" y="13.5" width="9" height="9" rx="1"/>
      <circle cx="18" cy="18" r="14" stroke-dasharray="2 3"/>
    </svg>`;
  }

  const CORNER_FLOURISH_SVG = `<svg class="env-corner env-corner-bl" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true">
    <path d="M2 22V10M2 22h12M2 15c3.5 0 6.5 3 6.5 7"/>
  </svg>
  <svg class="env-corner env-corner-br" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true">
    <path d="M2 22V10M2 22h12M2 15c3.5 0 6.5 3 6.5 7"/>
  </svg>`;

  // === Tạo bộ bao mặc định từ preset "Hội Bạn Vui Vẻ" ===
  function createDefaultState() {
    const preset = PRESETS[1]; // Hội Bạn Vui Vẻ (12 bao cân đối, đẹp lưới 4×3)
    const config = {
      title: 'Bốc Lì Xì Khai Xuân',
      mode: preset.mode,
      showPoolChips: true,
      items: preset.items.map((it) => ({ ...it })),
    };
    return {
      config,
      muted: false,
      musicEnabled: true,
      slots: buildSlots(config),
      history: [],
      turnCounter: 0,
    };
  }

  function buildSlots(config) {
    const designs = shuffleArray(ENVELOPE_DESIGNS);
    if (config.mode === 'weighted') {
      // Bàn 12 bao cho chế độ quay vô hạn theo tỉ lệ
      const totalDisplay = 12;
      return Array.from({ length: totalDisplay }, (_, idx) => {
        const d = designs[idx % designs.length];
        return {
          slotNumber: idx + 1,
          phrase: d.phrase,
          sub: d.sub,
          tone: d.tone,
          motif: d.motif,
          prize: null, // bốc trực tiếp theo tỉ lệ
          opened: false,
          historyId: null,
        };
      });
    }

    // Chế độ pool (chia sẵn chính xác từng bao)
    const pool = [];
    for (const item of config.items) {
      const qty = Math.max(0, Math.floor(Number(item.count) || 0));
      for (let i = 0; i < qty; i++) {
        pool.push({
          label: item.amount > 0 ? formatVND(item.amount) : item.label,
          amount: Number(item.amount) || 0,
          isSpecial: Boolean(item.isSpecial),
          itemId: item.id,
        });
      }
    }
    const shuffledPool = shuffleArray(pool);
    return shuffledPool.map((prize, idx) => {
      const d = designs[idx % designs.length];
      return {
        slotNumber: idx + 1,
        phrase: d.phrase,
        sub: d.sub,
        tone: d.tone,
        motif: d.motif,
        prize,
        opened: false,
        historyId: null,
      };
    });
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return createDefaultState();
      const parsed = JSON.parse(raw);
      if (!parsed || !parsed.config || !Array.isArray(parsed.slots) || !parsed.slots.length) {
        return createDefaultState();
      }
      return parsed;
    } catch (e) {
      return createDefaultState();
    }
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {}
  }

  let state = loadState();
  let lastOpenerEl = null;
  let activeEntry = null;
  let isSweeping = false;
  let pendingConfirmAction = null;
  let toastTimer = null;

  // === DOM refs ===
  const els = {
    countdownText: document.getElementById('countdown-text'),
    eventTitle: document.getElementById('event-title'),
    playerName: document.getElementById('player-name'),
    btnMusic: document.getElementById('btn-music'),
    musicLabel: document.getElementById('music-label'),
    btnSound: document.getElementById('btn-sound'),
    btnOpenHistory: document.getElementById('btn-open-history'),
    historyBadge: document.getElementById('history-badge'),
    btnOpenSettings: document.getElementById('btn-open-settings'),
    btnRandomPick: document.getElementById('btn-random-pick'),
    btnShuffle: document.getElementById('btn-shuffle'),
    modeIndicator: document.getElementById('mode-indicator'),
    remainingIndicator: document.getElementById('remaining-indicator'),
    poolChips: document.getElementById('pool-chips'),
    envelopeGrid: document.getElementById('envelope-grid'),
    allOpenedBanner: document.getElementById('all-opened-banner'),
    btnReplayBanner: document.getElementById('btn-replay-banner'),
    historySection: document.getElementById('history-section'),
    statDrawn: document.getElementById('stat-drawn'),
    statPaid: document.getElementById('stat-paid'),
    statLeft: document.getElementById('stat-left'),
    statTop: document.getElementById('stat-top'),
    emptyHistory: document.getElementById('empty-history'),
    historyTable: document.getElementById('history-table'),
    historyTbody: document.getElementById('history-tbody'),
    btnCopySummary: document.getElementById('btn-copy-summary'),
    btnExportCsv: document.getElementById('btn-export-csv'),
    btnResetRound: document.getElementById('btn-reset-round'),
    // Reveal modal
    revealDialog: document.getElementById('reveal-dialog'),
    btnCloseReveal: document.getElementById('btn-close-reveal'),
    revealKicker: document.getElementById('reveal-kicker'),
    revealHeading: document.getElementById('reveal-heading'),
    fortuneNote: document.getElementById('fortune-note'),
    noteBadge: document.getElementById('note-badge'),
    noteAmount: document.getElementById('note-amount'),
    noteSub: document.getElementById('note-sub'),
    envFrontPhrase: document.getElementById('env-front-phrase'),
    revealStatus: document.getElementById('reveal-status'),
    revealWish: document.getElementById('reveal-wish'),
    revealMeta: document.getElementById('reveal-meta'),
    btnDownloadCard: document.getElementById('btn-download-card'),
    btnRevealContinue: document.getElementById('btn-reveal-continue'),
    // Settings modal
    settingsDialog: document.getElementById('settings-dialog'),
    settingsForm: document.getElementById('settings-form'),
    btnCloseSettings: document.getElementById('btn-close-settings'),
    btnCancelSettings: document.getElementById('btn-cancel-settings'),
    cfgTitle: document.getElementById('cfg-title'),
    presetGrid: document.getElementById('preset-grid'),
    cfgShowPool: document.getElementById('cfg-show-pool'),
    cfgItemsList: document.getElementById('cfg-items-list'),
    btnAddItem: document.getElementById('btn-add-item'),
    cfgError: document.getElementById('cfg-error'),
    cfgSummaryCount: document.getElementById('cfg-summary-count'),
    cfgSummaryBudget: document.getElementById('cfg-summary-budget'),
    // Confirm modal
    confirmDialog: document.getElementById('confirm-dialog'),
    confirmTitle: document.getElementById('confirm-title'),
    confirmDesc: document.getElementById('confirm-desc'),
    btnConfirmCancel: document.getElementById('btn-confirm-cancel'),
    btnConfirmOk: document.getElementById('btn-confirm-ok'),
    toast: document.getElementById('toast'),
  };

  // === Toast ===
  function showToast(msg) {
    els.toast.textContent = msg;
    els.toast.hidden = false;
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      els.toast.hidden = true;
    }, 2800);
  }

  // === Đếm ngược tới Mùng 1 Tết Đinh Mùi 2027 ===
  function updateCountdown() {
    const now = new Date();
    const tetDate = new Date(TET_2027_ISO);
    const diffMs = tetDate.getTime() - now.getTime();
    const isNarrow = window.innerWidth <= 540;
    if (diffMs > 0) {
      const days = Math.ceil(diffMs / (1000 * 60 * 60 * 24));
      els.countdownText.textContent = isNarrow
        ? `Còn ${days} ngày đến Tết Đinh Mùi (06/02/2027)`
        : `Còn ${days} ngày đến Mùng 1 Tết Đinh Mùi (06/02/2027)`;
    } else if (diffMs > -4 * 86400000) {
      els.countdownText.textContent = isNarrow
        ? 'Chúc Mừng Năm Mới 2027!'
        : 'Đang là Tết Đinh Mùi 2027 · Chúc Mừng Năm Mới!';
    } else {
      els.countdownText.textContent = 'Xuân Đinh Mùi · 2027';
    }
  }

  // === Tính toán thống kê ===
  function getPoolBudget() {
    return state.config.items.reduce((sum, it) => sum + (Number(it.amount) || 0) * Math.max(0, Math.floor(Number(it.count) || 0)), 0);
  }

  function getTotalPaid() {
    return state.history.reduce((sum, h) => sum + (Number(h.amount) || 0), 0);
  }

  function pickWish(isSpecial) {
    const list = isSpecial ? SPECIAL_WISHES : WISHES;
    return list[randomInt(list.length)];
  }

  function pickWeightedPrize() {
    const weighted = [];
    for (const item of state.config.items) {
      const w = Math.max(0, Math.floor(Number(item.count) || 0));
      for (let i = 0; i < w; i++) {
        weighted.push({
          label: item.amount > 0 ? formatVND(item.amount) : item.label,
          amount: Number(item.amount) || 0,
          isSpecial: Boolean(item.isSpecial),
          itemId: item.id,
        });
      }
    }
    if (!weighted.length) return { label: 'Chúc Mừng Năm Mới!', amount: 0, isSpecial: false, itemId: 'fallback' };
    return weighted[randomInt(weighted.length)];
  }

  function renderAudioButtons() {
    const isPlaying = window.LiXiAudio.isMusicPlaying() && !state.muted;
    els.btnSound.classList.toggle('is-muted', Boolean(state.muted));
    els.btnSound.setAttribute('aria-pressed', state.muted ? 'true' : 'false');
    els.btnSound.setAttribute('aria-label', state.muted ? 'Bật âm thanh' : 'Tắt âm thanh');

    els.btnMusic.classList.toggle('is-playing', isPlaying);
    els.btnMusic.setAttribute('aria-pressed', isPlaying ? 'true' : 'false');
    els.btnMusic.setAttribute('aria-label', isPlaying ? 'Tắt nhạc xuân' : 'Bật nhạc xuân');
    els.musicLabel.textContent = isPlaying ? 'Đang phát' : 'Nhạc xuân';
  }

  // === Render chính ===
  function renderHeaderAndMeta() {
    els.eventTitle.textContent = state.config.title || 'Bốc Lì Xì Khai Xuân';
    document.title = `${state.config.title || 'Bốc Lì Xì Khai Xuân'} — Tết Đinh Mùi 2027`;
    renderAudioButtons();

    const totalSlots = state.slots.length;
    const remainingSlots = state.slots.filter((s) => !s.opened).length;
    const isWeighted = state.config.mode === 'weighted';

    els.modeIndicator.textContent = isWeighted ? 'Quay theo tỉ lệ (vô hạn)' : 'Chia sẵn trong bao';
    els.remainingIndicator.textContent = isWeighted
      ? `Đã mở ${state.history.length} lượt`
      : `Còn ${remainingSlots} / ${totalSlots} bao`;

    els.btnRandomPick.disabled = !isWeighted && remainingSlots === 0;
    els.btnShuffle.disabled = !isWeighted && remainingSlots <= 1;
    els.allOpenedBanner.hidden = isWeighted || remainingSlots > 0;
    els.historyBadge.textContent = String(state.history.length);

    // Chip các mệnh giá còn lại
    if (state.config.showPoolChips) {
      els.poolChips.hidden = false;
      const chipHtml = state.config.items
        .map((it) => {
          const totalQty = Math.max(0, Math.floor(Number(it.count) || 0));
          const leftQty = isWeighted
            ? totalQty
            : state.slots.filter((s) => !s.opened && s.prize && s.prize.itemId === it.id).length;
          const label = it.amount > 0 ? formatShortVND(it.amount) : it.label;
          const classes = ['pool-chip'];
          if (it.isSpecial) classes.push('is-special');
          if (!isWeighted && leftQty === 0) classes.push('is-empty');
          return `<span class="${classes.join(' ')}"><span>${escapeHtml(label)}</span><span class="chip-qty">${isWeighted ? `tl:${totalQty}` : `×${leftQty}`}</span></span>`;
        })
        .join('');
      els.poolChips.innerHTML = chipHtml;
    } else {
      els.poolChips.hidden = true;
      els.poolChips.innerHTML = '';
    }
  }

  function renderEnvelopeGrid() {
    const count = state.slots.length;
    els.envelopeGrid.classList.remove('cols-3', 'cols-5');
    if (count === 6 || count === 9) {
      els.envelopeGrid.classList.add('cols-3');
    } else if (count === 10 || count === 15 || count === 20 || count >= 25) {
      els.envelopeGrid.classList.add('cols-5');
    }

    const html = state.slots
      .map((slot, idx) => {
        const numText = '#' + String(slot.slotNumber).padStart(2, '0');
        if (slot.opened && state.config.mode === 'pool') {
          const entry = state.history.find((h) => h.id === slot.historyId);
          const displayVal = entry
            ? entry.amount > 0
              ? formatShortVND(entry.amount)
              : entry.label
            : slot.prize
              ? slot.prize.amount > 0
                ? formatShortVND(slot.prize.amount)
                : slot.prize.label
              : 'Đã mở';
          const who = entry ? entry.playerName : 'Khách quý';
          return `<div class="envelope-slot" role="listitem">
            <button type="button" class="env-card is-opened" data-slot-idx="${idx}" aria-label="Bao ${numText} đã mở bởi ${escapeHtml(who)}, nhận ${escapeHtml(displayVal)}. Nhấn để xem lại.">
              <div class="env-top-flap" aria-hidden="true"></div>
              <span class="env-index">${numText}</span>
              <div class="opened-summary">
                <span class="opened-stamp">Đã mở</span>
                <span class="opened-amount">${escapeHtml(displayVal)}</span>
                <span class="opened-player">${escapeHtml(who)}</span>
                <span class="opened-hint">Xem lại &amp; tải ảnh</span>
              </div>
            </button>
          </div>`;
        }

        const sealInner =
          slot.motif === 'medallion'
            ? `<img src="assets/dinh-mui-medallion.jpg" alt="" class="env-seal-img">`
            : getMotifSvg(slot.motif);

        return `<div class="envelope-slot" role="listitem">
          <button type="button" class="env-card" data-slot-idx="${idx}" data-tone="${escapeHtml(slot.tone)}" aria-label="Mở bao lì xì ${numText} — ${escapeHtml(slot.phrase)}">
            <div class="env-top-flap" aria-hidden="true"></div>
            <span class="env-index">${numText}</span>
            ${CORNER_FLOURISH_SVG}
            <div class="env-content">
              <div class="env-seal-ring" aria-hidden="true">
                <div class="env-seal-inner">${sealInner}</div>
              </div>
              <span class="env-phrase">${escapeHtml(slot.phrase)}</span>
              <span class="env-sub">${escapeHtml(slot.sub)}</span>
            </div>
          </button>
        </div>`;
      })
      .join('');

    els.envelopeGrid.innerHTML = html;
  }

  function renderHistory() {
    const isWeighted = state.config.mode === 'weighted';
    const paid = getTotalPaid();
    const budget = getPoolBudget();
    const left = Math.max(0, budget - paid);

    els.statDrawn.textContent = isWeighted
      ? `${state.history.length} lượt`
      : `${state.history.length} / ${state.slots.length}`;
    els.statPaid.textContent = formatVND(paid);
    els.statLeft.textContent = isWeighted ? 'Không giới hạn' : formatVND(left);

    const maxMoney = state.history.reduce((mx, h) => Math.max(mx, Number(h.amount) || 0), 0);
    els.statTop.textContent = maxMoney > 0 ? formatVND(maxMoney) : state.history.length ? 'Quà xuân' : '—';

    els.btnCopySummary.disabled = state.history.length === 0;
    els.btnExportCsv.disabled = state.history.length === 0;

    if (state.history.length === 0) {
      els.emptyHistory.hidden = false;
      els.historyTable.hidden = true;
      els.historyTbody.innerHTML = '';
      return;
    }

    els.emptyHistory.hidden = true;
    els.historyTable.hidden = false;

    const rows = state.history
      .slice()
      .reverse()
      .map((h) => {
        const style = getNoteStyle(h.amount, h.isSpecial);
        const valText = h.amount > 0 ? formatVND(h.amount) : h.label;
        return `<tr>
          <td class="hist-slot">#${String(h.slotNumber).padStart(2, '0')}</td>
          <td class="hist-player">${escapeHtml(h.playerName)}</td>
          <td><span class="hist-pill" style="background:${style.bg};color:${style.ink};border:1px solid ${style.border}">${escapeHtml(valText)}</span></td>
          <td><span class="hist-wish">${escapeHtml(h.wish)}</span></td>
          <td class="hist-time">${escapeHtml(h.timeText)}</td>
          <td><button type="button" class="hist-view-btn" data-history-id="${escapeHtml(h.id)}">Xem</button></td>
        </tr>`;
      })
      .join('');
    els.historyTbody.innerHTML = rows;
  }

  function renderAll() {
    renderHeaderAndMeta();
    renderEnvelopeGrid();
    renderHistory();
  }

  // === Mở bao lì xì & hiện modal 3D ===
  function openSlot(idx, openerEl) {
    if (isSweeping) return;
    const slot = state.slots[idx];
    if (!slot) return;
    lastOpenerEl = openerEl || document.activeElement;

    // Nếu bao đã mở ở chế độ chia sẵn → xem lại kết quả & tải lại ảnh
    if (slot.opened && state.config.mode === 'pool') {
      const existing = state.history.find((h) => h.id === slot.historyId);
      if (existing) {
        showRevealModal(existing, true);
      }
      return;
    }

    const prize = state.config.mode === 'weighted' ? pickWeightedPrize() : slot.prize;
    const rawName = (els.playerName.value || '').trim();
    state.turnCounter += 1;
    const playerName = rawName || `Khách quý #${state.turnCounter}`;
    const isJackpot = prize.isSpecial || prize.amount >= 500000;
    const now = new Date();
    const timeText = now.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });

    const entry = {
      id: 'lx-' + Date.now() + '-' + randomInt(9999),
      slotNumber: slot.slotNumber,
      phrase: slot.phrase,
      playerName,
      amount: prize.amount,
      label: prize.label,
      isSpecial: isJackpot,
      wish: pickWish(isJackpot),
      timeText,
      dateIso: now.toISOString(),
    };

    if (state.config.mode === 'pool') {
      slot.opened = true;
      slot.historyId = entry.id;
    } else {
      // Đổi câu chúc trên bao để lượt sau vẫn mới mẻ
      const nextDesign = ENVELOPE_DESIGNS[randomInt(ENVELOPE_DESIGNS.length)];
      slot.phrase = nextDesign.phrase;
      slot.sub = nextDesign.sub;
    }

    state.history.push(entry);
    // Xóa tên để người tiếp theo dễ nhập tên mới
    if (rawName) els.playerName.value = '';
    saveState();
    renderAll();

    showRevealModal(entry, false);
  }

  let revealTimers = [];
  let countAnimId = null;

  function clearRevealSequence() {
    revealTimers.forEach((t) => clearTimeout(t));
    revealTimers = [];
    if (countAnimId) {
      cancelAnimationFrame(countAnimId);
      countAnimId = null;
    }
  }

  function animateMoneyRoll(targetAmount, isJackpot) {
    if (!targetAmount || targetAmount <= 0) {
      els.revealDialog.classList.add('is-locked');
      return;
    }
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      els.noteAmount.textContent = formatVND(targetAmount);
      return;
    }
    const duration = isJackpot ? 920 : 620;
    const start = performance.now();
    let lastTickStep = -1;

    function frame(now) {
      const p = Math.min(1, (now - start) / duration);
      // Ease-out cubic cho cảm giác chậm dần đầy hồi hộp
      const eased = 1 - Math.pow(1 - p, 3);
      const current = p >= 1 ? targetAmount : Math.round((targetAmount * eased) / 1000) * 1000;
      els.noteAmount.textContent = formatVND(current);

      const tickStep = Math.floor(p * 8);
      if (tickStep > lastTickStep && p < 1) {
        lastTickStep = tickStep;
        window.LiXiAudio.playCountTick(p);
      }

      if (p < 1) {
        countAnimId = requestAnimationFrame(frame);
      } else {
        countAnimId = null;
        els.revealDialog.classList.add('is-locked');
      }
    }
    countAnimId = requestAnimationFrame(frame);
  }

  function showRevealModal(entry, isReplay) {
    clearRevealSequence();
    activeEntry = entry;
    const style = getNoteStyle(entry.amount, entry.isSpecial);
    const displayVal = entry.amount > 0 ? formatVND(entry.amount) : entry.label;
    const isJackpot = entry.isSpecial || entry.amount >= 500000;
    const isMedium = entry.amount >= 100000 && !isJackpot;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    els.revealKicker.textContent = isJackpot
      ? 'Đại Lộc Khai Xuân'
      : isReplay
        ? 'Phiếu Lộc Đã Mở'
        : 'Khai Mở Lộc Xuân';
    els.revealHeading.textContent = `Chúc mừng ${entry.playerName}!`;
    els.envFrontPhrase.textContent = entry.phrase;
    els.noteBadge.textContent = style.badge;
    els.noteAmount.textContent = !isReplay && !reduced && entry.amount > 0 ? formatVND(0) : displayVal;
    els.noteAmount.classList.toggle('is-long', displayVal.length > 13);
    els.noteSub.textContent = `${entry.phrase} · BAO #${String(entry.slotNumber).padStart(2, '0')}`;
    els.revealWish.textContent = `“${entry.wish}”`;
    els.revealMeta.textContent = `Mở lộc lúc ${entry.timeText} · Xuân Đinh Mùi 2027`;

    els.fortuneNote.style.setProperty('--note-bg', style.bg);
    els.fortuneNote.style.setProperty('--note-ink', style.ink);
    els.fortuneNote.style.setProperty('--note-accent', style.accent);
    els.fortuneNote.style.setProperty('--note-border', style.border);

    els.revealDialog.classList.remove('is-shaking', 'is-seal-breaking', 'is-revealed', 'is-locked', 'is-jackpot');
    if (isJackpot) els.revealDialog.classList.add('is-jackpot');

    if (!els.revealDialog.open) {
      els.revealDialog.showModal();
    }

    if (isReplay || reduced) {
      els.revealStatus.hidden = true;
      els.noteAmount.textContent = displayVal;
      requestAnimationFrame(() => {
        els.revealDialog.classList.add('is-revealed');
        if (isReplay && !reduced) {
          window.LiXiEffects.launchSealBurst();
        }
      });
      return;
    }

    // Màn mở bao 3 bước đầy kịch tính: (1) Rung lắc → (2) Bật niêm & tia sáng → (3) Mở nắp, xoay hào quang, nhảy tiền & pháo hoa
    els.revealStatus.hidden = false;
    els.revealStatus.textContent = 'Đang khai mở phong bao...';
    els.revealDialog.classList.add('is-shaking');
    window.LiXiAudio.playEnvelopeShake();

    revealTimers.push(
      setTimeout(() => {
        els.revealDialog.classList.remove('is-shaking');
        els.revealDialog.classList.add('is-seal-breaking');
        els.revealStatus.textContent = 'Niêm sáp bật mở!';
        window.LiXiAudio.playSealBreak();
        window.LiXiEffects.launchSealBurst();
      }, 450)
    );

    revealTimers.push(
      setTimeout(() => {
        els.revealStatus.hidden = true;
        els.revealDialog.classList.add('is-revealed');
        window.LiXiAudio.playReveal(isJackpot ? 'jackpot' : isMedium ? 'medium' : 'normal');
        window.LiXiEffects.launchConfetti(isJackpot ? 'jackpot' : isMedium ? 'medium' : 'normal');
        animateMoneyRoll(entry.amount, isJackpot);
      }, 720)
    );
  }

  function closeRevealModal() {
    clearRevealSequence();
    if (els.revealDialog.open) {
      els.revealDialog.close();
    }
  }

  // === Xào bao lì xì ===
  function shuffleUnopened() {
    if (isSweeping) return;
    window.LiXiAudio.playShuffle();

    if (state.config.mode === 'weighted') {
      const designs = shuffleArray(ENVELOPE_DESIGNS);
      state.slots = state.slots.map((s, idx) => {
        const d = designs[idx % designs.length];
        return { ...s, phrase: d.phrase, sub: d.sub, tone: d.tone, motif: d.motif };
      });
    } else {
      const unopenedIndices = [];
      const unopenedPrizes = [];
      state.slots.forEach((s, idx) => {
        if (!s.opened) {
          unopenedIndices.push(idx);
          unopenedPrizes.push(s.prize);
        }
      });
      if (unopenedPrizes.length <= 1) return;
      const shuffled = shuffleArray(unopenedPrizes);
      const designs = shuffleArray(ENVELOPE_DESIGNS);
      unopenedIndices.forEach((slotIdx, i) => {
        state.slots[slotIdx].prize = shuffled[i];
        const d = designs[i % designs.length];
        state.slots[slotIdx].phrase = d.phrase;
        state.slots[slotIdx].sub = d.sub;
        state.slots[slotIdx].tone = d.tone;
        state.slots[slotIdx].motif = d.motif;
      });
    }

    saveState();
    renderEnvelopeGrid();
    els.envelopeGrid.classList.remove('is-shuffling');
    void els.envelopeGrid.offsetWidth;
    els.envelopeGrid.classList.add('is-shuffling');
    setTimeout(() => els.envelopeGrid.classList.remove('is-shuffling'), 620);
    showToast('Đã xào đều các bao lì xì còn lại!');
  }

  // === Bốc ngẫu nhiên với hiệu ứng vệt sáng chạy quanh bàn ===
  function randomPickWithSweep() {
    if (isSweeping) return;
    const candidates = state.slots
      .map((s, idx) => ({ s, idx }))
      .filter(({ s }) => state.config.mode === 'weighted' || !s.opened)
      .map(({ idx }) => idx);

    if (candidates.length === 0) {
      showToast('Đã mở hết bao rồi! Hãy chia bộ bao mới nhé.');
      return;
    }

    const chosenIdx = candidates[randomInt(candidates.length)];
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced || candidates.length === 1) {
      const btn = els.envelopeGrid.querySelector(`[data-slot-idx="${chosenIdx}"]`);
      openSlot(chosenIdx, btn);
      return;
    }

    isSweeping = true;
    els.btnRandomPick.disabled = true;
    const totalSteps = Math.min(20, Math.max(11, candidates.length + 7));
    let step = 0;

    function tick() {
      els.envelopeGrid.querySelectorAll('.is-sweep-active').forEach((el) => el.classList.remove('is-sweep-active'));
      const isFinal = step >= totalSteps;
      const targetIdx = isFinal ? chosenIdx : candidates[randomInt(candidates.length)];
      const btn = els.envelopeGrid.querySelector(`[data-slot-idx="${targetIdx}"]`);
      if (btn) btn.classList.add('is-sweep-active');
      window.LiXiAudio.playTick(step);

      if (isFinal) {
        setTimeout(() => {
          if (btn) btn.classList.remove('is-sweep-active');
          isSweeping = false;
          renderHeaderAndMeta();
          openSlot(chosenIdx, btn);
        }, 340);
        return;
      }

      step += 1;
      const delay = 55 + Math.floor((step / totalSteps) ** 2 * 135);
      setTimeout(tick, delay);
    }

    tick();
  }

  // === Sao chép tổng kết Zalo / Xuất CSV ===
  async function copySummary() {
    if (!state.history.length) return;
    const paid = getTotalPaid();
    const lines = [
      `🧧 TỔNG KẾT ${state.config.title.toUpperCase()} — XUÂN ĐINH MÙI 2027`,
      `Đã bốc: ${state.history.length} lượt · Tổng đã phát: ${formatVND(paid)}`,
      '────────────────────',
    ];
    state.history.forEach((h, i) => {
      const val = h.amount > 0 ? formatVND(h.amount) : h.label;
      lines.push(`${i + 1}. ${h.playerName} (Bao #${String(h.slotNumber).padStart(2, '0')}): ${val}`);
    });
    const text = lines.join('\n');

    try {
      await navigator.clipboard.writeText(text);
      showToast('Đã sao chép tổng kết — dán gửi Zalo/Messenger ngay!');
    } catch (e) {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
      showToast('Đã sao chép tổng kết!');
    }
  }

  function exportCsv() {
    if (!state.history.length) return;
    const header = ['STT', 'Số bao', 'Người bốc', 'Số tiền (VND)', 'Quà / Mệnh giá', 'Lời chúc', 'Thời gian'];
    const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
    const rows = state.history.map((h, i) => [
      i + 1,
      '#' + String(h.slotNumber).padStart(2, '0'),
      h.playerName,
      h.amount || 0,
      h.amount > 0 ? formatVND(h.amount) : h.label,
      h.wish,
      h.timeText,
    ]);
    const csv = '\uFEFF' + [header, ...rows].map((r) => r.map(esc).join(',')).join('\r\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'so-loc-tet-dinh-mui-2027.csv';
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1200);
    showToast('Đã tải file CSV sổ lộc!');
  }

  // === Modal xác nhận ===
  function openConfirm(title, desc, onOk) {
    els.confirmTitle.textContent = title;
    els.confirmDesc.textContent = desc;
    pendingConfirmAction = onOk;
    els.confirmDialog.showModal();
  }

  // === Modal tùy chỉnh (Settings) ===
  let draftItems = [];

  function renderPresetButtons() {
    els.presetGrid.innerHTML = PRESETS.map(
      (p) => `<button type="button" class="preset-btn" data-preset-id="${p.id}">
        <strong>${escapeHtml(p.label)}</strong>
        <small>${escapeHtml(p.desc)}</small>
      </button>`
    ).join('');
  }

  function renderDraftItems() {
    els.cfgItemsList.innerHTML = draftItems
      .map(
        (it, idx) => `<div class="item-row" data-row-idx="${idx}">
          <div class="item-col-wrap">
            <span>Số tiền (VNĐ)</span>
            <input type="number" min="0" step="1000" data-field="amount" value="${Number(it.amount) || 0}" aria-label="Số tiền dòng ${idx + 1}">
          </div>
          <div class="item-col-wrap">
            <span>Nhãn hiển thị (nếu 0đ)</span>
            <input type="text" maxlength="40" data-field="label" value="${escapeHtml(it.label || '')}" placeholder="VD: 1 ly trà sữa" aria-label="Nhãn hiển thị dòng ${idx + 1}">
          </div>
          <div class="item-col-wrap">
            <span>Số lượng</span>
            <input type="number" min="1" max="30" step="1" data-field="count" value="${Math.max(1, Math.floor(Number(it.count) || 1))}" aria-label="Số lượng dòng ${idx + 1}">
          </div>
          <label class="item-special-toggle" title="Đánh dấu giải Đặc biệt (hiệu ứng ăn mừng lớn)">
            <input type="checkbox" data-field="isSpecial" ${it.isSpecial ? 'checked' : ''}>
            <span>VIP</span>
          </label>
          <button type="button" class="item-del-btn" data-del-idx="${idx}" aria-label="Xóa dòng ${idx + 1}" title="Xóa dòng">
            <svg class="icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">
              <line x1="18" y1="6" x2="6" y2="18"></line>
              <line x1="6" y1="6" x2="18" y2="18"></line>
            </svg>
          </button>
        </div>`
      )
      .join('');
    updateDraftSummary();
  }

  function updateDraftSummary() {
    const modeRadio = els.settingsForm.querySelector('input[name="cfg-mode"]:checked');
    const mode = modeRadio ? modeRadio.value : 'pool';
    const totalCount = draftItems.reduce((s, it) => s + Math.max(0, Math.floor(Number(it.count) || 0)), 0);
    const totalMoney = draftItems.reduce(
      (s, it) => s + (Number(it.amount) || 0) * Math.max(0, Math.floor(Number(it.count) || 0)),
      0
    );
    els.cfgSummaryCount.textContent = mode === 'weighted' ? `Tổng trọng số: ${totalCount}` : `${totalCount} bao`;
    els.cfgSummaryBudget.textContent = mode === 'weighted' ? 'Vô hạn lượt' : formatVND(totalMoney);
    els.cfgError.hidden = true;
  }

  function openSettingsModal() {
    lastOpenerEl = document.activeElement;
    els.cfgTitle.value = state.config.title || 'Bốc Lì Xì Khai Xuân';
    els.cfgShowPool.checked = Boolean(state.config.showPoolChips);
    const radio = els.settingsForm.querySelector(`input[name="cfg-mode"][value="${state.config.mode}"]`);
    if (radio) radio.checked = true;
    draftItems = state.config.items.map((it) => ({ ...it }));
    renderPresetButtons();
    renderDraftItems();
    els.settingsDialog.showModal();
  }

  function handleSaveSettings(ev) {
    ev.preventDefault();
    const modeRadio = els.settingsForm.querySelector('input[name="cfg-mode"]:checked');
    const mode = modeRadio ? modeRadio.value : 'pool';
    const title = (els.cfgTitle.value || '').trim() || 'Bốc Lì Xì Khai Xuân';

    if (!draftItems.length) {
      els.cfgError.textContent = 'Vui lòng giữ lại ít nhất 1 mệnh giá hoặc quà tặng.';
      els.cfgError.hidden = false;
      return;
    }

    const cleaned = draftItems.map((it, idx) => {
      const amount = Math.max(0, Math.floor(Number(it.amount) || 0));
      const count = Math.max(1, Math.floor(Number(it.count) || 1));
      const rawLabel = (it.label || '').trim();
      const label = amount > 0 ? formatVND(amount) : rawLabel || 'Lời chúc bình an';
      return {
        id: it.id || `custom-${Date.now()}-${idx}`,
        amount,
        label,
        count,
        isSpecial: Boolean(it.isSpecial),
      };
    });

    const totalCount = cleaned.reduce((s, it) => s + it.count, 0);
    if (mode === 'pool' && totalCount > MAX_POOL_ENVELOPES) {
      els.cfgError.textContent = `Bàn chia sẵn hỗ trợ tối đa ${MAX_POOL_ENVELOPES} bao (hiện tại là ${totalCount} bao). Hãy giảm số lượng hoặc chọn chế độ Quay theo tỉ lệ.`;
      els.cfgError.hidden = false;
      return;
    }

    const applyNewConfig = () => {
      state.config = {
        title,
        mode,
        showPoolChips: els.cfgShowPool.checked,
        items: cleaned,
      };
      state.slots = buildSlots(state.config);
      state.history = [];
      state.turnCounter = 0;
      saveState();
      renderAll();
      els.settingsDialog.close();
      showToast('Đã cập nhật bộ lì xì và chia bao mới!');
    };

    if (state.history.length > 0) {
      els.settingsDialog.close();
      openConfirm(
        'Áp dụng cấu hình & chia lại bao?',
        'Thay đổi bộ mệnh giá sẽ làm mới toàn bộ bàn bao lì xì và xóa sổ lộc lượt hiện tại.',
        applyNewConfig
      );
    } else {
      applyNewConfig();
    }
  }

  // === Gắn sự kiện ===
  function bindEvents() {
    window.LiXiAudio.setMuted(Boolean(state.muted));
    if (typeof state.musicEnabled === 'boolean') {
      window.LiXiAudio.setMusicEnabledFlag(state.musicEnabled);
    }
    window.LiXiAudio.onStateChange(renderAudioButtons);

    // Mở khóa âm thanh iOS Safari / Android Chrome / Zalo WebView — gắn lặp lại cho tới khi AudioContext thực sự "running"
    const gestureUnlock = (ev) => {
      if (ev.target && ev.target.closest && (ev.target.closest('#btn-sound') || ev.target.closest('#btn-music'))) {
        return;
      }
      if (!state.muted) {
        window.LiXiAudio.unlockAndMaybeStartMusic();
        renderAudioButtons();
      }
    };
    ['touchstart', 'touchend', 'click'].forEach((evtName) => {
      document.addEventListener(evtName, gestureUnlock, { passive: true });
    });

    els.btnMusic.addEventListener('click', () => {
      const nowPlaying = window.LiXiAudio.toggleMusic();
      state.musicEnabled = nowPlaying;
      if (nowPlaying && state.muted) {
        state.muted = false;
      }
      saveState();
      renderAudioButtons();
      showToast(nowPlaying ? 'Đang phát giai điệu Nhạc Xuân' : 'Đã tắt nhạc nền');
    });

    els.btnSound.addEventListener('click', () => {
      state.muted = !state.muted;
      window.LiXiAudio.setMuted(state.muted);
      if (!state.muted && state.musicEnabled !== false) {
        window.LiXiAudio.startMusic();
      }
      saveState();
      renderAudioButtons();
      if (!state.muted) window.LiXiAudio.playTick(2);
    });

    els.btnOpenHistory.addEventListener('click', () => {
      els.historySection.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });

    els.btnOpenSettings.addEventListener('click', openSettingsModal);
    els.btnRandomPick.addEventListener('click', randomPickWithSweep);
    els.btnShuffle.addEventListener('click', shuffleUnopened);

    els.envelopeGrid.addEventListener('click', (e) => {
      const btn = e.target.closest('.env-card');
      if (!btn || isSweeping) return;
      if (!state.muted) {
        window.LiXiAudio.unlockSync();
      }
      const idx = Number(btn.getAttribute('data-slot-idx'));
      btn.classList.add('is-picked-pop');
      setTimeout(() => {
        btn.classList.remove('is-picked-pop');
        openSlot(idx, btn);
      }, 95);
    });

    els.historyTbody.addEventListener('click', (e) => {
      const btn = e.target.closest('.hist-view-btn');
      if (!btn) return;
      const id = btn.getAttribute('data-history-id');
      const entry = state.history.find((h) => h.id === id);
      if (entry) {
        lastOpenerEl = btn;
        showRevealModal(entry, true);
      }
    });

    els.btnCopySummary.addEventListener('click', copySummary);
    els.btnExportCsv.addEventListener('click', exportCsv);

    const requestReset = () => {
      if (state.history.length === 0) {
        state.slots = buildSlots(state.config);
        saveState();
        renderAll();
        showToast('Đã xào bộ bao mới!');
        return;
      }
      openConfirm(
        'Chia bộ bao mới?',
        'Toàn bộ lịch sử bốc lượt hiện tại sẽ bị xóa để bắt đầu lại. Bạn có chắc muốn chia mới không?',
        () => {
          state.slots = buildSlots(state.config);
          state.history = [];
          state.turnCounter = 0;
          saveState();
          renderAll();
          window.LiXiAudio.playShuffle();
          showToast('Đã chia bộ bao lì xì mới!');
        }
      );
    };

    els.btnResetRound.addEventListener('click', requestReset);
    els.btnReplayBanner.addEventListener('click', requestReset);

    // Đóng các dialog & trả focus về nút mở
    els.btnCloseReveal.addEventListener('click', closeRevealModal);
    els.btnRevealContinue.addEventListener('click', closeRevealModal);
    els.revealDialog.addEventListener('click', (e) => {
      if (e.target === els.revealDialog) closeRevealModal();
    });
    els.revealDialog.addEventListener('close', () => {
      if (lastOpenerEl && typeof lastOpenerEl.focus === 'function' && document.contains(lastOpenerEl)) {
        lastOpenerEl.focus();
      }
    });

    els.btnDownloadCard.addEventListener('click', async () => {
      if (!activeEntry) return;
      const originalText = els.btnDownloadCard.querySelector('span').textContent;
      els.btnDownloadCard.disabled = true;
      els.btnDownloadCard.querySelector('span').textContent = 'Đang tạo ảnh...';
      try {
        await window.LiXiEffects.downloadFortuneCard(
          activeEntry,
          state.config.title,
          'assets/dinh-mui-medallion.jpg'
        );
        showToast('Đã tải ảnh Phiếu Lộc Xuân (1080×1350)!');
      } catch (err) {
        showToast('Không thể tạo ảnh trên trình duyệt này, hãy thử chụp màn hình nhé.');
      } finally {
        els.btnDownloadCard.disabled = false;
        els.btnDownloadCard.querySelector('span').textContent = originalText;
      }
    });

    // Settings modal
    els.btnCloseSettings.addEventListener('click', () => els.settingsDialog.close());
    els.btnCancelSettings.addEventListener('click', () => els.settingsDialog.close());
    els.settingsDialog.addEventListener('click', (e) => {
      if (e.target === els.settingsDialog) els.settingsDialog.close();
    });
    els.settingsDialog.addEventListener('close', () => {
      if (lastOpenerEl && typeof lastOpenerEl.focus === 'function' && document.contains(lastOpenerEl)) {
        lastOpenerEl.focus();
      }
    });

    els.presetGrid.addEventListener('click', (e) => {
      const btn = e.target.closest('.preset-btn');
      if (!btn) return;
      const p = PRESETS.find((x) => x.id === btn.getAttribute('data-preset-id'));
      if (!p) return;
      draftItems = p.items.map((it) => ({ ...it }));
      const radio = els.settingsForm.querySelector(`input[name="cfg-mode"][value="${p.mode}"]`);
      if (radio) radio.checked = true;
      renderDraftItems();
      showToast(`Đã chọn gói mẫu “${p.label}”`);
    });

    els.settingsForm.querySelectorAll('input[name="cfg-mode"]').forEach((r) => {
      r.addEventListener('change', updateDraftSummary);
    });

    els.btnAddItem.addEventListener('click', () => {
      draftItems.push({
        id: 'custom-' + Date.now() + '-' + randomInt(999),
        amount: 50000,
        label: '50.000 đ',
        count: 1,
        isSpecial: false,
      });
      renderDraftItems();
    });

    els.cfgItemsList.addEventListener('input', (e) => {
      const row = e.target.closest('.item-row');
      if (!row) return;
      const idx = Number(row.getAttribute('data-row-idx'));
      const field = e.target.getAttribute('data-field');
      if (!field || !draftItems[idx]) return;
      if (field === 'amount') {
        const val = Math.max(0, Math.floor(Number(e.target.value) || 0));
        draftItems[idx].amount = val;
        if (val > 0) {
          draftItems[idx].label = formatVND(val);
          const lblInput = row.querySelector('[data-field="label"]');
          if (lblInput) lblInput.value = formatVND(val);
        }
      } else if (field === 'label') {
        draftItems[idx].label = e.target.value;
      } else if (field === 'count') {
        draftItems[idx].count = Math.max(0, Math.floor(Number(e.target.value) || 0));
      }
      updateDraftSummary();
    });

    els.cfgItemsList.addEventListener('change', (e) => {
      const row = e.target.closest('.item-row');
      if (!row) return;
      const idx = Number(row.getAttribute('data-row-idx'));
      if (e.target.getAttribute('data-field') === 'isSpecial' && draftItems[idx]) {
        draftItems[idx].isSpecial = e.target.checked;
      }
    });

    els.cfgItemsList.addEventListener('click', (e) => {
      const del = e.target.closest('.item-del-btn');
      if (!del) return;
      const idx = Number(del.getAttribute('data-del-idx'));
      draftItems.splice(idx, 1);
      renderDraftItems();
    });

    els.settingsForm.addEventListener('submit', handleSaveSettings);

    // Confirm modal
    els.btnConfirmCancel.addEventListener('click', () => {
      pendingConfirmAction = null;
      els.confirmDialog.close();
    });
    els.btnConfirmOk.addEventListener('click', () => {
      const fn = pendingConfirmAction;
      pendingConfirmAction = null;
      els.confirmDialog.close();
      if (typeof fn === 'function') fn();
    });
    els.confirmDialog.addEventListener('click', (e) => {
      if (e.target === els.confirmDialog) {
        pendingConfirmAction = null;
        els.confirmDialog.close();
      }
    });
  }

  // === Khởi chạy ===
  updateCountdown();
  setInterval(updateCountdown, 60000);
  window.addEventListener('resize', updateCountdown);
  window.LiXiEffects.initAmbient(document.getElementById('ambient-canvas'));
  window.LiXiEffects.initBurst(document.getElementById('burst-canvas'));
  bindEvents();
  renderAll();
})();
