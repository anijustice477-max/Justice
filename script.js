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


/* Before & After Transformation Carousel */
(() => {
  const track = document.querySelector("#transformation-track");
  const filters = document.querySelector("#transformation-filters");
  if (!track || !filters) return;

  // Replace these sample image URLs and descriptions with real, approved project assets.
  // Add a new category button in index.html and use the exact same category name here.
  const transformations = [
    {
      room: "Living Room",
      title: "A More Welcoming Living Space",
      story: "A dated room concept refreshed with a brighter layout, balanced finishes and a more inviting feel.",
      metric: "Room Refresh",
      time: "Concept project",
      before: "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1000&q=85",
      after: "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1000&q=85"
    },
    {
      room: "Kitchen",
      title: "Modern Minimalist Kitchen Overhaul",
      story: "An older kitchen concept reimagined with a cleaner visual style, contemporary finishes and a more functional feel.",
      metric: "Full Remodel Concept",
      time: "Concept project",
      before: "https://images.unsplash.com/photo-1556911220-e15b29be8c8f?auto=format&fit=crop&w=1000&q=85",
      after: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1000&q=85"
    },
    {
      room: "Bathroom",
      title: "A Calm, Contemporary Bathroom",
      story: "A traditional bathroom concept given a fresh look with modern surfaces, clean lines and a spa-inspired mood.",
      metric: "Bathroom Refresh",
      time: "Concept project",
      before: "https://images.unsplash.com/photo-1620626011761-996317b8d101?auto=format&fit=crop&w=1000&q=85",
      after: "https://images.unsplash.com/photo-1629079447777-1e605162dc8d?auto=format&fit=crop&w=1000&q=85"
    },
    {
      room: "Toilet",
      title: "A Smart Refresh for a Small Space",
      story: "A compact toilet concept styled to feel cleaner, more considered and easier to maintain.",
      metric: "Small-Space Update",
      time: "Concept project",
      before: "https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&w=1000&q=85",
      after: "https://images.unsplash.com/photo-1552321554-5fefe8c9ef14?auto=format&fit=crop&w=1000&q=85"
    },
    {
      room: "Garden",
      title: "An Outdoor Space Made to Unwind",
      story: "An underused garden concept reworked into a welcoming outdoor retreat for relaxing and entertaining.",
      metric: "Outdoor Refresh",
      time: "Concept project",
      before: "https://images.unsplash.com/photo-1416879595882-3373a0480b5b?auto=format&fit=crop&w=1000&q=85",
      after: "https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?auto=format&fit=crop&w=1000&q=85"
    },
    {
      room: "Bedroom",
      title: "A Softer, More Restful Bedroom",
      story: "A simple bedroom concept transformed with warm textures, a calmer palette and a more cohesive look.",
      metric: "Bedroom Makeover",
      time: "Concept project",
      before: "https://images.unsplash.com/photo-1616594039964-ae9021a400a0?auto=format&fit=crop&w=1000&q=85",
      after: "https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=1000&q=85"
    }
  ];

  let activeRoom = "All";

  const escapeHtml = value => String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[char]));

  function renderCards() {
    const visible = activeRoom === "All"
      ? transformations
      : transformations.filter(item => item.room === activeRoom);

    track.innerHTML = visible.map((item, index) => `
      <article class="transformation-card">
        <div class="transformation-compare" style="--split:50%">
          <img src="${escapeHtml(item.after)}" alt="After concept: ${escapeHtml(item.title)}" loading="lazy">
          <div class="transformation-before">
            <img src="${escapeHtml(item.before)}" alt="Before concept: ${escapeHtml(item.title)}" loading="lazy">
          </div>
          <span class="transformation-label before">BEFORE</span>
          <span class="transformation-label after">AFTER</span>
          <span class="transformation-divider"></span>
          <span class="transformation-knob" aria-hidden="true">↔</span>
          <input class="transformation-range" type="range" min="0" max="100" value="50" aria-label="Compare before and after for ${escapeHtml(item.title)}">
        </div>
        <div class="transformation-card-body">
          <span class="transformation-category">${escapeHtml(item.room)}</span>
          <h3>${escapeHtml(item.title)}</h3>
          <p>${escapeHtml(item.story)}</p>
          <div class="transformation-metrics">
            <span>✓ ${escapeHtml(item.metric)}</span>
            <span>◷ ${escapeHtml(item.time)}</span>
          </div>
          <a class="transformation-card-link" href="#contact">Get a similar look <span aria-hidden="true">→</span></a>
        </div>
      </article>
    `).join("");

    const count = document.querySelector("#transformation-count");
    if (count) count.textContent = `${visible.length} transformation ${visible.length === 1 ? "concept" : "concepts"}`;
    track.scrollTo({ left: 0, behavior: "smooth" });

    track.querySelectorAll(".transformation-compare").forEach(comparison => {
      const range = comparison.querySelector(".transformation-range");
      const update = () => comparison.style.setProperty("--split", range.value + "%");
      range.addEventListener("input", update);
      update();
    });
  }

  filters.addEventListener("click", event => {
    const button = event.target.closest("[data-room]");
    if (!button) return;
    activeRoom = button.dataset.room;
    filters.querySelectorAll("[data-room]").forEach(item => {
      const selected = item === button;
      item.classList.toggle("is-active", selected);
      item.setAttribute("aria-pressed", String(selected));
    });
    renderCards();
  });

  document.querySelector("#transformation-next")?.addEventListener("click", () => {
    track.scrollBy({ left: track.clientWidth * .85, behavior: "smooth" });
  });
  document.querySelector("#transformation-prev")?.addEventListener("click", () => {
    track.scrollBy({ left: -track.clientWidth * .85, behavior: "smooth" });
  });

  renderCards();
})();
