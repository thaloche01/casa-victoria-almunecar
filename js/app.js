/* ============================================================================
 *  CASA VICTORIA — Logique interactive (i18n FR/EN/ES, Galerie & Lightbox,
 *  Vidéo drone YouTube lazy, Avis dynamiques, Formulaire devis direct)
 * ============================================================================ */

(() => {
  const state = {
    lang: "fr",
    filter: "all",
    showAllReviews: false,
    lightboxIndex: 0,
    filteredPhotos: [],
    config: { ...window.CASA_DATA.FALLBACK_CONFIG },
    reviews: [...window.CASA_DATA.FALLBACK_REVIEWS]
  };

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  function detectInitialLang() {
    const params = new URLSearchParams(window.location.search);
    const q = (params.get("lang") || "").toLowerCase();
    if (["fr", "en", "es"].includes(q)) return q;
    try {
      const saved = localStorage.getItem("casa_victoria_lang");
      if (["fr", "en", "es"].includes(saved)) return saved;
    } catch {
      /* ignore storage restrictions */
    }
    return "fr";
  }

  function t(key) {
    const dict = window.CASA_I18N[state.lang] || window.CASA_I18N.fr;
    return dict[key] !== undefined ? dict[key] : window.CASA_I18N.fr[key];
  }

  /* ---------- Apply Config from tarifs-et-infos.txt ---------- */
  function applyConfig() {
    const cfg = state.config;

    // Text values
    $$("[data-cfg]").forEach((el) => {
      const key = el.getAttribute("data-cfg");
      if (cfg[key]) el.textContent = cfg[key];
    });

    // External URLs
    $$("[data-cfg-href]").forEach((el) => {
      const key = el.getAttribute("data-cfg-href");
      if (cfg[key]) el.setAttribute("href", cfg[key]);
    });

    // Localized availability banner & tariff note
    const langUpper = state.lang.toUpperCase();
    const availText = cfg[`Disponibilite_${langUpper}`] || cfg.Disponibilite_FR;
    const availBanner = $("#availabilityBanner");
    if (availText && availBanner) {
      availBanner.style.display = "inline-flex";
      $("#availabilityText").textContent = availText;
    } else if (availBanner) {
      availBanner.style.display = "none";
    }

    const rateNote = cfg[`Tarif_Note_${langUpper}`] || cfg.Tarif_Note_FR;
    if (rateNote && $("#rateNoteText")) {
      $("#rateNoteText").textContent = rateNote;
    }

    // YouTube links
    const ytId = (cfg.Video_YouTube_ID || "WfSE2UolMQs").trim();
    const ytUrl = `https://youtu.be/${ytId}`;
    if ($("#youtubeExternalLink")) $("#youtubeExternalLink").href = ytUrl;
    if ($("#footerYtLink")) $("#footerYtLink").href = ytUrl;

    // Contact details (WhatsApp)
    const wa = (cfg.WhatsApp_Numero || "").replace(/[^\d]/g, "");
    const waBtn = $("#whatsappBtn");
    if (waBtn) {
      waBtn.style.display = wa ? "inline-flex" : "none";
    }

    // Sync form action and submit button label when Formspree is configured
    const form = $("#bookingForm");
    const formspreeUrl = (cfg.Formspree_URL || "").trim();
    if (form) {
      if (formspreeUrl) {
        form.setAttribute("action", formspreeUrl);
        form.setAttribute("method", "POST");
      } else {
        form.removeAttribute("action");
        form.removeAttribute("method");
      }
    }

    const submitBtn = $("#submitDirectBtn");
    if (submitBtn) {
      submitBtn.textContent = submitBtn.disabled
        ? t("form_btn_sending")
        : formspreeUrl
          ? t("form_btn_send")
          : t("form_btn_email");
    }
  }

  /* ---------- Render Translated Content ---------- */
  function renderLanguage() {
    document.documentElement.lang = state.lang;
    document.title = t("meta_title");
    const metaDesc = $('meta[name="description"]');
    if (metaDesc) metaDesc.setAttribute("content", t("meta_desc"));

    $$(".lang-btn").forEach((btn) => {
      btn.classList.toggle("is-active", btn.dataset.lang === state.lang);
    });

    $$("[data-i18n]").forEach((el) => {
      const key = el.getAttribute("data-i18n");
      const val = t(key);
      if (typeof val === "string") el.textContent = val;
    });

    $$("[data-i18n-ph]").forEach((el) => {
      const key = el.getAttribute("data-i18n-ph");
      const val = t(key);
      if (typeof val === "string") el.setAttribute("placeholder", val);
    });

    // Lists: Spaces, Amenities, Compare cards, FAQ
    fillList("#spaceList1", t("space_1_items"));
    fillList("#spaceList2", t("space_2_items"));
    fillList("#spaceList3", t("space_3_items"));
    fillList("#compareDirectList", t("compare_direct_points"));
    fillList("#compareAirbnbList", t("compare_airbnb_points"));

    const amenitiesEl = $("#amenitiesPills");
    if (amenitiesEl) {
      amenitiesEl.innerHTML = t("amenities_list")
        .map((item) => `<span class="amenity-chip"><span class="dot" aria-hidden="true"></span>${escapeHtml(item)}</span>`)
        .join("");
    }

    renderFAQ();
    renderGallery();
    renderReviews();
    applyConfig();
    updateNightsBadge();
  }

  function fillList(selector, items) {
    const el = $(selector);
    if (!el || !Array.isArray(items)) return;
    el.innerHTML = items.map((item) => `<li>${escapeHtml(item)}</li>`).join("");
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  /* ---------- Gallery & Lightbox ---------- */
  function renderGallery() {
    const grid = $("#galleryGrid");
    if (!grid) return;

    const allPhotos = t("photos") || [];
    state.filteredPhotos =
      state.filter === "all"
        ? allPhotos
        : allPhotos.filter((p) => p.cat === state.filter);

    grid.innerHTML = state.filteredPhotos
      .map((photo, idx) => {
        const featured = state.filter === "all" && idx < 2 ? " is-featured" : "";
        return `
          <button type="button" class="gallery-item${featured}" data-idx="${idx}" aria-label="${escapeHtml(photo.title)}">
            <img src="assets/images/${escapeHtml(photo.file)}" alt="${escapeHtml(photo.title)}" loading="lazy">
            <span class="gallery-caption">${escapeHtml(photo.title)}</span>
          </button>
        `;
      })
      .join("");

    $$(".gallery-item", grid).forEach((btn) => {
      btn.addEventListener("click", () => {
        openLightbox(Number(btn.dataset.idx));
      });
    });
  }

  function openLightbox(index) {
    if (!state.filteredPhotos.length) return;
    state.lightboxIndex = (index + state.filteredPhotos.length) % state.filteredPhotos.length;
    updateLightboxView();
    const lb = $("#lightbox");
    lb.classList.add("is-open");
    lb.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  }

  function closeLightbox() {
    const lb = $("#lightbox");
    lb.classList.remove("is-open");
    lb.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  }

  function updateLightboxView() {
    const photo = state.filteredPhotos[state.lightboxIndex];
    if (!photo) return;
    $("#lightboxImg").src = `assets/images/${photo.file}`;
    $("#lightboxImg").alt = photo.title;
    $("#lightboxTitle").textContent = photo.title;
    $("#lightboxDesc").textContent = photo.desc || "";
    $("#lightboxCounter").textContent = `${state.lightboxIndex + 1} / ${state.filteredPhotos.length}`;
  }

  /* ---------- Reviews ---------- */
  function renderReviews() {
    const grid = $("#reviewsGrid");
    const toggleBtn = $("#toggleReviewsBtn");
    const actionsWrap = $("#reviewsActions");
    if (!grid) return;

    const reviews = state.reviews || [];
    const limit = state.showAllReviews ? reviews.length : 6;
    const visible = reviews.slice(0, limit);

    grid.innerHTML = visible
      .map((r) => {
        const initial = (r.nom || "?").trim().charAt(0).toUpperCase();
        const starsCount = Math.round(r.note || 5);
        const stars = "★".repeat(starsCount) + "☆".repeat(Math.max(0, 5 - starsCount));
        return `
          <article class="review-card">
            <div>
              <div class="review-top">
                <div class="review-author">
                  <div class="review-avatar" aria-hidden="true">${escapeHtml(initial)}</div>
                  <div>
                    <div class="review-name">${escapeHtml(r.nom)}</div>
                    <div class="review-date">${escapeHtml(r.date || "")}</div>
                  </div>
                </div>
                <div class="review-stars" aria-label="${starsCount} / 5">${stars}</div>
              </div>
              <p class="review-text" style="margin-top:0.95rem">« ${escapeHtml(r.texte)} »</p>
            </div>
            <span class="review-source">✓ ${escapeHtml(r.source || "Airbnb")} · ${escapeHtml(t("reviews_verified_badge"))}</span>
          </article>
        `;
      })
      .join("");

    if (actionsWrap && toggleBtn) {
      if (reviews.length > 6) {
        actionsWrap.style.display = "flex";
        toggleBtn.textContent = state.showAllReviews
          ? t("reviews_show_less")
          : `${t("reviews_show_more")} (${reviews.length})`;
      } else {
        actionsWrap.style.display = "none";
      }
    }
  }

  /* ---------- FAQ ---------- */
  function renderFAQ() {
    const container = $("#faqList");
    if (!container) return;
    const faqs = t("faqs") || [];
    container.innerHTML = faqs
      .map(
        (item, idx) => `
        <details class="faq-item"${idx === 0 ? " open" : ""}>
          <summary>
            <span>${escapeHtml(item.q)}</span>
            <span class="faq-icon" aria-hidden="true">+</span>
          </summary>
          <p class="faq-answer">${escapeHtml(item.a)}</p>
        </details>
      `
      )
      .join("");
  }

  /* ---------- YouTube Drone Video Player ---------- */
  function launchDroneVideo() {
    const stage = $("#videoStage");
    if (!stage || stage.dataset.playing === "true") return;
    const ytId = (state.config.Video_YouTube_ID || "WfSE2UolMQs").trim();
    stage.dataset.playing = "true";
    stage.innerHTML = `
      <iframe
        src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(ytId)}?autoplay=1&rel=0"
        title="Casa Victoria Almuñécar — Visite Drone"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
        allowfullscreen>
      </iframe>
    `;
  }

  /* ---------- Direct Booking Inquiry Builder ---------- */
  function updateNightsBadge() {
    const checkin = $("#fCheckin")?.value;
    const checkout = $("#fCheckout")?.value;
    const wrap = $("#nightsWrap");
    const badge = $("#nightsBadge");
    if (!wrap || !badge) return;

    if (checkin && checkout) {
      const d1 = new Date(checkin);
      const d2 = new Date(checkout);
      const diff = Math.round((d2 - d1) / (1000 * 60 * 60 * 24));
      if (diff > 0) {
        badge.textContent = `${diff} ${t("form_nights_label")}`;
        wrap.style.display = "block";
        return;
      }
    }
    wrap.style.display = "none";
  }

  function buildInquiryMessage() {
    const name = ($("#fName")?.value || "").trim();
    const email = ($("#fEmail")?.value || "").trim();
    const checkin = $("#fCheckin")?.value || "-";
    const checkout = $("#fCheckout")?.value || "-";
    const guests = $("#fGuests")?.value || "4";
    const pets = $("#fPets")?.value || "0";
    const spaWinter = $("#fSpaWinter")?.checked;
    const msg = ($("#fMessage")?.value || "").trim();

    if (state.lang === "en") {
      return [
        "Hello Nathalie,",
        "I would like a direct-booking quote for Casa Victoria (Almuñécar):",
        "",
        `• Name: ${name || "-"}`,
        `• Email: ${email || "-"}`,
        `• Check-in: ${checkin}`,
        `• Check-out: ${checkout}`,
        `• Guests: ${guests}`,
        `• Pets: ${pets}`,
        `• Winter heated spa (+€10/day): ${spaWinter ? "Yes" : "No"}`,
        "",
        msg ? `Message:\n${msg}` : ""
      ].filter((line, i, arr) => !(line === "" && arr[i - 1] === "")).join("\n");
    }

    if (state.lang === "es") {
      return [
        "Hola Nathalie,",
        "Me gustaría solicitar un presupuesto en reserva directa para Casa Victoria (Almuñécar):",
        "",
        `• Nombre: ${name || "-"}`,
        `• Correo: ${email || "-"}`,
        `• Llegada: ${checkin}`,
        `• Salida: ${checkout}`,
        `• Huéspedes: ${guests}`,
        `• Mascotas: ${pets}`,
        `• Opción spa climatizado invierno (+10 €/día): ${spaWinter ? "Sí" : "No"}`,
        "",
        msg ? `Mensaje:\n${msg}` : ""
      ].filter((line, i, arr) => !(line === "" && arr[i - 1] === "")).join("\n");
    }

    return [
      "Bonjour Nathalie,",
      "Je souhaiterais recevoir un devis en réservation directe pour Casa Victoria (Almuñécar) :",
      "",
      `• Nom : ${name || "-"}`,
      `• E-mail : ${email || "-"}`,
      `• Arrivée : ${checkin}`,
      `• Départ : ${checkout}`,
      `• Voyageurs : ${guests}`,
      `• Animaux : ${pets}`,
      `• Option spa chauffé hiver (+10 €/jour) : ${spaWinter ? "Oui" : "Non"}`,
      "",
      msg ? `Message :\n${msg}` : ""
    ].filter((line, i, arr) => !(line === "" && arr[i - 1] === "")).join("\n");
  }

  function showFormFeedback(html) {
    const fb = $("#formFeedback");
    if (!fb) return;
    fb.innerHTML = html;
    fb.classList.add("is-visible");
  }

  function getInquirySubject() {
    const subjectMap = {
      fr: "Demande de réservation directe — Casa Victoria Almuñécar",
      en: "Direct Booking Inquiry — Casa Victoria Almuñécar",
      es: "Solicitud de reserva directa — Casa Victoria Almuñécar"
    };
    return subjectMap[state.lang] || subjectMap.fr;
  }

  async function handleFormSubmit(e) {
    e.preventDefault();
    const cfg = state.config;
    const formspreeUrl = (cfg.Formspree_URL || "").trim();
    const bodyText = buildInquiryMessage();

    // 1. If Formspree URL is configured, send directly via AJAX
    if (formspreeUrl) {
      const btn = $("#submitDirectBtn");
      const name = ($("#fName").value || "").trim();
      const email = ($("#fEmail").value || "").trim();
      const baseSubject = getInquirySubject();
      btn.disabled = true;
      btn.setAttribute("aria-busy", "true");
      btn.textContent = t("form_btn_sending");
      try {
        const res = await fetch(formspreeUrl, {
          method: "POST",
          headers: { Accept: "application/json", "Content-Type": "application/json" },
          body: JSON.stringify({
            _subject: name ? `${baseSubject} — ${name}` : baseSubject,
            _gotcha: $("#bookingForm [name='_gotcha']")?.value || "",
            name,
            email,
            checkin: $("#fCheckin").value,
            checkout: $("#fCheckout").value,
            guests: $("#fGuests").value,
            pets: $("#fPets").value,
            spa_winter: $("#fSpaWinter").checked,
            message: bodyText
          })
        });
        if (res.ok) {
          showFormFeedback(`<strong>${escapeHtml(t("form_sent_title"))}</strong><br>${escapeHtml(t("form_sent_desc"))}`);
          $("#bookingForm").reset();
          $("#fCheckout").removeAttribute("min");
          updateNightsBadge();
        } else {
          throw new Error("Formspree error");
        }
      } catch {
        openMailto(bodyText);
      } finally {
        btn.disabled = false;
        btn.removeAttribute("aria-busy");
        btn.textContent = (state.config.Formspree_URL || "").trim() ? t("form_btn_send") : t("form_btn_email");
      }
      return;
    }

    // 2. Otherwise open visitor's email client pre-filled
    openMailto(bodyText);
  }

  function openMailto(bodyText) {
    const to = (state.config.Email_Contact || "").trim();
    if (!to) {
      const airbnbUrl = (state.config.Lien_Airbnb || "https://www.airbnb.fr/rooms/1208091919892759398").trim();
      showFormFeedback(`<strong>${escapeHtml(t("form_error_title"))}</strong><br>
        ${escapeHtml(t("form_error_desc"))}
        <div class="form-actions" style="margin-top:0.75rem">
          <a class="btn btn--outline btn--sm" href="${escapeHtml(airbnbUrl)}" target="_blank" rel="noopener noreferrer">${escapeHtml(t("compare_airbnb_btn"))} ↗</a>
        </div>`);
      return;
    }
    const subject = getInquirySubject();
    const recipient = encodeURIComponent(to).replace("%40", "@");
    const title = encodeURIComponent(subject);
    const body = encodeURIComponent(bodyText.replace(/\r?\n/g, "\r\n"));
    const gmail = `https://mail.google.com/mail/?view=cm&fs=1&to=${recipient}&su=${title}&body=${body}`;
    const outlook = `https://outlook.live.com/mail/0/deeplink/compose?to=${recipient}&subject=${title}&body=${body}`;
    showFormFeedback(`<strong>${escapeHtml(t("form_draft_title"))}</strong><br>
      ${escapeHtml(t("form_draft_help"))} <strong>${escapeHtml(to)}</strong>
      <div class="form-actions" style="margin-top:0.75rem">
        <a class="btn btn--outline btn--sm" href="${escapeHtml(gmail)}" target="_blank" rel="noopener noreferrer">Gmail ↗</a>
        <a class="btn btn--outline btn--sm" href="${escapeHtml(outlook)}" target="_blank" rel="noopener noreferrer">Outlook.com ↗</a>
      </div>`);
    window.location.href = `mailto:${recipient}?subject=${title}&body=${body}`;
  }

  /* ---------- Init & Event Listeners ---------- */
  async function init() {
    state.lang = detectInitialLang();
    $("#currentYear").textContent = String(new Date().getFullYear());

    // Header scroll state
    const header = $("#siteHeader");
    const onScroll = () => header.classList.toggle("is-scrolled", window.scrollY > 40);
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    // Mobile nav drawer
    const mobileMenu = $("#mobileMenu");
    const toggleMobile = (open) => {
      mobileMenu.classList.toggle("is-open", open);
      mobileMenu.setAttribute("aria-hidden", String(!open));
      $("#navToggle").setAttribute("aria-expanded", String(open));
      document.body.style.overflow = open ? "hidden" : "";
    };
    $("#navToggle").addEventListener("click", () => toggleMobile(true));
    $("#mobileMenuClose").addEventListener("click", () => toggleMobile(false));
    $$("a", mobileMenu).forEach((a) => a.addEventListener("click", () => toggleMobile(false)));

    // Language switchers
    $$(".lang-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.lang = btn.dataset.lang;
        try {
          localStorage.setItem("casa_victoria_lang", state.lang);
        } catch {
          /* ignore */
        }
        renderLanguage();
      });
    });

    // Gallery filters
    $$(".filter-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.filter = btn.dataset.filter;
        $$(".filter-btn").forEach((b) => b.classList.toggle("is-active", b === btn));
        renderGallery();
      });
    });

    // Lightbox controls + keyboard + swipe
    $("#lightboxClose").addEventListener("click", closeLightbox);
    $("#lightboxPrev").addEventListener("click", () => {
      state.lightboxIndex = (state.lightboxIndex - 1 + state.filteredPhotos.length) % state.filteredPhotos.length;
      updateLightboxView();
    });
    $("#lightboxNext").addEventListener("click", () => {
      state.lightboxIndex = (state.lightboxIndex + 1) % state.filteredPhotos.length;
      updateLightboxView();
    });
    $("#lightbox").addEventListener("click", (e) => {
      if (e.target === $("#lightbox")) closeLightbox();
    });

    document.addEventListener("keydown", (e) => {
      if (!$("#lightbox").classList.contains("is-open")) return;
      if (e.key === "Escape") closeLightbox();
      if (e.key === "ArrowLeft") $("#lightboxPrev").click();
      if (e.key === "ArrowRight") $("#lightboxNext").click();
    });

    let touchStartX = 0;
    $("#lightbox").addEventListener("touchstart", (e) => {
      touchStartX = e.changedTouches[0].clientX;
    }, { passive: true });
    $("#lightbox").addEventListener("touchend", (e) => {
      const dx = e.changedTouches[0].clientX - touchStartX;
      if (Math.abs(dx) > 50) {
        if (dx > 0) $("#lightboxPrev").click();
        else $("#lightboxNext").click();
      }
    }, { passive: true });

    // Drone video triggers
    $("#videoPosterBtn").addEventListener("click", launchDroneVideo);
    $("#playVideoTextBtn").addEventListener("click", launchDroneVideo);
    $("#heroVideoBtn").addEventListener("click", () => {
      setTimeout(launchDroneVideo, 450);
    });

    // Reviews expand toggle
    $("#toggleReviewsBtn").addEventListener("click", () => {
      state.showAllReviews = !state.showAllReviews;
      renderReviews();
    });

    // Form listeners
    $("#fCheckin").addEventListener("change", () => {
      const ci = $("#fCheckin").value;
      if (ci) $("#fCheckout").min = ci;
      updateNightsBadge();
    });
    $("#fCheckout").addEventListener("change", updateNightsBadge);
    $("#bookingForm").addEventListener("submit", handleFormSubmit);
    $("#bookingForm").addEventListener("input", () => {
      $("#formFeedback").classList.remove("is-visible");
      $("#formFeedback").replaceChildren();
    });

    $("#whatsappBtn").addEventListener("click", () => {
      const wa = (state.config.WhatsApp_Numero || "").replace(/[^\d]/g, "");
      if (!wa) return;
      const msg = buildInquiryMessage();
      window.open(`https://wa.me/${wa}?text=${encodeURIComponent(msg)}`, "_blank", "noopener,noreferrer");
    });

    $("#copyInquiryBtn").addEventListener("click", async () => {
      const msg = buildInquiryMessage();
      try {
        await navigator.clipboard.writeText(msg);
        const btn = $("#copyInquiryBtn");
        const old = btn.textContent;
        btn.textContent = `✓ ${t("form_copied")}`;
        setTimeout(() => (btn.textContent = old), 2400);
      } catch {
        showFormFeedback(`<pre style="white-space:pre-wrap;margin:0;font-family:inherit">${escapeHtml(msg)}</pre>`);
      }
    });

    // Scroll reveal animation (with immediate viewport & hash-jump safety)
    const revealNodes = $$(".reveal");
    const revealInView = () => {
      const vh = window.innerHeight || 900;
      revealNodes.forEach((el) => {
        if (el.classList.contains("is-visible")) return;
        const rect = el.getBoundingClientRect();
        if (rect.top < vh + 120) {
          el.classList.add("is-visible");
        }
      });
    };

    if ("IntersectionObserver" in window) {
      const io = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-visible");
              io.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.01, rootMargin: "0px 0px 120px 0px" }
      );
      revealNodes.forEach((el) => io.observe(el));
      window.addEventListener("hashchange", () => setTimeout(revealInView, 80));
      window.addEventListener("scroll", revealInView, { passive: true });
      revealInView();
    } else {
      revealNodes.forEach((el) => el.classList.add("is-visible"));
    }

    // Initial render with embedded fallback immediately (zero flash!)
    renderLanguage();

    // Then dynamically fetch live tarifs-et-infos.txt + avis.txt / Google Sheet CSV
    const loaded = await window.CASA_DATA.loadAll();
    state.config = loaded.config;
    state.reviews = loaded.reviews;
    applyConfig();
    renderReviews();
  }

  document.addEventListener("DOMContentLoaded", init);
})();
