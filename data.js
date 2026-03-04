/* ═══════════════════════════════════════════════════
   FESTÍN DE AMOR — js/data.js
   Datos por defecto de los productos por categoría.
   Se sobreescribe con lo guardado en localStorage.
═══════════════════════════════════════════════════ */

const DEFAULT_DATA = {

  tortas: [
    {
      id: 1,
      name:  "Torta de Chocolate",
      price: "Consultar",
      desc:  "Masa de chocolate húmeda con brigadeiro de chocolate y crema de leche condensada. Perfecta para cumpleaños y celebraciones especiales.",
      badge: "Popular",
      img:   null  // se reemplaza en init con IMGS.torta_chocolate
    },
    {
      id: 2,
      name:  "Torta Blanca Floral",
      price: "Consultar",
      desc:  "Torta elegante rellena de mousse de maracuyá y dulce de leche, decorada con flores naturales y detalles dorados.",
      badge: "Especial",
      img:   null  // IMGS.torta_blanca
    },
    {
      id: 3,
      name:  "Mini Torta de Rollitos",
      price: "45 Bs",
      desc:  "Suave, esponjosa y bañada en queso crema. Perfecta para compartir (¡o no compartir!) con un buen cafecito.",
      badge: "",
      img:   null  // IMGS.mini_torta_canela
    }
  ],

  rollitos: [
    {
      id: 1,
      name:  "Rollito Clásico de Canela",
      price: "Consultar",
      desc:  "Receta tradicional con canela, azúcar morena y glaseado de queso crema con un toque de vainilla.",
      badge: "Popular",
      img:   null  // IMGS.rollito_individual
    },
    {
      id: 2,
      name:  "Mini Rollitos Surtidos",
      price: "Consultar",
      desc:  "Trío irresistible: rollitos mini presentados en cajita junto con brigadeiros de coco y mousse de maracuyá.",
      badge: "",
      img:   null  // IMGS.trio_postres
    },
    {
      id: 3,
      name:  "Rollitos de Canela (Pack)",
      price: "Consultar",
      desc:  "Pack de rollitos de canela presentados elegantemente. Clásico dulce, salado de jamón y queso, o tiramisú.",
      badge: "Nuevo",
      img:   null  // IMGS.rollitos_mini
    }
  ],

  brownies: [
    {
      id: 1,
      name:  "Brownies Corazón",
      price: "25 Bs",
      desc:  "Pack de 3 brownies tamaño normal, súper húmedos y chocolatosos, decorados con amor. Presentados en cajita lista para regalar.",
      badge: "Popular",
      img:   null  // IMGS.brownies_corazon
    },
    {
      id: 2,
      name:  "Pack Navideño de Brownies",
      price: "50 Bs",
      desc:  "Pack especial de 9 brownies decorados temáticamente. Perfectos para regalar y compartir en celebraciones.",
      badge: "Especial",
      img:   null  // IMGS.brownies_navidad
    }
  ],

  postres: [
    {
      id: 1,
      name:  "Mousse de Maracuyá",
      price: "Consultar",
      desc:  "Vasitos de mousse de maracuyá, el postre perfecto para endulzar cualquier celebración. Cremoso y refrescante.",
      badge: "",
      img:   null  // IMGS.mousse_maracuya
    },
    {
      id: 2,
      name:  "Brigadeiros de Coco",
      price: "Consultar",
      desc:  "Brigadeiros artesanales rebozados en coco rallado. Suaves, cremosos y llenos de sabor. Ideales para mesas de postres.",
      badge: "",
      img:   null  // IMGS.trio_postres
    }
  ],

  especiales: [
    {
      id: 1,
      name:  "Taza Amorosa",
      price: "70 Bs",
      desc:  "Torta de cacao esponjosa con relleno de dulce de leche y crema decorada. Incluye taza reutilizable de cerámica. Empaque listo para regalar.",
      badge: "Especial",
      img:   null  // IMGS.taza_amorosa
    }
  ]

};

/* Inyectar imágenes desde IMGS (definido en images.js) */
function injectDefaultImages() {
  const map = {
    tortas:    ['torta_chocolate', 'torta_blanca',      'mini_torta_canela'],
    rollitos:  ['rollito_individual','trio_postres',    'rollitos_mini'],
    brownies:  ['brownies_corazon',  'brownies_navidad'],
    postres:   ['mousse_maracuya',   'trio_postres'],
    especiales:['taza_amorosa']
  };
  Object.keys(map).forEach(cat => {
    map[cat].forEach((imgKey, i) => {
      if (DEFAULT_DATA[cat][i]) {
        DEFAULT_DATA[cat][i].img = (typeof IMGS !== 'undefined' && IMGS[imgKey]) || null;
      }
    });
  });
}
