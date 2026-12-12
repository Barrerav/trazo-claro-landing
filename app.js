(function () {
  const cfg = window.STORE_CONFIG;
  if (!cfg) return;

  let activeStore = "es";
  let activeFilter = "all";

  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => Array.from(document.querySelectorAll(sel));

  function getStoreUrl(collection) {
    if (collection) {
      return activeStore === "es"
        ? collection.amazonUrlEs || cfg.stores.es.url
        : collection.amazonUrlCom || cfg.stores.com.url;
    }
    return cfg.stores[activeStore].url;
  }

  function applyBrand() {
    document.title = `${cfg.brand.name}: Libros para colorear en Amazon`;
    $("#brand-mark").textContent = cfg.brand.shortMark;
    $("#brand-name").textContent = cfg.brand.name;
    $("#footer-brand-name").textContent = cfg.brand.name;
    $("#footer-location").textContent = cfg.brand.location;
    $("#instagram-handle-label").textContent = cfg.brand.instagramHandle;
    $("#banner-instagram-cta").href = cfg.brand.instagramUrl;
    $("#footer-instagram").href = cfg.brand.instagramUrl;
    $("#footer-email").href = `mailto:${cfg.brand.contactEmail}`;
    $("#lead-title").textContent = cfg.leadMagnet.freePackTitle;
    $("#lead-subtitle").textContent = cfg.leadMagnet.freePackSubtitle;

    const year = new Date().getFullYear();
    $("#footer-copy").textContent = `© ${year} ${cfg.brand.name} · ${cfg.brand.authorName}. Todos los derechos reservados.`;
  }

  function updateStoreLinks() {
    const storeUrl = getStoreUrl();
    const storeLabel = cfg.stores[activeStore].label;

    ["#nav-amazon-cta", "#mobile-amazon-cta", "#quality-amazon-cta", "#banner-amazon-cta"].forEach(
      (id) => {
        const el = $(id);
        if (el) {
          el.href = storeUrl;
          el.title = `Abrir en ${storeLabel}`;
        }
      }
    );

    renderCollections();
  }

  function renderCollections() {
    const grid = $("#collections-grid");
    const items =
      activeFilter === "all"
        ? cfg.collections
        : cfg.collections.filter((c) => c.category === activeFilter);

    grid.innerHTML = items
      .map(
        (item, idx) => `
      <article class="collection-card" data-rb-spotlight data-rb-reveal data-rb-delay="${idx * 80}">
        <div class="collection-media">
          <img src="${item.image}" alt="${item.imageAlt}" loading="lazy" />
        </div>
        <div class="collection-body">
          <span class="badge">${item.badge}</span>
          <h3>${item.title}</h3>
          <p>${item.summary}</p>
          <div class="collection-specs">${item.specs}</div>
          <div class="collection-actions">
            <a
              class="btn btn-primary btn-sm"
              href="${getStoreUrl(item)}"
              target="_blank"
              rel="noopener noreferrer"
            >
              Ver en Amazon
              <i class="ph ph-arrow-up-right" aria-hidden="true"></i>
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
    $("#modal-image").src = item.image;
    $("#modal-image").alt = item.imageAlt;
    $("#modal-badge").textContent = item.badge;
    $("#modal-title").textContent = item.title;
    $("#modal-summary").textContent = item.summary;
    $("#modal-specs").textContent = item.specs;
    $("#modal-amazon-cta").href = getStoreUrl(item);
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
        activeStore = btn.dataset.store;
        $$(".store-btn").forEach((b) => {
          const isActive = b === btn;
          b.classList.toggle("is-active", isActive);
          b.setAttribute("aria-pressed", String(isActive));
        });
        updateStoreLinks();
      });
    });

    // Filtros de colecciones
    $$(".filter-chip").forEach((chip) => {
      chip.addEventListener("click", () => {
        activeFilter = chip.dataset.filter;
        $$(".filter-chip").forEach((c) => {
          const active = c === chip;
          c.classList.toggle("is-active", active);
          c.setAttribute("aria-selected", String(active));
        });
        renderCollections();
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

      if (cfg.leadMagnet.formEndpoint) {
        try {
          status.textContent = "Enviando tu solicitud...";
          const res = await fetch(cfg.leadMagnet.formEndpoint, {
            method: "POST",
            headers: { "Content-Type": "application/json", Accept: "application/json" },
            body: JSON.stringify({ name, email, topic }),
          });
          if (!res.ok) throw new Error("Error al enviar");
          form.reset();
          status.textContent = `Listo, ${name}. Revisa tu correo en unos minutos para descargar tus 3 láminas.`;
        } catch {
          status.classList.add("is-error");
          status.textContent = "No pudimos enviar el formulario ahora mismo. Inténtalo de nuevo en un momento.";
        }
      } else {
        form.reset();
        status.textContent = `Listo, ${name}. Esto es una vista previa: conecta Formspree o Brevo en config.js para recibir correos reales.`;
      }
    });
  }

  function setupScrollSpy() {
    const navLinks = $$("[data-nav-section]");
    if (!navLinks.length) return;

    const sectionIds = ["colecciones", "calidad", "muestras", "preguntas"];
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

    navLinks.forEach((link) => {
      link.addEventListener("click", () => {
        setActive(link.dataset.navSection);
      });
    });

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    onScroll();
  }

  applyBrand();
  renderPillars();
  renderFaqs();
  updateStoreLinks();
  setupInteractions();
  setupScrollSpy();
  if (window.ReactBits) {
    window.ReactBits.init();
  }
})();
