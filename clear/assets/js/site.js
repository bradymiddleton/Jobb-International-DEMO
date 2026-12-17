// Clear Lake Solutions — site behaviour. No dependencies.
{
  document.documentElement.classList.add("js");

  // Header shadow, mobile menu, products dropdown.
  const top = document.querySelector(".top");
  const onScroll = () => top && top.classList.toggle("scrolled", window.scrollY > 8);
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  const btn = document.querySelector(".menu-btn");
  const nav = document.getElementById("nav");
  // Dropdown menus (Treatment options, Case histories): one open at a time.
  const dds = [...document.querySelectorAll(".dd")];
  const setDD = (dd, open) => { dd.classList.toggle("open", open); dd.querySelector(".dd-btn").setAttribute("aria-expanded", String(open)); };
  const closeAll = except => dds.forEach(d => d !== except && setDD(d, false));
  if (btn && nav) {
    const setOpen = open => { btn.setAttribute("aria-expanded", String(open)); nav.classList.toggle("open", open); if (!open) closeAll(); };
    btn.addEventListener("click", () => setOpen(btn.getAttribute("aria-expanded") !== "true"));
    nav.addEventListener("click", e => { if (e.target.closest("a")) setOpen(false); });
    document.addEventListener("keydown", e => { if (e.key === "Escape") setOpen(false); });
  }
  for (const dd of dds) {
    dd.querySelector(".dd-btn").addEventListener("click", () => { const open = !dd.classList.contains("open"); closeAll(dd); setDD(dd, open); });
    dd.addEventListener("focusout", e => { if (!dd.contains(e.relatedTarget)) setDD(dd, false); });
  }
  document.addEventListener("click", e => { if (!e.target.closest(".dd")) closeAll(); });

  // Before/after sliders: the range input sets how much of the "before" photo shows.
  for (const ba of document.querySelectorAll("[data-ba]")) {
    const r = ba.querySelector(".ba-range");
    const set = () => ba.style.setProperty("--pos", r.value + "%");
    r.addEventListener("input", set); set();
  }

  // Scroll reveal.
  const items = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(entries => {
      for (const en of entries) if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.06 });
    items.forEach(el => io.observe(el));
  } else items.forEach(el => el.classList.add("in"));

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
        status.textContent = `Online sending isn't set up yet. Please email ${form.dataset.fallback} with these details.`;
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
        status.classList.add("err"); status.textContent = `Your message couldn't be sent. Please try again or email ${form.dataset.fallback}.`;
      } finally { b.disabled = false; b.textContent = label; }
    });
  }
}
