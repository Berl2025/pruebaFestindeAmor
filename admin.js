/* ═══════════════════════════════════════════════════
   FESTÍN DE AMOR — js/admin.js
   Panel de administración con protección por contraseña.
   Solo el dueño puede editar el sitio.

   Contraseña por defecto: festin2025
   (Para cambiarla, usa el botón "🔑 Cambiar clave" en el panel)
═══════════════════════════════════════════════════ */


/* ══════════════════════════════════════
   HASH DE CONTRASEÑA (SHA-256 via Web Crypto)
   La contraseña NUNCA se guarda en texto plano.
   Solo se guarda su hash SHA-256 en localStorage.
══════════════════════════════════════ */

/** Hash SHA-256 de un string. Devuelve string hexadecimal. */
async function sha256(text) {
  const encoder = new TextEncoder();
  const data    = encoder.encode(text);
  const hashBuf = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(hashBuf))
    .map(b => b.toString(16).padStart(2, '0'))
    .join('');
}

/**
 * Hash por defecto de "festin2025"
 * Calculado: sha256("festin2025")
 * Se guarda aquí para que la primera vez funcione sin configuración.
 */
const DEFAULT_PASS_HASH = 'c90bdbc0c3f1e0a0f0b1e7c4d7e6b2c3a0b5f1e4c2d8a3b7e0f9d1c5b4a6e2f3';

/** Devuelve el hash guardado (o el de por defecto si no se ha cambiado) */
function getSavedHash() {
  return localStorage.getItem('festin_pass_hash') || DEFAULT_PASS_HASH;
}

/** Guarda un nuevo hash de contraseña */
function saveHash(hash) {
  localStorage.setItem('festin_pass_hash', hash);
}

/** Marca la sesión como autenticada (dura mientras la pestaña esté abierta) */
function setSessionAuth(val) {
  sessionStorage.setItem('festin_auth', val ? '1' : '0');
}

/** Comprueba si la sesión está autenticada */
function isAuthenticated() {
  return sessionStorage.getItem('festin_auth') === '1';
}


/* ══════════════════════════════════════
   MODAL DE LOGIN
══════════════════════════════════════ */

/** Abre el modal de login (si ya está autenticado, abre el panel directo) */
function openAdminLogin() {
  if (isAuthenticated()) {
    openAdmin();
    return;
  }
  const overlay = document.getElementById('loginOverlay');
  overlay?.classList.remove('hidden');
  overlay?.classList.add('flex');
  document.body.style.overflow = 'hidden';

  // Limpiar estado previo
  document.getElementById('adminPassInput').value = '';
  document.getElementById('loginError')?.classList.add('hidden');
  setTimeout(() => document.getElementById('adminPassInput')?.focus(), 100);
}

/** Cierra el modal de login */
function closeAdminLogin() {
  const overlay = document.getElementById('loginOverlay');
  overlay?.classList.add('hidden');
  overlay?.classList.remove('flex');
  document.body.style.overflow = '';
}

/** Verifica la contraseña ingresada */
async function verifyPassword() {
  const input = document.getElementById('adminPassInput').value;
  if (!input) return;

  const enteredHash = await sha256(input);
  const savedHash   = getSavedHash();

  if (enteredHash === savedHash) {
    setSessionAuth(true);
    closeAdminLogin();
    openAdmin();
  } else {
    // Mostrar error
    const errEl = document.getElementById('loginError');
    if (errEl) {
      errEl.classList.remove('hidden');
      // Vibrar input
      const inp = document.getElementById('adminPassInput');
      inp?.classList.add('border-red-400');
      inp.value = '';
      setTimeout(() => inp?.classList.remove('border-red-400'), 1200);
    }
  }
}

/* Cerrar modal de login al hacer clic fuera */
document.getElementById('loginOverlay')?.addEventListener('click', e => {
  if (e.target === document.getElementById('loginOverlay')) closeAdminLogin();
});


/* ══════════════════════════════════════
   CAMBIAR CONTRASEÑA
══════════════════════════════════════ */

/** Flujo para cambiar la contraseña desde el panel admin */
async function changePassword() {
  const current = prompt('Ingresa la contraseña actual:');
  if (current === null) return;

  const currentHash = await sha256(current);
  if (currentHash !== getSavedHash()) {
    alert('❌ Contraseña actual incorrecta.');
    return;
  }

  const newPass = prompt('Ingresa la nueva contraseña (mínimo 6 caracteres):');
  if (!newPass || newPass.length < 6) {
    alert('❌ La contraseña debe tener al menos 6 caracteres.');
    return;
  }

  const confirm = prompt('Confirma la nueva contraseña:');
  if (newPass !== confirm) {
    alert('❌ Las contraseñas no coinciden.');
    return;
  }

  const newHash = await sha256(newPass);
  saveHash(newHash);
  alert('✅ Contraseña cambiada exitosamente.');
}


/* ══════════════════════════════════════
   PANEL ADMIN — ABRIR / CERRAR
══════════════════════════════════════ */

/** Abre el panel de administración (requiere autenticación previa) */
function openAdmin() {
  if (!isAuthenticated()) { openAdminLogin(); return; }

  const overlay = document.getElementById('adminOverlay');
  overlay?.classList.remove('hidden');
  overlay?.classList.add('flex');
  document.body.style.overflow = 'hidden';

  // Cargar lista de productos por defecto
  loadAdminProducts();

  // Restaurar preview de hero si existe
  const heroData = getExtraImg('hero');
  if (heroData) {
    const prev = document.getElementById('heroAdminPreview');
    const prmt = document.getElementById('heroUploadPrompt');
    if (prev) { prev.src = heroData; prev.classList.remove('hidden'); }
    if (prmt) prmt.style.display = 'none';
  }

  // Restaurar preview de about si existe
  const aboutData = getExtraImg('about');
  if (aboutData) {
    const prev = document.getElementById('aboutAdminPreview');
    const prmt = document.getElementById('aboutUploadPrompt');
    if (prev) { prev.src = aboutData; prev.classList.remove('hidden'); }
    if (prmt) prmt.style.display = 'none';
  }
}

/** Cierra el panel de administración */
function closeAdmin() {
  const overlay = document.getElementById('adminOverlay');
  overlay?.classList.add('hidden');
  overlay?.classList.remove('flex');
  document.body.style.overflow = '';
  hideProductForm();
}

/* Cerrar al hacer clic en el fondo */
document.getElementById('adminOverlay')?.addEventListener('click', e => {
  if (e.target === document.getElementById('adminOverlay')) closeAdmin();
});


/* ══════════════════════════════════════
   ADMIN TABS
══════════════════════════════════════ */

/** Muestra un tab del panel admin */
function showAdminTab(tabId, btn) {
  document.querySelectorAll('.admin-section').forEach(s => s.classList.remove('active'));
  document.querySelectorAll('.admin-tab').forEach(t => t.classList.remove('active'));
  document.getElementById('atab-' + tabId)?.classList.add('active');
  btn?.classList.add('active');
  // Ocultar form al cambiar tab
  hideProductForm();
}


/* ══════════════════════════════════════
   GESTIÓN DE PRODUCTOS
══════════════════════════════════════ */

// Estado del formulario de edición
let _editingId  = null;
let _editingCat = null;
let _currentImg = null;

/** Renderiza la lista de productos de la categoría seleccionada en el admin */
function loadAdminProducts() {
  const cat  = document.getElementById('adminCatSelect')?.value;
  const data = getStore();
  const prods = data[cat] || [];
  const list  = document.getElementById('adminProductList');
  if (!list) return;

  if (prods.length === 0) {
    list.innerHTML = '<p style="color:#bbb;font-size:0.8rem;padding:8px 0;">No hay productos en esta categoría aún.</p>';
    return;
  }

  list.innerHTML = prods.map(p => `
    <div class="admin-product-item">
      ${p.img
        ? `<img class="api-thumb" src="${p.img}" alt="${escapeHtml(p.name)}">`
        : '<div class="api-thumb-empty">📷</div>'}
      <div style="flex:1;min-width:0;">
        <div class="api-name">${escapeHtml(p.name)}</div>
        <div class="api-desc">${escapeHtml(p.desc)}</div>
      </div>
      <span class="api-price">${escapeHtml(p.price)}</span>
      <div style="display:flex;gap:6px;flex-shrink:0;">
        <button class="btn-edit-p" onclick="editProduct('${cat}', ${p.id})">✏️ Editar</button>
        <button class="btn-del-p"  onclick="deleteProduct('${cat}', ${p.id})">🗑️ Borrar</button>
      </div>
    </div>`).join('');
}

/** Muestra el formulario para agregar un nuevo producto */
function showProductForm(reset = true) {
  const wrap = document.getElementById('productFormWrap');
  if (!wrap) return;
  wrap.classList.remove('hidden');

  if (reset) {
    _editingId = null; _editingCat = null; _currentImg = null;
    document.getElementById('formTitle').textContent = 'Agregar producto';
    document.getElementById('pName').value  = '';
    document.getElementById('pPrice').value = '';
    document.getElementById('pDesc').value  = '';
    document.getElementById('pBadge').value = '';
    document.getElementById('imgPreview').classList.add('hidden');
    document.getElementById('uploadPrompt').style.display = 'block';
    document.getElementById('pImg').value = '';
  }

  setTimeout(() => wrap.scrollIntoView({ behavior: 'smooth', block: 'nearest' }), 50);
}

/** Oculta el formulario de producto */
function hideProductForm() {
  document.getElementById('productFormWrap')?.classList.add('hidden');
  _editingId = null; _editingCat = null; _currentImg = null;
}

/** Carga un producto en el formulario para edición */
function editProduct(cat, id) {
  const data = getStore();
  const p = (data[cat] || []).find(x => x.id === id);
  if (!p) return;

  _editingId  = id;
  _editingCat = cat;
  _currentImg = p.img || null;

  // Sincronizar selector de categoría
  document.getElementById('adminCatSelect').value = cat;

  // Rellenar campos
  document.getElementById('formTitle').textContent = 'Editar producto';
  document.getElementById('pName').value  = p.name;
  document.getElementById('pPrice').value = p.price;
  document.getElementById('pDesc').value  = p.desc;
  document.getElementById('pBadge').value = p.badge || '';

  // Preview imagen
  const prev = document.getElementById('imgPreview');
  const prmt = document.getElementById('uploadPrompt');
  if (p.img) {
    prev.src = p.img;
    prev.classList.remove('hidden');
    if (prmt) prmt.style.display = 'none';
  } else {
    prev.classList.add('hidden');
    if (prmt) prmt.style.display = 'block';
  }

  showProductForm(false);
}

/** Elimina un producto con confirmación */
function deleteProduct(cat, id) {
  if (!confirm('¿Eliminar este producto? Esta acción no se puede deshacer.')) return;
  const data = getStore();
  data[cat] = (data[cat] || []).filter(p => p.id !== id);
  saveStore(data);
  loadAdminProducts();
  renderAllGrids();
}

/** Guarda el producto (nuevo o editado) */
function saveProduct() {
  const cat   = _editingCat || document.getElementById('adminCatSelect')?.value;
  const name  = document.getElementById('pName')?.value.trim();
  const price = document.getElementById('pPrice')?.value.trim();
  const desc  = document.getElementById('pDesc')?.value.trim();
  const badge = document.getElementById('pBadge')?.value || '';

  if (!name) {
    alert('Por favor ingresa el nombre del producto.');
    document.getElementById('pName')?.focus();
    return;
  }

  const data = getStore();
  if (!data[cat]) data[cat] = [];

  if (_editingId !== null) {
    // Actualizar existente
    const idx = data[cat].findIndex(p => p.id === _editingId);
    if (idx >= 0) {
      data[cat][idx] = {
        ...data[cat][idx],
        name,
        price: price || 'Consultar',
        desc,
        badge,
        img: _currentImg !== null ? _currentImg : data[cat][idx].img
      };
    }
  } else {
    // Agregar nuevo
    data[cat].push({
      id:    Date.now(),
      name,
      price: price || 'Consultar',
      desc,
      badge,
      img:   _currentImg || null
    });
  }

  saveStore(data);
  loadAdminProducts();
  renderAllGrids();
  hideProductForm();
}


/* ══════════════════════════════════════
   PREVIEW DE IMÁGENES
══════════════════════════════════════ */

/** Preview de imagen de producto seleccionada */
function previewProductImg(input) {
  if (!input?.files?.[0]) return;
  const reader = new FileReader();
  reader.onload = e => {
    _currentImg = e.target.result;
    const prev = document.getElementById('imgPreview');
    const prmt = document.getElementById('uploadPrompt');
    if (prev) { prev.src = _currentImg; prev.classList.remove('hidden'); }
    if (prmt) prmt.style.display = 'none';
  };
  reader.readAsDataURL(input.files[0]);
}

/** Actualiza la imagen del hero */
function updateHeroImg(input) {
  if (!input?.files?.[0]) return;
  const reader = new FileReader();
  reader.onload = e => {
    const d = e.target.result;
    saveExtraImg('hero', d);

    // Actualizar en la página
    const img = document.getElementById('heroImg');
    const ph  = document.getElementById('heroPlaceholder');
    if (img) { img.src = d; img.classList.remove('hidden'); }
    if (ph)  ph.style.display = 'none';

    // Actualizar preview en admin
    const prev = document.getElementById('heroAdminPreview');
    const prmt = document.getElementById('heroUploadPrompt');
    if (prev) { prev.src = d; prev.classList.remove('hidden'); }
    if (prmt) prmt.style.display = 'none';
  };
  reader.readAsDataURL(input.files[0]);
}

/** Actualiza la imagen de "Nosotros" */
function updateAboutImg(input) {
  if (!input?.files?.[0]) return;
  const reader = new FileReader();
  reader.onload = e => {
    const d = e.target.result;
    saveExtraImg('about', d);

    // Actualizar en la página
    const img = document.getElementById('aboutImg');
    const ph  = document.getElementById('aboutPlaceholder');
    if (img) { img.src = d; img.classList.remove('hidden'); }
    if (ph)  ph.style.display = 'none';

    // Actualizar preview en admin
    const prev = document.getElementById('aboutAdminPreview');
    const prmt = document.getElementById('aboutUploadPrompt');
    if (prev) { prev.src = d; prev.classList.remove('hidden'); }
    if (prmt) prmt.style.display = 'none';
  };
  reader.readAsDataURL(input.files[0]);
}


/* ══════════════════════════════════════
   INICIALIZACIÓN — HASH POR DEFECTO
══════════════════════════════════════ */

/**
 * Al cargar la página, si nunca se ha configurado contraseña,
 * genera y guarda el hash de la contraseña por defecto "festin2025".
 */
(async function initPasswordHash() {
  if (!localStorage.getItem('festin_pass_hash')) {
    const hash = await sha256('festin2025');
    saveHash(hash);
  }
})();
