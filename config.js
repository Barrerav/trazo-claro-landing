/**
 * CONFIGURACIÓN CENTRAL DE LA LANDING PAGE
 * ------------------------------------------------------------
 * Edita únicamente este archivo para personalizar tu marca,
 * enlaces de Amazon, colecciones, redes sociales y formulario.
 */

window.STORE_CONFIG = {
  brand: {
    name: "Trazo Claro Editorial",
    shortMark: "TC",
    tagline: "Libros para colorear pensados para disfrutar sin prisas",
    authorName: "Vicente Barrera Fonseca",
    location: "Madrid, España · Envíos a todo el mundo vía Amazon",
    instagramHandle: "@trazoclaro.libros",
    // Déjalo vacío para ocultar todos los enlaces y textos de Instagram.
    instagramUrl: "",
    // Déjalo vacío para ocultar el enlace "Contacto" del pie.
    contactEmail: "",
  },

  stores: {
    es: {
      label: "Amazon España",
      shortLabel: "ES",
      url: "https://www.amazon.es/s?k=Vicente+Barrera+Fonseca+libros+para+colorear",
    },
    com: {
      label: "Amazon EE. UU. / Internacional",
      shortLabel: "INT",
      url: "https://www.amazon.com/s?k=Vicente+Barrera+Fonseca+coloring+book",
    },
  },

  leadMagnet: {
    // MailerLite: en tu formulario incrustado, copia la URL del atributo action del <form>.
    // Es del tipo https://assets.mailerlite.com/jsonp/CUENTA/forms/FORMULARIO/subscribe
    // Mientras esté vacío, el formulario avisa de que las muestras estarán disponibles pronto.
    formEndpoint: "",
    // Nombre del campo personalizado de MailerLite donde se guarda la temática elegida.
    topicField: "tematica",
    freePackTitle: "Descarga 3 láminas gratis antes de comprar",
    freePackSubtitle:
      "Elige la temática que prefieras y te enviamos un PDF listo para imprimir en casa.",
  },

  collections: [
    {
      id: "infantil",
      tone: "#f2a93b",
      category: "ninos",
      badge: "Infantil · 4 a 9 años",
      title: "Cuentos y aventuras para niños",
      summary:
        "Dibujos grandes con personajes cercanos y escenas de cuento para entretener a los niños lejos de las pantallas.",
      image: "assets/cat-ninos.jpg",
      imageAlt:
        "Libro para colorear infantil abierto con ilustraciones de animales del bosque y lápices de colores",
      highlights: [
        "Líneas gruesas, fáciles de pintar para manos pequeñas",
        "Escenas con historias cortas para leer mientras colorean",
        "Pensados para tardes tranquilas en casa o viajes largos",
      ],
      specs: "Formato 8.5 × 8.5 in · Papel a una cara · Ediciones en español e inglés",
      amazonUrlEs: "https://www.amazon.es/s?k=Vicente+Barrera+Fonseca",
      amazonUrlCom: "https://www.amazon.com/s?k=Vicente+Barrera+Fonseca",
    },
    {
      id: "jovenes",
      tone: "#8fb48a",
      category: "jovenes",
      badge: "Jóvenes y adultos · Cozy y relajación",
      title: "Dibujos cozy y antiestrés",
      summary:
        "Ilustraciones de estilo Bold & Easy para pasar un rato tranquilo pintando con marcadores de alcohol o lápices de colores.",
      image: "assets/cat-jovenes.jpg",
      imageAlt:
        "Libro para colorear estilo cozy abierto sobre mesa clara con rotuladores de alcohol pastel",
      highlights: [
        "Escenas cotidianas de cafeterías, cuartos acogedores y naturaleza",
        "Reverso en blanco en cada página para proteger el siguiente dibujo",
        "Hoja inicial con 25 casillas para probar tus colores",
      ],
      specs: "Formato 8.5 × 8.5 in · Apto para marcadores de alcohol · 300 DPI",
      amazonUrlEs: "https://www.amazon.es/s?k=Vicente+Barrera+Fonseca",
      amazonUrlCom: "https://www.amazon.com/s?k=Vicente+Barrera+Fonseca",
    },
    {
      id: "biblia",
      tone: "#7fa8d6",
      category: "biblia",
      badge: "Familias · Catequesis y escuela dominical",
      title: "Historias de la Biblia ilustradas",
      summary:
        "Relatos de la Biblia contados de forma sencilla, con un versículo y una lámina grande en cada escena para leer y pintar en familia.",
      image: "assets/cat-biblia.jpg",
      imageAlt:
        "Libro de historias de la Biblia para colorear con ilustración luminosa de la creación y lápices de madera",
      highlights: [
        "Cada doble página trae el relato, un versículo y una pregunta para conversar",
        "Útiles para leer en casa, catequesis o escuela dominical",
        "Ediciones adaptadas tanto para niños pequeños como para jóvenes",
      ],
      specs: "Formato 8.5 × 8.5 in · Doble página narrada · Impresión nítida",
      amazonUrlEs: "https://www.amazon.es/s?k=Vicente+Barrera+Fonseca",
      amazonUrlCom: "https://www.amazon.com/s?k=Vicente+Barrera+Fonseca",
    },
  ],

  qualityPillars: [
    {
      icon: "ph-file-dashed",
      number: "01",
      title: "Páginas impresas a una sola cara",
      description:
        "Cada dibujo va en la página derecha y deja el reverso en blanco. Así la tinta de los rotuladores de alcohol o gel no estropea la ilustración siguiente.",
    },
    {
      icon: "ph-swatches",
      number: "02",
      title: "Prueba de colores integrada",
      description:
        "Al principio de cada libro hay una cuadrícula con 25 casillas para ensayar tus tonos sobre el mismo papel antes de empezar.",
    },
    {
      icon: "ph-pen-nib",
      number: "03",
      title: "Trazos limpios de alta definición",
      description:
        "Preparamos cada lámina a 300 DPI, con fondo blanco puro y contornos negros limpios, respetando el margen interior para que ningún dibujo se corte en el lomo.",
    },
    {
      icon: "ph-book-open-text",
      number: "04",
      title: "Formato cuadrado 8.5 × 8.5 pulgadas",
      description:
        "Un tamaño de 21,6 × 21,6 cm: cómodo sobre la mesa en casa y fácil de guardar en la mochila.",
    },
  ],

  faqs: [
    {
      question: "¿Dónde puedo comprar los libros y cuánto tarda el envío?",
      answer:
        "Los libros se venden en Amazon España, Amazon Estados Unidos y el resto de tiendas internacionales de Amazon. Amazon gestiona la impresión, el envío y las devoluciones según las condiciones de tu país.",
    },
    {
      question: "¿Se pueden usar rotuladores de alcohol sin dañar el siguiente dibujo?",
      answer:
        "Sí. Todas las ilustraciones van en página impar con el reverso en blanco. Si usas rotuladores de alcohol con mucha tinta, conviene poner una hoja suelta debajo para que no marque la página siguiente.",
    },
    {
      question: "¿Tienen libros tanto en español como en inglés?",
      answer:
        "Sí. Publicamos libros en español y también en inglés, según la colección.",
    },
    {
      question: "¿Sirven para colegios, catequesis o escuela dominical?",
      answer:
        "Sí. Las ediciones de historias de la Biblia y cuentos infantiles funcionan muy bien para leer en grupo y repartir actividades con niños o jóvenes.",
    },
    {
      question: "¿Cómo me entero cuando publiquen nuevos títulos?",
      answer:
        "Si te apuntas arriba para bajar las 3 láminas gratis, te avisamos por correo cada vez que salga un libro nuevo.",
    },
  ],
};
