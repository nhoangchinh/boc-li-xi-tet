/* Cánh hoa mai/hoa đào rơi nhẹ + Pháo giấy vàng kim khi mở lì xì + Xuất ảnh Phiếu Lộc Xuân PNG */
window.LiXiEffects = (function () {
  const prefersReduced = () =>
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let ambientCanvas = null;
  let ambientCtx = null;
  let burstCanvas = null;
  let burstCtx = null;
  let petals = [];
  let confetti = [];
  let animAmbientId = null;
  let animBurstId = null;

  function resizeCanvas(canvas) {
    if (!canvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = window.innerWidth;
    const h = window.innerHeight;
    canvas.width = Math.floor(w * dpr);
    canvas.height = Math.floor(h * dpr);
    canvas.style.width = w + 'px';
    canvas.style.height = h + 'px';
    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function createPetal(randomY = false) {
    const isMai = Math.random() < 0.56;
    const w = window.innerWidth;
    const h = window.innerHeight;
    return {
      x: Math.random() * w,
      y: randomY ? Math.random() * h : -20 - Math.random() * 60,
      size: 4.5 + Math.random() * 5.5,
      vx: -0.35 + Math.random() * 0.7,
      vy: 0.45 + Math.random() * 0.75,
      rot: Math.random() * Math.PI * 2,
      vrot: (Math.random() - 0.5) * 0.025,
      swayPhase: Math.random() * Math.PI * 2,
      swaySpeed: 0.012 + Math.random() * 0.016,
      alpha: 0.38 + Math.random() * 0.38,
      color: isMai ? '#ECC042' : '#EFA6B6',
      coreColor: isMai ? '#C88D16' : '#D96F89',
    };
  }

  function drawPetal(ctx, p) {
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rot);
    ctx.globalAlpha = p.alpha;
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.ellipse(0, 0, p.size, p.size * 0.58, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = p.coreColor;
    ctx.beginPath();
    ctx.arc(-p.size * 0.25, 0, p.size * 0.14, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function initAmbient(canvasEl) {
    ambientCanvas = canvasEl;
    if (!ambientCanvas || prefersReduced()) return;
    ambientCtx = ambientCanvas.getContext('2d');
    resizeCanvas(ambientCanvas);

    const count = window.innerWidth < 640 ? 14 : 24;
    petals = Array.from({ length: count }, () => createPetal(true));

    function loop() {
      const w = window.innerWidth;
      const h = window.innerHeight;
      ambientCtx.clearRect(0, 0, w, h);
      for (const p of petals) {
        p.swayPhase += p.swaySpeed;
        p.x += p.vx + Math.sin(p.swayPhase) * 0.38;
        p.y += p.vy;
        p.rot += p.vrot;
        if (p.y > h + 28 || p.x < -30 || p.x > w + 30) {
          Object.assign(p, createPetal(false));
        }
        drawPetal(ambientCtx, p);
      }
      animAmbientId = requestAnimationFrame(loop);
    }
    if (animAmbientId) cancelAnimationFrame(animAmbientId);
    loop();
  }

  function initBurst(canvasEl) {
    burstCanvas = canvasEl;
    if (!burstCanvas) return;
    burstCtx = burstCanvas.getContext('2d');
    resizeCanvas(burstCanvas);
  }

  function launchConfetti(intensity = 'normal') {
    if (!burstCanvas || !burstCtx || prefersReduced()) return;
    resizeCanvas(burstCanvas);
    const w = window.innerWidth;
    const h = window.innerHeight;
    const originX = w / 2;
    const originY = h * 0.44;
    const count = intensity === 'jackpot' ? 140 : intensity === 'medium' ? 85 : 52;
    const palette = ['#F4D57B', '#D4A537', '#C9252B', '#9B1419', '#F2A8B8', '#FFF2CC'];

    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = (intensity === 'jackpot' ? 4.5 : 3.2) + Math.random() * (intensity === 'jackpot' ? 9.5 : 6.5);
      confetti.push({
        x: originX,
        y: originY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - (2.8 + Math.random() * 2.5),
        w: 6 + Math.random() * 6,
        h: 4 + Math.random() * 4,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 0.24,
        gravity: 0.16 + Math.random() * 0.08,
        drag: 0.985,
        life: 1,
        decay: 0.008 + Math.random() * 0.008,
        color: palette[Math.floor(Math.random() * palette.length)],
        shape: Math.random() < 0.28 ? 'circle' : 'rect',
      });
    }

    if (animBurstId) return;
    function step() {
      const cw = window.innerWidth;
      const ch = window.innerHeight;
      burstCtx.clearRect(0, 0, cw, ch);
      confetti = confetti.filter((c) => c.life > 0.02);
      for (const c of confetti) {
        c.vx *= c.drag;
        c.vy = c.vy * c.drag + c.gravity;
        c.x += c.vx;
        c.y += c.vy;
        c.rot += c.vrot;
        c.life -= c.decay;
        burstCtx.save();
        burstCtx.translate(c.x, c.y);
        burstCtx.rotate(c.rot);
        burstCtx.globalAlpha = Math.max(0, Math.min(1, c.life));
        burstCtx.fillStyle = c.color;
        if (c.shape === 'circle') {
          burstCtx.beginPath();
          burstCtx.arc(0, 0, c.w * 0.42, 0, Math.PI * 2);
          burstCtx.fill();
        } else {
          burstCtx.fillRect(-c.w / 2, -c.h / 2, c.w, c.h);
        }
        burstCtx.restore();
      }
      if (confetti.length > 0) {
        animBurstId = requestAnimationFrame(step);
      } else {
        burstCtx.clearRect(0, 0, cw, ch);
        animBurstId = null;
      }
    }
    step();
  }

  function handleResize() {
    if (ambientCanvas) resizeCanvas(ambientCanvas);
    if (burstCanvas) resizeCanvas(burstCanvas);
  }
  window.addEventListener('resize', handleResize);

  // Vẽ chữ tự động xuống dòng cho Canvas
  function wrapText(ctx, text, maxWidth) {
    const words = text.split(' ');
    const lines = [];
    let current = '';
    for (const w of words) {
      const test = current ? current + ' ' + w : w;
      if (ctx.measureText(test).width > maxWidth && current) {
        lines.push(current);
        current = w;
      } else {
        current = test;
      }
    }
    if (current) lines.push(current);
    return lines;
  }

  // Xuất ảnh PNG "Phiếu Lộc Xuân" 1080×1350 để khoe Zalo/Facebook Story
  async function downloadFortuneCard(entry, eventTitle, medallionImgSrc, allowImg = true) {
    const W = 1080;
    const H = 1350;
    const canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d');

    if (document.fonts && document.fonts.ready) {
      try {
        await document.fonts.ready;
      } catch (e) {}
    }

    // Nền sơn mài đỏ thẫm gradient
    const bgGrad = ctx.createRadialGradient(W / 2, 340, 80, W / 2, H / 2, 920);
    bgGrad.addColorStop(0, '#B51D24');
    bgGrad.addColorStop(0.55, '#8A1116');
    bgGrad.addColorStop(1, '#58080B');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, W, H);

    // Họa tiết vòng sáng mảnh đồng tâm
    ctx.save();
    ctx.strokeStyle = 'rgba(245, 220, 134, 0.10)';
    ctx.lineWidth = 2;
    for (let r = 210; r <= 650; r += 110) {
      ctx.beginPath();
      ctx.arc(W / 2, 390, r, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();

    // Viền ép kim kép
    ctx.strokeStyle = '#E8C563';
    ctx.lineWidth = 6;
    ctx.strokeRect(48, 48, W - 96, H - 96);
    ctx.strokeStyle = 'rgba(245, 220, 134, 0.52)';
    ctx.lineWidth = 2;
    ctx.strokeRect(66, 66, W - 132, H - 132);

    // Tiêu đề phía trên
    ctx.textAlign = 'center';
    ctx.fillStyle = '#F7DF8D';
    ctx.font = '600 28px "Be Vietnam Pro", sans-serif';
    ctx.fillText('XUÂN ĐINH MÙI · 2027', W / 2, 146);

    ctx.fillStyle = '#FFF6DF';
    ctx.font = '700 44px "Playfair Display", Georgia, serif';
    const titleLines = wrapText(ctx, eventTitle || 'Bốc Lì Xì Khai Xuân', W - 200);
    titleLines.slice(0, 2).forEach((ln, idx) => {
      ctx.fillText(ln, W / 2, 212 + idx * 54);
    });

    // Huy hiệu Đinh Mùi ở giữa trên (tự chuyển về ấn vàng vector nếu mở qua file://)
    let imgDrawn = false;
    if (allowImg && medallionImgSrc) {
      try {
        const img = new Image();
        img.crossOrigin = 'anonymous';
        await new Promise((resolve, reject) => {
          img.onload = resolve;
          img.onerror = reject;
          img.src = medallionImgSrc;
        });
        ctx.save();
        ctx.beginPath();
        ctx.arc(W / 2, 398, 114, 0, Math.PI * 2);
        ctx.closePath();
        ctx.clip();
        // Cắt vừa khít vòng tròn ép kim trong ảnh gốc (1.29x)
        const s = 1.29;
        const size = 228 * s;
        ctx.drawImage(img, W / 2 - size / 2, 398 - size / 2, size, size);
        ctx.restore();
        ctx.strokeStyle = '#F5DC86';
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.arc(W / 2, 398, 116, 0, Math.PI * 2);
        ctx.stroke();
        imgDrawn = true;
      } catch (e) {}
    }
    if (!imgDrawn) {
      ctx.strokeStyle = '#F5DC86';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(W / 2, 398, 96, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(245, 220, 134, 0.55)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(W / 2, 398, 82, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = '#F5DC86';
      ctx.font = '700 42px "Playfair Display", Georgia, serif';
      ctx.fillText('LỘC', W / 2, 412);
    }

    // Thẻ giấy dó chứa số tiền lộc
    const noteStyle = window.LiXiData.getNoteStyle(entry.amount, entry.isSpecial);
    const cardX = 110;
    const cardY = 568;
    const cardW = W - 220;
    const cardH = 330;

    // Đổ bóng nhẹ cho thẻ giấy
    ctx.save();
    ctx.shadowColor = 'rgba(20, 4, 4, 0.42)';
    ctx.shadowBlur = 32;
    ctx.shadowOffsetY = 14;
    ctx.fillStyle = '#FFF9EC';
    ctx.beginPath();
    ctx.roundRect(cardX, cardY, cardW, cardH, 24);
    ctx.fill();
    ctx.restore();

    ctx.strokeStyle = noteStyle.border;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.roundRect(cardX + 14, cardY + 14, cardW - 28, cardH - 28, 16);
    ctx.stroke();

    ctx.fillStyle = noteStyle.accent;
    ctx.font = '700 24px "Be Vietnam Pro", sans-serif';
    ctx.fillText(`CHÚC MỪNG ${entry.playerName.toUpperCase()}`, W / 2, cardY + 86);

    // Dòng số tiền hoặc quà tặng
    const displayText = entry.amount > 0 ? window.LiXiData.formatVND(entry.amount) : entry.label;
    ctx.fillStyle = noteStyle.ink;
    ctx.font = displayText.length > 14
      ? '700 54px "Playfair Display", Georgia, serif'
      : '700 84px "Playfair Display", Georgia, serif';
    const valLines = wrapText(ctx, displayText, cardW - 90);
    if (valLines.length === 1) {
      ctx.fillText(valLines[0], W / 2, cardY + 196);
    } else {
      valLines.slice(0, 2).forEach((ln, idx) => {
        ctx.fillText(ln, W / 2, cardY + 172 + idx * 62);
      });
    }

    ctx.fillStyle = '#7A5B4B';
    ctx.font = '600 23px "Be Vietnam Pro", sans-serif';
    ctx.fillText(`${entry.phrase} · Bao #${String(entry.slotNumber).padStart(2, '0')}`, W / 2, cardY + 276);

    // Lời chúc
    ctx.fillStyle = '#FFF2D6';
    ctx.font = 'italic 34px "Playfair Display", Georgia, serif';
    const wishLines = wrapText(ctx, `“${entry.wish}”`, W - 210);
    const wishStartY = 995;
    wishLines.slice(0, 4).forEach((ln, idx) => {
      ctx.fillText(ln, W / 2, wishStartY + idx * 50);
    });

    // Chữ ký nhỏ phía dưới
    ctx.fillStyle = 'rgba(245, 220, 134, 0.78)';
    ctx.font = '500 22px "Be Vietnam Pro", sans-serif';
    ctx.fillText(`Mở lộc lúc ${entry.timeText} · Chúc Mừng Năm Mới Đinh Mùi 2027`, W / 2, H - 102);

    const safeName = (entry.playerName || 'khach-quy')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/đ/g, 'd')
      .replace(/[^a-z0-9]+/g, '-');

    let blob = null;
    try {
      blob = await new Promise((resolve, reject) => {
        try {
          canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('empty blob'))), 'image/png');
        } catch (err) {
          reject(err);
        }
      });
    } catch (e) {
      if (allowImg) {
        return downloadFortuneCard(entry, eventTitle, null, false);
      }
      throw e;
    }
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `loc-xuan-2027-${safeName}.png`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
  }

  return {
    initAmbient,
    initBurst,
    launchConfetti,
    downloadFortuneCard,
  };
})();
