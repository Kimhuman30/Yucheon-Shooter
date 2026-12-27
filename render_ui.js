  // [4] RENDER & UI
  /* 초상화 SVG & 캔버스 캐릭터 렌더링 */
  function getCharPortraitSVG(id, size = 44) {
    const portraits = {
      yucheon: `
        <path d="M9 15 Q9 6 22 6 Q35 6 35 15 Q36 29 30 37 Q22 41.5 14 37 Q8 29 9 15 Z" fill="#f7d5b6" stroke="#1e293b" stroke-width="2" stroke-linejoin="round"/>
        <path d="M7.5 14 Q6.5 4.8 15 4 Q22 1.8 29 4 Q37.5 4.8 36.5 14 Q33.5 15.8 29.8 12.6 Q26 16 22 12.6 Q18 16 14.2 12.6 Q10.5 15.8 7.5 14 Z" fill="#52525b" stroke="#0f172a" stroke-width="1.8" stroke-linejoin="round"/>
        <path d="M12.5 7.5 Q18 5.2 24 6.2" fill="none" stroke="#94a3b8" stroke-width="1" stroke-linecap="round" opacity="0.65"/>
        <ellipse cx="15.2" cy="19.5" rx="5.1" ry="4.5" fill="rgba(255,255,255,0.9)" stroke="#0f172a" stroke-width="1.9"/>
        <ellipse cx="28.8" cy="19.5" rx="5.1" ry="4.5" fill="rgba(255,255,255,0.9)" stroke="#0f172a" stroke-width="1.9"/>
        <line x1="20.3" y1="19.4" x2="23.7" y2="19.4" stroke="#0f172a" stroke-width="1.9"/>
        <path d="M21.8 19.6 L19.6 24.1 Q16.6 25.9 18.9 27.3 Q21.5 28.4 22.8 27.4 Q24.8 28.3 26.8 26.8 Q28 25.2 25 23.8 L23.5 21.5" fill="none" stroke="#7c2d12" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M11 32 Q16.2 27.2 22 30.2 Q27.8 27.2 33 32 Q29.4 38.8 22 38.4 Q14.6 38.8 11 32 Z" fill="#f8a5a5" stroke="#6b1f1f" stroke-width="1.75" stroke-linejoin="round"/>
        <path d="M11.6 32.1 Q22 31.2 32.4 32.1" fill="none" stroke="#6b1f1f" stroke-width="1.5"/>`,
      jegal: `
        <path d="M10.5 16 Q11 8 22 8 Q33 8 33.5 16 Q35.2 27 29.2 35.5 Q22 39.8 14.8 35.5 Q8.8 27 10.5 16 Z" fill="#f3d1b0" stroke="#1e293b" stroke-width="2"/>
        <g fill="#475569" stroke="#0f172a" stroke-width="1.45">
          <circle cx="18.2" cy="8.2" r="2.7"/><circle cx="21.8" cy="5.8" r="3"/><circle cx="25.8" cy="7.6" r="2.7"/><circle cx="22.5" cy="9.4" r="2.5"/>
          <circle cx="8.8" cy="14.2" r="2.6"/><circle cx="7.4" cy="17.8" r="2.4"/><circle cx="9.6" cy="19.6" r="2.1"/>
          <circle cx="35.2" cy="14.2" r="2.6"/><circle cx="36.6" cy="17.8" r="2.4"/><circle cx="34.4" cy="19.6" r="2.1"/>
        </g>
        <path d="M11.8 16.5 Q15.5 12.2 19.8 16.2" fill="none" stroke="#0f172a" stroke-width="1.6" stroke-linecap="round"/>
        <path d="M24.2 16.2 Q28.5 12.2 32.2 16.5" fill="none" stroke="#0f172a" stroke-width="1.6" stroke-linecap="round"/>
        <path d="M11.6 19.6 Q16.2 16.2 20 20 Q16.4 22.8 11.6 19.6 Z" fill="#fff" stroke="#0f172a" stroke-width="1.55" stroke-linejoin="round"/>
        <path d="M32.4 19.6 Q27.8 16.2 24 20 Q27.6 22.8 32.4 19.6 Z" fill="#fff" stroke="#0f172a" stroke-width="1.55" stroke-linejoin="round"/>
        <circle cx="16.4" cy="19.3" r="1.45" fill="#0f172a"/>
        <circle cx="27.6" cy="19.3" r="1.45" fill="#0f172a"/>
        <path d="M21 19.5 L19.4 26 Q18.4 27.2 20.4 27.5 Q22 28.6 23.6 27.5 Q25.6 27.2 24.6 26 L23 20.2" fill="none" stroke="#7c2d12" stroke-width="1.35" stroke-linecap="round"/>
        <path d="M17.5 31.8 Q20 28.8 22 30.8 Q24 28.8 26.5 31.8 Q24.2 35.8 22 35 Q19.8 35.8 17.5 31.8 Z" fill="#f8a5a5" stroke="#6b1f1f" stroke-width="1.55" stroke-linejoin="round"/>`,
      bae: `
        <ellipse cx="22" cy="22.5" rx="13.2" ry="17.2" fill="#f5cfa8" stroke="#1e293b" stroke-width="2.1"/>
        <path d="M12.5 16.2 Q15.5 14 18.8 15.8" fill="none" stroke="#0f172a" stroke-width="1.45" stroke-linecap="round"/>
        <path d="M31.5 16.2 Q28.5 14 25.2 15.8" fill="none" stroke="#0f172a" stroke-width="1.45" stroke-linecap="round"/>
        <ellipse cx="16" cy="20.4" rx="2.9" ry="2.2" fill="#fff" stroke="#0f172a" stroke-width="1.5"/>
        <ellipse cx="28" cy="20.4" rx="2.9" ry="2.2" fill="#fff" stroke="#0f172a" stroke-width="1.5"/>
        <circle cx="16.2" cy="20.4" r="1.3" fill="#0f172a"/>
        <circle cx="27.8" cy="20.4" r="1.3" fill="#0f172a"/>
        <path d="M21 21.8 L19.8 25.2 Q22 26.8 24.2 25.2" fill="none" stroke="#92400e" stroke-width="1.35" stroke-linecap="round"/>
        <path d="M16.4 30.8 Q19.6 27.6 22 29.8 Q24.4 27.6 27.6 30.8 Q24.8 35.6 22 34.8 Q19.2 35.6 16.4 30.8 Z" fill="#f8a5a5" stroke="#6b1f1f" stroke-width="1.6" stroke-linejoin="round"/>`,
      moon: `
        <path d="M11 14 L10.2 20 L12.5 24.5 L11.5 31.5 L16 38.2 L28 38.2 L32.5 31.5 L31.5 24.5 L33.8 20 L33 14 Z" fill="#f2d3b8" stroke="#1e293b" stroke-width="2" stroke-linejoin="round"/>
        <path d="M10 14.5 L8.2 9.5 L13.8 12.2 L12 6.8 L17.6 11 L18.8 5 L22.2 10.6 L25.6 4.8 L26.6 11 L32.2 6.5 L30.2 12.2 L35.8 9.2 L33.4 14.8 L27.5 13.6 L22 14.8 L16.5 13.6 Z" fill="#334155" stroke="#0f172a" stroke-width="1.55" stroke-linejoin="round"/>
        <path d="M12.2 16.6 L20.5 20.6 M31.8 16.6 L23.5 20.6" stroke="#0f172a" stroke-width="2.2" stroke-linecap="round"/>
        <polygon points="12.5,20.2 20,21.8 18.8,24.8 13.4,23.5" fill="#fff" stroke="#0f172a" stroke-width="1.45" stroke-linejoin="round"/>
        <polygon points="31.5,20.2 24,21.8 25.2,24.8 30.6,23.5" fill="#fff" stroke="#0f172a" stroke-width="1.45" stroke-linejoin="round"/>
        <circle cx="17.2" cy="22.4" r="1.25" fill="#0f172a"/>
        <circle cx="26.8" cy="22.4" r="1.25" fill="#0f172a"/>
        <path d="M16.5 32.8 Q19.5 30 22 31.8 Q24.5 30 27.5 32.8 Q24.8 36.2 22 35.6 Q19.2 36.2 16.5 32.8 Z" fill="#f8a5a5" stroke="#6b1f1f" stroke-width="1.55" stroke-linejoin="round"/>`,
      an: `
        <circle cx="22" cy="23.2" r="15.2" fill="#f7d8ba" stroke="#1e293b" stroke-width="2.05"/>
        <path d="M7.5 21.5 Q8.8 7.6 22 7.2 Q35.2 7.6 36.5 21.5 Q32 11 22 10.8 Q12 11 7.5 21.5 Z" fill="#475569" stroke="#0f172a" stroke-width="1.65" stroke-linejoin="round"/>
        <circle cx="15" cy="22.8" r="6" fill="rgba(255,255,255,0.9)" stroke="#0f172a" stroke-width="1.95"/>
        <circle cx="29" cy="22.8" r="6" fill="rgba(255,255,255,0.9)" stroke="#0f172a" stroke-width="1.95"/>
        <line x1="21" y1="22.7" x2="23" y2="22.7" stroke="#0f172a" stroke-width="1.95"/>
        <path d="M16.8 31.2 Q19.6 28.6 22 30.5 Q24.4 28.6 27.2 31.2 Q24.6 35.4 22 34.6 Q19.4 35.4 16.8 31.2 Z" fill="#f8a5a5" stroke="#6b1f1f" stroke-width="1.55" stroke-linejoin="round"/>`,
      robo: `
        <line x1="22" y1="3.8" x2="22" y2="8" stroke="#334155" stroke-width="2.1"/>
        <circle cx="22" cy="3" r="2.2" fill="#ef4444" stroke="#0f172a" stroke-width="1.25"/>
        <path d="M9 13 L35 13 L33.6 25.5 L29.6 38.2 L14.4 38.2 L10.4 25.5 Z" fill="#cbd5e1" stroke="#0f172a" stroke-width="2.05" stroke-linejoin="round"/>
        <ellipse cx="16.2" cy="22.4" rx="4.2" ry="3.4" fill="#38bdf8" stroke="#0f172a" stroke-width="1.85"/>
        <ellipse cx="27.8" cy="22.4" rx="4.2" ry="3.4" fill="#38bdf8" stroke="#0f172a" stroke-width="1.85"/>
        <path d="M15.8 30.8 L19.6 28.4 L22 29.8 L24.4 28.4 L28.2 30.8 L26.8 34.8 L17.2 34.8 Z" fill="#64748b" stroke="#0f172a" stroke-width="1.65" stroke-linejoin="round"/>`,
      kimi: `
        <circle cx="9" cy="21" r="2.8" fill="#fde2c4" stroke="#1e293b" stroke-width="1.6"/>
        <circle cx="35" cy="21" r="2.8" fill="#fde2c4" stroke="#1e293b" stroke-width="1.6"/>
        <path d="M10.5 16 Q10.5 8 22 8 Q33.5 8 33.5 16 Q35 28.5 29.2 36 Q22 39.8 14.8 36 Q9 28.5 10.5 16 Z" fill="#fde2c4" stroke="#1e293b" stroke-width="2"/>
        <g fill="#78350f" stroke="#0f172a" stroke-width="1.3">
          <circle cx="10.2" cy="14.2" r="2.6"/><circle cx="12.2" cy="10.8" r="2.9"/><circle cx="15.8" cy="8.5" r="3"/>
          <circle cx="19.6" cy="7.4" r="3.1"/><circle cx="24" cy="7.4" r="3.1"/><circle cx="28" cy="8.6" r="3"/>
          <circle cx="31.4" cy="11" r="2.9"/><circle cx="33.8" cy="14.2" r="2.6"/>
        </g>
        <ellipse cx="15.4" cy="20.4" rx="4.7" ry="3.7" transform="rotate(-7 15.4 20.4)" fill="rgba(255,255,255,0.9)" stroke="#0f172a" stroke-width="1.85"/>
        <ellipse cx="28.6" cy="20.4" rx="4.7" ry="3.7" transform="rotate(7 28.6 20.4)" fill="rgba(255,255,255,0.9)" stroke="#0f172a" stroke-width="1.85"/>
        <line x1="20.1" y1="20.5" x2="23.9" y2="20.5" stroke="#0f172a" stroke-width="1.85"/>
        <path d="M15.8 31.4 Q19.2 27.8 22 30 Q24.8 27.8 28.2 31.4 Q25.2 36.2 22 35.4 Q18.8 36.2 15.8 31.4 Z" fill="#f8a5a5" stroke="#6b1f1f" stroke-width="1.6" stroke-linejoin="round"/>`,
      kim: `
        <path d="M11 18 Q11 10.5 22 10.5 Q33 10.5 33 18 Q34.2 30 28.5 36.5 Q22 40 15.5 36.5 Q9.8 30 11 18 Z" fill="#f7d8ba" stroke="#1e293b" stroke-width="2"/>
        <path d="M10.5 16 L8.6 9.5 L12.2 12.2 L12.8 5 L16.2 11.2 L18 4.4 L21 11 L24 4.8 L26 11.2 L29.4 6 L30 12 L34.2 8.8 L33 16.2 Q22 12 10.5 16 Z" fill="#334155" stroke="#0f172a" stroke-width="1.5" stroke-linejoin="round"/>
        <ellipse cx="16.4" cy="21.8" rx="3" ry="2.8" fill="#fff" stroke="#0f172a" stroke-width="1.5"/>
        <ellipse cx="27.6" cy="21.8" rx="3" ry="2.8" fill="#fff" stroke="#0f172a" stroke-width="1.5"/>
        <circle cx="16.7" cy="21.8" r="1.4" fill="#0f172a"/><circle cx="27.3" cy="21.8" r="1.4" fill="#0f172a"/>
        <path d="M14.4 30.8 Q18.5 28.8 22 31.2 Q25.5 28.8 29.6 30.8 Q26.4 36.8 22 36 Q17.6 36.8 14.4 30.8 Z" fill="#f8a5a5" stroke="#6b1f1f" stroke-width="1.6" stroke-linejoin="round"/>`,
      hwang: `
        <circle cx="22" cy="23.8" r="13.2" fill="#f5cfa8" stroke="#1e293b" stroke-width="2"/>
        <path d="M10.2 17 L9.8 11 L12.4 14.2 L13.4 8.2 L15.8 13.4 L17.6 6.8 L19.6 13 L21.8 6.4 L23.6 13 L25.8 7 L27.6 13.4 L30 8.5 L31 14 L33.8 11.4 L33.4 17.2 Q22 14.2 10.2 17 Z" fill="#1e293b" stroke="#0f172a" stroke-width="1.35" stroke-linejoin="round"/>
        <circle cx="16.4" cy="22.4" r="4.3" fill="rgba(255,255,255,0.9)" stroke="#0f172a" stroke-width="1.8"/>
        <circle cx="27.6" cy="22.4" r="4.3" fill="rgba(255,255,255,0.9)" stroke="#0f172a" stroke-width="1.8"/>
        <line x1="20.7" y1="22.4" x2="23.3" y2="22.4" stroke="#0f172a" stroke-width="1.8"/>
        <path d="M17.2 31.4 Q19.8 28.4 22 30.2 Q24.2 28.4 26.8 31.4 Q24.4 35.6 22 34.8 Q19.6 35.6 17.2 31.4 Z" fill="#f8a5a5" stroke="#6b1f1f" stroke-width="1.55" stroke-linejoin="round"/>`,
      duo: `
        <g transform="translate(-3.5,6) scale(0.62)">
          <path d="M11 18 Q11 10.5 22 10.5 Q33 10.5 33 18 Q34.2 30 28.5 36.5 Q22 40 15.5 36.5 Q9.8 30 11 18 Z" fill="#f7d8ba" stroke="#1e293b" stroke-width="2.1"/>
          <path d="M10.5 16 L8.6 9.5 L12.2 12.2 L12.8 5 L16.2 11.2 L18 4.4 L21 11 L24 4.8 L26 11.2 L29.4 6 L30 12 L34.2 8.8 L33 16.2 Q22 12 10.5 16 Z" fill="#334155" stroke="#0f172a" stroke-width="1.55" stroke-linejoin="round"/>
          <ellipse cx="16.4" cy="21.8" rx="3" ry="2.8" fill="#fff" stroke="#0f172a" stroke-width="1.6"/>
          <ellipse cx="27.6" cy="21.8" rx="3" ry="2.8" fill="#fff" stroke="#0f172a" stroke-width="1.6"/>
          <circle cx="16.7" cy="21.8" r="1.45" fill="#0f172a"/><circle cx="27.3" cy="21.8" r="1.45" fill="#0f172a"/>
        </g>
        <path d="M22 18 V26 M18 22 H26" stroke="#fde047" stroke-width="2.4" stroke-linecap="round"/>
        <g transform="translate(20,9) scale(0.56)">
          <circle cx="22" cy="23.8" r="13.2" fill="#f5cfa8" stroke="#1e293b" stroke-width="2.2"/>
          <path d="M10.2 17 L9.8 11 L12.4 14.2 L13.4 8.2 L15.8 13.4 L17.6 6.8 L19.6 13 L21.8 6.4 L23.6 13 L25.8 7 L27.6 13.4 L30 8.5 L31 14 L33.8 11.4 L33.4 17.2 Q22 14.2 10.2 17 Z" fill="#1e293b" stroke="#0f172a" stroke-width="1.45" stroke-linejoin="round"/>
          <circle cx="16.4" cy="22.4" r="4.4" fill="rgba(255,255,255,0.9)" stroke="#0f172a" stroke-width="2"/>
          <circle cx="27.6" cy="22.4" r="4.4" fill="rgba(255,255,255,0.9)" stroke="#0f172a" stroke-width="2"/>
          <line x1="20.8" y1="22.4" x2="23.2" y2="22.4" stroke="#0f172a" stroke-width="2"/>
        </g>`,
      suhee: `
        <path d="M6.2 35.5 L7.8 16 Q13 5.5 22 5.2 Q31 5.5 36.2 16 L37.8 35.5 L33.8 34 L32.2 19 Q22 11.5 11.8 19 L10.2 34 Z" fill="#1e1b2e" stroke="#0f172a" stroke-width="1.8" stroke-linejoin="round"/>
        <ellipse cx="22" cy="23.4" rx="11.2" ry="13.8" fill="#fde2c4" stroke="#1e293b" stroke-width="2"/>
        <path d="M12.4 13.8 L20.8 21.8 M31.6 13.8 L23.2 21.8" stroke="#0f172a" stroke-width="2.2" stroke-linecap="round"/>
        <polygon points="13.4,19.4 19.6,22.2 18,24.4 13.6,22.4" fill="#fff" stroke="#0f172a" stroke-width="1.35" stroke-linejoin="round"/>
        <polygon points="30.6,19.4 24.4,22.2 26,24.4 30.4,22.4" fill="#fff" stroke="#0f172a" stroke-width="1.35" stroke-linejoin="round"/>
        <circle cx="17.2" cy="22.1" r="1.25" fill="#0f172a"/><circle cx="26.8" cy="22.1" r="1.25" fill="#0f172a"/>
        <path d="M16.8 31.2 Q19.5 28.2 22 30.2 Q24.5 28.2 27.2 31.2 Q24.6 35.6 22 34.8 Q19.4 35.6 16.8 31.2 Z" fill="#f8a5a5" stroke="#6b1f1f" stroke-width="1.55" stroke-linejoin="round"/>`
    };
    return `<svg width="${size}" height="${size}" viewBox="0 0 44 44" xmlns="http://www.w3.org/2000/svg">${portraits[id] || portraits.yucheon}</svg>`;
  }

  const _faceImgCache = {};
  function drawCharFace(x, y, r, id, overrideAng = null, alpha = 1, tintColor = null, pRef = null) {
    ctx.save();
    ctx.translate(x, y);
    ctx.globalAlpha = alpha;
    const anim = pRef ? pRef.anim : { spinRot: 0, spinTimer: 0, drsOpen: 0, rollTimer: 0, rollDur: 0.22, swapPop: 0 };

    if (id === 'kimi') {
      const baseAng = overrideAng !== null ? overrideAng : ((pRef ? pRef.facingAng : 0) + anim.spinRot);
      ctx.rotate(baseAng);
      const isOver = pRef && pRef.overdriveTimer > 0 && overrideAng === null;
      const isDrs = pRef && (anim.drsOpen > 0 || (pRef.dashMove && pRef.dashMove.type === 'kimi_drs')) && overrideAng === null;
      const isSpin = anim.spinTimer > 0 && overrideAng === null;

      const tireCol = tintColor || '#0f172a';
      const rimGlow = isSpin ? '#fb923c' : (isOver ? '#fde047' : '#334155');
      if (!tintColor) {
        ctx.strokeStyle = '#475569'; ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(r * 0.45, -r * 0.35); ctx.lineTo(r * 0.85, -r * 0.92);
        ctx.moveTo(r * 0.45, r * 0.35); ctx.lineTo(r * 0.85, r * 0.92);
        ctx.moveTo(-r * 0.8, -r * 0.4); ctx.lineTo(-r * 0.92, -r * 0.95);
        ctx.moveTo(-r * 0.8, r * 0.4); ctx.lineTo(-r * 0.92, r * 0.95);
        ctx.stroke();
      }
      [[r * 0.56, -r * 1.15, r * 0.58, r * 0.34], [r * 0.56, r * 0.81, r * 0.58, r * 0.34], [-r * 1.18, -r * 1.2, r * 0.68, r * 0.4], [-r * 1.18, r * 0.8, r * 0.68, r * 0.4]].forEach(([wx, wy, ww, wh]) => {
        ctx.fillStyle = tireCol; ctx.beginPath(); ctx.roundRect(wx, wy, ww, wh, 3); ctx.fill();
        if (!tintColor) { ctx.strokeStyle = rimGlow; ctx.lineWidth = 1.4; ctx.stroke(); }
      });
      ctx.fillStyle = tintColor || '#1e293b'; ctx.beginPath(); ctx.roundRect(r * 1.22, -r * 1.08, r * 0.38, r * 2.16, 4); ctx.fill();
      if (!tintColor) {
        ctx.strokeStyle = '#ef4444'; ctx.lineWidth = 1.8; ctx.stroke();
        ctx.fillStyle = '#fde047'; ctx.fillRect(r * 1.32, -r * 1.04, r * 0.14, r * 0.2); ctx.fillRect(r * 1.32, r * 0.84, r * 0.14, r * 0.2);
      }
      if (!tintColor && (isDrs || isOver || isSpin)) {
        const flLen = (isOver ? r * 1.4 : r * 1.05) + Math.random() * r * 0.45;
        ctx.fillStyle = isOver ? '#fde047' : '#38bdf8';
        [-r * 0.26, r * 0.26].forEach(ey => {
          ctx.beginPath(); ctx.moveTo(-r * 1.4, ey - 4); ctx.lineTo(-r * 1.4 - flLen, ey); ctx.lineTo(-r * 1.4, ey + 4); ctx.closePath(); ctx.fill();
        });
      }
      ctx.fillStyle = tintColor || (isOver ? '#f97316' : '#dc2626');
      ctx.beginPath();
      ctx.moveTo(r * 1.5, 0); ctx.quadraticCurveTo(r * 1.05, -r * 0.32, r * 0.3, -r * 0.42);
      ctx.lineTo(r * 0.1, -r * 0.78); ctx.lineTo(-r * 0.95, -r * 0.74); ctx.lineTo(-r * 1.38, -r * 0.42);
      ctx.lineTo(-r * 1.38, r * 0.42); ctx.lineTo(-r * 0.95, r * 0.74); ctx.lineTo(r * 0.1, r * 0.78);
      ctx.lineTo(r * 0.3, r * 0.42); ctx.quadraticCurveTo(r * 1.05, r * 0.32, r * 1.5, 0);
      ctx.closePath(); ctx.fill();
      if (!tintColor) {
        ctx.strokeStyle = pRef && pRef.transcended ? '#fde047' : '#fef08a'; ctx.lineWidth = 2.1; ctx.stroke();
        ctx.fillStyle = '#fef08a'; ctx.fillRect(-r * 0.85, -r * 0.08, r * 2.05, r * 0.16);
      }
      ctx.fillStyle = tintColor || '#0f172a';
      const drsShift = isDrs ? -r * 0.14 : 0;
      ctx.beginPath(); ctx.roundRect(-r * 1.56 + drsShift, -r * 0.95, r * 0.34, r * 1.9, 3); ctx.fill();
      if (!tintColor) {
        ctx.strokeStyle = isDrs ? '#38bdf8' : '#fde047'; ctx.lineWidth = isDrs ? 2.5 : 1.5; ctx.stroke();
        ctx.fillStyle = '#38bdf8'; ctx.beginPath(); ctx.arc(-r * 0.05, 0, r * 0.38, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#e0f2fe'; ctx.lineWidth = 1.6; ctx.stroke();
        ctx.fillStyle = '#0f172a'; ctx.beginPath(); ctx.arc(r * 0.12, 0, r * 0.22, -Math.PI * 0.45, Math.PI * 0.45); ctx.fill();
      }
      ctx.restore();
      return;
    }

    if (!_faceImgCache[id]) {
      const img = new Image();
      img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(getCharPortraitSVG(id, 96));
      _faceImgCache[id] = img;
    }
    const img = _faceImgCache[id];
    const sz = r * 2.95;
    if (overrideAng !== null) ctx.rotate(overrideAng);
    else if (id === 'yucheon' && anim.rollTimer > 0) {
      const prog = 1 - anim.rollTimer / Math.max(0.01, anim.rollDur);
      ctx.rotate(prog * Math.PI * 2.2); ctx.scale(1.1, 0.88);
    } else if (anim.swapPop > 0) {
      const pop = 1 + Math.sin((anim.swapPop / 0.35) * Math.PI) * 0.28;
      ctx.scale(pop, pop);
    }
    if (img.complete && img.naturalWidth > 0) ctx.drawImage(img, -sz / 2, -sz / 2, sz, sz);
    ctx.restore();
  }

  function renderBeamSegs(segs, w, color, ratio, alphaMul = 1) {
    if (!segs || segs.length === 0 || alphaMul <= 0) return;
    ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.globalAlpha = ratio * 0.44 * alphaMul; ctx.shadowColor = color; ctx.shadowBlur = 26;
    ctx.strokeStyle = color; ctx.lineWidth = w * 1.55 * ratio + 8;
    ctx.beginPath(); segs.forEach((sg, idx) => { if (idx === 0) ctx.moveTo(sg.x1, sg.y1); ctx.lineTo(sg.x2, sg.y2); }); ctx.stroke();
    ctx.globalAlpha = ratio * alphaMul; ctx.shadowBlur = 0; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = Math.max(1.5, w * 0.42 * ratio); ctx.stroke();
    ctx.restore();
  }
function renderMintTruck(x, y, ang, alphaMul = 1, scale = 1.4) {
    if (alphaMul <= 0) return;
    ctx.save(); ctx.globalAlpha = alphaMul; ctx.translate(x, y); ctx.rotate(ang);
    ctx.scale(scale, scale);
    ctx.fillStyle = '#6ee7b7'; ctx.strokeStyle = '#065f46'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.roundRect(-35, -18, 70, 36, 7); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#38bdf8'; ctx.beginPath(); ctx.roundRect(16, -13, 13, 26, 3); ctx.fill();
    ctx.fillStyle = '#064e3b'; ctx.font = 'bold 9.5px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('초당대', -2, 0);
    ctx.restore();
  }

  function getFxAlpha(ownerId) {
    if (!isMulti || !ownerId || ownerId === myId) return 1.0;
    if (allyFxMode === 'off') return 0.0;
    if (allyFxMode === 'dim') return 0.30;
    return 1.0;
  }

  function renderPlayerAttackObjects(onlyMine) {
    const match = (oid) => {
      const mine = !oid || oid === myId || !isMulti;
      return onlyMine ? mine : !mine;
    };
    const drawSat = (p) => {
      const aw = getActiveWeapon(p);
      if (!aw || !aw.satellite) return;
      const aMul = getFxAlpha(p.id);
      if (aMul <= 0) return;
      const evo = isWeaponEvolved(aw, p), cnt = evo ? 5 : 3, rad = evo ? 98 : 84;
      ctx.save(); ctx.globalAlpha = aMul;
      ctx.strokeStyle = evo ? 'rgba(232,121,249,0.34)' : 'rgba(56,189,248,0.28)'; ctx.setLineDash([5, 6]);
      ctx.beginPath(); ctx.arc(p.x, p.y, rad, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]); ctx.restore();
      for (let i = 0; i < cnt; i++) {
        const oa = p.satAngle + (Math.PI * 2 * i) / cnt;
        drawCharFace(p.x + Math.cos(oa) * rad, p.y + Math.sin(oa) * rad, evo ? 14 : 12, 'yucheon', oa + Math.PI / 2, 0.96 * aMul);
      }
    };

    for (const f of flames) { if (!match(f.ownerId)) continue; const a = getFxAlpha(f.ownerId); if (a <= 0) continue; ctx.save(); ctx.globalAlpha = clamp(f.life, 0, 1) * 0.6 * a; ctx.fillStyle = '#f97316'; ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2); ctx.fill(); ctx.restore(); }
    for (const pd of puddles) {
      if (!match(pd.ownerId)) continue; const a = getFxAlpha(pd.ownerId); if (a <= 0) continue;
      ctx.save(); const fade = Math.min(1, pd.life / 0.8) * a;
      ctx.fillStyle = pd.type === 'poop' ? `rgba(101,52,16,${fade * 0.62})` : (pd.type === 'light' ? `rgba(254,240,138,${fade * 0.38})` : `rgba(52,211,153,${fade * 0.45})`);
      ctx.beginPath(); ctx.arc(pd.x, pd.y, pd.r, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    }
    for (const bh of blackholes) { if (!match(bh.ownerId)) continue; const a = getFxAlpha(bh.ownerId); if (a <= 0) continue; ctx.save(); ctx.globalAlpha = a; const g = ctx.createRadialGradient(bh.x, bh.y, 10, bh.x, bh.y, bh.r * 0.58); g.addColorStop(0, 'rgba(0,0,0,0.98)'); g.addColorStop(0.5, 'rgba(88,28,135,0.6)'); g.addColorStop(1, 'rgba(56,189,248,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(bh.x, bh.y, bh.r * 0.58, 0, Math.PI * 2); ctx.fill(); ctx.restore(); }
    for (const c of capsules) {
      if (!match(c.ownerId)) continue; const a = getFxAlpha(c.ownerId); if (a <= 0) continue;
      ctx.save(); ctx.globalAlpha = a;
      ctx.strokeStyle = c.evo ? 'rgba(232,121,249,0.55)' : 'rgba(249,115,22,0.45)'; ctx.lineWidth = 1.6; ctx.setLineDash([4, 4]);
      ctx.beginPath(); ctx.arc(c.x, c.y, c.r * 0.4, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
      ctx.font = c.mini ? '16px sans-serif' : '22px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(c.evo ? '💥' : '💊', c.x, c.y); ctx.restore();
    }
    for (const g of grenades) { if (!match(g.ownerId)) continue; const a = getFxAlpha(g.ownerId); if (a <= 0) continue; ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = 'rgba(254,240,138,0.55)'; ctx.setLineDash([6, 6]); ctx.beginPath(); ctx.arc(g.x, g.y, g.lureR, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]); ctx.font = '24px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('💡', g.x, g.y); ctx.restore(); }
    for (const lt of lightTrees) { if (!match(lt.ownerId)) continue; const a = getFxAlpha(lt.ownerId); if (a <= 0) continue; ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = 'rgba(254,240,138,0.18)'; ctx.strokeStyle = '#fde047'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(lt.x, lt.y, lt.boomR, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.font = '42px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('🎄', lt.x, lt.y); ctx.restore(); }
    for (const tr of traps) { if (!match(tr.ownerId)) continue; const a = getFxAlpha(tr.ownerId); if (a <= 0) continue; ctx.save(); ctx.globalAlpha = a; ctx.font = '22px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('🪤', tr.x, tr.y); ctx.restore(); }
    for (const ca of cocktailAirstrikes) { if (!match(ca.ownerId)) continue; const a = getFxAlpha(ca.ownerId); if (a <= 0) continue; ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = '#34d399'; ctx.lineWidth = 2.4; ctx.setLineDash([6, 4]); ctx.beginPath(); ctx.arc(ca.x, ca.y, ca.r, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]); ctx.restore(); }
    for (const pl of poles) { if (!match(pl.ownerId)) continue; const a = getFxAlpha(pl.ownerId); if (a <= 0) continue; ctx.save(); ctx.translate(pl.x, pl.y); ctx.rotate(pl.ang); ctx.globalAlpha = Math.max(0, pl.life / pl.maxLife) * a; ctx.fillStyle = pl.color; ctx.fillRect(0, -pl.w * 0.2, pl.len, pl.w * 0.4); ctx.restore(); }
    for (const s of slashes) { if (!match(s.ownerId)) continue; const a = getFxAlpha(s.ownerId); if (a <= 0) continue; ctx.save(); ctx.globalAlpha = (s.life / s.maxLife) * a; ctx.strokeStyle = s.color; ctx.lineWidth = 14 * (s.life / s.maxLife) + 4; ctx.beginPath(); ctx.arc(s.x, s.y, s.r, s.ang - s.arc / 2, s.ang + s.arc / 2); ctx.stroke(); ctx.restore(); }
    for (const sw of shockwaves) { if (!match(sw.ownerId)) continue; const a = getFxAlpha(sw.ownerId); if (a <= 0) continue; ctx.save(); ctx.globalAlpha = Math.max(0, sw.life / sw.maxLife) * a; ctx.strokeStyle = sw.color; ctx.lineWidth = sw.lineW * (sw.life / sw.maxLife); ctx.beginPath(); ctx.arc(sw.x, sw.y, sw.r, 0, Math.PI * 2); ctx.stroke(); ctx.restore(); }
    for (const cl of chainLines) { if (!match(cl.ownerId)) continue; const a = getFxAlpha(cl.ownerId); if (a <= 0) continue; ctx.save(); ctx.globalAlpha = Math.max(0, cl.life / cl.maxLife) * a; ctx.strokeStyle = cl.color; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(cl.x1, cl.y1); ctx.lineTo(cl.x2, cl.y2); ctx.stroke(); ctx.restore(); }
    for (const q of qrLines) { if (!match(q.ownerId)) continue; const a = getFxAlpha(q.ownerId); if (a <= 0) continue; ctx.save(); ctx.globalAlpha = Math.max(0, q.life / q.maxLife) * a; ctx.strokeStyle = q.color; ctx.lineWidth = 2.5; ctx.strokeRect(q.x - 18, q.y - 18, 36, 36); ctx.restore(); }
    for (const b of beams) { if (!match(b.ownerId)) continue; renderBeamSegs(b.segs, b.w, b.color, Math.max(0, b.life / (b.maxLife || 0.36)), getFxAlpha(b.ownerId)); }
    for (const tr of trucks) { if (!match(tr.ownerId)) continue; renderMintTruck(tr.x, tr.y, tr.ang, getFxAlpha(tr.ownerId)); }
    playerOrder.forEach(pid => {
      const p = players[pid];
      if (!p || p.dead || !match(p.id)) return;
      const a = getFxAlpha(p.id);
      if (p.luwakStream && a > 0) {
        const ang = getAimAngle(p); ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = 'rgba(180,83,9,0.52)';
        ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.arc(p.x, p.y, p.luwakStream.range, ang - p.luwakStream.arc / 2, ang + p.luwakStream.arc / 2); ctx.closePath(); ctx.fill(); ctx.restore();
      }
      if (p.orbitalLaser && a > 0) {
        const len = Math.hypot(WORLD_W, WORLD_H) + 200;
        for (let k = 0; k < p.orbitalLaser.count; k++) { const ang = p.orbitalLaser.ang + (Math.PI * 2 * k) / p.orbitalLaser.count; renderBeamSegs([{ x1: p.x, y1: p.y, x2: p.x + Math.cos(ang) * len, y2: p.y + Math.sin(ang) * len }], p.orbitalLaser.w, '#38bdf8', 0.92, a); }
      }
      if (p.hawk.active && a > 0) { ctx.save(); ctx.globalAlpha = a; ctx.translate(p.hawk.x, p.hawk.y); ctx.rotate(p.hawk.ang); ctx.font = '24px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('🦅', 0, 0); ctx.restore(); }
      drawSat(p);
    });
    for (const b of bullets) {
      if (!match(b.ownerId)) continue;
      const a = getFxAlpha(b.ownerId); if (a <= 0) continue;
      const sz = Math.round(20 * (b.sizeMul || 1));
      if (b.flame && b.maxLife) {
        const prog = clamp(1 - b.life / b.maxLife, 0, 1);
        ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = (1 - prog) * 0.85 * a;
        const g = ctx.createRadialGradient(b.x, b.y, b.r * 0.08, b.x, b.y, b.r);
        if (b.roasterEvo) { g.addColorStop(0, '#ffffff'); g.addColorStop(0.28, prog < 0.35 ? '#fef08a' : '#fb923c'); g.addColorStop(0.65, '#f43f5e'); g.addColorStop(1, 'rgba(136,19,55,0)'); }
        else { g.addColorStop(0, prog < 0.3 ? '#fef9c3' : '#fde047'); g.addColorStop(0.38, '#f97316'); g.addColorStop(0.75, '#dc2626'); g.addColorStop(1, 'rgba(127,29,29,0)'); }
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2); ctx.fill(); ctx.restore();
      } else if (b.emoji) {
        ctx.save(); ctx.globalAlpha = a;
        if (b.boomerang) { ctx.translate(b.x, b.y); ctx.rotate(gameTime * 16); ctx.font = `bold ${sz + 2}px sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(b.emoji, 0, 0); }
        else { ctx.font = `bold ${sz}px sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineWidth = 3; ctx.strokeStyle = '#0f172a'; ctx.strokeText(b.emoji, b.x, b.y); ctx.fillStyle = b.color || '#fef08a'; ctx.fillText(b.emoji, b.x, b.y); }
        ctx.restore();
      } else {
        ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = b.color; ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2); ctx.fill(); ctx.restore();
      }
    }
  }

  function render() {
    const cw = canvas.width, ch = canvas.height;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = '#07050c';
    ctx.fillRect(0, 0, cw, ch);

    ctx.save();
    ctx.translate(viewOffX, viewOffY);
    ctx.scale(viewScale, viewScale);
    if (screenShake > 0.2) ctx.translate(rand(-screenShake, screenShake), rand(-screenShake, screenShake));

    const me = getMe();
    // 논리 아레나 클리핑 & 배경
    ctx.beginPath(); ctx.rect(0, 0, WORLD_W, WORLD_H); ctx.clip();
    ctx.fillStyle = (me && me.feverTimer > 0) ? '#24132a' : '#171322';
    ctx.fillRect(0, 0, WORLD_W, WORLD_H);
    ctx.strokeStyle = (me && me.feverTimer > 0) ? 'rgba(250,204,21,0.09)' : 'rgba(255,255,255,0.035)';
    ctx.lineWidth = 1;
    for (let x = 0; x < WORLD_W; x += 64) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, WORLD_H); ctx.stroke(); }
    for (let y = 0; y < WORLD_H; y += 64) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(WORLD_W, y); ctx.stroke(); }

    // ===== LAYER 1: 바닥 흔적 + 아군 공격 이펙트 (반투명/끄기 옵션 적용) =====
    for (const tm of tireMarks) { ctx.save(); ctx.translate(tm.x, tm.y); ctx.rotate(tm.ang); ctx.globalAlpha = clamp(tm.life / tm.maxLife, 0, 1) * tm.alpha; ctx.fillStyle = '#09090b'; ctx.fillRect(-tm.len / 2, -3, tm.len, 6); ctx.restore(); }
    for (const sc of scorchMarks) { ctx.save(); ctx.globalAlpha = clamp(sc.life / sc.maxLife, 0, 1) * 0.45; const g = ctx.createRadialGradient(sc.x, sc.y, sc.r * 0.1, sc.x, sc.y, sc.r); g.addColorStop(0, sc.color); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(sc.x, sc.y, sc.r, 0, Math.PI * 2); ctx.fill(); ctx.restore(); }
    if (isMulti) renderPlayerAttackObjects(false);

    // ===== LAYER 2: 거점 · 적/보스 · 예고 장판 · 아군 본체 · 내 공격 이펙트 =====
    if (base) {
      base.x = WORLD_W / 2; base.y = WORLD_H / 2;
      ctx.save();
      if (playerOrder.some(id => hasArt('electric_fence', players[id]))) {
        ctx.strokeStyle = 'rgba(103, 232, 249, 0.55)'; ctx.lineWidth = 2.5; ctx.setLineDash([8, 6]);
        ctx.beginPath(); ctx.arc(base.x, base.y, base.r + 125, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
      }
      ctx.fillStyle = '#1e293b'; ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(base.x, base.y, base.r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.font = '32px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('🏠', base.x, base.y);
      for (let i = 0; i < base.turrets; i++) {
        const a = gameTime * 1.4 + (Math.PI * 2 * i) / base.turrets;
        ctx.fillStyle = '#0ea5e9'; ctx.beginPath(); ctx.arc(base.x + Math.cos(a) * (base.r + 22), base.y + Math.sin(a) * (base.r + 22), 9, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
    }
    for (const hz of hazardZones) {
      const prog = clamp(1 - hz.delay / Math.max(0.01, hz.maxDelay), 0, 1);
      ctx.save();
      ctx.fillStyle = 'rgba(239,68,68,0.16)'; ctx.strokeStyle = hz.color; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.arc(hz.x, hz.y, hz.r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = hz.color; ctx.globalAlpha = 0.28 + prog * 0.28;
      ctx.beginPath(); ctx.arc(hz.x, hz.y, hz.r * prog, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
    for (const pk of pickups) {
      const bobY = Math.sin(gameTime * 5 + pk.bob) * 4;
      ctx.save(); ctx.strokeStyle = pk.color; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(pk.x, pk.y + bobY, pk.r + 3, 0, Math.PI * 2); ctx.stroke();
      ctx.font = `${Math.round(pk.r * 1.45)}px sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(pk.emoji, pk.x, pk.y + bobY); ctx.restore();
    }
    renderPlayerAttackObjects(true);

    for (const e of enemies) {
      ctx.fillStyle = e.hitFlash > 0 ? '#ffffff' : e.color;
      ctx.beginPath(); ctx.arc(e.x, e.y, e.r, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = e.boss ? (e.bossType === 'affogato' ? '#67e8f9' : (e.bossType === 'darkroast' ? '#f97316' : '#fde047')) : (e.baseRusher ? '#f87171' : (e.elite ? '#e879f9' : '#0f172a'));
      ctx.lineWidth = (e.boss || e.elite || e.baseRusher) ? 3.5 : 2; ctx.stroke();
      ctx.font = `${Math.round(e.r * 1.15)}px sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(e.emoji, e.x, e.y);
      if (e.baseRusher) {
        ctx.font = 'bold 9.5px sans-serif'; ctx.fillStyle = '#fef08a'; ctx.strokeStyle = '#7f1d1d'; ctx.lineWidth = 2.5;
        ctx.strokeText('돌격', e.x, e.y - e.r - 12); ctx.fillText('돌격', e.x, e.y - e.r - 12);
      }
      if (!e.boss && e.hp < e.maxHp) { ctx.fillStyle = '#0f172a'; ctx.fillRect(e.x - 16, e.y - e.r - 9, 32, 4); ctx.fillStyle = '#ef4444'; ctx.fillRect(e.x - 16, e.y - e.r - 9, 32 * (e.hp / e.maxHp), 4); }
    }
    for (const af of afterimages) {
      const a = getFxAlpha(af.ownerId); if (a <= 0) continue;
      drawCharFace(af.x, af.y, af.r, af.faceId, af.ang, clamp(af.life / af.maxLife, 0, 1) * 0.42 * a, af.tint, null);
    }

    // 아군 캐릭터 먼저 렌더 (본인보다 아래 레이어)
playerOrder.forEach(pid => {
      if (pid === myId) return;
      const p = players[pid]; if (!p) return;
      const drawY = p.y - p.anim.jumpZ;
      const faceId = p.char.id === 'duo' ? (p.duoForm === 0 ? 'kim' : 'hwang') : p.char.id;
      ctx.save();
      ctx.strokeStyle = p.dead ? '#ef4444' : 'rgba(56,189,248,0.65)'; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.arc(p.x, drawY, 24 * 0.85, 0, Math.PI * 2); ctx.stroke();
      ctx.restore();
      if (p.dashMove && p.dashMove.type === 'bae_truck') renderMintTruck(p.x, drawY, p.dashMove.ang, 0.78);
      else drawCharFace(p.x, drawY, 21 * 0.85, faceId, null, p.dead ? 0.35 : 0.8, null, p);
      ctx.save();
      ctx.font = 'bold 11px sans-serif'; ctx.textAlign = 'center'; ctx.lineWidth = 3; ctx.strokeStyle = '#0f172a';
      const tag = p.dead ? `${p.name} (부활 ${p.reviveTimer.toFixed(0)}s)` : p.name;
      ctx.strokeText(tag, p.x, drawY - 30 * 0.85); ctx.fillStyle = p.dead ? '#fca5a5' : '#bae6fd'; ctx.fillText(tag, p.x, drawY - 30 * 0.85);
      if (!p.dead) { ctx.fillStyle = '#0f172a'; ctx.fillRect(p.x - 18 * 0.85, drawY + 24 * 0.85, 36 * 0.85, 4); ctx.fillStyle = '#38bdf8'; ctx.fillRect(p.x - 18 * 0.85, drawY + 24 * 0.85, 36 * 0.85 * clamp(p.hp / p.maxHp, 0, 1), 4); }
      ctx.restore();
    });

  // ===== LAYER 3: 내 캐릭터 (항상 선명하게, 발밑 흰색/금색 링 강조) =====
    if (me) {
      const drawY = me.y - me.anim.jumpZ;
      ctx.save();
      ctx.strokeStyle = me.feverTimer > 0 ? '#fde047' : 'rgba(255,255,255,0.88)';
      ctx.lineWidth = me.feverTimer > 0 ? 4 : 3;
      ctx.shadowColor = me.feverTimer > 0 ? '#facc15' : '#ffffff'; ctx.shadowBlur = 10;
      ctx.beginPath(); ctx.arc(me.x, drawY, (26 + (me.feverTimer > 0 ? Math.sin(gameTime * 14) * 2.5 : 0)) * 0.85, 0, Math.PI * 2); ctx.stroke();
      ctx.restore();
      const faceId = me.char.id === 'duo' ? (me.duoForm === 0 ? 'kim' : 'hwang') : me.char.id;
      if (me.dashMove && me.dashMove.type === 'bae_truck') renderMintTruck(me.x, drawY, me.dashMove.ang, 1.0);
      else drawCharFace(me.x, drawY, 22 * 0.85, faceId, null, me.dead ? 0.35 : 1.0, null, me);
      if (me.moonBarrierTimer > 0) { ctx.save(); ctx.strokeStyle = '#c084fc'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(me.x, drawY, me.r + 34, 0, Math.PI * 2); ctx.stroke(); ctx.restore(); }
      if (me.dead) {
        ctx.save(); ctx.font = 'bold 14px sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = '#fca5a5'; ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 3;
        ctx.strokeText(`부활 대기 ${me.reviveTimer.toFixed(1)}s`, me.x, drawY - 34 * 0.85); ctx.fillText(`부활 대기 ${me.reviveTimer.toFixed(1)}s`, me.x, drawY - 34 * 0.85); ctx.restore();
      }
    }

    // ===== LAYER 4: 적/보스 탄환 (고대비 외곽선) + 파티클 + 필터링된 대미지 텍스트 + 개인 시야 교란 =====
    for (const eb of eBullets) {
      ctx.save();
      ctx.fillStyle = '#0f172a'; ctx.beginPath(); ctx.arc(eb.x, eb.y, eb.r + 2.8, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = eb.color; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(eb.x, eb.y, eb.r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.restore();
    }
    for (const mf of muzzleFlashes) { const a = getFxAlpha(mf.ownerId); if (a <= 0) continue; ctx.save(); ctx.globalAlpha = a; ctx.translate(mf.x, mf.y); ctx.rotate(mf.ang); ctx.fillStyle = mf.color; ctx.beginPath(); ctx.arc(0, 0, mf.size * 0.45 * (mf.life / mf.maxLife), 0, Math.PI * 2); ctx.fill(); ctx.restore(); }
    for (const p of particles) { const a = getFxAlpha(p.ownerId); if (a <= 0) continue; ctx.save(); ctx.globalAlpha = Math.max(0, p.life / p.maxLife) * a; ctx.fillStyle = p.color; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill(); ctx.restore(); }
    for (const t of floatTexts) {
      const isMineText = !t.ownerId || t.ownerId === myId || !isMulti;
      let alpha = Math.max(0, t.life / t.maxLife);
      let sz = t.size;
      if (isMulti && t.isDmg && !isMineText) {
        if (dmgNumMode === 'mine') continue;
        if (dmgNumMode === 'dim_ally') { alpha *= 0.35; sz = Math.max(9, Math.round(t.size * 0.72)); }
      }
      ctx.globalAlpha = alpha;
      ctx.font = `900 ${sz}px sans-serif`; ctx.textAlign = 'center'; ctx.lineWidth = 3;
      ctx.strokeStyle = 'rgba(9,7,15,0.88)'; ctx.strokeText(t.txt, t.x, t.y);
      ctx.fillStyle = t.color; ctx.fillText(t.txt, t.x, t.y);
    }
    ctx.globalAlpha = 1;

    // 개인별 시야 교란 디버프 (본인이 맞았을 때 본인 화면에만!)
    if (me && me.blindTimer > 0 && state === 'play') {
      const g = ctx.createRadialGradient(me.x, me.y, 115, me.x, me.y, 290);
      g.addColorStop(0, 'rgba(0,0,0,0)');
      g.addColorStop(0.65, 'rgba(6,8,18,0.82)');
      g.addColorStop(1, 'rgba(4,4,10,0.96)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, WORLD_W, WORLD_H);
      ctx.save(); ctx.font = 'bold 16px sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = '#67e8f9'; ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 3;
      ctx.strokeText(`🌫️ 시야 교란 ${me.blindTimer.toFixed(1)}s`, WORLD_W / 2, 108); ctx.fillText(`🌫️ 시야 교란 ${me.blindTimer.toFixed(1)}s`, WORLD_W / 2, 108);
      ctx.restore();
    }

    // 논리 월드 테두리
    ctx.strokeStyle = 'rgba(251, 191, 36, 0.38)'; ctx.lineWidth = 3;
    ctx.strokeRect(1.5, 1.5, WORLD_W - 3, WORLD_H - 3);
    ctx.restore();

    if (screenFlash > 0.01) { ctx.save(); ctx.globalAlpha = screenFlash; ctx.fillStyle = screenFlashColor; ctx.fillRect(0, 0, cw, ch); ctx.restore(); }
  }

  /* UI 갱신 */
  function updateSkillLabels() {
    const me = getMe(); if (!me) return;
    const c = me.char;
    document.getElementById('hud-char').textContent = me.transcended ? `👑 ${c.name}` : c.name;
    document.getElementById('hud-tr-badge').style.display = me.transcended ? 'flex' : 'none';
    document.getElementById('skill-ico').textContent = c.skillIco;
    document.getElementById('skill-lbl').textContent = c.skillName;
    if (c.id === 'duo') {
      const isKim = me.duoForm === 0;
      document.getElementById('skill2-ico').textContent = isKim ? '⚔️' : '🍸';
      document.getElementById('skill2-lbl').textContent = isKim ? '한호전피스톤' : '칵테일 투척';
      document.getElementById('ult-ico').textContent = isKim ? '🧹' : '🍸';
      document.getElementById('ult-lbl').textContent = isKim ? '우주보다도 긴 그것' : '칵테일 폭풍 제조';
    } else {
      document.getElementById('skill2-ico').textContent = c.skill2Ico;
      document.getElementById('skill2-lbl').textContent = c.skill2Name;
      document.getElementById('ult-ico').textContent = c.ultIco;
      document.getElementById('ult-lbl').textContent = c.ultName;
    }
  }
  function renderArtifactsBar() {
    const bar = document.getElementById('artifacts-bar');
    const tip = document.getElementById('art-tooltip');
    bar.innerHTML = '';
    const me = getMe(); if (!me) return;
    me.artifacts.forEach(aid => {
      const a = ARTIFACTS.find(x => x.id === aid); if (!a) return;
      const d = document.createElement('div'); d.className = 'art-icon'; d.textContent = a.emoji;
      d.onmouseenter = (ev) => {
        tip.style.display = 'block';
        tip.innerHTML = `<b style="color:#fde047;">${a.emoji} ${a.name}</b><br>${a.desc}`;
        tip.style.left = Math.min(window.innerWidth - 250, ev.clientX + 12) + 'px';
        tip.style.top = ev.clientY + 12 + 'px';
      };
      d.onmouseleave = () => { tip.style.display = 'none'; };
      bar.appendChild(d);
    });
  }
  function updateHUD() {
    const me = getMe(); if (!me || !base) return;
    document.getElementById('hp-fill').style.width = `${clamp(me.hp / me.maxHp, 0, 1) * 100}%`;
    document.getElementById('hp-txt').textContent = `${Math.ceil(me.hp)}/${Math.ceil(me.maxHp)}`;
    document.getElementById('base-fill').style.width = `${clamp(base.hp / base.maxHp, 0, 1) * 100}%`;
    document.getElementById('base-txt').textContent = `${Math.ceil(base.hp)}/${Math.ceil(base.maxHp)}`;
    document.getElementById('hud-wave').textContent = `WAVE ${wave}`;
    document.getElementById('hud-enemies').textContent = `남은 적: ${spawnQueue + enemies.length}`;
    document.getElementById('hud-beans').textContent = Math.floor(me.beans);
    document.getElementById('hud-weapon').textContent = getWeaponDisplayName(me);
    const mpPill = document.getElementById('hud-mp-room');
    if (isMulti) { mpPill.style.display = 'flex'; mpPill.textContent = `👥 ${playerOrder.length}/${MAX_PLAYERS} (${net.roomCode})`; }
    else mpPill.style.display = 'none';

    const mutEl = document.getElementById('hud-mut');
    const ms = [];
    if (activeMutations.deathBullets) ms.push('유언');
    if (activeMutations.haste) ms.push('질주');
    if (activeMutations.blind) ms.push('교란');
    if (activeMutations.deathBlast) ms.push('폭발');
    if (ms.length > 0) { mutEl.style.display = 'flex'; mutEl.textContent = `⚠️ ${ms.join('·')}`; }
    else mutEl.style.display = 'none';

    const comboEl = document.getElementById('hud-combo');
    if (me.combo >= 5) { comboEl.style.display = 'flex'; comboEl.textContent = `🔥 ${me.combo} COMBO`; } else comboEl.style.display = 'none';
    const feverEl = document.getElementById('hud-fever');
    if (me.feverTimer > 0) { feverEl.style.display = 'flex'; feverEl.className = 'pill fever-on'; feverEl.textContent = `⚡ FEVER ${me.feverTimer.toFixed(1)}s`; }
    else { feverEl.style.display = 'none'; feverEl.className = 'pill'; }
    const boss = enemies.find(e => e.boss && !e.dead);
    const bossWrap = document.getElementById('boss-bar-wrap');
    if (boss) { bossWrap.classList.remove('hidden'); document.getElementById('boss-name').textContent = `${boss.emoji} ${boss.name} (${Math.ceil(boss.hp)}/${boss.maxHp})`; document.getElementById('boss-fill').style.width = `${clamp(boss.hp / boss.maxHp, 0, 1) * 100}%`; }
    else bossWrap.classList.add('hidden');
    document.getElementById('skill-btn').classList.toggle('cd', me.s1Cd > 0);
    document.getElementById('skill2-btn').classList.toggle('cd', me.s2Cd > 0);
    document.getElementById('ult-btn').classList.toggle('cd', me.ultCd > 0);
    document.getElementById('skill-btn').classList.toggle('active-toggle', me.char.id === 'yucheon' && (me.rapidTimer > 0 || me.rapidInfinite));
    document.getElementById('skill-cd-txt').textContent = me.s1Cd > 0 ? `${me.s1Cd.toFixed(1)}s` : 'SPACE';
    document.getElementById('skill2-cd-txt').textContent = me.s2Cd > 0 ? `${me.s2Cd.toFixed(1)}s` : 'E';
    document.getElementById('ult-cd-txt').textContent = me.ultCd > 0 ? `${me.ultCd.toFixed(1)}s` : 'Q';
  }

  /* 캐릭터 선택 & 로비 UI */
  function renderCharDetail(c) {
    const panel = document.getElementById('char-detail-panel'); if (!panel || !c) return;
    const hpPct = clamp((c.hp / 220) * 100, 20, 100), spdPct = clamp((c.speed / 310) * 100, 20, 100), dmgPct = clamp((c.damage / 32) * 100, 20, 100);
    panel.innerHTML = `
      <div class="detail-head">
        <div class="detail-portrait">${getCharPortraitSVG(c.id, 62)}</div>
        <div style="min-width:0;">
          <div style="font-size:21px;font-weight:900;color:#f8fafc;line-height:1.15;">${c.name}</div>
          <div style="font-size:12px;font-weight:800;color:#fbbf24;margin-top:3px;">${c.role}</div>
          <div style="font-size:11.5px;color:#cbd5e1;line-height:1.38;margin-top:5px;">${c.desc}</div>
        </div>
      </div>
      <div class="detail-stat-bars">
        <div class="dstat-row"><span class="dstat-lbl">❤️ 체력</span><div class="dstat-bg"><div class="dstat-fill" style="width:${hpPct}%;background:linear-gradient(90deg,#ef4444,#f87171);"></div></div><span class="dstat-val">${c.hp}</span></div>
        <div class="dstat-row"><span class="dstat-lbl">👟 이속</span><div class="dstat-bg"><div class="dstat-fill" style="width:${spdPct}%;background:linear-gradient(90deg,#38bdf8,#7dd3fc);"></div></div><span class="dstat-val">${c.speed}</span></div>
        <div class="dstat-row"><span class="dstat-lbl">⚔️ 공격</span><div class="dstat-bg"><div class="dstat-fill" style="width:${dmgPct}%;background:linear-gradient(90deg,#f59e0b,#fde047);"></div></div><span class="dstat-val">${c.damage}</span></div>
      </div>
      <div class="detail-skills">
        <div class="dskill-box"><b>특성 · ${c.traitName}</b> — ${c.traitDesc}</div>
        <div class="dskill-box"><b>${c.skillIco} 1스킬 (SPACE) · ${c.skillName}</b> — ${c.skillDesc}</div>
        <div class="dskill-box"><b>${c.skill2Ico} 2스킬 (E) · ${c.skill2Name}</b> — ${c.skill2Desc}</div>
        <div class="dskill-box"><b>${c.ultIco} 궁극기 (Q) · ${c.ultName}</b> — ${c.ultDesc}</div>
        <div class="dskill-box tr"><b>👑 초월 · ${c.trName}</b> — ${c.trDesc}</div>
      </div>`;
  }
  function updateLobbyBestRecord() {
    const txt = bestWave > 0 ? `🏆 최고 도달 웨이브: WAVE ${bestWave} · 환생: ${prestige}회` : '';
    const el1 = document.getElementById('best-record-lobby'), el2 = document.getElementById('best-record-start');
    if (el1) el1.textContent = txt;
    if (el2) el2.textContent = txt;
  }
  function buildStartScreen() {
    if (!selectedChar) selectedChar = CHARS[0];
    updateLobbyBestRecord();
    const diffRow = document.getElementById('diff-row'); diffRow.innerHTML = '';
    DIFFS.forEach(d => {
      const btn = document.createElement('button');
      btn.className = `diff-btn ${d.cls} ${selectedDiff.id === d.id ? 'active' : ''}`;
      btn.innerHTML = `${d.name}<small>${d.desc}</small>`;
      btn.onclick = () => {
        if (isMulti && !isHost) return;
        selectedDiff = d; buildStartScreen();
        if (isMulti && isHost) broadcastLobbyState();
      };
      diffRow.appendChild(btn);
    });
    const grid = document.getElementById('char-grid'); grid.innerHTML = '';
    CHARS.forEach(c => {
      const card = document.createElement('div');
      card.className = `roster-card ${selectedChar.id === c.id ? 'selected' : ''}`;
      card.innerHTML = `<div style="flex-shrink:0;">${getCharPortraitSVG(c.id, 44)}</div><div style="min-width:0;"><div class="roster-name">${c.name}</div><div class="roster-role">${c.role.split('·')[0].trim()}</div></div>`;
      card.onclick = () => {
        selectedChar = c;
        grid.querySelectorAll('.roster-card').forEach(el => el.classList.remove('selected'));
        card.classList.add('selected');
        renderCharDetail(c);
        if (isMulti) {
          if (isHost) {
            const m = net.lobbyMembers.find(x => x.id === myId);
            if (m) m.charId = c.id;
            broadcastLobbyState();
          } else {
            netSendToHost({ t: 'char', charId: c.id });
          }
        }
      };
      grid.appendChild(card);
    });
    renderCharDetail(selectedChar);
    renderLobbyRoster();
  }
  function showLobby() {
    state = 'lobby';
    cleanupPeer();
    updateLobbyBestRecord();
    ['multi-overlay', 'start-overlay', 'tutorial-overlay', 'settings-overlay', 'gameover-overlay', 'victory-overlay', 'hud', 'action-bar', 'shop-overlay', 'art-choice-overlay', 'pause-overlay'].forEach(id => document.getElementById(id).classList.add('hidden'));
    document.getElementById('lobby-overlay').classList.remove('hidden');
  }
  function openSelectScreen() {
    state = 'start';
    buildStartScreen();
    document.getElementById('lobby-overlay').classList.add('hidden');
    document.getElementById('multi-overlay').classList.add('hidden');
    document.getElementById('start-overlay').classList.remove('hidden');
  }

  function cycleAllyFxMode() {
    allyFxMode = allyFxMode === 'dim' ? 'off' : (allyFxMode === 'off' ? 'normal' : 'dim');
    updateSettingsUI();
  }
  function cycleDmgNumMode() {
    dmgNumMode = dmgNumMode === 'mine' ? 'dim_ally' : (dmgNumMode === 'dim_ally' ? 'all' : 'mine');
    updateSettingsUI();
  }
  function updateSettingsUI() {
    const aimBtn = document.getElementById('set-aim-btn');
    if (aimBtn) aimBtn.textContent = autoAim ? '자동 조준' : '마우스 조준';
    const fxLabel = allyFxMode === 'dim' ? '흐리게 (30%)' : (allyFxMode === 'off' ? '끄기 (숨김)' : '보통 (100%)');
    const fxBtn = document.getElementById('set-allyfx-btn');
    if (fxBtn) fxBtn.textContent = fxLabel;
    const pFxBtn = document.getElementById('pause-allyfx-btn');
    if (pFxBtn) pFxBtn.textContent = `👥 아군 이펙트: ${fxLabel.split(' ')[0]}`;
    const dmLabel = dmgNumMode === 'mine' ? '내 피해만' : (dmgNumMode === 'dim_ally' ? '아군 흐리게' : '모두 표시');
    const dmBtn = document.getElementById('set-dmgnum-btn');
    if (dmBtn) dmBtn.textContent = dmLabel;
    const pDmBtn = document.getElementById('pause-dmgnum-btn');
    if (pDmBtn) pDmBtn.textContent = `🔢 대미지 숫자: ${dmLabel}`;
    const sfxBtn = document.getElementById('set-sfx-btn');
    if (sfxBtn) {
      sfxBtn.textContent = sfxEnabled ? 'ON' : 'OFF';
      sfxBtn.className = `btn ${sfxEnabled ? 'btn-green' : ''}`;
      sfxBtn.style.background = sfxEnabled ? '' : '#334155'; sfxBtn.style.color = sfxEnabled ? '' : '#cbd5e1';
    }
    [['set-s1-btn', 's1'], ['set-s2-btn', 's2'], ['set-ult-btn', 'ult']].forEach(([id, k]) => {
      const b = document.getElementById(id); if (!b) return;
      b.textContent = autoSkill[k] ? 'ON' : 'OFF';
      b.style.background = autoSkill[k] ? '#059669' : '#334155';
      b.style.color = autoSkill[k] ? '#ecfdf5' : '#cbd5e1';
    });
  }

  /* 개인별 아티팩트 3택 화면 (선택창당 1회 3칸 전체 리롤) */
  let localArtIsStart = false;
  function renderArtChoiceCards(p, excludePrev = false) {
    const grid = document.getElementById('art-choice-grid'); grid.innerHTML = '';
    let pool = [...p.artChoicePool];
    if (excludePrev && p.artLastShownIds.length > 0 && pool.length > 3) {
      const filtered = pool.filter(a => !p.artLastShownIds.includes(a.id));
      if (filtered.length >= 3) pool = filtered;
    }
    const picks = pool.sort(() => Math.random() - 0.5).slice(0, 3);
    p.artLastShownIds = picks.map(a => a.id);

    picks.forEach(a => {
      const pairW = WEAPONS.find(w => w.art === a.id);
      const owned = pairW && p.ownedWeapons.includes(pairW.id);
      const card = document.createElement('div');
      card.className = 'char-card';
      card.style.borderColor = owned ? '#e879f9' : '#c084fc';
      card.innerHTML = `
        <div class="char-card-head">
          <div style="font-size:34px;">${a.emoji}</div>
          <div>
            <div class="char-name">${a.name}</div>
            <div class="char-role" style="color:${owned ? '#f0abfc' : '#94a3b8'};">${pairW ? (owned ? `✨ 즉시 진화: ${pairW.evoName}!` : `짝 무기: ${pairW.name}`) : '패시브 아티팩트'}</div>
          </div>
        </div>
        <div class="char-desc">${a.desc}</div>`;
      card.onclick = () => {
        AudioSys.buy();
        document.getElementById('art-choice-overlay').classList.add('hidden');
        if (isMulti && !isHost) {
          p.artPending = false;
          netSendToHost({ t: 'rpc', op: 'pick_art', payload: { id: a.id, isStart: localArtIsStart } });
          return;
        }
        grantArtifact(p, a.id);
        p.artPending = false; p.artRerollUsed = false;
        if (localArtIsStart) {
          if (!isMulti || playerOrder.every(id => !players[id] || !players[id].artPending)) {
            startWave(false);
          } else {
            openShop(0);
          }
        } else {
          openShop(0);
        }
        if (isMulti && isHost) sendHostSnapshot(true);
      };
      grid.appendChild(card);
    });
    const rerollBtn = document.getElementById('art-reroll-btn');
    const rerollHint = document.getElementById('art-reroll-hint');
    if (p.artRerollUsed) {
      rerollBtn.textContent = '🎲 리롤 사용 완료 (0회 남음)';
      rerollBtn.disabled = true;
      rerollHint.textContent = '이 선택창에서는 더 이상 리롤할 수 없습니다';
    } else {
      rerollBtn.textContent = '🎲 3칸 리롤 (1회 남음)';
      rerollBtn.disabled = p.artChoicePool.length <= 3;
      rerollHint.textContent = '세 칸 모두 새로 굴려집니다 (선택창당 1회)';
    }
  }
  function openArtChoice(p, available, isStart = false, fromShop = false) {
    if (!p) return;
    localArtIsStart = isStart;
    p.artPending = true; p.artChoiceFromShop = fromShop;
    p.artChoicePool = [...available]; p.artRerollUsed = false; p.artLastShownIds = [];
    if (!isMulti) state = 'art';
    const overlay = document.getElementById('art-choice-overlay');
    const titleEl = overlay.querySelector('.title');
    if (titleEl) titleEl.textContent = fromShop ? '🎰 아티팩트 상자 개봉!' : (isStart ? '🎁 시작 아티팩트 선택!' : '🏺 보스 아티팩트 선택!');
    renderArtChoiceCards(p, false);
    overlay.classList.remove('hidden');
  }

  /* 정비 상점 UI (개인별 독립 상점 & 준비 완료 동기화) */
  function openShop(clearBonus = 0) {
    state = 'shop';
    document.getElementById('shop-title').textContent = `WAVE ${wave} 클리어! 정비 상점${clearBonus > 0 ? ` (+${clearBonus}☕)` : ''}`;
    document.getElementById('shop-overlay').classList.remove('hidden');
    renderShop();
  }
  function renderShopReadyBar() {
    const footer = document.getElementById('shop-ready-footer');
    const roster = document.getElementById('shop-mp-roster');
    const rBtn = document.getElementById('shop-ready-btn');
    const nextBtn = document.getElementById('next-wave-btn');
    const dblBtn = document.getElementById('double-wave-btn');
    const me = getMe();
    if (!isMulti || !me) {
      footer.classList.add('hidden');
      nextBtn.classList.remove('hidden');
      dblBtn.textContent = '⏩ 2연속 웨이브 (보상 1.3배)';
      return;
    }
    footer.classList.remove('hidden');
    nextBtn.classList.add('hidden');
    dblBtn.textContent = me.wantDoubleWave ? '⏩ 2연속 요청됨' : '⏩ 2연속 웨이브 요청';
    roster.innerHTML = playerOrder.map(id => {
      const p = players[id]; if (!p) return '';
      const stTxt = p.artPending ? '🏺 아티팩트' : (p.ready ? '✅ 준비' : '🛒 정비 중');
      return `<div class="mp-chip ${id === myId ? 'me' : ''} ${p.ready ? 'ready' : ''}">${p.name}: ${stTxt}</div>`;
    }).join('');
    rBtn.textContent = me.ready ? '⏳ 준비 취소' : '✅ 준비 완료';
    rBtn.className = `btn ${me.ready ? 'btn-red' : 'btn-green'}`;
  }
function renderStatsSummary(targetId) {
    const el = document.getElementById(targetId);
    const p = getMe(); if (!el || !p || !base) return;
    const stats = [
      `⚔️ 공격력: <b>${Math.round(getEffectiveDamageBase(p))}</b>`,
      `⚡ 연사: <b>${getEffectiveAttackRate(p).toFixed(2)}/s</b>`,
      `🛡️ 방어력: <b>${Math.round(getEffectiveDefense(p) * 100)}%</b>`,
      `💚 재생: <b>${getEffectiveHpRegen(p).toFixed(1)}/s</b>`,
      `🩸 흡혈: <b>${Math.round(getEffectiveLifesteal(p) * 100)}%</b>`,
      `🎯 치명: <b>${Math.round(getEffectiveCritChance(p) * 100)}%</b> (${getEffectiveCritDmg(p).toFixed(2)}x)`,
      `⏳ 쿨감: <b>${Math.round((1 - getSkillCooldownMult(p)) * 100)}%</b>`,
      `🌀 범위: <b>${Math.round(getSkillRangeMult(p) * 100)}%</b>`,
      `🏠 거점: <b>${Math.ceil(base.hp)}/${base.maxHp}</b> (+${getEffectiveBaseRegen().toFixed(1)}/s)`,
      `👟 이속: <b>${Math.round(getEffectiveSpeed(p))}</b>`,
      `☕ 원두: <b>${getBeanMul(p).toFixed(2)}x</b>`
    ];

    if (p.traitOwned) {
      if (p.char.id === 'yucheon') {
        const atkBonus = (getEffectiveAttackRate(p) * 4.5).toFixed(1);
        stats.push(`🔥 개야매 사수: <b>공격력 +${atkBonus}%</b>`);
      } else if (p.char.id === 'kimi') {
        const spd = getEffectiveSpeed(p);
        const cdBonus = Math.round((1 - clamp(1 - Math.max(0, (spd - 220) / 1000), 0.55, 1)) * 100);
        const dmgBonus = Math.round((spd / 520) * 100);
        stats.push(`🏎️ 패스티스트 랩: <b>쿨감 -${cdBonus}% · 스킬피해 +${dmgBonus}%</b>`);
      } else if (p.char.id === 'an') {
        const dmgBonus = Math.round((p.maxHp / 420) * 100);
        const rangeBonus = Math.round(Math.min(0.9, p.maxHp / 600) * 100);
        stats.push(`💡 조명 전력 공급: <b>스킬피해 +${dmgBonus}% · 범위 +${rangeBonus}%</b>`);
      } else if (p.char.id === 'duo') {
        if (p.duoForm === 0) {
          const rangeBonus = Math.round(Math.min(1.1, getEffectiveDamageBase(p) / 130) * 100);
          stats.push(`👨‍🏫 레전드 교수진(김기원): <b>사거리 +${rangeBonus}%</b>`);
        } else {
          const rangeBonus = Math.round(Math.min(1.0, p.maxHp / 450) * 100);
          stats.push(`👨‍🏫 레전드 교수진(황영만): <b>범위 +${rangeBonus}%</b>`);
        }
      } else if (p.char.id === 'suhee') {
        const basePoison = Math.round(getEffectiveCritDmg(p) * 6);
        stats.push(`🏹 표독한 사냥꾼: <b>독 기본 ${basePoison} + 적 최대HP 4.5%(보스 1.2%)</b>`);
      }
    }

    el.innerHTML = targetId === 'shop-stats-summary' ? stats.map(s => `<span>${s}</span>`).join(' · ') : stats.map(s => `<div>${s}</div>`).join('');
  }
  function sendOrExecRpc(op, payload = {}) {
    const me = getMe(); if (!me) return;
    if (isMulti && !isHost) {
      netSendToHost({ t: 'rpc', op, payload });
      AudioSys.buy();
    } else {
      handlePlayerRpc(me, op, payload);
      AudioSys.buy();
    }
  }
  function renderShop() {
    const p = getMe(); if (!p || !base) return;
    document.getElementById('shop-beans').textContent = Math.floor(p.beans);
    renderStatsSummary('shop-stats-summary');
    renderShopReadyBar();

    const boxBtn = document.getElementById('shop-art-box-btn');
    const availArts = ARTIFACTS.filter(a => !p.artifacts.includes(a.id));
    const boxCost = getArtBoxCost(p);
    if (boxBtn) {
      boxBtn.textContent = availArts.length > 0 ? `🎰 아티팩트 상자 (${boxCost}☕)` : '🎰 아티팩트 모두 보유';
      boxBtn.disabled = availArts.length === 0 || p.beans < boxCost;
    }

    const filterRow = document.getElementById('shop-weapon-filters');
    if (shopTab === 'weapons') filterRow.classList.remove('hidden'); else filterRow.classList.add('hidden');
    const list = document.getElementById('shop-list'); list.innerHTML = '';

    const makeCard = (cls, title, rightTxt, desc, extraHtml, btnTxt, btnCls, disabled, onClick) => {
      const card = document.createElement('div'); card.className = `shop-item ${cls}`;
      card.innerHTML = `<div><div class="item-title"><span>${title}</span><span style="color:#fde047;">${rightTxt}</span></div><div class="item-desc">${desc}</div>${extraHtml || ''}</div>`;
      if (btnTxt !== null) {
        const b = document.createElement('button');
        b.className = `btn ${btnCls}`; b.textContent = btnTxt; b.disabled = disabled; b.onclick = onClick;
        card.appendChild(b);
      }
      list.appendChild(card);
    };
    const chipsHtml = (chips) => (!chips || chips.length === 0) ? '' : `<div class="stat-chips">${chips.map(c => `<span class="stat-chip ${c.cls || ''}">${c.txt}</span>`).join('')}</div>`;

    if (shopTab === 'weapons') {
      let renderedCount = 0;
      if (p.char.noWeapon) {
        const equippedCnt = p.kimiParts.length, slotFull = equippedCnt >= MAX_KIMI_PARTS;
        KIMI_PARTS.forEach(pt => {
          const owned = p.ownedKimiParts.includes(pt.id), equipped = p.kimiParts.includes(pt.id);
          if (weaponFilter === 'owned' && !owned) return;
          if (weaponFilter === 'unowned' && owned) return;
          renderedCount++;
          const btnTxt = equipped ? '장착 해제' : (owned ? (slotFull ? `슬롯 가득 (${equippedCnt}/${MAX_KIMI_PARTS})` : '장착하기') : `구매 및 장착 (${pt.cost}☕)`);
          makeCard(equipped ? 'equipped' : '', `${pt.emoji} ${pt.name}`, equipped ? '장착 중' : (owned ? '보유 중' : `${pt.cost}☕`), pt.desc, `${chipsHtml((pt.tags || []).map(t => ({ cls: 'fx', txt: t })))}<div class="item-sub">🏎️ F1 파츠 슬롯: ${equippedCnt}/${MAX_KIMI_PARTS}</div>`, btnTxt, equipped ? 'btn-blue' : (owned ? 'btn-green' : 'btn-gold'), equipped ? false : (owned ? slotFull : p.beans < pt.cost), () => sendOrExecRpc('buy_kimi_part', { id: pt.id }));
        });
      } else {
        WEAPONS.forEach(w => {
          const owned = p.ownedWeapons.includes(w.id);
          if (weaponFilter === 'owned' && !owned) return;
          if (weaponFilter === 'unowned' && owned) return;
          renderedCount++;
          const equipped = p.weapon.id === w.id, evo = owned && isWeaponEvolved(w, p);
          const pairArt = w.art ? ARTIFACTS.find(a => a.id === w.art) : null;
          let title = `${w.emoji} ${w.name}`, desc = w.desc || '', extra = '';
          if (w.id === 'base') {
            const bw = BASE_WEAPON_DEF[p.char.id] || BASE_WEAPON_DEF.yucheon;
            title = p.transcended ? `${bw.evoEmoji} ${bw.evoName}` : `${bw.emoji} ${bw.name}`;
            desc = p.transcended ? bw.evoDesc : bw.desc;
            extra = chipsHtml(getWeaponStatChips(bw, p.transcended)) + `<div class="evo-preview ${p.transcended ? 'ready' : ''}">${p.transcended ? '👑 초월 진화 완료!' : `🔒 초월 진화 → <b>${bw.evoEmoji} ${bw.evoName}</b>: ${bw.evoDesc}`}</div>`;
          } else {
            const chips = getWeaponStatChips(w, evo);
            if (pairArt) {
              const hasPair = hasArt(pairArt.id, p);
              if (evo) { title = `👑 ${w.evoName}`; desc = w.evoDesc; }
              extra = chipsHtml(chips) + `<div class="evo-preview ${hasPair ? 'ready' : ''}">${hasPair ? '👑 아티팩트 진화 활성!' : `🔒 진화 조건: ${pairArt.emoji} <b>${pairArt.name}</b>`} → <b>${w.evoName}</b><br>${w.evoDesc}</div>`;
            } else extra = chipsHtml(chips);
          }
          makeCard(evo ? 'evolved' : (equipped ? 'equipped' : ''), title, owned ? (equipped ? '장착 중' : '보유 중') : `${w.cost}☕`, desc, extra, equipped ? '장착 중' : (owned ? '장착하기' : `구매 (${w.cost}☕)`), equipped ? 'btn-green' : (owned ? 'btn-blue' : 'btn-gold'), equipped || (!owned && p.beans < w.cost), () => sendOrExecRpc('buy_weapon', { id: w.id }));
        });
      }
      if (renderedCount === 0) makeCard('full-row', '검색 결과 없음', '', '선택한 필터 조건에 해당하는 무기/파츠가 아직 없습니다.', '', null, '', true, () => {});
    } else if (shopTab === 'upgrades') {
      STAT_UPGRADES.forEach(u => {
        const lv = p.upgrades[u.k] || 0, maxed = lv >= MAX_STAT_LV, cost = u.base + lv * u.step;
        makeCard(maxed ? 'maxed' : '', `${u.emoji} ${u.name}`, `Lv.${lv}/${MAX_STAT_LV}`, u.desc, maxed ? `<div class="item-sub" style="color:#6ee7b7;">✅ 초월 조건 달성</div>` : '', maxed ? 'MAX' : `강화 (${cost}☕)`, maxed ? 'btn-green' : 'btn-gold', maxed || p.beans < cost, () => sendOrExecRpc('buy_stat', { k: u.k }));
      });
    } else if (shopTab === 'character') {
      const c = p.char, traitCost = 140;
let traitEffectHtml = '';
      if (p.char.id === 'yucheon') {
        const atkBonus = (getEffectiveAttackRate(p) * 4.5).toFixed(1);
        traitEffectHtml = `<div class="item-sub" style="color:#fde047;">🔥 ${p.traitOwned ? '현재 효과' : '구매 시 효과'}: 공격력 +${atkBonus}%</div>`;
      } else if (p.char.id === 'kimi') {
        const spd = getEffectiveSpeed(p);
        const cdBonus = Math.round((1 - clamp(1 - Math.max(0, (spd - 220) / 1000), 0.55, 1)) * 100);
        const dmgBonus = Math.round((spd / 520) * 100);
        traitEffectHtml = `<div class="item-sub" style="color:#fde047;">🏎️ ${p.traitOwned ? '현재 효과' : '구매 시 효과'}: 쿨감 -${cdBonus}% · 스킬피해 +${dmgBonus}%</div>`;
      } else if (p.char.id === 'an') {
        const dmgBonus = Math.round((p.maxHp / 420) * 100);
        const rangeBonus = Math.round(Math.min(0.9, p.maxHp / 600) * 100);
        traitEffectHtml = `<div class="item-sub" style="color:#fde047;">💡 ${p.traitOwned ? '현재 효과' : '구매 시 효과'}: 스킬피해 +${dmgBonus}% · 범위 +${rangeBonus}%</div>`;
      } else if (p.char.id === 'duo') {
        const kRange = Math.round(Math.min(1.1, getEffectiveDamageBase(p) / 130) * 100);
        const hRange = Math.round(Math.min(1.0, p.maxHp / 450) * 100);
        traitEffectHtml = `<div class="item-sub" style="color:#fde047;">👨‍🏫 ${p.traitOwned ? '현재 효과' : '구매 시 효과'}: 김기원 사거리 +${kRange}% · 황영만 범위 +${hRange}%</div>`;
      } else if (p.char.id === 'suhee') {
        const basePoison = Math.round(getEffectiveCritDmg(p) * 6);
        traitEffectHtml = `<div class="item-sub" style="color:#fde047;">🏹 ${p.traitOwned ? '현재 효과' : '구매 시 효과'}: 독 기본 ${basePoison} + 적 최대HP 4.5%(보스 1.2%)</div>`;
      }
      const traitSubHtml = traitEffectHtml + (p.traitOwned ? `<div class="item-sub" style="color:#6ee7b7;">✅ 초월 조건 달성</div>` : `<div class="item-sub">초월 해금 필수 항목</div>`);
      makeCard(`trait ${p.traitOwned ? 'maxed' : ''}`, `🌟 고유 특성: ${c.traitName}`, p.traitOwned ? '활성화됨' : `${traitCost}☕`, c.traitDesc, traitSubHtml, p.traitOwned ? '활성화 완료' : `특성 해금 (${traitCost}☕)`, p.traitOwned ? 'btn-green' : 'btn-blue', p.traitOwned || p.beans < traitCost, () => sendOrExecRpc('buy_trait'));
      const skList = [
        { k: 's1Lv', name: `1스킬: ${c.skillName}`, ico: c.skillIco, desc: c.skillDesc, awKey: 'aw1', awDesc: c.aw1Desc },
        { k: 's2Lv', name: `2스킬: ${c.skill2Name}`, ico: c.skill2Ico, desc: c.skill2Desc, awKey: 'aw2', awDesc: c.aw2Desc },
        { k: 'ultLv', name: `궁극기: ${c.ultName}`, ico: c.ultIco, desc: c.ultDesc, awKey: 'awUlt', awDesc: c.awUltDesc }
      ];
      skList.forEach(s => { const lv = p[s.k], maxed = lv >= MAX_SKILL_LV, cost = 90 + (lv - 1) * 75; makeCard(maxed ? 'maxed' : '', `${s.ico} ${s.name}`, `Lv.${lv}/${MAX_SKILL_LV}`, s.desc, '', maxed ? 'MAX' : `강화 (${cost}☕)`, 'btn-gold', maxed || p.beans < cost, () => sendOrExecRpc('buy_skill', { k: s.k })); });
      skList.forEach(s => { const owned = p[s.awKey], cost = s.awKey === 'awUlt' ? 320 : 220; makeCard('awaken', `✨ 각성: ${s.name}`, owned ? '각성 완료' : `${cost}☕`, s.awDesc, '', owned ? '각성됨' : `각성 (${cost}☕)`, 'btn-purple', owned || p.beans < cost, () => sendOrExecRpc('buy_awaken', { k: s.awKey })); });
      const st = getTranscendStatus(p);
      const card = document.createElement('div'); card.className = 'shop-item transcend full-row';
      card.innerHTML = `<div><div class="item-title"><span>👑 초월: ${c.trName}</span><span style="color:#fde047;">${p.transcended ? '초월 완료!' : '1200☕'}</span></div><div class="item-desc">${c.trDesc}</div><div class="tr-checklist"><span class="tr-badge ${st.traitOk ? 'ok' : 'no'}">특성 ${st.traitOk ? '1/1' : '0/1'}</span><span class="tr-badge ${st.statSum >= st.statMax ? 'ok' : 'no'}">능력치 ${st.statSum}/${st.statMax}</span><span class="tr-badge ${st.skillSum >= st.skillMax ? 'ok' : 'no'}">스킬 강화 ${st.skillSum}/${st.skillMax}</span><span class="tr-badge ${st.awSum >= st.awMax ? 'ok' : 'no'}">각성 ${st.awSum}/${st.awMax}</span></div></div>`;
      const b = document.createElement('button'); b.className = 'btn btn-gold'; b.textContent = p.transcended ? '초월 달성!' : (st.ok ? '초월 해금 (1200☕)' : '조건 미달성'); b.disabled = p.transcended || !st.ok || p.beans < 1200;
      b.onclick = () => sendOrExecRpc('buy_transcend');
      card.appendChild(b); list.appendChild(card);
    } else if (shopTab === 'defense') {
      makeCard('', '🏠 거점 수리 (+160 HP)', '60☕', `현재 거점 체력: ${Math.ceil(base.hp)}/${base.maxHp}`, '', '수리 (60☕)', 'btn-blue', p.beans < 60 || base.hp >= base.maxHp, () => sendOrExecRpc('buy_def', { kind: 'repair' }));
      makeCard('', '❤️ 플레이어 응급 치료 (전량)', '50☕', `현재 체력: ${Math.ceil(p.hp)}/${Math.ceil(p.maxHp)}`, '', '치료 (50☕)', 'btn-green', p.beans < 50 || p.hp >= p.maxHp, () => sendOrExecRpc('buy_def', { kind: 'heal' }));
      makeCard('', '🛡️ 거점 보강 (최대 HP +150)', '140☕', '거점의 최대 내구도를 늘리고 즉시 150 회복합니다.', '', '보강 (140☕)', 'btn-gold', p.beans < 140, () => sendOrExecRpc('buy_def', { kind: 'fortify' }));
      const turretCost = 160 + base.turrets * 140, tMax = base.turrets >= 8;
      makeCard(tMax ? 'maxed' : '', '🛰️ 자동 방어 터렛 증설', `보유: ${base.turrets}/8`, '거점 주위를 회전하며 적에게 자동 사격합니다.', '', tMax ? 'MAX' : `설치 (${turretCost}☕)`, 'btn-purple', tMax || p.beans < turretCost, () => sendOrExecRpc('buy_def', { kind: 'turret' }));
    } else if (shopTab === 'transcend') {
      [
        { k: 'dmg', name: '🔥 무한 공격력 오버클럭', desc: '공격력 +12% (무한 중첩)', base: 180, step: 90 },
        { k: 'rate', name: '⚡ 무한 연사 오버클럭', desc: '공격 속도 +10% (무한 중첩)', base: 200, step: 100 },
        { k: 'crit', name: '🎯 무한 치명피해 오버클럭', desc: '치명타 피해 +0.15x (무한 중첩)', base: 200, step: 110 },
        { k: 'turret', name: '🛰️ 무한 터렛 오버클럭', desc: '거점 터렛 화력/공속 강화 (무한 중첩)', base: 190, step: 95 }
      ].forEach(o => {
        const lv = p.overclock[o.k], cost = o.base + lv * o.step;
        makeCard('transcend', o.name, `Lv.${lv}`, o.desc, p.transcended ? '<div class="item-sub">오버클럭 활성화</div>' : '<div class="item-sub">초월 이후 추천!</div>', `강화 (${cost}☕)`, 'btn-gold', p.beans < cost, () => sendOrExecRpc('buy_overclock', { k: o.k }));
      });
    }
  }

  function toggleAimMode() {
    autoAim = !autoAim;
    document.getElementById('aim-mode-btn').textContent = autoAim ? '🎯 자동 조준 (Tab)' : '🖱️ 마우스 조준 (Tab)';
    document.getElementById('pause-aim-btn').textContent = autoAim ? '🎯 현재: 자동 조준' : '🖱️ 현재: 마우스 조준';
  }
  function updateAutoSkillBtns() {
    [['auto-s1-btn', 's1', '1스킬(SPACE)'], ['auto-s2-btn', 's2', '2스킬(E)'], ['auto-ult-btn', 'ult', '궁극기(Q)']].forEach(([id, k, lbl]) => {
      const btn = document.getElementById(id), on = autoSkill[k];
      btn.textContent = `${lbl} 자동: ${on ? 'ON' : 'OFF'}`;
      btn.style.background = on ? '#059669' : '#334155'; btn.style.color = on ? '#ecfdf5' : '#cbd5e1';
    });
  }
  function togglePause() {
    if (isMulti) {
      // 멀티에서는 전투를 멈추지 않고 설정 패널만 토글
      const ov = document.getElementById('pause-overlay');
      const open = ov.classList.contains('hidden');
      if (open) { renderStatsSummary('pause-stats'); updateAutoSkillBtns(); updateSettingsUI(); ov.classList.remove('hidden'); }
      else ov.classList.add('hidden');
      return;
    }
    if (state === 'play') { state = 'pause'; renderStatsSummary('pause-stats'); updateAutoSkillBtns(); updateSettingsUI(); document.getElementById('pause-overlay').classList.remove('hidden'); }
    else if (state === 'pause') { state = 'play'; document.getElementById('pause-overlay').classList.add('hidden'); lastTime = performance.now(); }
  }

  /* 이벤트 바인딩 (중복 없음) */
  document.getElementById('skill-btn').onclick = () => useSkill1(getMe());
  document.getElementById('skill2-btn').onclick = () => useSkill2(getMe());
  document.getElementById('ult-btn').onclick = () => triggerUlt(getMe());
  document.getElementById('aim-mode-btn').onclick = toggleAimMode;
  document.getElementById('pause-aim-btn').onclick = toggleAimMode;
  document.getElementById('pause-btn').onclick = togglePause;
  document.getElementById('resume-btn').onclick = togglePause;
  document.getElementById('pause-allyfx-btn').onclick = cycleAllyFxMode;
  document.getElementById('pause-dmgnum-btn').onclick = cycleDmgNumMode;
  document.getElementById('auto-s1-btn').onclick = () => { autoSkill.s1 = !autoSkill.s1; updateAutoSkillBtns(); };
  document.getElementById('auto-s2-btn').onclick = () => { autoSkill.s2 = !autoSkill.s2; updateAutoSkillBtns(); };
  document.getElementById('auto-ult-btn').onclick = () => { autoSkill.ult = !autoSkill.ult; updateAutoSkillBtns(); };

  document.getElementById('art-reroll-btn').onclick = () => {
    const p = getMe();
    if (!p || p.artRerollUsed || p.artChoicePool.length <= 3) return;
    p.artRerollUsed = true; AudioSys.qr();
    renderArtChoiceCards(p, true);
  };
  document.getElementById('shop-art-box-btn').onclick = () => {
    const p = getMe(); if (!p) return;
    const avail = ARTIFACTS.filter(a => !p.artifacts.includes(a.id));
    const cost = getArtBoxCost(p);
    if (avail.length === 0 || p.beans < cost) return;
    sendOrExecRpc('buy_art_box');
  };
  document.getElementById('next-wave-btn').onclick = () => {
    if (isMulti) { sendOrExecRpc('toggle_ready', { doubleWave: false }); return; }
    wave++; startWave(false);
  };
  document.getElementById('double-wave-btn').onclick = () => {
    if (isMulti) { const me = getMe(); sendOrExecRpc('toggle_ready', { doubleWave: me ? !me.wantDoubleWave : true }); return; }
    wave++; startWave(true);
  };
  document.getElementById('shop-ready-btn').onclick = () => {
    sendOrExecRpc('toggle_ready', {});
  };
  document.getElementById('continue-endless-btn').onclick = () => {
    document.getElementById('victory-overlay').classList.add('hidden');
    if (!isMulti || isHost) openShop(100);
  };

  document.getElementById('lobby-play-btn').onclick = () => { cleanupPeer(); openSelectScreen(); };
  document.getElementById('lobby-multi-btn').onclick = () => {
    document.getElementById('multi-nick-input').value = myNick;
    document.getElementById('multi-overlay').classList.remove('hidden');
  };
  document.getElementById('multi-close-btn').onclick = () => document.getElementById('multi-overlay').classList.add('hidden');
  document.getElementById('multi-host-btn').onclick = createRoom;
  document.getElementById('multi-join-toggle-btn').onclick = () => document.getElementById('multi-join-panel').classList.toggle('hidden');
  document.getElementById('multi-join-btn').onclick = () => joinRoom(document.getElementById('multi-code-input').value);
  document.getElementById('multi-copy-btn').onclick = () => {
    if (!net.roomCode) return;
    try {
      const ta = document.createElement('textarea'); ta.value = net.roomCode; document.body.appendChild(ta);
      ta.select(); document.execCommand('copy'); document.body.removeChild(ta);
      setMultiStatus(`방 코드 [${net.roomCode}] 복사 완료!`, '#6ee7b7');
    } catch (e) { setMultiStatus('직접 코드를 선택해 복사해 주세요: ' + net.roomCode, '#fde047'); }
  };
  document.getElementById('multi-leave-btn').onclick = () => { cleanupPeer(); setMultiStatus('방을 나왔습니다.', '#cbd5e1'); };
  document.getElementById('multi-go-select-btn').onclick = openSelectScreen;

  document.getElementById('back-lobby-btn').onclick = showLobby;
  document.getElementById('deploy-btn').onclick = () => {
    if (isMulti && !isHost) return;
    if (selectedChar) startGame(selectedChar);
  };
  document.getElementById('lobby-tut-btn').onclick = () => document.getElementById('tutorial-overlay').classList.remove('hidden');
  document.getElementById('tut-close-btn').onclick = () => document.getElementById('tutorial-overlay').classList.add('hidden');
  document.getElementById('lobby-set-btn').onclick = () => { updateSettingsUI(); document.getElementById('settings-overlay').classList.remove('hidden'); };
  document.getElementById('set-close-btn').onclick = () => document.getElementById('settings-overlay').classList.add('hidden');
  document.getElementById('set-aim-btn').onclick = () => { toggleAimMode(); updateSettingsUI(); };
  document.getElementById('set-allyfx-btn').onclick = cycleAllyFxMode;
  document.getElementById('set-dmgnum-btn').onclick = cycleDmgNumMode;
  document.getElementById('set-sfx-btn').onclick = () => { sfxEnabled = !sfxEnabled; updateSettingsUI(); };
  document.getElementById('set-s1-btn').onclick = () => { autoSkill.s1 = !autoSkill.s1; updateAutoSkillBtns(); updateSettingsUI(); };
  document.getElementById('set-s2-btn').onclick = () => { autoSkill.s2 = !autoSkill.s2; updateAutoSkillBtns(); updateSettingsUI(); };
  document.getElementById('set-ult-btn').onclick = () => { autoSkill.ult = !autoSkill.ult; updateAutoSkillBtns(); updateSettingsUI(); };
  document.getElementById('victory-prestige-btn').onclick = () => { prestige++; localStorage.setItem('yc_prestige', String(prestige)); showLobby(); };
  document.getElementById('restart-btn').onclick = showLobby;

  document.querySelectorAll('.shop-tabs .tab-btn').forEach(btn => {
    btn.onclick = () => { document.querySelectorAll('.shop-tabs .tab-btn').forEach(b => b.classList.remove('active')); btn.classList.add('active'); shopTab = btn.dataset.tab; renderShop(); };
  });
  document.querySelectorAll('#shop-weapon-filters .tab-btn').forEach(btn => {
    btn.onclick = () => { document.querySelectorAll('#shop-weapon-filters .tab-btn').forEach(b => b.classList.remove('active')); btn.classList.add('active'); weaponFilter = btn.dataset.filter; renderShop(); };
  });

  window.addEventListener('keydown', (e) => {
    if (document.activeElement && ['INPUT', 'TEXTAREA'].includes(document.activeElement.tagName)) return;
    if (['Space', 'Tab', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) e.preventDefault();
    keys[e.code] = true;
    if (e.code === 'Tab') toggleAimMode();
    else if (e.code === 'Escape' || e.code === 'KeyP') togglePause();
    else if (state === 'play') {
      const me = getMe(); if (!me || me.dead) return;
      if (e.code === 'Space') useSkill1(me);
      else if (e.code === 'KeyE') useSkill2(me);
      else if (e.code === 'KeyQ') triggerUlt(me);
      else if ((e.code === 'ShiftLeft' || e.code === 'ShiftRight')) {
        if (!isHost) netSendToHost({ t: 'act', a: 'dash' });
        else if (me.dashCd <= 0 && !me.dashMove) {
          me.dashCd = 2.0; me.dashTimer = 0.2; me.invul = Math.max(me.invul, 0.26); addBurst(me.x, me.y, '#e2e8f0', 8, 120, me.id);
        }
      }
    }
  });
  window.addEventListener('keyup', (e) => { keys[e.code] = false; });
  canvas.addEventListener('mousemove', (e) => { const w = screenToWorld(e.clientX, e.clientY); mouse.x = w.x; mouse.y = w.y; });
  canvas.addEventListener('touchmove', (e) => { if (e.touches && e.touches[0]) { const w = screenToWorld(e.touches[0].clientX, e.touches[0].clientY); mouse.x = w.x; mouse.y = w.y; } }, { passive: true });

  function loop(ts) {
    const dt = Math.min(0.05, Math.max(0.001, (ts - lastTime) / 1000));
    lastTime = ts; update(dt); render(); requestAnimationFrame(loop);
  }
  function boot() {
    base = { x: WORLD_W / 2, y: WORLD_H / 2, r: 44, hp: 500, maxHp: 500, turrets: 0, turretTimer: 0, steamTimer: 0 };
    resize(); buildStartScreen(); updateLobbyBestRecord(); updateSettingsUI(); lastTime = performance.now(); requestAnimationFrame(loop);
  }
  if (document.readyState === 'complete' || document.readyState === 'interactive') boot();
  else window.addEventListener('load', boot);
