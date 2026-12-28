/* Cánh hoa mai/hoa đào rơi nền + Pháo giấy 3D, đồng xu vàng, ngôi sao lấp lánh, pháo hoa + Xuất ảnh PNG 1080×1350 */
window.LiXiEffects = (function () {
  const prefersReduced = () =>
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let ambientCanvas = null;
  let ambientCtx = null;
  let burstCanvas = null;
  let burstCtx = null;
  let petals = [];
  let particles = [];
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
      alpha: 0.42 + Math.random() * 0.38,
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

    const count = window.innerWidth < 640 ? 16 : 26;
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

  function ensureBurstLoop() {
    if (animBurstId || !burstCtx) return;
    function step() {
      const cw = window.innerWidth;
      const ch = window.innerHeight;
      burstCtx.clearRect(0, 0, cw, ch);
      particles = particles.filter((p) => p.life > 0.02);

      for (const p of particles) {
        p.vx *= p.drag;
        p.vy = p.vy * p.drag + p.gravity;
        p.x += p.vx;
        p.y += p.vy;
        p.rot += p.vrot;
        p.flipPhase += p.flipSpeed;
        p.life -= p.decay;

        burstCtx.save();
        burstCtx.translate(p.x, p.y);
        burstCtx.rotate(p.rot);
        const alpha = Math.max(0, Math.min(1, p.life));
        burstCtx.globalAlpha = alpha;

        if (p.shape === 'star') {
          // Ngôi sao 4 cánh lấp lánh
          burstCtx.fillStyle = p.color;
          const s = p.size;
          burstCtx.beginPath();
          burstCtx.moveTo(0, -s);
          burstCtx.quadraticCurveTo(s * 0.22, -s * 0.22, s, 0);
          burstCtx.quadraticCurveTo(s * 0.22, s * 0.22, 0, s);
          burstCtx.quadraticCurveTo(-s * 0.22, s * 0.22, -s, 0);
          burstCtx.quadraticCurveTo(-s * 0.22, -s * 0.22, 0, -s);
          burstCtx.fill();
        } else if (p.shape === 'coin') {
          // Đồng xu vàng lấp lánh xoay 3D
          const scaleX = Math.max(0.18, Math.abs(Math.cos(p.flipPhase)));
          burstCtx.scale(scaleX, 1);
          burstCtx.fillStyle = '#F3CF65';
          burstCtx.strokeStyle = '#A87414';
          burstCtx.lineWidth = 1.4;
          burstCtx.beginPath();
          burstCtx.arc(0, 0, p.size * 0.72, 0, Math.PI * 2);
          burstCtx.fill();
          burstCtx.stroke();
          burstCtx.fillStyle = '#8F1117';
          burstCtx.fillRect(-p.size * 0.22, -p.size * 0.22, p.size * 0.44, p.size * 0.44);
        } else if (p.shape === 'spark') {
          // Tia pháo hoa dài mảnh
          burstCtx.strokeStyle = p.color;
          burstCtx.lineWidth = p.size;
          burstCtx.lineCap = 'round';
          burstCtx.beginPath();
          burstCtx.moveTo(0, 0);
          burstCtx.lineTo(-p.vx * 2.1, -p.vy * 2.1);
          burstCtx.stroke();
        } else if (p.shape === 'flower') {
          // Bông hoa 5 cánh nhỏ
          burstCtx.fillStyle = p.color;
          for (let k = 0; k < 5; k++) {
            const ang = (k * Math.PI * 2) / 5;
            burstCtx.beginPath();
            burstCtx.arc(Math.cos(ang) * p.size * 0.42, Math.sin(ang) * p.size * 0.42, p.size * 0.34, 0, Math.PI * 2);
            burstCtx.fill();
          }
          burstCtx.fillStyle = '#FFF5D0';
          burstCtx.beginPath();
          burstCtx.arc(0, 0, p.size * 0.22, 0, Math.PI * 2);
          burstCtx.fill();
        } else {
          // Pháo giấy ribbon lật mặt
          const scaleY = Math.max(0.25, Math.abs(Math.cos(p.flipPhase)));
          burstCtx.scale(1, scaleY);
          burstCtx.fillStyle = p.color;
          burstCtx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        }
        burstCtx.restore();
      }

      if (particles.length > 0) {
        animBurstId = requestAnimationFrame(step);
      } else {
        burstCtx.clearRect(0, 0, cw, ch);
        animBurstId = null;
      }
    }
    step();
  }

  function spawnFireworkRing(originX, originY, count, palette, speedBase = 6) {
    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 2 + (Math.random() - 0.5) * 0.16;
      const speed = speedBase * (0.6 + Math.random() * 0.72);
      const roll = Math.random();
      const shape = roll < 0.48 ? 'spark' : roll < 0.78 ? 'star' : 'ribbon';
      particles.push({
        x: originX,
        y: originY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 0.8,
        size: shape === 'spark' ? 2.4 + Math.random() * 1.4 : 5 + Math.random() * 5,
        w: 8 + Math.random() * 5,
        h: 4.5 + Math.random() * 3.5,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 0.24,
        flipPhase: Math.random() * Math.PI * 2,
        flipSpeed: 0.1 + Math.random() * 0.14,
        gravity: shape === 'spark' ? 0.08 : 0.14,
        drag: 0.96,
        life: 1,
        decay: 0.012 + Math.random() * 0.01,
        color: palette[Math.floor(Math.random() * palette.length)],
        shape,
      });
    }
    ensureBurstLoop();
  }

  // Vụ nổ tia vàng nhỏ ngay khi niêm sáp nứt vỡ
  function launchSealBurst() {
    if (!burstCanvas || !burstCtx || prefersReduced()) return;
    resizeCanvas(burstCanvas);
    spawnFireworkRing(
      window.innerWidth / 2,
      window.innerHeight * 0.47,
      26,
      ['#FFE999', '#F5D061', '#FFF6D8', '#D4A537'],
      5.2
    );
  }

  // Pháo giấy + đồng xu + hoa mai/đào + pháo hoa theo cấp bậc lộc
  function launchConfetti(intensity = 'normal') {
    if (!burstCanvas || !burstCtx || prefersReduced()) return;
    resizeCanvas(burstCanvas);
    const w = window.innerWidth;
    const h = window.innerHeight;
    const originX = w / 2;
    const originY = h * 0.44;
    const count = intensity === 'jackpot' ? 150 : intensity === 'medium' ? 105 : 70;
    const palette = ['#FFE588', '#F2C144', '#D4A537', '#C9252B', '#E98FA6', '#FFF5D6', '#F4D478'];

    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = (intensity === 'jackpot' ? 5.2 : 3.8) + Math.random() * (intensity === 'jackpot' ? 10.5 : 7.5);
      const r = Math.random();
      let shape = 'ribbon';
      if (r < 0.20) shape = 'coin';
      else if (r < 0.38) shape = 'star';
      else if (r < 0.50) shape = 'flower';

      particles.push({
        x: originX,
        y: originY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - (3.4 + Math.random() * 2.8),
        size: 6 + Math.random() * 6,
        w: 8 + Math.random() * 6,
        h: 4.5 + Math.random() * 4,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 0.26,
        flipPhase: Math.random() * Math.PI * 2,
        flipSpeed: 0.1 + Math.random() * 0.14,
        gravity: shape === 'coin' ? 0.22 : 0.15 + Math.random() * 0.06,
        drag: 0.982,
        life: 1,
        decay: 0.0068 + Math.random() * 0.0065,
        color: palette[Math.floor(Math.random() * palette.length)],
        shape,
      });
    }

    ensureBurstLoop();

    // Pháo hoa bung thêm hai bên cho lộc vừa & ĐẠI LỘC
    if (intensity === 'medium' || intensity === 'jackpot') {
      setTimeout(() => {
        spawnFireworkRing(w * 0.24, h * 0.30, 38, ['#FFE588', '#F2A2B4', '#FFF5D6', '#F4C542'], 6.2);
      }, 260);
      setTimeout(() => {
        spawnFireworkRing(w * 0.76, h * 0.32, 38, ['#FFE588', '#F06A6E', '#FFF5D6', '#D4A537'], 6.2);
      }, 520);
    }
    if (intensity === 'jackpot') {
      setTimeout(() => {
        spawnFireworkRing(w * 0.50, h * 0.22, 54, ['#FFF2B2', '#F4C542', '#FFDF85', '#FFFFFF'], 7.6);
      }, 860);
    }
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

    const bgGrad = ctx.createRadialGradient(W / 2, 340, 80, W / 2, H / 2, 920);
    bgGrad.addColorStop(0, '#B51D24');
    bgGrad.addColorStop(0.55, '#8A1116');
    bgGrad.addColorStop(1, '#58080B');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, W, H);

    ctx.save();
    ctx.strokeStyle = 'rgba(245, 220, 134, 0.10)';
    ctx.lineWidth = 2;
    for (let r = 210; r <= 650; r += 110) {
      ctx.beginPath();
      ctx.arc(W / 2, 390, r, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();

    ctx.strokeStyle = '#E8C563';
    ctx.lineWidth = 6;
    ctx.strokeRect(48, 48, W - 96, H - 96);
    ctx.strokeStyle = 'rgba(245, 220, 134, 0.52)';
    ctx.lineWidth = 2;
    ctx.strokeRect(66, 66, W - 132, H - 132);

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

    const noteStyle = window.LiXiData.getNoteStyle(entry.amount, entry.isSpecial);
    const cardX = 110;
    const cardY = 568;
    const cardW = W - 220;
    const cardH = 330;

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

    ctx.fillStyle = '#FFF2D6';
    ctx.font = 'italic 34px "Playfair Display", Georgia, serif';
    const wishLines = wrapText(ctx, `“${entry.wish}”`, W - 210);
    const wishStartY = 995;
    wishLines.slice(0, 4).forEach((ln, idx) => {
      ctx.fillText(ln, W / 2, wishStartY + idx * 50);
    });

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
    launchSealBurst,
    launchConfetti,
    downloadFortuneCard,
  };
})();
