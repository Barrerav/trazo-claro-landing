(function () {
  const cfg = window.STORE_CONFIG;
  if (!cfg) return;

  let activeStore = detectStore();
  let activeFilter = "all";

  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => Array.from(document.querySelectorAll(sel));

  // Tienda por defecto: la elegida antes; si no, Amazon España para visitantes
  // de España y Amazon.com para el resto (Latinoamérica y otros países).
  function detectStore() {
    try {
      const saved = localStorage.getItem("store");
      if (saved === "es" || saved === "com") return saved;
    } catch {}
    const lang = (navigator.language || "").toLowerCase();
    const zone = (Intl.DateTimeFormat().resolvedOptions().timeZone || "").toLowerCase();
    if (lang === "es-es" || /^(ca|eu|gl)\b/.test(lang)) return "es";
    if (zone === "europe/madrid" || zone === "atlantic/canary" || zone === "africa/ceuta") return "es";
    return lang.startsWith("es") && !lang.includes("-") ? "es" : "com";
  }

  function withTag(url) {
    const tag = cfg.stores[activeStore].associateTag;
    if (!tag) return url;
    const u = new URL(url);
    u.searchParams.set("tag", tag);
    return u.toString();
  }

  function getStoreUrl() {
    const store = cfg.stores[activeStore];
    return withTag(store.authorPageUrl || store.url);
  }

  function getBookUrl(book) {
    const store = cfg.stores[activeStore];
    const asin = activeStore === "es" ? book.asinEs : book.asinCom;
    const url = asin
      ? `https://${store.domain}/dp/${asin}`
      : `https://${store.domain}/s?k=${encodeURIComponent(`${book.searchTitle} ${cfg.brand.authorName}`)}&i=stripbooks`;
    return withTag(url);
  }

  function booksIn(category) {
    return (cfg.books || []).filter((b) => category === "all" || b.collection === category);
  }

  function showBooks(category) {
    activeFilter = category;
    $$(".filter-chip").forEach((c) => {
      const active = c.dataset.filter === category;
      c.classList.toggle("is-active", active);
      c.setAttribute("aria-selected", String(active));
    });
    renderBooks();
  }

  function applyBrand() {
    document.title = `${cfg.brand.name}: Libros para colorear en Amazon`;
    const brandMark = $("#brand-mark");
    if (brandMark && !brandMark.querySelector("img")) {
      brandMark.textContent = cfg.brand.shortMark;
    }
    $("#brand-name").textContent = cfg.brand.name;
    $("#footer-brand-name").textContent = cfg.brand.name;
    $("#footer-location").textContent = cfg.brand.location;
    const hasInstagram = Boolean(cfg.brand.instagramUrl);
    $$("[data-requires-instagram]").forEach((el) => {
      el.hidden = !hasInstagram;
    });
    if (hasInstagram) {
      $("#instagram-handle-label").textContent = cfg.brand.instagramHandle;
      $("#banner-instagram-cta").href = cfg.brand.instagramUrl;
      $("#footer-instagram").href = cfg.brand.instagramUrl;
      $("#faq-contact-link").href = cfg.brand.instagramUrl;
    }
    const footerEmail = $("#footer-email");
    if (cfg.brand.contactEmail) {
      footerEmail.href = `mailto:${cfg.brand.contactEmail}`;
      footerEmail.hidden = false;
    } else {
      footerEmail.hidden = true;
    }
    $("#lead-title").textContent = cfg.leadMagnet.freePackTitle;
    $("#lead-subtitle").textContent = cfg.leadMagnet.freePackSubtitle;

    const year = new Date().getFullYear();
    $("#footer-copy").textContent = `© ${year} ${cfg.brand.name} · ${cfg.brand.authorName}. Todos los derechos reservados.`;
  }

  function imageSources(src) {
    const base = src.replace(/\.jpg$/, "");
    const set = (ext) => [480, 800, 1152].map((w) => `${base}-${w}.${ext} ${w}w`).join(", ");
    return { avif: set("avif"), webp: set("webp") };
  }

  function updateStoreLinks() {
    const storeUrl = getStoreUrl();
    const storeLabel = cfg.stores[activeStore].label;

    ["#nav-amazon-cta", "#mobile-amazon-cta", "#quality-amazon-cta", "#banner-amazon-cta", "#sticky-amazon-cta", "#author-page-cta"].forEach(
      (id) => {
        const el = $(id);
        if (el) {
          el.href = storeUrl;
          el.title = `Abrir en ${storeLabel}`;
        }
      }
    );

    $$(".store-btn").forEach((b) => {
      const isActive = b.dataset.store === activeStore;
      b.classList.toggle("is-active", isActive);
      b.setAttribute("aria-pressed", String(isActive));
    });

    const domain = cfg.stores[activeStore].domain.replace("www.", "");
    const storePretty = `${domain.charAt(0).toUpperCase()}${domain.slice(1)}`;
    $("#nav-amazon-label").textContent = `Ver en ${storePretty}`;
    $("#sticky-amazon-cta span").textContent = `Ver libros en ${storePretty}`;

    renderBooks();
    if (syncHeroBookStore) syncHeroBookStore();
  }

  let toastTimer;
  function showStoreToast() {
    const toast = $("#store-toast");
    toast.textContent =
      activeStore === "es"
        ? "Listo: los enlaces abren ahora Amazon España."
        : "Listo: los enlaces abren ahora Amazon.com (EE. UU., Latinoamérica y resto del mundo).";
    toast.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("is-visible"), 3200);
  }

  function renderBooks() {
    const grid = $("#books-grid");
    const items = booksIn(activeFilter);
    const storeShort = activeStore === "es" ? "Amazon.es" : "Amazon.com";

    grid.innerHTML = items
      .map((book) => {
        const collection = cfg.collections.find((c) => c.category === book.collection);
        const price = activeStore === "es" ? book.priceEs : book.priceCom;
        const sources = (ext) => `${book.cover}-320.${ext} 320w, ${book.cover}-640.${ext} 640w`;
        const sizes = "(max-width: 768px) 92vw, (max-width: 1024px) 46vw, 270px";
        return `
      <article class="book-card" style="--tone: ${(collection && collection.tone) || "var(--main)"}">
        <a class="book-cover" href="${getBookUrl(book)}" target="_blank" rel="noopener noreferrer" tabindex="-1" aria-hidden="true">
          <picture>
            <source type="image/avif" srcset="${sources("avif")}" sizes="${sizes}" />
            <source type="image/webp" srcset="${sources("webp")}" sizes="${sizes}" />
            <img src="${book.cover}.jpg" alt="" width="640" height="649" loading="lazy" decoding="async" />
          </picture>
        </a>
        <div class="book-body">
          <div class="book-tags">
            <span class="badge">${collection ? collection.shortLabel : ""}</span>
            <span class="book-lang">${book.language}</span>
          </div>
          <h3>${book.title}</h3>
          <p>${book.subtitle}</p>
          <ul class="book-meta" aria-label="Datos del libro">
            <li>${book.illustrations} dibujos</li>
            <li>${book.pages} págs.</li>
            <li>${book.audience}</li>
          </ul>
          <div class="book-buy">
            ${price ? `<span class="book-price">${price}</span>` : ""}
            <a class="btn btn-primary btn-sm" href="${getBookUrl(book)}" target="_blank" rel="noopener noreferrer"
               aria-label="Ver ${book.title} en ${storeShort}">
              Ver en ${storeShort}
              <i class="ph ph-arrow-up-right" aria-hidden="true"></i>
            </a>
          </div>
        </div>
      </article>`;
      })
      .join("");
  }

  function renderCollections() {
    const grid = $("#collections-grid");
    const items = cfg.collections;

    grid.innerHTML = items
      .map(
        (item, idx) => `
      <article class="collection-card" style="--tone: ${item.tone || "var(--main)"}" data-rb-spotlight data-rb-reveal data-rb-delay="${idx * 80}">
        <div class="collection-media">
          <picture>
            <source type="image/avif" srcset="${imageSources(item.image).avif}" sizes="(max-width: 768px) 92vw, (max-width: 1024px) 46vw, 384px" />
            <source type="image/webp" srcset="${imageSources(item.image).webp}" sizes="(max-width: 768px) 92vw, (max-width: 1024px) 46vw, 384px" />
            <img src="${item.image}" alt="${item.imageAlt}" width="1152" height="864" loading="lazy" decoding="async" />
          </picture>
        </div>
        <div class="collection-body">
          <span class="badge">${item.badge}</span>
          <h3>${item.title}</h3>
          <p>${item.summary}</p>
          <div class="collection-specs">${item.specs}</div>
          <div class="collection-actions">
            <a class="btn btn-primary btn-sm" href="#libros" data-show-books="${item.category}">
              Ver sus libros (${booksIn(item.category).length})
              <i class="ph ph-arrow-down" aria-hidden="true"></i>
            </a>
            <button
              type="button"
              class="btn btn-secondary btn-sm"
              data-open-modal="${item.id}"
            >
              Detalles
            </button>
          </div>
        </div>
      </article>`
      )
      .join("");

    $$("[data-open-modal]").forEach((btn) => {
      btn.addEventListener("click", () => openModal(btn.dataset.openModal));
    });
    $$("[data-show-books]").forEach((link) => {
      link.addEventListener("click", () => showBooks(link.dataset.showBooks));
    });

    if (window.ReactBits) {
      window.ReactBits.refresh(grid);
    }
  }

  function renderPillars() {
    const grid = $("#pillars-grid");
    grid.innerHTML = cfg.qualityPillars
      .map(
        (p, idx) => `
      <article class="pillar-card" data-rb-spotlight data-rb-reveal data-rb-delay="${idx * 70}">
        <div class="pillar-top">
          <span class="pillar-icon"><i class="ph ${p.icon}" aria-hidden="true"></i></span>
          <span class="pillar-num">${p.number}</span>
        </div>
        <h3>${p.title}</h3>
        <p>${p.description}</p>
      </article>`
      )
      .join("");
  }

  function renderFaqs() {
    const list = $("#faq-list");
    list.innerHTML = cfg.faqs
      .map(
        (item, idx) => `
      <div class="faq-item ${idx === 0 ? "is-open" : ""}">
        <button
          type="button"
          class="faq-trigger"
          aria-expanded="${idx === 0 ? "true" : "false"}"
          aria-controls="faq-panel-${idx}"
        >
          <span>${item.question}</span>
          <i class="ph ph-plus" aria-hidden="true"></i>
        </button>
        <div class="faq-panel" id="faq-panel-${idx}" ${idx === 0 ? "" : "hidden"}>
          <p>${item.answer}</p>
        </div>
      </div>`
      )
      .join("");

    $$(".faq-trigger").forEach((trigger) => {
      trigger.addEventListener("click", () => {
        const parent = trigger.closest(".faq-item");
        const panel = parent.querySelector(".faq-panel");
        const isOpen = parent.classList.toggle("is-open");
        trigger.setAttribute("aria-expanded", String(isOpen));
        panel.hidden = !isOpen;
      });
    });
  }

  function openModal(collectionId) {
    const item = cfg.collections.find((c) => c.id === collectionId);
    if (!item) return;

    const modal = $("#collection-modal");
    $("#modal-image").srcset = imageSources(item.image).webp;
    $("#modal-image").sizes = "(max-width: 768px) 92vw, 480px";
    $("#modal-image").src = item.image;
    $("#modal-image").alt = item.imageAlt;
    $("#modal-badge").textContent = item.badge;
    $("#modal-title").textContent = item.title;
    $("#modal-summary").textContent = item.summary;
    $("#modal-specs").textContent = item.specs;
    $("#modal-books-cta").dataset.category = item.category;
    $("#modal-highlights").innerHTML = item.highlights.map((h) => `<li>${h}</li>`).join("");

    modal.hidden = false;
    document.body.style.overflow = "hidden";
    $("#modal-close").focus();
  }

  function closeModal() {
    const modal = $("#collection-modal");
    modal.hidden = true;
    document.body.style.overflow = "";
  }

  function setupInteractions() {
    // Selector de tienda Amazon ES / INT
    $$(".store-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (btn.dataset.store === activeStore) return;
        activeStore = btn.dataset.store;
        try {
          localStorage.setItem("store", activeStore);
        } catch {}
        updateStoreLinks();
        showStoreToast();
      });
    });

    // Filtros de colecciones
    $$(".filter-chip").forEach((chip) => {
      chip.addEventListener("click", () => {
        showBooks(chip.dataset.filter);
      });
    });

    // Menú móvil
    const menuToggle = $("#menu-toggle");
    const mobileMenu = $("#mobile-menu");
    menuToggle.addEventListener("click", () => {
      const open = mobileMenu.hidden;
      mobileMenu.hidden = !open;
      menuToggle.setAttribute("aria-expanded", String(open));
    });
    $$("#mobile-menu a").forEach((link) => {
      link.addEventListener("click", () => {
        mobileMenu.hidden = true;
        menuToggle.setAttribute("aria-expanded", "false");
      });
    });

    // Modal
    $("#modal-close").addEventListener("click", closeModal);
    $("#modal-sample-cta").addEventListener("click", closeModal);
    $("#modal-books-cta").addEventListener("click", (e) => {
      showBooks(e.currentTarget.dataset.category);
      closeModal();
    });
    $("#collection-modal").addEventListener("click", (e) => {
      if (e.target.id === "collection-modal") closeModal();
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !$("#collection-modal").hidden) closeModal();
    });

    // Formulario de muestras gratis
    const form = $("#lead-form");
    const status = $("#form-status");
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      status.classList.remove("is-error");

      const name = $("#lead-name").value.trim();
      const email = $("#lead-email").value.trim();
      const topic = $("#lead-topic").value;

      if (!name || !email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        status.classList.add("is-error");
        status.textContent = "Por favor escribe tu nombre y un correo electrónico válido.";
        return;
      }

      if (!cfg.leadMagnet.formEndpoint) {
        status.classList.add("is-error");
        status.textContent = "El envío de muestras estará disponible muy pronto. Mientras tanto, puedes ver los libros en Amazon.";
        return;
      }

      const submitBtn = form.querySelector('[type="submit"]');
      submitBtn.disabled = true;
      status.textContent = "Enviando tu solicitud...";

      const body = new URLSearchParams();
      body.append("fields[name]", name);
      body.append("fields[email]", email);
      body.append(`fields[${cfg.leadMagnet.topicField || "tematica"}]`, topic);
      body.append("ml-submit", "1");
      body.append("anticsrf", "true");

      try {
        const res = await fetch(cfg.leadMagnet.formEndpoint, { method: "POST", body });
        const data = await res.json().catch(() => ({}));
        if (!res.ok || data.success === false) throw new Error("Error al enviar");
        form.reset();
        status.textContent = `Listo, ${name}. Revisa tu correo en unos minutos para descargar tus 3 láminas.`;
      } catch {
        status.classList.add("is-error");
        status.textContent = "No pudimos enviar el formulario ahora mismo. Inténtalo de nuevo en un momento.";
      } finally {
        submitBtn.disabled = false;
      }
    });
  }

  function setupScrollSpy() {
    const navLinks = $$("[data-nav-section]");
    if (!navLinks.length) return;

    const sectionIds = ["libros", "colecciones", "calidad", "muestras", "preguntas"];
    const sections = sectionIds
      .map((id) => document.getElementById(id))
      .filter(Boolean);

    let currentActive = "inicio";

    function setActive(sectionId) {
      if (sectionId === currentActive) return;
      currentActive = sectionId;
      navLinks.forEach((link) => {
        const match = link.dataset.navSection === sectionId;
        link.classList.toggle("is-active", match);
        if (match) {
          link.setAttribute("aria-current", "location");
        } else {
          link.removeAttribute("aria-current");
        }
      });
    }

    function onScroll() {
      const scrollY = window.scrollY;
      const nearBottom =
        window.innerHeight + scrollY >= document.documentElement.scrollHeight - 40;

      if (nearBottom && sections.length) {
        setActive(sections[sections.length - 1].id);
        return;
      }

      const triggerY = scrollY + 140;
      let activeId = "inicio";
      for (const sec of sections) {
        if (sec.offsetTop <= triggerY) {
          activeId = sec.id;
        }
      }
      setActive(activeId);
    }

    // Al hacer clic se fija la sección elegida y se ignora el scroll suave
    // hasta que termina, para que el menú no salte por las secciones intermedias.
    let lockUntil = 0;
    let unlockTimer;
    function unlock() {
      lockUntil = 0;
      onScroll();
    }

    navLinks.forEach((link) => {
      link.addEventListener("click", () => {
        setActive(link.dataset.navSection);
        lockUntil = Date.now() + 1500;
        clearTimeout(unlockTimer);
        unlockTimer = setTimeout(unlock, 1500);
      });
    });

    window.addEventListener("scrollend", () => {
      if (lockUntil) {
        clearTimeout(unlockTimer);
        unlock();
      }
    });

    window.addEventListener(
      "scroll",
      () => {
        if (Date.now() < lockUntil) return;
        onScroll();
      },
      { passive: true }
    );
    window.addEventListener("resize", onScroll, { passive: true });
    onScroll();
  }

  let syncHeroBookStore = null;

  // Libro 3D del hero: animación fiel (hojas por delante), reverso auténtico,
  // pausa al pasar el cursor y control manual de páginas y títulos.
  function setupHeroBook() {
    const specimen = $("#hero-specimen");
    const stage = $("#book-stage");
    const book = $("#book3d");
    const dotsWrap = $("#book3d-dots");
    const prevBtn = $("#book3d-prev");
    const nextBtn = $("#book3d-next");
    const amazonLink = $("#book3d-amazon");
    const amazonLabel = $("#book3d-amazon-label");
    const stepBadge = $("#book3d-step");
    const titleEl = $("#book3d-title");
    const hintEl = $("#book3d-hint");
    const books = cfg.books || [];
    if (!stage || !book || !books.length) return;

    const leaves = [
      book.querySelector('[data-leaf="0"]'),
      book.querySelector('[data-leaf="1"]'),
    ];
    const slot = (name) => book.querySelector(`[data-slot="${name}"]`);
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const wait = (ms) => new Promise((r) => setTimeout(r, ms));
    const pagePath = (b, n) => `assets/pages/${b.id}-${n}.webp`;

    const STEP_LABELS = ["Portada", "Interior 1/2", "Interior 2/2"];
    const STEP_DURATIONS = [2200, 3200, 3200];

    let bookIndex = 0;
    let step = 0; // 0 = portada cerrada, 1 = pliego 1, 2 = pliego 2
    let visible = true;
    let paused = false;
    let busy = false;
    let autoTimer = null;
    let interacted = false;

    function buildLeftPage(b, spreadIdx) {
      const p = b.preview || { mode: "single-sided", lang: "es" };
      if (p.mode === "story" && p.spreads && p.spreads[spreadIdx]) {
        const s = p.spreads[spreadIdx];
        return `
          <div class="book3d-story">
            <span class="book3d-story-kicker">${s.kicker}</span>
            <h4 class="book3d-story-title">${s.heading}</h4>
            <p class="book3d-story-body">${s.body}</p>
            <blockquote class="book3d-story-verse">${s.verse}</blockquote>
          </div>`;
      }
      const isEn = p.lang === "en";
      if (spreadIdx === 0) {
        return `
          <div class="book3d-tip">
            <div class="book3d-tip-box">
              <p class="book3d-tip-title">${isEn ? "Single-Sided Pages" : "Impresión a una cara"}</p>
              <p class="book3d-tip-text">${
                isEn
                  ? "Every drawing is printed on the right page with a blank reverse to protect the next illustration."
                  : "Cada dibujo va en la página derecha con reverso en blanco para proteger la siguiente lámina."
              }</p>
            </div>
            <div class="book3d-swatches" aria-hidden="true">
              <span class="book3d-swatches-label">${isEn ? "25 color test swatches included" : "Incluye 25 casillas de prueba"}</span>
              <div class="book3d-swatches-grid">${"<span></span>".repeat(10)}</div>
            </div>
          </div>`;
      }
      return `
        <div class="book3d-blank">
          <span class="book3d-blank-badge">
            <i class="ph ph-check-circle" aria-hidden="true"></i>
            <span>${isEn ? "Blank reverse · marker-friendly" : "Reverso en blanco · apto rotuladores"}</span>
          </span>
        </div>`;
    }

    function preload(b) {
      return Promise.all(
        [`${b.cover}-640.webp`, pagePath(b, 1), pagePath(b, 2)].map(
          (src) =>
            new Promise((resolve) => {
              const img = new Image();
              img.onload = img.onerror = resolve;
              img.src = src;
            })
        )
      );
    }

    function updateStoreLink() {
      const b = books[bookIndex];
      const domain = cfg.stores[activeStore].domain.replace("www.", "");
      const storePretty = `${domain.charAt(0).toUpperCase()}${domain.slice(1)}`;
      amazonLink.href = getBookUrl(b);
      amazonLink.setAttribute("aria-label", `Ver ${b.title} en ${storePretty}`);
      amazonLabel.textContent = `Ver en ${storePretty}`;
    }

    syncHeroBookStore = updateStoreLink;

    function updateDots() {
      if (!dotsWrap) return;
      dotsWrap.querySelectorAll(".book3d-dot").forEach((dot, idx) => {
        const active = idx === bookIndex;
        dot.classList.toggle("is-active", active);
        dot.setAttribute("aria-selected", String(active));
      });
    }

    function applyBook(b) {
      slot("cover").src = `${b.cover}.jpg`;
      slot("cover").alt = `Portada de ${b.title}`;
      slot("cover-avif").srcset = `${b.cover}-320.avif 320w, ${b.cover}-640.avif 640w`;
      slot("cover-webp").srcset = `${b.cover}-320.webp 320w, ${b.cover}-640.webp 640w`;

      const p1 = (b.preview && b.preview.spreads && b.preview.spreads[0]?.page) || 1;
      const p2 = (b.preview && b.preview.spreads && b.preview.spreads[1]?.page) || 2;
      slot("page-1").src = pagePath(b, p1);
      slot("page-2").src = pagePath(b, p2);
      slot("left-1").innerHTML = buildLeftPage(b, 0);
      slot("left-2").innerHTML = buildLeftPage(b, 1);

      titleEl.textContent = b.title;
      book.setAttribute("aria-label", `Hojear ${b.title}`);
      updateStoreLink();
      updateDots();
    }

    function applyStep(nextStep) {
      step = nextStep;
      book.classList.toggle("is-open", step > 0);
      leaves[0].classList.toggle("is-flipped", step >= 1);
      leaves[1].classList.toggle("is-flipped", step >= 2);
      stepBadge.textContent = STEP_LABELS[step];
    }

    function clearTimer() {
      clearTimeout(autoTimer);
      autoTimer = null;
    }

    function scheduleNext(customDelay) {
      clearTimer();
      if (reduced || paused || !visible || document.hidden || busy) return;
      const delay = typeof customDelay === "number" ? customDelay : STEP_DURATIONS[step];
      autoTimer = setTimeout(() => {
        advance(false);
      }, delay);
    }

    async function swapToBook(targetIdx, targetStep = 0) {
      if (busy) return;
      busy = true;
      clearTimer();

      const nextBook = books[targetIdx];
      const preloadPromise = preload(nextBook);

      if (step === 2) {
        applyStep(1);
        await wait(reduced ? 0 : 280);
      }
      if (step === 1) {
        applyStep(0);
        await wait(reduced ? 0 : 520);
      }

      await preloadPromise;
      stage.classList.add("is-swapping");
      await wait(reduced ? 0 : 280);

      bookIndex = targetIdx;
      applyBook(nextBook);
      applyStep(0);
      await wait(reduced ? 0 : 40);
      stage.classList.remove("is-swapping");

      if (targetStep > 0) {
        await wait(reduced ? 0 : 180);
        applyStep(targetStep);
      }

      busy = false;
      scheduleNext();
    }

    async function advance(fromUser) {
      if (busy) return;
      if (fromUser && !interacted) {
        interacted = true;
        if (hintEl) hintEl.classList.add("is-dismissed");
      }
      if (step < 2) {
        applyStep(step + 1);
        scheduleNext();
      } else {
        const nextIdx = (bookIndex + 1) % books.length;
        await swapToBook(nextIdx, 0);
      }
    }

    async function goBack() {
      if (busy) return;
      if (!interacted) {
        interacted = true;
        if (hintEl) hintEl.classList.add("is-dismissed");
      }
      if (step > 0) {
        applyStep(step - 1);
        scheduleNext();
      } else {
        const prevIdx = (bookIndex - 1 + books.length) % books.length;
        await swapToBook(prevIdx, 1);
      }
    }

    // Construir puntitos selectores de libro
    if (dotsWrap) {
      dotsWrap.innerHTML = books
        .map(
          (b, idx) =>
            `<button type="button" class="book3d-dot${idx === 0 ? " is-active" : ""}" role="tab" aria-selected="${
              idx === 0 ? "true" : "false"
            }" aria-label="Ver ${b.title}" title="${b.title}" data-book-dot="${idx}"></button>`
        )
        .join("");

      dotsWrap.addEventListener("click", (e) => {
        const dot = e.target.closest("[data-book-dot]");
        if (!dot) return;
        const targetIdx = Number(dot.dataset.bookDot);
        if (!interacted) {
          interacted = true;
          if (hintEl) hintEl.classList.add("is-dismissed");
        }
        if (targetIdx === bookIndex) {
          advance(true);
        } else {
          swapToBook(targetIdx, 0);
        }
      });
    }

    // Interacción manual: clic/teclado en el libro y botones Anterior / Siguiente
    book.addEventListener("click", () => advance(true));
    book.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        advance(true);
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        advance(true);
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        goBack();
      }
    });

    if (nextBtn) nextBtn.addEventListener("click", () => advance(true));
    if (prevBtn) prevBtn.addEventListener("click", () => goBack());

    // Pausar auto-avance al pasar el cursor o enfocar controles
    if (specimen) {
      specimen.addEventListener("pointerenter", (e) => {
        if (e.pointerType === "mouse") {
          paused = true;
          clearTimer();
        }
      });
      specimen.addEventListener("pointerleave", (e) => {
        if (e.pointerType === "mouse") {
          paused = false;
          scheduleNext(1400);
        }
      });
      specimen.addEventListener("focusin", () => {
        paused = true;
        clearTimer();
      });
      specimen.addEventListener("focusout", (e) => {
        if (!specimen.contains(e.relatedTarget)) {
          paused = false;
          scheduleNext(1400);
        }
      });
    }

    document.addEventListener("visibilitychange", () => {
      if (document.hidden) {
        clearTimer();
      } else {
        scheduleNext(1200);
      }
    });

    if ("IntersectionObserver" in window) {
      new IntersectionObserver((entries) => {
        visible = entries[0].isIntersecting;
        if (visible) {
          scheduleNext(1000);
        } else {
          clearTimer();
        }
      }).observe(stage);
    }

    applyBook(books[0]);
    if (reduced) {
      applyStep(1);
    } else {
      applyStep(0);
      scheduleNext(1400);
    }
  }

  function setupMobileBuyBar() {
    const bar = $("#mobile-buy-bar");
    const link = $("#sticky-amazon-cta");
    const hero = $(".hero");
    const form = $("#muestras");
    const footer = $(".site-footer");
    if (!bar || !hero || !("IntersectionObserver" in window)) return;

    const visible = { hero: true, form: false, footer: false };
    function update() {
      const show = !visible.hero && !visible.form && !visible.footer;
      bar.classList.toggle("is-visible", show);
      bar.setAttribute("aria-hidden", String(!show));
      link.tabIndex = show ? 0 : -1;
    }

    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.target === hero) visible.hero = entry.isIntersecting;
        if (entry.target === form) visible.form = entry.isIntersecting;
        if (entry.target === footer) visible.footer = entry.isIntersecting;
      });
      update();
    });
    [hero, form, footer].filter(Boolean).forEach((el) => io.observe(el));
  }

  applyBrand();
  renderPillars();
  renderFaqs();
  renderCollections();
  updateStoreLinks();
  setupInteractions();
  setupScrollSpy();
  setupMobileBuyBar();
  setupHeroBook();
  if (window.ReactBits) {
    window.ReactBits.init();
  }
})();
