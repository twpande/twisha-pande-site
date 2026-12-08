// Portfolio interactions: mobile menu, active nav, project filters, lightbox, copy email, reveal.
(() => {
  const nav = document.getElementById("nav");
  const toggle = document.getElementById("navToggle");
  const links = document.getElementById("navLinks");

  // Mobile menu
  const setMenu = open => {
    links.classList.toggle("open", open);
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  };
  toggle.addEventListener("click", () => setMenu(!links.classList.contains("open")));
  links.querySelectorAll("a").forEach(a => a.addEventListener("click", () => setMenu(false)));

  // Border under nav once scrolled
  const onScroll = () => nav.classList.toggle("is-scrolled", window.scrollY > 8);
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  // Highlight the tab for the section on screen
  const tabs = [...links.querySelectorAll("a")];
  const spy = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        tabs.forEach(a => a.classList.toggle("active", a.getAttribute("href") === "#" + e.target.id));
      }
    });
  }, { rootMargin: "-45% 0px -50% 0px" });
  ["projects", "about", "service", "music"].forEach(id => {
    const el = document.getElementById(id);
    if (el) spy.observe(el);
  });

  // Project filters
  const chips = document.querySelectorAll(".chip[data-filter]");
  const cards = document.querySelectorAll(".projects .card");
  chips.forEach(chip => chip.addEventListener("click", () => {
    const f = chip.dataset.filter;
    chips.forEach(c => {
      c.classList.toggle("is-active", c === chip);
      c.setAttribute("aria-pressed", String(c === chip));
    });
    cards.forEach(card => card.classList.toggle("is-hidden", f !== "all" && card.dataset.cat !== f));
  }));

  // Lightbox for screenshots and journal pages
  const box = document.getElementById("lightbox");
  const boxImg = document.getElementById("lightboxImg");
  const boxCap = document.getElementById("lightboxCaption");
  document.querySelectorAll(".shot[data-full]").forEach(btn => btn.addEventListener("click", () => {
    boxImg.src = btn.dataset.full;
    boxImg.alt = btn.querySelector("img")?.alt || "";
    boxCap.textContent = btn.dataset.caption || "";
    if (typeof box.showModal === "function") box.showModal();
    else window.open(btn.dataset.full, "_blank");
  }));
  document.getElementById("lightboxClose").addEventListener("click", () => box.close());
  box.addEventListener("click", e => { if (e.target === box) box.close(); });

  // Copy email
  const copyBtn = document.getElementById("copyEmail");
  copyBtn.addEventListener("click", async () => {
    const label = copyBtn.querySelector("span");
    try {
      await navigator.clipboard.writeText(copyBtn.dataset.email);
      label.textContent = "Copied!";
    } catch {
      window.location.href = "mailto:" + copyBtn.dataset.email;
    }
    setTimeout(() => (label.textContent = "Copy email"), 1800);
  });

  // Reveal sections as they scroll in
  const targets = document.querySelectorAll(".section__head, .card, .about__grid, .timeline li, .side, .tool, .contact__title");
  targets.forEach(el => el.classList.add("reveal"));
  const reveal = new IntersectionObserver(entries => entries.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add("is-visible"); reveal.unobserve(e.target); }
  }), { threshold: 0.12 });
  targets.forEach(el => reveal.observe(el));

  document.getElementById("year").textContent = new Date().getFullYear();
})();
