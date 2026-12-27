(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];

  /* ---------- Tracking ----------
     One place that reports actions to Tag Manager (Google Ads), Google Analytics and Meta.
     No names or phone numbers are ever sent, only what kind of action happened. */
  const track = (event, params = {}, { analytics = true } = {}) => {
    window.dataLayer = window.dataLayer || [];
    // gtag() itself pushes to the dataLayer, and Tag Manager reacts to that push too.
    // So send each event through ONE path only, or Tag Manager fires the tag twice.
    if (analytics && typeof window.gtag === "function") window.gtag("event", event, params);
    else window.dataLayer.push({ event, ...params });
  };
  const metaTrack = (name, params = {}) => {
    if (typeof window.fbq === "function") window.fbq("track", name, params);
  };
  const AREAS = [[".fab", "floating-button"], [".topbar", "top-bar"], [".hero", "hero"], [".footer", "footer"]];
  const where = (el) => (AREAS.find(([sel]) => el.closest(sel)) || [])[1] || el.closest("[id]")?.id || "page";

  // Phone and WhatsApp links anywhere on the page (header, hero, floating buttons, footer…)
  document.addEventListener("click", (e) => {
    const a = e.target.closest("a[href]");
    if (!a) return;
    const href = a.getAttribute("href");
    if (href.startsWith("tel:")) {
      track("phone_click", { link_location: where(a) });
      metaTrack("Contact", { method: "phone" });
    } else if (href.includes("wa.me/")) {
      track("whatsapp_click", { link_location: where(a) });
      metaTrack("Contact", { method: "whatsapp" });
    }
  });

  /* Year */
  const y = $("#year");
  if (y) y.textContent = new Date().getFullYear();

  /* Sticky header shadow */
  const header = $(".header");
  const onScroll = () => header.classList.toggle("is-scrolled", window.scrollY > 10);
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  /* Mobile menu */
  const nav = $("#nav");
  const menuBtn = $("#menuBtn");
  const setMenu = (open) => {
    nav.classList.toggle("is-open", open);
    document.body.classList.toggle("menu-open", open);
    menuBtn.setAttribute("aria-expanded", String(open));
    menuBtn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    menuBtn.querySelector("use").setAttribute("href", open ? "#i-x" : "#i-menu");
  };
  menuBtn.addEventListener("click", () => setMenu(!nav.classList.contains("is-open")));
  $$("a", nav).forEach((a) => a.addEventListener("click", () => setMenu(false)));
  document.addEventListener("click", (e) => {
    if (nav.classList.contains("is-open") && !nav.contains(e.target) && !menuBtn.contains(e.target)) setMenu(false);
  });

  /* Active nav link */
  const links = $$('.nav a[href^="#"]:not(.btn)');
  const sections = $$("main section[id]");
  const spy = new IntersectionObserver(
    (entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) {
          links.forEach((a) => a.classList.toggle("is-current", a.getAttribute("href") === "#" + en.target.id));
        }
      });
    },
    { rootMargin: "-45% 0px -50% 0px" }
  );
  sections.forEach((s) => spy.observe(s));

  /* Reveal on scroll */
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) {
          en.target.classList.add("is-in");
          io.unobserve(en.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
  );
  $$(".reveal").forEach((el) => io.observe(el));

  /* Count-up stats */
  const fmt = new Intl.NumberFormat("en-IN");
  const countIO = new IntersectionObserver(
    (entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        const el = en.target;
        const target = +el.dataset.count;
        const suffix = el.dataset.suffix || "";
        const start = performance.now();
        const dur = 1600;
        const tick = (t) => {
          const p = Math.min(1, (t - start) / dur);
          const eased = 1 - Math.pow(1 - p, 3);
          el.textContent = fmt.format(Math.round(target * eased)) + suffix;
          if (p < 1) requestAnimationFrame(tick);
        };
        if (!matchMedia("(prefers-reduced-motion: reduce)").matches) requestAnimationFrame(tick);
        countIO.unobserve(el);
      });
    },
    { threshold: 0.6 }
  );
  $$("[data-count]").forEach((el) => countIO.observe(el));

  // Treatments, gallery and reviews only exist on the home page.
  if ($("#txGrid")) {

  /* Treatments toggle */
  const txGrid = $("#txGrid");
  const txToggle = $("#txToggle");
  txToggle.addEventListener("click", () => {
    const open = txGrid.classList.toggle("is-open");
    txToggle.setAttribute("aria-expanded", String(open));
    txToggle.textContent = open ? "Show fewer" : "Show all 17 treatments";
    if (!open) txGrid.scrollIntoView({ behavior: "smooth", block: "start" });
  });

  /* Gallery tabs */
  const tabs = $$(".tab");
  tabs.forEach((tab) =>
    tab.addEventListener("click", () => {
      tabs.forEach((t) => {
        const on = t === tab;
        t.classList.toggle("is-active", on);
        t.setAttribute("aria-selected", String(on));
        const panel = $("#" + t.getAttribute("aria-controls"));
        panel.hidden = !on;
        panel.classList.toggle("is-active", on);
      });
    })
  );

  /* Lightbox */
  const lb = $("#lightbox");
  const lbImg = $("img", lb);
  const lbCap = $("figcaption", lb);
  const closeLb = () => { lb.hidden = true; document.body.style.overflow = ""; };
  $$(".ph").forEach((ph) => {
    ph.tabIndex = 0;
    const open = () => {
      const img = $("img", ph);
      lbImg.src = img.src;
      lbImg.alt = img.alt;
      lbCap.textContent = $("figcaption", ph)?.textContent || "";
      lb.hidden = false;
      document.body.style.overflow = "hidden";
      $(".lightbox__close", lb).focus();
    };
    ph.addEventListener("click", open);
    ph.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(); } });
  });
  lb.addEventListener("click", (e) => { if (e.target === lb || e.target.closest(".lightbox__close")) closeLb(); });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") { if (!lb.hidden) closeLb(); setMenu(false); }
  });

  /* Reviews slider */
  const reviews = $$(".review");
  const dots = $$(".review-dots button");
  let idx = 0;
  let timer;
  const show = (i) => {
    idx = (i + reviews.length) % reviews.length;
    reviews.forEach((r, k) => r.classList.toggle("is-active", k === idx));
    dots.forEach((d, k) => d.classList.toggle("is-active", k === idx));
  };
  const auto = () => { clearInterval(timer); timer = setInterval(() => show(idx + 1), 7000); };
  dots.forEach((d, k) => d.addEventListener("click", () => { show(k); auto(); }));
  auto();
  }

  /* Appointment form: saves to Google Sheets, with WhatsApp as a second option */
  const form = $("#apptForm");
  if (!form) return;
  const note = $("#formNote");
  const submitBtn = $("#submitBtn");
  const success = $("#apptSuccess");
  const endpoint = (form.dataset.endpoint || "").trim();
  const WA_NUMBER = "917349450915";
  const DEFAULT_NOTE = note.textContent;
  // Only name, phone and branch are required; the date is just checked if someone fills it in.
  const CHECKED = ["name", "phone", "branch", "date"];
  const SUBMIT_LABEL = $(".btn__label", submitBtn).textContent;
  const dateInput = form.elements.date;
  if (dateInput) dateInput.min = new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  let lastData = null;

  const setNote = (text, isError = false) => {
    note.textContent = text;
    note.classList.toggle("is-error", isError);
  };

  const validate = () => {
    let ok = true;
    CHECKED.forEach((n) => {
      const el = form.elements[n];
      if (!el || el.type === "hidden") return;
      const bad = (el.required && !el.value.trim()) || !el.checkValidity();
      if (bad && el.closest("details")) el.closest("details").open = true;
      el.closest(".field").classList.toggle("is-invalid", bad);
      if (bad) ok = false;
    });
    if (!ok) {
      setNote("Please fill in the highlighted fields.", true);
      form.querySelector(".is-invalid input, .is-invalid select")?.focus();
    }
    return ok;
  };

  const formData = () => Object.fromEntries(new FormData(form));

  const openWhatsApp = (f, location) => {
    track("whatsapp_click", { link_location: location, service: f.service || "not specified", branch: f.branch || "not specified" });
    metaTrack("Contact", { method: "whatsapp" });
    const lines = [
      f.branch === "Home visit"
        ? "Hello Papas Lifeline, I'd like to book a home visit for my pet."
        : "Hello Papas Lifeline, I'd like to book an appointment.",
      f.name && `Name: ${f.name}`,
      f.phone && `Phone: ${f.phone}`,
      f.pet && `Pet: ${f.pet}`,
      f.petType && `Pet type: ${f.petType}`,
      f.service && f.service !== "Home visit" && `Service: ${f.service}`,
      f.branch && f.branch !== "Home visit" && `Branch: ${f.branch}`,
      f.date && `Preferred date: ${f.date}`,
      f.message && `Notes: ${f.message}`,
    ].filter(Boolean);
    window.open(`https://wa.me/${WA_NUMBER}?text=` + encodeURIComponent(lines.join("\n")), "_blank", "noopener");
  };

  const setLoading = (on) => {
    submitBtn.disabled = on;
    submitBtn.classList.toggle("is-loading", on);
    $(".btn__label", submitBtn).textContent = on ? "Sending…" : SUBMIT_LABEL;
  };

  const showSuccess = (f) => {
    const when = f.date
      ? " on " + new Date(f.date + "T00:00").toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" })
      : "";
    const what = f.branch === "Home visit" ? "a home visit" : `an appointment at ${f.branch}`;
    $("#successText").textContent =
      `Thanks, ${f.name.split(" ")[0]}! We've received your request for ${what}${when}. ` +
      `Our team will call you on ${f.phone} to confirm.`;
    form.hidden = true;
    success.hidden = false;
    success.focus();
  };

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!validate()) return;
    const f = formData();
    lastData = f;

    // Not connected to a sheet yet: fall back to WhatsApp so bookings still arrive.
    if (!endpoint) {
      console.warn("Appointment form: no data-endpoint set; falling back to WhatsApp.");
      openWhatsApp(f, "appointment-fallback");
      return;
    }

    setLoading(true);
    setNote("Sending your request…");
    try {
      const res = await fetch(endpoint, { method: "POST", body: new URLSearchParams(f) });
      const out = await res.json().catch(() => ({}));
      if (!res.ok || !out.ok) throw new Error(out.error || "Request failed");
      showSuccess(f);
      setNote(DEFAULT_NOTE);
      // A real, saved booking: this is the conversion to count in Google Ads.
      // "appointment_booked" is unique: GA4 enhanced measurement sends its own "form_submit"
      // on every form submit (even empty), so that name cannot be trusted for conversions.
      const lead = { form_name: "appointment", service: f.service || "not specified", branch: f.branch, pet_type: f.petType || "not specified" };
      track("appointment_booked", lead, { analytics: false }); // Tag Manager only; GA4 gets generate_lead
      track("generate_lead", lead);
      metaTrack("Lead", { content_name: f.service || "not specified", content_category: f.branch });
    } catch (err) {
      console.error(err);
      setNote("Sorry, we couldn't send your request. Please tap “Send on WhatsApp” or call +91 73494 50915.", true);
    } finally {
      setLoading(false);
    }
  });

  $("#waBtn").addEventListener("click", () => {
    // WhatsApp already gives us their number, so nothing is required here.
    openWhatsApp(formData(), "appointment-form");
  });
  $("#successWa").addEventListener("click", () => lastData && openWhatsApp(lastData, "appointment-success"));
  $("#bookAnother").addEventListener("click", () => {
    form.reset();
    success.hidden = true;
    form.hidden = false;
    form.elements.name.focus();
  });

  form.addEventListener("input", (e) => e.target.closest(".field")?.classList.remove("is-invalid"));
})();
