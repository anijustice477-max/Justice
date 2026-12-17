// Justice Web interactions: mobile navigation, portfolio filters and reveal-on-scroll.
(() => {
  const toggle = document.querySelector("#menu-toggle");
  const nav = document.querySelector("#primary-nav");

  function closeMenu() {
    if (!toggle || !nav) return;
    toggle.setAttribute("aria-expanded", "false");
    toggle.setAttribute("aria-label", "Open navigation");
    nav.classList.remove("is-open");
  }

  if (toggle && nav) {
    toggle.addEventListener("click", () => {
      const isOpen = toggle.getAttribute("aria-expanded") === "true";
      toggle.setAttribute("aria-expanded", String(!isOpen));
      toggle.setAttribute("aria-label", isOpen ? "Open navigation" : "Close navigation");
      nav.classList.toggle("is-open", !isOpen);
    });

    nav.querySelectorAll("a").forEach(link => link.addEventListener("click", closeMenu));
    document.addEventListener("keydown", event => {
      if (event.key === "Escape") {
        closeMenu();
        toggle.focus();
      }
    });
    document.addEventListener("click", event => {
      if (!nav.contains(event.target) && !toggle.contains(event.target)) closeMenu();
    });
  }

  // Filter the portfolio cards by trade.
  const filterButtons = document.querySelectorAll("[data-filter]");
  const cards = document.querySelectorAll(".project-card");
  const count = document.querySelector("#visible-count");

  filterButtons.forEach(button => {
    button.addEventListener("click", () => {
      const selected = button.dataset.filter;
      let visible = 0;

      filterButtons.forEach(item => {
        const active = item === button;
        item.classList.toggle("is-active", active);
        item.setAttribute("aria-pressed", String(active));
      });

      cards.forEach(card => {
        const matches = selected === "all" || card.dataset.category === selected;
        card.hidden = !matches;
        if (matches) visible += 1;
      });

      if (count) count.textContent = `Showing ${visible} project ${visible === 1 ? "concept" : "concepts"}`;
    });
  });

  // Fade content in as it enters the viewport. Keep it visible on older browsers.
  const revealItems = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    revealItems.forEach(item => observer.observe(item));
  } else {
    revealItems.forEach(item => item.classList.add("is-visible"));
  }

  // Keep the copyright year current.
  const year = document.querySelector("#year");
  if (year) year.textContent = new Date().getFullYear();

  // Send enquiry details to WhatsApp; the visitor reviews and sends the message.
  const form = document.querySelector("#contact-form");
  const note = document.querySelector("#form-note");
  if (form && note) {
    form.addEventListener("submit", event => {
      event.preventDefault();
      if (!form.reportValidity()) return;
      const fields = new FormData(form);
      const message = [
        "Hello Justice Web, I would like to discuss a website.",
        "",
        `Name: ${fields.get("name")}`,
        `Business email: ${fields.get("email")}`,
        `Company: ${fields.get("company") || "Not provided"}`,
        `Business type: ${fields.get("project_type")}`,
        `Current website: ${fields.get("current_website") || "Not provided"}`,
        `Budget: ${fields.get("budget") || "Not specified"}`,
        `Preferred start: ${fields.get("timeline") || "Not specified"}`,
        `Goals: ${fields.get("message")}`
      ].join("\n");
      const whatsappUrl = "https://wa.me/2349160204935?text=" + encodeURIComponent(message);
      const opened = window.open(whatsappUrl, "_blank", "noopener,noreferrer");
      if (!opened) window.location.href = whatsappUrl;
      note.textContent = "WhatsApp is opening with your enquiry. Review the message and press Send there.";
      note.setAttribute("role", "status");
    });
  }
})();


/* AI chat assistant — requests are handled by the serverless /api/chat endpoint. */
(() => {
  const launcher = document.querySelector("#jw-chat-launcher");
  const panel = document.querySelector("#jw-chat-panel");
  const close = document.querySelector("#jw-chat-close");
  const form = document.querySelector("#jw-chat-form");
  const input = document.querySelector("#jw-chat-input");
  const messages = document.querySelector("#jw-chat-messages");
  if (!launcher || !panel || !form || !input || !messages) return;

  const history = [];
  const addMessage = (role, text, extraClass = "") => {
    const item = document.createElement("div");
    item.className = "jw-chat-message " + role + (extraClass ? " " + extraClass : "");
    item.textContent = text;
    messages.appendChild(item);
    messages.scrollTop = messages.scrollHeight;
    return item;
  };

  const setOpen = (open) => {
    panel.hidden = !open;
    launcher.setAttribute("aria-expanded", String(open));
    if (open) input.focus();
  };
  launcher.addEventListener("click", () => setOpen(panel.hidden));
  close?.addEventListener("click", () => { setOpen(false); launcher.focus(); });

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const message = input.value.trim();
    if (!message) return;
    addMessage("user", message);
    history.push({ role: "user", content: message });
    input.value = "";
    input.disabled = true;
    const submit = form.querySelector('button[type="submit"]');
    submit.disabled = true;
    const pending = addMessage("assistant", "Thinking…", "status");

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message, history: history.slice(-8, -1) })
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || "The assistant is temporarily unavailable.");
      pending.remove();
      const answer = data.reply || "I couldn't prepare an answer just now. Please contact Ani directly.";
      addMessage("assistant", answer);
      history.push({ role: "assistant", content: answer });
      if (history.length > 12) history.splice(0, history.length - 12);
    } catch (error) {
      pending.remove();
      addMessage("assistant", error.message || "Sorry, I couldn't connect. Please try again or contact us on WhatsApp.");
    } finally {
      input.disabled = false;
      submit.disabled = false;
      input.focus();
    }
  });
})();


/* Browser-voiced introduction to Justice Web */
(() => {
  const play = document.querySelector("#talking-play");
  const visual = document.querySelector("#talking-visual");
  const subtitle = document.querySelector("#talking-subtitle");
  const status = document.querySelector("#talking-status");
  const title = document.querySelector("#talking-slide-title");
  const copy = document.querySelector("#talking-slide-copy");
  if (!play || !visual || !subtitle || !status || !title || !copy) return;
  const scenes = [
    { title: "Your work deserves<br>a stronger website.", copy: "Professional websites for construction and remodeling businesses.", line: "Welcome to Justice Web, where great work gets a professional online presence." },
    { title: "Show every detail<br>of your projects.", copy: "Present kitchens, bathrooms, homes and commercial spaces with clear project galleries.", line: "We help contractors and remodeling companies showcase their projects with beautiful, organized galleries." },
    { title: "Build trust before<br>the first call.", copy: "Clear services, helpful information and mobile-friendly layouts.", line: "A well-structured website helps visitors understand your services, learn about your business and feel confident reaching out." },
    { title: "Make it easier<br>to get enquiries.", copy: "Simple contact paths that help visitors take the next step.", line: "Justice Web focuses on professional design, responsive layouts and clear enquiry paths, so potential customers can contact you." },
    { title: "Let’s build your<br>online presence.", copy: "Justice Web · Website design by Ani Justice.", line: "If you are a general contractor or remodeling business looking for a better website, explore the work and get in touch with Justice Web. Thank you for watching." }
  ];
  let index = 0;
  let utterance = null;
  const supported = "speechSynthesis" in window && "SpeechSynthesisUtterance" in window;
  const renderScene = (scene) => { title.innerHTML = scene.title; copy.textContent = scene.copy; subtitle.textContent = scene.line; };
  const stop = () => { if (supported) window.speechSynthesis.cancel(); utterance = null; visual.classList.remove("is-playing"); play.setAttribute("aria-pressed", "false"); play.innerHTML = '<span aria-hidden="true">▶</span> Play introduction'; status.textContent = "READY TO PLAY"; };
  const next = () => {
    if (index >= scenes.length) { stop(); index = 0; renderScene(scenes[0]); return; }
    const scene = scenes[index++]; renderScene(scene);
    utterance = new SpeechSynthesisUtterance(scene.line);
    utterance.rate = 0.96; utterance.pitch = 1; utterance.onend = () => { if (play.getAttribute("aria-pressed") === "true") next(); };
    utterance.onerror = () => { stop(); status.textContent = "AUDIO UNAVAILABLE IN THIS BROWSER"; };
    window.speechSynthesis.speak(utterance);
  };
  play.addEventListener("click", () => {
    if (!supported) { status.textContent = "VOICE PLAYBACK IS NOT SUPPORTED IN THIS BROWSER"; subtitle.textContent = "Your browser does not support spoken playback. You can still read the introduction above."; return; }
    if (play.getAttribute("aria-pressed") === "true") { stop(); return; }
    window.speechSynthesis.cancel(); index = 0; play.setAttribute("aria-pressed", "true"); play.innerHTML = '<span aria-hidden="true">Ⅱ</span> Stop introduction'; status.textContent = "NOW PLAYING"; visual.classList.add("is-playing"); next();
  });
  window.addEventListener("pagehide", stop);
})();



/* Premium featured project carousel */
(() => {
  const carousel = document.querySelector("#jwCarousel");
  if (!carousel) return;
  const track = carousel.querySelector("#jwTrack");
  const slides = [...track.querySelectorAll(".jw-slide")];
  const dots = [...carousel.querySelectorAll(".jw-dot")];
  const progress = carousel.querySelector("#jwProgress span");
  const previous = carousel.querySelector("#jwPrev");
  const next = carousel.querySelector("#jwNext");
  const pauseButton = carousel.querySelector("#jwPause");
  if (!slides.length || !progress || !previous || !next || !pauseButton) return;

  const delay = 6000; // Autoplay interval in milliseconds.
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let current = 0;
  let timer = null;
  let paused = reducedMotion;
  let pointerStart = null;

  function showSlide(index) {
    current = (index + slides.length) % slides.length;
    slides.forEach((slide, i) => {
      const active = i === current;
      slide.classList.toggle("is-active", active);
      slide.setAttribute("aria-hidden", String(!active));
    });
    dots.forEach((dot, i) => {
      const active = i === current;
      dot.classList.toggle("is-active", active);
      if (active) dot.setAttribute("aria-current", "true");
      else dot.removeAttribute("aria-current");
    });
    progress.style.width = ((current + 1) / slides.length * 100) + "%";
  }

  function stopAutoplay() {
    if (timer) window.clearInterval(timer);
    timer = null;
  }
  function startAutoplay() {
    stopAutoplay();
    if (paused || document.hidden) return;
    timer = window.setInterval(() => showSlide(current + 1), delay);
  }
  function setPaused(value) {
    paused = value;
    pauseButton.textContent = paused ? "▶" : "Ⅱ";
    pauseButton.setAttribute("aria-label", paused ? "Resume automatic slideshow" : "Pause automatic slideshow");
    startAutoplay();
  }

  previous.addEventListener("click", () => { showSlide(current - 1); startAutoplay(); });
  next.addEventListener("click", () => { showSlide(current + 1); startAutoplay(); });
  dots.forEach((dot, index) => dot.addEventListener("click", () => { showSlide(index); startAutoplay(); }));
  pauseButton.addEventListener("click", () => setPaused(!paused));

  carousel.addEventListener("mouseenter", stopAutoplay);
  carousel.addEventListener("mouseleave", startAutoplay);
  carousel.addEventListener("focusin", stopAutoplay);
  carousel.addEventListener("focusout", event => {
    if (!carousel.contains(event.relatedTarget)) startAutoplay();
  });
  document.addEventListener("visibilitychange", startAutoplay);

  track.addEventListener("pointerdown", event => { pointerStart = event.clientX; });
  track.addEventListener("pointerup", event => {
    if (pointerStart === null) return;
    const distance = event.clientX - pointerStart;
    pointerStart = null;
    if (Math.abs(distance) > 55) {
      showSlide(current + (distance < 0 ? 1 : -1));
      startAutoplay();
    }
  });
  track.addEventListener("pointercancel", () => { pointerStart = null; });

  carousel.addEventListener("keydown", event => {
    if (event.target.closest("a,button")) return;
    if (event.key === "ArrowRight") { event.preventDefault(); showSlide(current + 1); startAutoplay(); }
    if (event.key === "ArrowLeft") { event.preventDefault(); showSlide(current - 1); startAutoplay(); }
  });

  showSlide(0);
  startAutoplay();
})();


/* Before-and-after gallery: category filters, swipe/scroll and individual reveal sliders */
(() => {
  const viewport = document.querySelector("#jwGalleryViewport");
  const track = document.querySelector("#jwGalleryTrack");
  if (!viewport || !track) return;
  const cards = [...track.querySelectorAll(".jw-compare-card")];
  const filters = [...document.querySelectorAll("[data-compare-filter]")];
  const count = document.querySelector("#jwGalleryCount");
  const previous = document.querySelector("#jwGalleryPrev");
  const next = document.querySelector("#jwGalleryNext");

  track.querySelectorAll(".jw-card-range").forEach(range => {
    const compare = range.closest(".jw-card-compare");
    const update = () => compare.style.setProperty("--compare-position", range.value + "%");
    range.addEventListener("input", update);
    update();
  });

  function visibleCards() { return cards.filter(card => !card.hidden); }
  function updateCount() {
    const total = visibleCards().length;
    if (count) count.textContent = `Showing ${total} illustrative ${total === 1 ? "concept" : "concepts"}`;
  }
  filters.forEach(button => button.addEventListener("click", () => {
    const category = button.dataset.compareFilter;
    filters.forEach(item => {
      const active = item === button;
      item.classList.toggle("is-active", active);
      item.setAttribute("aria-pressed", String(active));
    });
    cards.forEach(card => { card.hidden = category !== "all" && card.dataset.compareCategory !== category; });
    viewport.scrollTo({ left: 0, behavior: "smooth" });
    updateCount();
  }));

  function scrollByCard(direction) {
    const first = visibleCards()[0];
    if (!first) return;
    const gap = parseFloat(getComputedStyle(track).columnGap) || 18;
    viewport.scrollBy({ left: direction * (first.getBoundingClientRect().width + gap), behavior: "smooth" });
  }
  previous?.addEventListener("click", () => scrollByCard(-1));
  next?.addEventListener("click", () => scrollByCard(1));
  updateCount();
})();


/* Duplicate the inline SVG logo group for a seamless, accessible marquee. */
(() => {
  const track = document.querySelector("#toolsLogoTrack");
  if (!track || track.dataset.cloned === "true") return;
  const original = track.querySelector(".tools-logo-group");
  if (!original) return;
  const clone = original.cloneNode(true);
  clone.setAttribute("aria-hidden", "true");
  clone.querySelectorAll("[id]").forEach(node => node.removeAttribute("id"));
  clone.querySelectorAll("[aria-label], [aria-labelledby], [tabindex]").forEach(node => {
    node.removeAttribute("aria-label");
    node.removeAttribute("aria-labelledby");
    node.removeAttribute("tabindex");
  });
  clone.querySelectorAll("svg").forEach(svg => svg.setAttribute("aria-hidden", "true"));
  track.appendChild(clone);
  track.dataset.cloned = "true";
})();
