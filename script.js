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

  // Photo pop-up: big close button, tap background / Escape / phone back button to close
  const box = document.getElementById("lightbox");
  const boxImg = document.getElementById("lightboxImg");
  const boxCap = document.getElementById("lightboxCaption");
  const closeBtn = document.getElementById("lightboxClose");
  let isOpen = false, closing = false, opener = null, savedY = 0;

  const lockScroll = () => {
    savedY = window.scrollY;
    document.documentElement.classList.add("lb-open");
    // iOS Safari ignores overflow:hidden on body, so pin the page in place
    Object.assign(document.body.style, { position: "fixed", top: `-${savedY}px`, left: "0", right: "0" });
  };
  const unlockScroll = () => {
    document.documentElement.classList.remove("lb-open");
    Object.assign(document.body.style, { position: "", top: "", left: "", right: "" });
    const html = document.documentElement, prev = html.style.scrollBehavior;
    html.style.scrollBehavior = "auto"; // jump back without the smooth-scroll animation
    window.scrollTo(0, savedY);
    html.style.scrollBehavior = prev;
  };

  const openBox = btn => {
    if (isOpen) return;
    opener = btn;
    boxImg.src = btn.dataset.full;
    boxImg.alt = btn.querySelector("img")?.alt || "";
    boxCap.textContent = btn.dataset.caption || "";
    box.hidden = false;
    isOpen = true;
    lockScroll();
    // add a history entry so the phone's back button/swipe closes the photo instead of leaving the site
    history.pushState({ lightbox: true }, "");
    closeBtn.focus({ preventScroll: true });
  };
  const hideBox = () => {
    if (!isOpen) return;
    isOpen = false;
    closing = false;
    box.hidden = true;
    boxImg.removeAttribute("src");
    unlockScroll();
    opener?.focus({ preventScroll: true });
  };
  // every way of closing goes through history, so the extra entry is always removed
  const closeBox = () => {
    if (!isOpen || closing) return; // ignore repeat taps while the back navigation is in progress
    closing = true;
    if (history.state && history.state.lightbox) history.back();
    else hideBox();
  };

  document.querySelectorAll(".shot[data-full]").forEach(btn => btn.addEventListener("click", () => openBox(btn)));
  closeBtn.addEventListener("click", e => { e.stopPropagation(); closeBox(); });
  box.addEventListener("click", e => { if (e.target !== boxImg) closeBox(); });
  window.addEventListener("popstate", hideBox);
  document.addEventListener("keydown", e => {
    if (!isOpen) return;
    if (e.key === "Escape") { e.preventDefault(); closeBox(); }
    if (e.key === "Tab") { e.preventDefault(); closeBtn.focus(); } // keep focus inside the pop-up
  });
  // if the page is reloaded while a pop-up history entry is current, drop it
  if (history.state && history.state.lightbox) history.replaceState(null, "");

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
