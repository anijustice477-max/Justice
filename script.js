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
      ].join("\\n");
      const whatsappUrl = "https://wa.me/2349160204935?text=" + encodeURIComponent(message);
      const opened = window.open(whatsappUrl, "_blank", "noopener,noreferrer");
      if (!opened) window.location.href = whatsappUrl;
      note.textContent = "WhatsApp is opening with your enquiry. Review the message and press Send there.";
      note.setAttribute("role", "status");
    });
  }
})();
