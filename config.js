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

  // authorPageUrl: tu página de autor en Amazon (Author Central). Si está vacía se usa url.
  // associateTag: tu ID de Amazon Afiliados (ej. "trazoclaro-21") para medir ventas. Opcional.
  stores: {
    es: {
      label: "Amazon España",
      shortLabel: "ES",
      domain: "www.amazon.es",
      url: "https://www.amazon.es/s?k=Vicente+Barrera+Fonseca+libros+para+colorear",
      authorPageUrl: "",
      associateTag: "",
    },
    com: {
      label: "Amazon EE. UU. / Internacional",
      shortLabel: "INT",
      domain: "www.amazon.com",
      url: "https://www.amazon.com/s?k=Vicente+Barrera+Fonseca+coloring+book",
      authorPageUrl: "",
      associateTag: "",
    },
  },

  // Libros publicados. Para enlazar directo a la ficha pega el ASIN de cada tienda
  // (lo ves en KDP > Estantería, o en la URL de Amazon: /dp/ASIN). Si está vacío,
  // el botón busca el título exacto en Amazon. price es opcional (ej. "7,99 €").
  books: [
    {
      id: "7-dias-creacion",
      collection: "biblia",
      title: "Los 7 Días de la Creación",
      subtitle: "Cuento para colorear de Génesis 1 y 2",
      searchTitle: "Los 7 Días de la Creación Cuento para Colorear",
      language: "Español",
      audience: "4 a 8 años",
      pages: 92,
      illustrations: 40,
      cover: "assets/book-7-dias-creacion",
      asinEs: "B0HWDKJDV1",
      asinCom: "B0HWDKJDV1",
      priceEs: "",
      priceCom: "",
      preview: {
        mode: "story",
        spreads: [
          {
            kicker: "Día 4",
            heading: "El Sol, la Luna y las Estrellas",
            body: "Dios llenó el cielo de luces brillantes para iluminar cada día y acompañar la noche.",
            verse: "«Hizo Dios las dos grandes lumbreras...» — Génesis 1:16",
            page: 1,
          },
          {
            kicker: "Día 5",
            heading: "Las Aves del Cielo",
            body: "Con colores y cantos, Dios creó a los pájaros para volar libres entre los árboles.",
            verse: "«Vuelen aves sobre la tierra...» — Génesis 1:20",
            page: 2,
          },
        ],
      },
    },
    {
      id: "taller-topo",
      collection: "jovenes",
      title: "El Taller del Topo",
      subtitle: "Libro para colorear cozy & comfy",
      searchTitle: "El Taller del Topo Libro para Colorear Cozy Comfy",
      language: "Español",
      audience: "Niños, jóvenes y adultos",
      pages: 84,
      illustrations: 40,
      cover: "assets/book-taller-topo",
      asinEs: "B0HVS8W2YZ",
      asinCom: "B0HVS8W2YZ",
      priceEs: "",
      priceCom: "",
      preview: {
        mode: "single-sided",
        lang: "es",
      },
    },
    {
      id: "forest-ponies",
      collection: "ninos",
      title: "Enchanted Forest Ponies",
      subtitle: "Ponis, cervatillos y flores mágicas",
      searchTitle: "Enchanted Forest Ponies Coloring Book for Girls",
      language: "Inglés",
      audience: "6 a 10 años",
      pages: 84,
      illustrations: 40,
      cover: "assets/book-forest-ponies",
      asinEs: "B0HWDJYQV5",
      asinCom: "B0HWDJYQV5",
      priceEs: "",
      priceCom: "",
      preview: {
        mode: "single-sided",
        lang: "en",
      },
    },
    {
      id: "cozy-friends",
      collection: "jovenes",
      title: "Cozy Friends at Home",
      subtitle: "Capibaras, ositos y gatitos en casa",
      searchTitle: "Cozy Friends at Home Cute Comfy Coloring Book",
      language: "Inglés",
      audience: "Niños, jóvenes y adultos",
      pages: 84,
      illustrations: 40,
      cover: "assets/book-cozy-friends",
      asinEs: "B0HW1FQKHK",
      asinCom: "B0HW1FQKHK",
      priceEs: "",
      priceCom: "",
      preview: {
        mode: "single-sided",
        lang: "en",
      },
    },
  ],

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
      shortLabel: "Niños y cuentos",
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
    },
    {
      id: "jovenes",
      tone: "#8fb48a",
      category: "jovenes",
      shortLabel: "Jóvenes y cozy",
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
    },
    {
      id: "biblia",
      tone: "#7fa8d6",
      category: "biblia",
      shortLabel: "Historias de la Biblia",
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
