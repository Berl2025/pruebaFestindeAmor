/* ═══════════════════════════════════════════════════
   FESTÍN DE AMOR — js/app.js
   Lógica principal: renderizado de productos,
   navegación, tabs de categorías y scroll reveal.
═══════════════════════════════════════════════════ */


/* ══════════════════════════════════════
   STORAGE HELPERS
══════════════════════════════════════ */

/** Lee los productos desde localStorage. Si no existen, devuelve los datos por defecto. */
function getStore() {
  try {
    const raw = localStorage.getItem('festin_products');
    return raw ? JSON.parse(raw) : deepClone(DEFAULT_DATA);
  } catch {
    return deepClone(DEFAULT_DATA);
  }
}

/** Guarda los productos en localStorage. */
function saveStore(data) {
  try { localStorage.setItem('festin_products', JSON.stringify(data)); } catch {}
}

/** Imágenes personalizadas (hero / about) */
function getExtraImg(key)     { try { return localStorage.getItem('festin_img_' + key) || ''; } catch { return ''; } }
function saveExtraImg(key, d) { try { localStorage.setItem('festin_img_' + key, d); }    catch {} }

/** Copia profunda de un objeto */
function deepClone(obj) { return JSON.parse(JSON.stringify(obj)); }


/* ══════════════════════════════════════
   RENDER — GRIDS DE PRODUCTOS
══════════════════════════════════════ */

/** Renderiza todos los grids de categorías en el DOM */
function renderAllGrids() {
  const data = getStore();
  ['tortas', 'rollitos', 'brownies', 'postres', 'especiales'].forEach(cat => {
    const grid = document.getElementById('grid-' + cat);
    if (!grid) return;

    const prods = data[cat] || [];

    if (prods.length === 0) {
      grid.innerHTML = `
        <div class="empty-cat">
          <p>Aún no hay productos en esta categoría</p>
          <small>Agrega productos desde el panel ✏️ Editar</small>
        </div>`;
      return;
    }

    grid.innerHTML = prods.map(p => buildProductCard(p)).join('');
  });
}

/** Construye el HTML de una tarjeta de producto */
function buildProductCard(p) {
  const imgHtml = p.img
    ? `<img src="${p.img}" alt="${escapeHtml(p.name)}" loading="lazy">`
    : `<div style="width:100%;height:100%;display:flex;align-items:center;justify-content:center;
                  color:rgba(196,94,110,0.25);font-family:'Cormorant Garamond',serif;
                  font-style:italic;font-size:0.8rem;letter-spacing:0.18em;">📷 Sin imagen</div>`;

  const badge = p.badge
    ? `<span class="product-badge">${escapeHtml(p.badge)}</span>`
    : '';

  return `
    <div class="product-card">
      <div class="product-img">
        ${imgHtml}
        ${badge}
      </div>
      <div style="padding:22px 26px 26px; border-top:1px solid rgba(196,94,110,0.12);">
        <h3 style="font-family:'Cormorant Garamond',serif;font-size:1.22rem;
                   font-weight:400;color:#1A1010;margin-bottom:6px;">
          ${escapeHtml(p.name)}
        </h3>
        <p style="font-size:0.76rem;color:#8A6B72;line-height:1.65;margin-bottom:16px;">
          ${escapeHtml(p.desc)}
        </p>
        <div style="display:flex;align-items:center;justify-content:space-between;">
          <span style="font-family:'Cormorant Garamond',serif;font-size:1.3rem;color:#C45E6E;">
            ${escapeHtml(p.price)}
          </span>
          <button class="btn-primary" style="padding:8px 18px;font-size:0.68rem;">
            Pedir
          </button>
        </div>
      </div>
    </div>`;
}

/** Escapa caracteres HTML para evitar XSS */
function escapeHtml(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}


/* ══════════════════════════════════════
   TABS DE CATEGORÍAS
══════════════════════════════════════ */

/** Muestra el panel de una categoría y activa su tab */
function showTab(cat, btn) {
  document.querySelectorAll('.cat-panel').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('.cat-tab').forEach(t => t.classList.remove('active'));
  document.getElementById('panel-' + cat)?.classList.add('active');
  btn?.classList.add('active');
}


/* ══════════════════════════════════════
   NAVBAR — SCROLL SHRINK
══════════════════════════════════════ */
const navbar = document.getElementById('navbar');
window.addEventListener('scroll', () => {
  navbar?.classList.toggle('scrolled', window.scrollY > 60);
});


/* ══════════════════════════════════════
   MENÚ MÓVIL
══════════════════════════════════════ */
function toggleMobileMenu() {
  const menu = document.getElementById('mobileMenu');
  menu?.classList.toggle('hidden');
}
function closeMobileMenu() {
  document.getElementById('mobileMenu')?.classList.add('hidden');
}


/* ══════════════════════════════════════
   SMOOTH SCROLL — LINKS INTERNOS
══════════════════════════════════════ */
document.querySelectorAll('a[href^="#"]').forEach(a => {
  a.addEventListener('click', e => {
    e.preventDefault();
    const target = document.querySelector(a.getAttribute('href'));
    if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
});


/* ══════════════════════════════════════
   SCROLL REVEAL
══════════════════════════════════════ */
const revealObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.1 });

document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));


/* ══════════════════════════════════════
   IMÁGENES HERO Y ABOUT — RESTAURAR
══════════════════════════════════════ */

/** Carga la imagen del hero guardada (si existe) */
function restoreHeroImg() {
  const d = getExtraImg('hero');
  if (d) {
    const img  = document.getElementById('heroImg');
    const ph   = document.getElementById('heroPlaceholder');
    if (img) { img.src = d; img.classList.remove('hidden'); }
    if (ph)  ph.style.display = 'none';
  }
}

/** Carga la imagen de "Nosotros" guardada (si existe) */
function restoreAboutImg() {
  const d = getExtraImg('about');
  if (d) {
    const img = document.getElementById('aboutImg');
    const ph  = document.getElementById('aboutPlaceholder');
    if (img) { img.src = d; img.classList.remove('hidden'); }
    if (ph)  ph.style.display = 'none';
  }
}


/* ══════════════════════════════════════
   INICIALIZACIÓN
══════════════════════════════════════ */
window.addEventListener('load', () => {

  // 1. Inyectar imágenes por defecto en el catálogo
  injectDefaultImages();

  // 2. Si no hay datos guardados aún, guardar los defaults con imágenes
  if (!localStorage.getItem('festin_products')) {
    saveStore(deepClone(DEFAULT_DATA));
  }

  // 3. Renderizar productos
  renderAllGrids();

  // 4. Restaurar imágenes guardadas
  restoreHeroImg();
  restoreAboutImg();
});
