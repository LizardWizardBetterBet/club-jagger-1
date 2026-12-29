/* =====================================================================
   Club Jagger — Plano Interactivo con Konva.js (MIT)
   Usa konva@9.3.20 (vendor/konva.min.js) — Licencia MIT.
   Respeta el croquis de mesas del local (Salón 1–17 + Vereda V1–V6),
   sin bloques decorativos inventados encima de las mesas y con ajuste
   responsivo sin recortes en escritorio y móvil.
   ===================================================================== */
(() => {
  'use strict';

  function themePalette(theme) {
    if (theme === 'dark') {
      return {
        bg: '#0c0b0a',
        veredaFill: '#141210',
        veredaStroke: '#3b3326',
        roomFill: '#11100f',
        roomStroke: '#2d2820',
        tile: 'rgba(200,155,75,0.035)',
        wall: '#756445',
        zoneText: '#9c8f78',
        doorText: '#e4c590',
        serviceFill: '#191612',
        serviceStroke: '#4c3f2a',
        serviceText: '#c8b48e',
        bulb: '#f5c76b',
        pairDash: 'rgba(200,155,75,0.34)',
        pairActive: '#e4c590',
        states: {
          ok:   { fill: '#1a1712', stroke: '#c89b4b', sw: 2.6, text: '#f4efe6', sub: '#e4c590', chair: '#8a6f3d' },
          sel:  { fill: '#c89b4b', stroke: '#f4efe6', sw: 3.2, text: '#0c0b0a', sub: '#21190c', chair: '#e4c590' },
          no:   { fill: '#151412', stroke: '#2b2823', sw: 1.5, text: '#575249', sub: '#44403a', chair: '#24221e' },
          free: { fill: '#1c1915', stroke: '#5a5040', sw: 2,   text: '#f4efe6', sub: '#b8b0a2', chair: '#4a4236' },
          res:  { fill: '#3d3018', stroke: '#e0a526', sw: 2.4, text: '#ffd88f', sub: '#e0b868', chair: '#8a6c2a' },
          busy: { fill: '#c89b4b', stroke: '#e4c590', sw: 2.4, text: '#0c0b0a', sub: '#2b2212', chair: '#a07a32' },
          bill: { fill: '#1e3e2f', stroke: '#5fbf8a', sw: 2.4, text: '#c5f5d9', sub: '#8ae0b2', chair: '#3f8a62' },
        },
        pickRing: '#f4efe6',
      };
    }
    return {
      bg: '#ffffff',
      veredaFill: '#f6f4ee',
      veredaStroke: '#dcd6c4',
      roomFill: '#fbfaff',
      roomStroke: '#d8d4e8',
      tile: 'rgba(107,78,246,0.03)',
      wall: '#55526e',
      zoneText: '#8c89a6',
      doorText: '#6b4ef6',
      serviceFill: '#f1effa',
      serviceStroke: '#d8d4e8',
      serviceText: '#55526e',
      bulb: '#e09100',
      pairDash: '#d8d4e8',
      pairActive: '#6b4ef6',
      states: {
        free: { fill: '#ffffff', stroke: '#c9c4dc', sw: 2.2, text: '#17142e', sub: '#8c89a6', chair: '#d8d4e8' },
        res:  { fill: '#fff2d4', stroke: '#e09100', sw: 2.6, text: '#8a5a00', sub: '#a66d00', chair: '#f0c975' },
        busy: { fill: '#6b4ef6', stroke: '#5a3ce6', sw: 2.6, text: '#ffffff', sub: '#ddd5ff', chair: '#c8bcff' },
        bill: { fill: '#14a06a', stroke: '#0d8a59', sw: 2.6, text: '#ffffff', sub: '#c5f5d9', chair: '#9fe0c3' },
        ok:   { fill: '#ffffff', stroke: '#6b4ef6', sw: 2.8, text: '#3d26b3', sub: '#6b4ef6', chair: '#cfc4ff' },
        sel:  { fill: '#6b4ef6', stroke: '#5a3ce6', sw: 3,   text: '#ffffff', sub: '#ddd5ff', chair: '#c8bcff' },
        no:   { fill: '#f1effa', stroke: '#e6e3f0', sw: 1.5, text: '#bdb9cf', sub: '#c9c4dc', chair: '#e6e3f0' },
      },
      pickRing: '#17142e',
    };
  }

  const stages = new WeakMap();

  function destroyIn(el) {
    const prev = stages.get(el);
    if (prev) {
      try { if (prev.rafId) cancelAnimationFrame(prev.rafId); } catch {}
      try { prev.ro && prev.ro.disconnect(); } catch {}
      try { prev.stage && prev.stage.destroy(); } catch {}
      stages.delete(el);
    }
  }

  function mount(container, opts) {
    if (!container || typeof Konva === 'undefined') return false;
    destroyIn(container);

    const {
      W = 760,
      H = 1000,
      GEO,
      cellsOf,
      tx,
      land = false,
      theme = 'dark',
      classFor,
      subFor,
      picked = null,
      onPick,
      dim,
    } = opts;

    const pal = themePalette(theme);
    // Margen interno para que ningún borde, silla o etiqueta quede jamás cortado
    // en teléfono el plano del salón usa todo el ancho y la pantalla se desliza
    const celu = matchMedia('(max-width:699px) and (orientation:portrait)');
    const angosto = !land && celu.matches && !!container.closest('.floor');
    const PAD = angosto ? 6 : 18;
    const baseW = land ? H : W;
    const baseH = land ? W : H;
    const viewW = baseW + PAD * 2;
    const viewH = baseH + PAD * 2;

    container.innerHTML = '';
    const stageHost = document.createElement('div');
    stageHost.className = 'konva-plan-host';
    container.appendChild(stageHost);

    const pt = (x, y) => {
      const [X, Y] = tx(x, y, land);
      return [X + PAD, Y + PAD];
    };

    const rectOf = (x, y, w, h) => {
      const [X, Y] = pt(x, y);
      const ww = land ? h : w;
      const hh = land ? w : h;
      return { x: X - ww / 2, y: Y - hh / 2, w: ww, h: hh, cx: X, cy: Y };
    };

    const stage = new Konva.Stage({
      container: stageHost,
      width: viewW,
      height: viewH,
    });

    const bgLayer = new Konva.Layer({ listening: false });
    const tablesLayer = new Konva.Layer();
    stage.add(bgLayer);
    stage.add(tablesLayer);

    // 1. Vereda techada con pérgola (arriba en portrait, izquierda en landscape)
    const ver = rectOf(380, 74, 740, 134);
    bgLayer.add(new Konva.Rect({
      x: ver.x, y: ver.y, width: ver.w, height: ver.h,
      fill: pal.veredaFill, stroke: pal.veredaStroke, strokeWidth: 2, dash: [10, 7], cornerRadius: 16,
    }));

    // Luces sutiles de la pérgola
    for (let i = 0; i < 13; i++) {
      const lx = 44 + (672 / 12) * i;
      const [bx, by] = pt(lx, 18);
      bgLayer.add(new Konva.Circle({
        x: bx, y: by, radius: 3.2,
        fill: pal.bulb, opacity: theme === 'dark' ? 0.65 : 0.55,
      }));
    }

    // 2. Salón principal (croquis real del local)
    const room = rectOf(380, 574, 740, 836);
    bgLayer.add(new Konva.Rect({
      x: room.x, y: room.y, width: room.w, height: room.h,
      fill: pal.roomFill, stroke: pal.roomStroke, strokeWidth: 2, cornerRadius: 18,
    }));

    // Grilla sutil del piso
    for (let gx = 70; gx <= 690; gx += 70) {
      const [a, b] = pt(gx, 166);
      const [c, d] = pt(gx, 982);
      bgLayer.add(new Konva.Line({ points: [a, b, c, d], stroke: pal.tile, strokeWidth: 1 }));
    }
    for (let gy = 220; gy <= 940; gy += 70) {
      const [a, b] = pt(20, gy);
      const [c, d] = pt(740, gy);
      bgLayer.add(new Konva.Line({ points: [a, b, c, d], stroke: pal.tile, strokeWidth: 1 }));
    }

    // 3. Fachada y puerta de entrada (Av. Mitre 1155)
    const wall1A = pt(12, 150), wall1B = pt(102, 150);
    const wall2A = pt(252, 150), wall2B = pt(748, 150);
    bgLayer.add(new Konva.Line({ points: [...wall1A, ...wall1B], stroke: pal.wall, strokeWidth: 6, lineCap: 'round' }));
    bgLayer.add(new Konva.Line({ points: [...wall2A, ...wall2B], stroke: pal.wall, strokeWidth: 6, lineCap: 'round' }));

    bgLayer.add(new Konva.Line({
      points: [...pt(106, 150), ...pt(248, 150)],
      stroke: pal.doorText, strokeWidth: 2.5, dash: [6, 5],
    }));

    // Etiqueta ENTRADA limpia y sin pisar nada
    const [dx, dy] = pt(177, 150);
    const doorLabel = new Konva.Text({
      x: land ? dx + 14 : dx,
      y: land ? dy : dy - 18,
      text: land ? 'ENTRADA' : 'ENTRADA ↓',
      fontSize: 11.5, fontStyle: 'bold', fontFamily: 'DM Sans, system-ui, sans-serif',
      fill: pal.doorText, letterSpacing: 1.5,
      rotation: land ? -90 : 0,
    });
    doorLabel.offsetX(doorLabel.width() / 2);
    doorLabel.offsetY(doorLabel.height() / 2);
    bgLayer.add(doorLabel);

    // 4. Referencia de fondo del local (Barra y Cocina al fondo, en el margen libre inferior derecho / fondo)
    const svc = rectOf(670, 916, 124, 114);
    bgLayer.add(new Konva.Rect({
      x: svc.x, y: svc.y, width: svc.w, height: svc.h,
      fill: pal.serviceFill, stroke: pal.serviceStroke, strokeWidth: 1.5, dash: [5, 4], cornerRadius: 12,
    }));
    const svcLbl = new Konva.Text({
      x: svc.cx, y: svc.cy,
      text: 'BARRA\n& COCINA',
      align: 'center', fontSize: 11, fontStyle: 'bold', fontFamily: 'DM Sans, system-ui, sans-serif',
      fill: pal.serviceText, letterSpacing: 1.4, lineHeight: 1.35,
    });
    svcLbl.offsetX(svcLbl.width() / 2);
    svcLbl.offsetY(svcLbl.height() / 2);
    bgLayer.add(svcLbl);

    // 5. Etiquetas de sector limpias (en márgenes sin mesas)
    const zonas = [];
    if (land) {
      const vTxt = new Konva.Text({
        x: PAD + 20, y: PAD + 18, text: 'VEREDA',
        fontSize: 11.5, fontStyle: 'bold', fontFamily: 'DM Sans, system-ui, sans-serif',
        fill: pal.zoneText, letterSpacing: 2,
      });
      bgLayer.add(vTxt);
      const sTxt = new Konva.Text({
        x: PAD + 178, y: PAD + 18, text: 'SALÓN PRINCIPAL',
        fontSize: 11.5, fontStyle: 'bold', fontFamily: 'DM Sans, system-ui, sans-serif',
        fill: pal.zoneText, letterSpacing: 2,
      });
      bgLayer.add(sTxt);
    } else {
      zonas.push(new Konva.Text({
        x: PAD + 26, y: PAD + 28, text: 'VEREDA',
        fontSize: 11.5, fontStyle: 'bold', fontFamily: 'DM Sans, system-ui, sans-serif',
        fill: pal.zoneText, letterSpacing: 2,
      }));
      zonas.push(new Konva.Text({
        x: PAD + 26, y: PAD + 172, text: 'SALÓN',
        fontSize: 11.5, fontStyle: 'bold', fontFamily: 'DM Sans, system-ui, sans-serif',
        fill: pal.zoneText, letterSpacing: 2,
      }));
      zonas.forEach(t => bgLayer.add(t));
    }

    const nodos = [];
    let toque = {x: 0, y: 0}, movido = false;

    // 6. Mesas interactivas + pares juntables + sillas
    for (const g of GEO) {
      if (g.pair) {
        const pr = rectOf(g.x, g.y, g.w + 14, g.h + 14);
        const bothSel = g.pair.every(pid => classFor(pid) === 'sel');
        bgLayer.add(new Konva.Rect({
          x: pr.x, y: pr.y, width: pr.w, height: pr.h,
          stroke: bothSel ? pal.pairActive : pal.pairDash,
          strokeWidth: bothSel ? 2.4 : 1.5,
          dash: [5, 5],
          cornerRadius: 14,
        }));
      }

      for (const c of cellsOf(g)) {
        const cls = classFor(c.id);
        const sub = subFor ? subFor(c.id) : '';
        const st = pal.states[cls] || pal.states.free;
        const r = rectOf(c.x, c.y, c.w, c.h);
        const isPicked = picked === c.id;

        // al filtrar por estado, el resto de las mesas queda atenuado
        const grp = new Konva.Group({ listening: true, opacity: dim && dim(c.id) ? 0.22 : 1 });

        // Sillas proporcionadas alrededor de cada mesa
        const nPairs = Math.max(1, Math.round(c.seats / 2));
        if (r.w >= r.h) {
          for (let i = 0; i < nPairs; i++) {
            const cx = r.x + r.w * (i + 0.5) / nPairs;
            grp.add(new Konva.Rect({ x: cx - 10, y: r.y - 11, width: 20, height: 6, cornerRadius: 3, fill: st.chair, opacity: 0.9 }));
            grp.add(new Konva.Rect({ x: cx - 10, y: r.y + r.h + 5, width: 20, height: 6, cornerRadius: 3, fill: st.chair, opacity: 0.9 }));
          }
        } else {
          for (let i = 0; i < nPairs; i++) {
            const cy = r.y + r.h * (i + 0.5) / nPairs;
            grp.add(new Konva.Rect({ x: r.x - 11, y: cy - 10, width: 6, height: 20, cornerRadius: 3, fill: st.chair, opacity: 0.9 }));
            grp.add(new Konva.Rect({ x: r.x + r.w + 5, y: cy - 10, width: 6, height: 20, cornerRadius: 3, fill: st.chair, opacity: 0.9 }));
          }
        }

        const shape = new Konva.Rect({
          x: r.x, y: r.y, width: r.w, height: r.h,
          cornerRadius: 10,
          fill: st.fill,
          stroke: isPicked ? pal.pickRing : st.stroke,
          strokeWidth: isPicked ? 4 : st.sw,
          shadowColor: 'rgba(0,0,0,0.22)',
          shadowBlur: cls === 'sel' || isPicked ? 12 : 4,
          shadowOffsetY: 2,
          shadowOpacity: cls === 'no' ? 0 : 0.45,
          shadowForStrokeEnabled: false, // evita un lienzo auxiliar por mesa: el plano se redibuja mucho más rápido
        });
        grp.add(shape);

        const idTxt = new Konva.Text({
          x: r.cx,
          y: r.cy - (sub ? 8 : 0),
          text: c.id,
          fontSize: r.w < 54 || r.h < 50 ? 16 : 19,
          fontStyle: 'bold',
          fontFamily: 'DM Sans, system-ui, sans-serif',
          fill: st.text,
          listening: false,
        });
        idTxt.offsetX(idTxt.width() / 2);
        idTxt.offsetY(idTxt.height() / 2);
        grp.add(idTxt);

        if (sub) {
          const sTxtNode = new Konva.Text({
            x: r.cx,
            y: r.cy + 11,
            text: sub,
            fontSize: 11,
            fontStyle: 'bold',
            fontFamily: 'DM Sans, system-ui, sans-serif',
            fill: st.sub,
            listening: false,
          });
          sTxtNode.offsetX(sTxtNode.width() / 2);
          sTxtNode.offsetY(sTxtNode.height() / 2);
          grp.add(sTxtNode);
        }

        nodos.push({id: c.id, r, grp, shape, idTxt, isPicked, sub: sub ? grp.getChildren().slice(-1)[0] : null, fs: idTxt.fontSize()});

        const clickable = cls !== 'no';
        grp.on('mouseenter', () => {
          stage.container().style.cursor = clickable ? 'pointer' : 'not-allowed';
          if (clickable) {
            shape.strokeWidth(Math.max(st.sw + 1.2, 3.4));
            tablesLayer.batchDraw();
          }
        });
        grp.on('mouseleave', () => {
          stage.container().style.cursor = 'default';
          shape.strokeWidth(isPicked ? 4 : st.sw);
          tablesLayer.batchDraw();
        });
        grp.on('click tap', () => {
          if (typeof onPick === 'function' && !movido) onPick(c.id);
        });

        tablesLayer.add(grp);
      }
    }

    if (angosto) {
      // el dedo desliza la pantalla aunque arranque sobre una mesa, y ese gesto no cuenta como toque
      tablesLayer.find(() => true).forEach(n => n.preventDefault(false));
      stageHost.addEventListener('touchstart', e => { toque = {x: e.touches[0].clientX, y: e.touches[0].clientY}; movido = false; }, {passive: true, capture: true});
      stageHost.addEventListener('touchmove', e => { if (Math.hypot(e.touches[0].clientX - toque.x, e.touches[0].clientY - toque.y) > 10) movido = true; }, {passive: true, capture: true});
      // sin el clic simulado que sigue al toque: caería sobre el plano ya redibujado y elegiría otra vez
      stageHost.addEventListener('touchend', e => { if (!movido && e.cancelable) e.preventDefault(); }, {passive: false, capture: true});
    }
    stage.on('click tap', e => {
      if (e.target !== stage || !angosto || movido || typeof onPick !== 'function') return;
      const p = stage.getRelativePointerPosition();
      const lejos = n => Math.hypot(Math.max(n.r.x - p.x, 0, p.x - n.r.x - n.r.w), Math.max(n.r.y - p.y, 0, p.y - n.r.y - n.r.h));
      const cerca = nodos.reduce((a, b) => lejos(b) < lejos(a) ? b : a);
      if (lejos(cerca) * stage.scaleX() < 18) onPick(cerca.id);
    });
    const aro = new Konva.Rect({ stroke: pal.pickRing, listening: false, visible: false });
    tablesLayer.add(aro);
    const rotulos = [[doorLabel, 8.5], [svcLbl, 8], ...zonas.map(t => [t, 9])];
    function legible(scale) {
      if (!angosto) return;
      // letra pensada en píxeles de pantalla, sin salirse de cada mesa
      for (const [t, px] of rotulos) {
        t.fontSize(px / scale);
        if (t.offsetX()) { t.offsetX(t.width() / 2); t.offsetY(t.height() / 2); }
      }
      for (const n of nodos) {
        const fs = Math.max(n.fs, Math.min(14 / scale, n.r.h * 0.48));
        n.idTxt.fontSize(fs);
        n.idTxt.offsetX(n.idTxt.width() / 2);
        n.idTxt.offsetY(n.idTxt.height() / 2);
        n.idTxt.y(n.r.cy - (n.sub ? n.r.h * 0.17 : 0));
        if (n.sub) {
          n.sub.fontSize(Math.max(11, Math.min(10 / scale, n.r.h * 0.36)));
          if (n.sub.width() > n.r.w - 6) n.sub.fontSize(n.sub.fontSize() * (n.r.w - 6) / n.sub.width());
          n.sub.offsetX(n.sub.width() / 2);
          n.sub.offsetY(n.sub.height() / 2);
          n.sub.y(n.r.cy + n.r.h * 0.25);
        }
        if (n.isPicked) {
          // aro separado de la mesa: se ve sin cambiarle el color
          const g = 5 / scale;
          aro.setAttrs({ x: n.r.x - g, y: n.r.y - g, width: n.r.w + g * 2, height: n.r.h + g * 2, cornerRadius: 10 + g, strokeWidth: 2.5 / scale, visible: true });
        }
      }
    }

    // Ajuste responsivo estricto: SIEMPRE entra el 100% del plano sin recortes
    function fit() {
      const floor = container.closest('.floor');
      let availW, availH;
      if (floor) {
        // .floor .konva-slot ya es flex:1, su caja es el espacio real
        availW = container.clientWidth || viewW;
        availH = container.clientHeight || viewH;
      } else {
        availW = Math.max(200, (container.clientWidth || viewW) - 12);
        availH = Math.min(opts.maxHeight || 680, Math.max(280, window.innerHeight - 275));
      }
      const scale = Math.max(0.1, Math.min(availW / viewW, availH / viewH, floor ? 1.5 : 1.15));
      const pw = Math.floor(viewW * scale);
      const ph = Math.floor(viewH * scale);
      stage.width(pw);
      stage.height(ph);
      stage.scale({ x: scale, y: scale });
      legible(scale);
      stage.batchDraw();
    }

    fit();

    const rec = { stage, ro: null, rafId: 0, centro: () => {
      const n = nodos.find(x => x.isPicked);
      return n ? n.r.cy * stage.scaleY() : null;
    } };
    if (typeof ResizeObserver !== 'undefined') {
      rec.ro = new ResizeObserver(() => {
        if (rec.rafId) cancelAnimationFrame(rec.rafId);
        rec.rafId = requestAnimationFrame(() => { rec.rafId = 0; fit(); });
      });
      rec.ro.observe(container);
      const floor = container.closest('.floor');
      if (floor) rec.ro.observe(floor);
    }
    stages.set(container, rec);
    return true;
  }

  // alto, en píxeles, al que quedó la mesa elegida
  const centro = el => stages.get(el)?.centro() ?? null;

  window.JaggerFloorPlan = { mount, destroyIn, centro };
})();
