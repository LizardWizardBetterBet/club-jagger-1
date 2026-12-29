/* Sensación táctil compartida: los botones se hunden al tocarlos y las hojas se cierran arrastrando. */
(() => {
'use strict';
const quieto = matchMedia('(prefers-reduced-motion: reduce)');
const TOCABLE = 'button,[role=button],a.btn,a.gc-btn,a.go,a.tile,a.wide-tile,a.icon-btn,a.chip,.gc-hero-links a';

/* ---------- Presión ---------- */
// se anima "scale" (no "transform") para no pisar transformaciones ni transiciones que ya tenga cada botón
let press = null;
function soltar(tocado) {
  if (!press) return;
  const {el, k, anim} = press; press = null;
  const actual = getComputedStyle(el).scale;
  anim.cancel();
  if (tocado) el.animate([{scale: actual === 'none' || actual === '1' ? k : actual}, {scale: 1}], {duration: 280, easing: 'cubic-bezier(.3,1.7,.5,1)'});
}
document.addEventListener('pointerdown', e => {
  soltar(false);
  const el = e.target.closest?.(TOCABLE);
  if (!el || el.disabled || quieto.matches || e.button) return;
  const ancho = el.offsetWidth, k = ancho > 240 ? .98 : ancho > 90 ? .96 : .92;
  // la demora evita que se hundan botones al pasar el dedo para deslizar
  press = {el, k, anim: el.animate([{scale: 1}, {scale: k}], {duration: 90, delay: e.pointerType === 'touch' ? 45 : 0, easing: 'ease-out', fill: 'forwards'})};
}, {passive: true});
document.addEventListener('pointerup', () => soltar(true), {passive: true});
document.addEventListener('pointercancel', () => soltar(false), {passive: true});

/* ---------- Vibración corta al sumar o confirmar (Android; iPhone no lo permite) ---------- */
document.addEventListener('click', e => {
  if (e.target.closest?.('[data-act=cartAdd],[data-act=cartSub],[data-act=posAdd],[data-act=sendOrder],[data-act=resConfirm],[data-act=payConfirm],[data-act=callWaiter],[data-act=advance],main .item')) navigator.vibrate?.(8);
});

/* ---------- Computadora: la rueda del mouse también mueve las filas de costado ---------- */
document.addEventListener('wheel', e => {
  const fila = e.target.closest?.('.tabs,.chips-x,.hscroll,.pnav');
  if (!fila || e.ctrlKey || Math.abs(e.deltaX) > Math.abs(e.deltaY) || fila.scrollWidth <= fila.clientWidth) return;
  const antes = fila.scrollLeft;
  fila.scrollLeft += e.deltaY;
  if (fila.scrollLeft !== antes) e.preventDefault(); // en la punta, la página sigue bajando
}, {passive: false});

/* ---------- Arrastrar para cerrar: hojas hacia abajo, menú lateral hacia la izquierda ---------- */
let drag = null;
document.addEventListener('touchstart', e => {
  if (drag?.activo) drag.el.style.translate = ''; // un segundo dedo no deja la hoja a medio arrastrar
  drag = null;
  if (window.visualViewport?.scale > 1) return; // ampliado, el dedo mueve la vista
  if (e.touches.length !== 1 || e.target.closest('input,textarea,select')) return;
  const el = e.target.closest('.sheet,dialog[open],.gc-drawer');
  if (!el) return;
  const lado = el.classList.contains('gc-drawer');
  if (!lado && el.scrollTop > 0) return;
  const t = e.touches[0];
  drag = {el, lado, x: t.clientX, y: t.clientY, t: e.timeStamp, d: 0, activo: false};
}, {passive: true});
document.addEventListener('touchmove', e => {
  if (!drag) return;
  const t = e.touches[0], dx = t.clientX - drag.x, dy = t.clientY - drag.y;
  const d = drag.lado ? -dx : dy;
  if (!drag.activo) {
    if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return;
    const cruzado = drag.lado ? Math.abs(dy) : Math.abs(dx);
    if (d <= 0 || cruzado > d) { drag = null; return; } // es un scroll común, no un cierre
    drag.activo = true;
  }
  e.preventDefault();
  drag.d = Math.max(0, d);
  drag.el.style.translate = drag.lado ? `${-drag.d}px 0` : `0 ${drag.d}px`;
}, {passive: false});
function fin(e) {
  if (!drag || !drag.activo) { drag = null; return; }
  const {el, lado, d, t} = drag; drag = null;
  const tam = lado ? el.offsetWidth : el.offsetHeight;
  const cerrar = e.type === 'touchend' && (d > tam * .35 || (d > 40 && d / (e.timeStamp - t) > .5));
  const desde = el.style.translate, hasta = !cerrar ? '0 0' : lado ? '-100% 0' : '0 100%';
  el.style.translate = '';
  const a = el.animate([{translate: desde}, {translate: hasta}], {duration: quieto.matches ? 0 : 220, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'forwards'});
  a.onfinish = () => {
    if (cerrar) {
      if (el.tagName === 'DIALOG') el.close();
      else if (lado) document.querySelector('.gc-drawer-close')?.click();
      else el.parentElement.click(); // el fondo de la hoja ya sabe cerrarse
    }
    // el diálogo se reutiliza: hay que soltar la posición final
    if (!cerrar || el.tagName === 'DIALOG') a.cancel();
  };
}
document.addEventListener('touchend', fin);
document.addEventListener('touchcancel', fin);
})();
