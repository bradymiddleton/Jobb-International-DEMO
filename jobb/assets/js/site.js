// Jobb International — site behaviour. No dependencies.
{
  const doc = document.documentElement;
  doc.classList.add("js");

  // Header: shadow once scrolled; mobile menu toggle.
  const top = document.querySelector(".top");
  const onScroll = () => top && top.classList.toggle("scrolled", window.scrollY > 8);
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  const btn = document.querySelector(".menu-btn");
  const nav = document.getElementById("nav");
  if (btn && nav) {
    const setOpen = open => { btn.setAttribute("aria-expanded", String(open)); nav.classList.toggle("open", open); };
    btn.addEventListener("click", () => setOpen(btn.getAttribute("aria-expanded") !== "true"));
    nav.addEventListener("click", e => { if (e.target.closest("a")) setOpen(false); });
    document.addEventListener("keydown", e => { if (e.key === "Escape") setOpen(false); });
  }

  // Scroll reveal.
  const items = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(entries => {
      for (const en of entries) if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    items.forEach(el => io.observe(el));
  } else items.forEach(el => el.classList.add("in"));

  // Google reviews: one request per connected company; nothing is shown that Google didn't return.
  const cfg = window.JOBB_REVIEWS;
  if (cfg && cfg.companies && cfg.companies.length) {
    const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };
    for (const id of cfg.companies) {
      const card = document.querySelector(`.rv[data-company="${id}"] .rv-body`);
      if (!card) continue;
      fetch(`${cfg.endpoint}?company=${encodeURIComponent(id)}`)
        .then(r => (r.ok ? r.json() : Promise.reject(r.status)))
        .then(d => {
          card.textContent = "";
          if (typeof d.rating !== "number") throw new Error("no rating");
          const score = el("div", "rv-score");
          score.append(el("span", "rv-num", d.rating.toFixed(1)));
          const stars = el("span", "stars");
          stars.style.setProperty("--pct", `${(d.rating / 5) * 100}%`);
          stars.setAttribute("role", "img");
          stars.setAttribute("aria-label", `${d.rating.toFixed(1)} out of 5 stars`);
          score.append(stars);
          card.append(score, el("p", "rv-count", `${(d.userRatingCount || 0).toLocaleString("en-CA")} reviews on Google`));
          const list = el("ul", "rv-list");
          for (const rv of (d.reviews || []).slice(0, 3)) {
            const li = el("li");
            const who = el("div", "rv-who");
            const a = rv.authorAttribution || {};
            if (a.photoUri) { const img = el("img"); img.src = a.photoUri; img.alt = ""; img.loading = "lazy"; img.referrerPolicy = "no-referrer"; who.append(img); }
            if (a.uri) { const link = el("a", null, a.displayName || "Google user"); link.href = a.uri; link.target = "_blank"; link.rel = "noopener"; who.append(link); }
            else who.append(el("span", null, a.displayName || "Google user"));
            if (rv.relativePublishTimeDescription) who.append(el("span", "rv-when", `· ${rv.relativePublishTimeDescription}`));
            li.append(who);
            const r = el("span", "stars"); r.style.setProperty("--pct", `${(rv.rating / 5) * 100}%`); r.style.width = "84px"; r.style.height = "15px";
            r.setAttribute("role", "img"); r.setAttribute("aria-label", `${rv.rating} out of 5 stars`);
            li.append(r);
            const text = rv.originalText?.text || rv.text?.text;
            if (text) li.append(el("p", "rv-text", text));
            list.append(li);
          }
          if (list.children.length) card.append(list);
          if (d.googleMapsUri) {
            const acts = el("div", "card-actions");
            const link = el("a", "link", "Read all reviews on Google Maps");
            link.href = d.googleMapsUri; link.target = "_blank"; link.rel = "noopener";
            acts.append(link);
            card.append(acts);
          }
        })
        .catch(() => { card.textContent = ""; card.append(el("p", "rv-note", "Google reviews are unavailable right now.")); });
    }
  }

  // Contact form: route hints and submission. Never reports success without a confirmed response.
  const form = document.getElementById("inquiry");
  if (form) {
    const routes = window.JOBB_ROUTES || {};
    const topic = form.querySelector("#topic");
    const hint = document.getElementById("topic-hint");
    const status = document.getElementById("form-status");
    topic.addEventListener("change", () => {
      const r = routes[topic.value];
      if (!r) { hint.hidden = true; return; }
      hint.textContent = "";
      hint.append(`For the fastest reply, contact ${r.name} directly`);
      const bits = [r.phone && `call ${r.phone}`, r.email && `email ${r.email}`].filter(Boolean);
      if (bits.length) hint.append(`: ${bits.join(" or ")}`);
      hint.append(", or ");
      const a = document.createElement("a"); a.href = r.page; a.target = "_blank"; a.rel = "noopener"; a.textContent = "visit their website";
      hint.append(a, ". You can still send this form.");
      hint.hidden = false;
    });

    form.addEventListener("submit", async e => {
      e.preventDefault();
      status.className = "status"; status.textContent = "";
      let bad = null;
      for (const f of form.querySelectorAll("[required]")) {
        const ok = f.value.trim() && (f.type !== "email" || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.value.trim()));
        f.setAttribute("aria-invalid", ok ? "false" : "true");
        if (!ok && !bad) bad = f;
      }
      if (bad) { status.classList.add("err"); status.textContent = "Please complete the highlighted fields."; bad.focus(); return; }
      const endpoint = form.dataset.endpoint;
      if (!endpoint) {
        status.classList.add("err");
        const fb = form.dataset.fallback;
        status.textContent = `Online sending isn't set up yet. Please email ${fb || "the company"} directly, or use the company contacts above.`;
        return;
      }
      const btnEl = form.querySelector("button[type=submit]");
      btnEl.disabled = true; btnEl.textContent = "Sending…";
      try {
        const res = await fetch(endpoint, { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" }, body: JSON.stringify(Object.fromEntries(new FormData(form))) });
        if (!res.ok) throw new Error(res.status);
        form.reset(); hint.hidden = true;
        status.classList.add("ok"); status.textContent = "Thank you. Your inquiry has been sent.";
      } catch {
        status.classList.add("err"); status.textContent = "Your message couldn't be sent. Please try again or contact the company directly.";
      } finally { btnEl.disabled = false; btnEl.textContent = "Send inquiry"; }
    });
  }
}
