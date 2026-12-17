// S&S Equipment Inc. — site behaviour. No dependencies.
{
  document.documentElement.classList.add("js");

  // Header shadow, mobile menu, products dropdown.
  const top = document.querySelector(".top");
  const onScroll = () => top && top.classList.toggle("scrolled", window.scrollY > 8);
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  const btn = document.querySelector(".menu-btn");
  const nav = document.getElementById("nav");
  const dd = document.querySelector(".dd");
  const ddBtn = dd && dd.querySelector(".dd-btn");
  const setDD = open => { if (!dd) return; dd.classList.toggle("open", open); ddBtn.setAttribute("aria-expanded", String(open)); };
  if (btn && nav) {
    const setOpen = open => { btn.setAttribute("aria-expanded", String(open)); nav.classList.toggle("open", open); if (!open) setDD(false); };
    btn.addEventListener("click", () => setOpen(btn.getAttribute("aria-expanded") !== "true"));
    nav.addEventListener("click", e => { if (e.target.closest("a")) setOpen(false); });
    document.addEventListener("keydown", e => { if (e.key === "Escape") { setOpen(false); setDD(false); } });
  }
  if (dd) {
    ddBtn.addEventListener("click", () => setDD(!dd.classList.contains("open")));
    document.addEventListener("click", e => { if (!dd.contains(e.target)) setDD(false); });
    dd.addEventListener("focusout", e => { if (!dd.contains(e.relatedTarget)) setDD(false); });
  }

  // Scroll reveal.
  const items = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(entries => {
      for (const en of entries) if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.06 });
    items.forEach(el => io.observe(el));
  } else items.forEach(el => el.classList.add("in"));

  // Product gallery: thumbnails swap the main photo.
  for (const g of document.querySelectorAll("[data-gallery]")) {
    const main = g.querySelector(".g-main img");
    g.addEventListener("click", e => {
      const t = e.target.closest(".g-thumb");
      if (!t) return;
      main.src = t.dataset.src; main.alt = t.dataset.alt;
      g.querySelectorAll(".g-thumb").forEach(b => b.setAttribute("aria-pressed", String(b === t)));
    });
  }

  // Quote form: preselect the product named in the address (#containerised-tanks).
  const qp = document.getElementById("q-product");
  if (qp && location.hash) {
    const v = decodeURIComponent(location.hash.slice(1));
    if ([...qp.options].some(o => o.value === v)) qp.value = v;
  }

  // Forms: validate, then send if an endpoint is set. Never reports success without a confirmed response.
  for (const form of document.querySelectorAll("form.form")) {
    const status = form.querySelector(".status");
    form.addEventListener("submit", async e => {
      e.preventDefault();
      status.className = "status"; status.textContent = "";
      let bad = null;
      for (const f of form.querySelectorAll("[required]")) {
        const v = f.value.trim();
        const ok = v && (f.type !== "email" || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v));
        f.setAttribute("aria-invalid", ok ? "false" : "true");
        if (!ok && !bad) bad = f;
      }
      if (bad) { status.classList.add("err"); status.textContent = "Please complete the highlighted fields."; bad.focus(); return; }
      const endpoint = form.dataset.endpoint;
      if (!endpoint) {
        status.classList.add("err");
        status.textContent = form.dataset.fallbackKind === "call"
          ? `Online sending isn't set up yet. Please call ${form.dataset.fallback}.`
          : `Online sending isn't set up yet. Please email ${form.dataset.fallback} with these details.`;
        return;
      }
      const b = form.querySelector("button[type=submit]");
      const label = b.textContent;
      b.disabled = true; b.textContent = "Sending…";
      try {
        const res = await fetch(endpoint, { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" }, body: JSON.stringify(Object.fromEntries(new FormData(form))) });
        if (!res.ok) throw new Error(res.status);
        form.reset();
        status.classList.add("ok"); status.textContent = "Thank you. Your message has been sent and our team will be in touch.";
      } catch {
        status.classList.add("err"); status.textContent = `Your message couldn't be sent. Please try again or ${form.dataset.fallbackKind === "call" ? "call" : "email"} ${form.dataset.fallback}.`;
      } finally { b.disabled = false; b.textContent = label; }
    });
  }
}
