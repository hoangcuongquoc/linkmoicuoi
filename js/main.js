(function () {
  const W = window.WEDDING;
  const $ = (s, r = document) => r.querySelector(s);
  const get = (path) => path.split(".").reduce((o, k) => (o ? o[k] : ""), W);
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  /* ---------- Điền chữ từ config ---------- */
  document.querySelectorAll("[data-bind]").forEach((el) => (el.textContent = get(el.dataset.bind)));
  document.title = `${W.groom.short} & ${W.bride.short} · Thiệp mời cưới`;
  /* ---------- Tên khách mời từ link riêng ----------
     Link dạng ?to=<tên mã hoá base64url> (tạo ở trang tao-link.html), hoặc ?ten=Anh Tuấn.
     Tên nằm trong link nên không phải lưu danh sách khách lên mạng. */
  const guestName = (() => {
    const q = new URLSearchParams(location.search);
    let n = q.get("ten") || "";
    const k = q.get("to");
    if (k) {
      try {
        const bin = atob(k.replace(/-/g, "+").replace(/_/g, "/"));
        n = new TextDecoder().decode(Uint8Array.from(bin, (c) => c.charCodeAt(0)));
      } catch {}
    }
    n = n.replace(/\s+/g, " ").trim().slice(0, 60);
    return n ? n[0].toLocaleUpperCase("vi") + n.slice(1) : "";
  })();
  if (guestName) {
    document.querySelectorAll("[data-guest]").forEach((el) => {
      el.textContent = guestName;
      el.classList.toggle("long", guestName.length > 16); // tên dài thì chữ nhỏ lại cho khỏi xuống nhiều dòng
      (el.closest(".guest-to") || el).hidden = false;
    });
    $("#cover")?.classList.add("has-guest");
    document.title = `Kính mời ${guestName} · ${document.title}`;
  }

  // Chữ lồng (VD: C&H) trên phong bì và đĩa than
  // Chữ lồng: chữ đầu to ôm lấy chữ sau, lồng vào nhau
  const [m1 = "", m2 = ""] = (W.monogram || "").split("&").map((x) => x.trim());
  document.querySelectorAll(".mono").forEach((el) => {
    el.setAttribute("aria-label", W.monogram || "");
    el.innerHTML = m2
      ? `<span class="mono-a" aria-hidden="true">${m1}</span><span class="mono-b" aria-hidden="true">${m2}</span>`
      : m1;
  });

  // Thêm số phiên bản vào đường dẫn để trình duyệt tải file mới sau mỗi lần cập nhật
  const withVersion = (u) => (W.version && u ? u + (u.includes("?") ? "&" : "?") + "v=" + W.version : u);

  /* ---------- Ảnh: nếu chưa có file thì hiện khung chờ ---------- */
  function photo(el, src, label) {
    el.classList.add("photo");
    el.dataset.label = label || el.dataset.label || "Ảnh";
    const img = new Image();
    img.alt = el.dataset.label;
    if (el.classList.contains("album-item")) img.loading = "lazy";
    img.onload = () => el.classList.add("loaded");
    img.onerror = () => el.classList.add("missing");
    img.src = withVersion(src);
    el.appendChild(img);
  }
  document.querySelectorAll("[data-img]").forEach((el) => photo(el, W.images[el.dataset.img]));

  /* ---------- Album ---------- */
  const album = $("#album") || document.createElement("div"); // trang không có mục album thì bỏ qua
  // Kiểu "Thư tay": ảnh polaroid nằm hơi nghiêng, cuộn tới thì rơi nhẹ xuống rồi hiện hình dần
  const tilts = [-1.6, 2.2, -2.4, 1.4, -1.2, 2.6, -2, 1.8, -2.6, 1.2, -1.4, 2.4];
  W.images.album.forEach((src, i) => {
    const d = document.createElement("div");
    d.className = `album-item ${i % 3 === 0 ? "wide" : ""}`;
    d.style.setProperty("--tilt", tilts[i % tilts.length] + "deg");
    const media = document.createElement("div");
    media.className = "album-media";
    d.appendChild(media);
    album.appendChild(d);
    photo(media, src, `Ảnh album ${i + 1}`);
    d.addEventListener("click", () => media.classList.contains("loaded") && openLightbox(i));
  });

  const albumItems = [...album.querySelectorAll(".album-item")];
  const albumStill = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const dropIn = (it, delay) => {
    it.style.setProperty("--d", delay + "s");
    it.classList.add("shown");
    // Sau khi rơi xong, cho chạm / rê chuột phản hồi ngay (không chờ độ trễ)
    setTimeout(() => it.classList.add("settled"), (delay + 1.3) * 1000);
  };
  if (albumStill || !("IntersectionObserver" in window)) albumItems.forEach((it) => it.classList.add("shown", "settled"));
  else {
    const albumIO = new IntersectionObserver((entries) => {
      // Ảnh cùng lúc vào màn hình thì rơi lần lượt, cách nhau một nhịp
      entries.filter((e) => e.isIntersecting).forEach((e, k) => {
        dropIn(e.target, k * 0.18);
        albumIO.unobserve(e.target);
      });
    }, { threshold: 0.18, rootMargin: "0px 0px -6% 0px" });
    albumItems.forEach((it) => albumIO.observe(it));
  }

  /* ---------- Bản đồ ---------- */
  const mapHTML = (q) =>
    `<iframe loading="lazy" referrerpolicy="no-referrer-when-downgrade" src="https://maps.google.com/maps?q=${encodeURIComponent(q)}&z=15&output=embed"></iframe>`;
  const dirURL = (q) => `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(q)}`;
  const ceremonyMap = $('[data-map="ceremony"]');
  if (W.ceremony.mapQuery) ceremonyMap.innerHTML = mapHTML(W.ceremony.mapQuery);
  else ceremonyMap.remove();

  /* ---------- Tiệc cưới ---------- */
  $("#parties").innerHTML = W.parties
    .map(
      (p) => `
    <section class="sec event">
      <header class="title title-center reveal"><h2>${esc(p.title)}</h2><p class="script">the wedding party</p></header>
      <div class="card event-info reveal stagger">
        <p class="eyebrow rose">Được tổ chức vào</p>
        <p class="party-time">${esc(p.time)}</p>
        <p class="ev-date">${esc(p.dateLine || `${W.weekday} · ${W.dateText}`)}</p>
        ${p.welcome || p.start ? `
        <div class="split">
          <div><svg class="split-icon" aria-hidden="true"><use href="#ico-cheers"/></svg><p class="eyebrow rose">Đón khách</p><p class="split-time">${esc(p.welcome)}</p></div>
          <div><svg class="split-icon" aria-hidden="true"><use href="#ico-cake"/></svg><p class="eyebrow rose">Khai tiệc</p><p class="split-time">${esc(p.start)}</p></div>
        </div>` : ""}
        <p class="ev-orn" aria-hidden="true"><span>♡</span></p>
        <p class="eyebrow rose">Tại</p>
        <p class="place">${esc(p.place)}</p>
        ${p.hall ? `<p class="hall">${esc(p.hall)}</p>` : ""}
        <p class="addr">${esc(p.address)}</p>
        ${p.mapQuery ? `<a class="map-pill"`: `<a hidden`} target="_blank" rel="noopener" href="${dirURL(p.mapQuery)}">Chỉ đường</a>
        <p class="welcome-script">Rất hân hạnh được đón tiếp</p>
      </div>
      ${p.mapQuery ? `<div class="map reveal">${mapHTML(p.mapQuery)}</div>` : ""}
    </section>`
    )
    .join("");

  /* ---------- Dress code ---------- */
  const dcList = $("#dcColors"); // thiệp riêng không có mục dress code
  if (dcList) dcList.innerHTML = (W.dressCode?.colors || [])
    .map((c, i) => `<li class="dc-color reveal zoom" style="--d:${i * 0.1}s">
      <span class="dc-dot" style="background:${esc(c.hex)}"></span>
      <span class="dc-name">${esc(c.name)}</span>
    </li>`)
    .join("");

  /* ---------- Lịch trình ---------- */
  $("#timeline").innerHTML = W.schedule
    .map(
      (s, i) => `<li class="ag-item reveal ${i % 2 ? "from-right" : "from-left"}" style="--d:${i * 0.15}s">
        <svg class="ag-icon" aria-hidden="true"><use href="#ico-${esc(s.icon || "arch")}"/></svg>
        ${s.date ? `<p class="ag-date">${esc(s.date)}</p>` : ""}
        <p class="ag-time">${esc(s.time)}</p>
        <p class="ag-title">${esc(s.title)}</p>
        ${s.note ? `<p class="ag-note">${esc(s.note)}</p>` : ""}
      </li>`
    )
    .join("");

  /* ---------- Lightbox ảnh album ---------- */
  // Xem ảnh lớn: phóng to mượt, nút trước/sau, vuốt trái phải, phím mũi tên, đếm ảnh
  function openLightbox(start, list = W.images.album) {
    let idx = start;
    const lb = document.createElement("div");
    lb.className = "lightbox";
    lb.innerHTML = `
      <button class="lb-close" type="button" aria-label="Đóng"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6 L18 18 M18 6 L6 18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
      <button class="lb-nav lb-prev" type="button" aria-label="Ảnh trước"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5 L8 12 L15 19" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
      <figure class="lb-stage"><img alt=""></figure>
      <button class="lb-nav lb-next" type="button" aria-label="Ảnh sau"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5 L16 12 L9 19" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
      <p class="lb-count"></p>`;
    const img = lb.querySelector("img");
    const count = lb.querySelector(".lb-count");
    function show(i, dir = 0) {
      idx = (i + list.length) % list.length;
      img.classList.remove("in", "from-l", "from-r");
      void img.offsetWidth;
      img.src = withVersion(list[idx]);
      img.classList.add("in", dir > 0 ? "from-r" : dir < 0 ? "from-l" : "pop");
      count.textContent = `${idx + 1} / ${list.length}`;
    }
    const close = () => {
      lb.classList.add("closing");
      document.removeEventListener("keydown", onKey);
      setTimeout(() => lb.remove(), 300);
    };
    const onKey = (e) => {
      if (e.key === "Escape") close();
      if (e.key === "ArrowRight") show(idx + 1, 1);
      if (e.key === "ArrowLeft") show(idx - 1, -1);
    };
    lb.querySelector(".lb-close").onclick = close;
    lb.querySelector(".lb-prev").onclick = (e) => { e.stopPropagation(); show(idx - 1, -1); };
    lb.querySelector(".lb-next").onclick = (e) => { e.stopPropagation(); show(idx + 1, 1); };
    lb.addEventListener("click", (e) => { if (e.target === lb || e.target.classList.contains("lb-stage")) close(); });
    // Vuốt trên điện thoại
    let sx = null;
    lb.addEventListener("touchstart", (e) => (sx = e.touches[0].clientX), { passive: true });
    lb.addEventListener("touchend", (e) => {
      if (sx === null) return;
      const dx = e.changedTouches[0].clientX - sx;
      if (Math.abs(dx) > 40) show(idx + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1);
      sx = null;
    });
    document.addEventListener("keydown", onKey);
    document.body.appendChild(lb);
    show(start);
  }

  /* ---------- Cuốn album dạng sách ---------- */
  (function bookAlbum() {
    const book = $("#book");
    const B = W.images.book;
    if (!book || !B) return;
    // Mặt giấy theo thứ tự: bìa, 32 trang, bìa sau
    const faces = [B.cover, ...B.pages, "BACK"];
    const zoomList = [B.cover, ...B.pages];
    const faceHTML = (src, side) => src === "BACK"
      ? `<div class="face ${side} back-cover"><div class="bc-frame">
          <span class="mono bc-mono"><span class="mono-a">${m1}</span><span class="mono-b">${m2}</span></span>
          <p class="bc-line" aria-hidden="true"><span>♡</span></p>
          <p class="bc-names">${W.groom.short}<em>&amp;</em>${W.bride.short}</p>
          <p class="bc-date">${W.dateShort}</p>
          <p class="bc-quote">the beginning of forever</p>
        </div></div>`
      : `<div class="face ${side}"><img alt="" decoding="async" data-src="${src}"></div>`;
    // Điện thoại: lật từng trang một cho to. Màn rộng: mở trang đôi như sách thật.
    const narrow = matchMedia("(max-width: 640px)");
    let single = false, leaves = [], leafCount = 0, maxCur = 0, cur = 0;
    const count = $("#bookCount");

    function build() {
      // Giữ đúng trang đang xem khi xoay màn hình / đổi kiểu
      const page = single ? cur : Math.max(0, 2 * cur - 1);
      single = narrow.matches;
      book.classList.toggle("single", single);
      book.innerHTML = "";
      leaves = [];
      // Kiểu trang đôi: mỗi tờ có 2 mặt (phải và trái). Kiểu từng trang: mỗi tờ 1 trang, mặt sau là giấy trắng.
      const sheets = single
        ? faces.map((f) => [f, null])
        : Array.from({ length: Math.ceil(faces.length / 2) }, (_, k) => [faces[2 * k], faces[2 * k + 1]]);
      sheets.forEach(([fr, bk], k) => {
        const leaf = document.createElement("div");
        leaf.className = "leaf" + (k === 0 ? " cover-leaf" : "");
        leaf.innerHTML = faceHTML(fr, "front") + (bk ? faceHTML(bk, "back") : `<div class="face back blank"></div>`);
        book.appendChild(leaf);
        leaves.push(leaf);
      });
      leafCount = leaves.length;
      maxCur = single ? leafCount - 1 : leafCount;
      cur = Math.min(maxCur, single ? page : Math.ceil(page / 2));
      render();
    }
    // Chỉ tải ảnh của vài tờ quanh trang đang mở cho nhẹ
    const loadNear = () => leaves.forEach((lf, k) => {
      if (k < cur - 2 || k > cur + 3) return;
      lf.querySelectorAll("img[data-src]").forEach((im) => { im.src = withVersion(im.dataset.src); im.removeAttribute("data-src"); });
    });
    function label() {
      if (cur === 0) return "Bìa";
      if (cur === maxCur) return "Bìa sau";
      if (single) return `Trang ${cur} / 32`;
      const L = 2 * cur - 1, R = 2 * cur;
      return R <= 32 ? `Trang ${L}–${R} / 32` : `Trang ${L} / 32`;
    }
    function render() {
      leaves.forEach((lf, k) => {
        const flipped = k < cur;
        lf.classList.toggle("flipped", flipped);
        // Chỉ giữ vài tờ quanh trang đang mở: mỗi tờ là một lớp 3D tốn bộ nhớ,
        // để đủ 34 tờ thì điện thoại yếu hết RAM và trình duyệt tự tải lại trang
        lf.classList.toggle("far", (k < cur - 2 || k > cur + 2) && !lf.classList.contains("turning"));
        if (!lf.classList.contains("turning")) lf.style.zIndex = flipped ? k + 1 : leafCount - k;
      });
      book.classList.toggle("closed", !single && cur === 0);
      book.classList.toggle("ended", !single && cur === maxCur);
      // Nút lui chỉ hiện khi đã qua trang bìa, nút tới ẩn khi đã tới bìa sau
      $("#bookPrev").classList.toggle("off", cur === 0);
      $("#bookNext").classList.toggle("off", cur === maxCur);
      count.textContent = label();
      loadNear();
    }
    function go(dir) {
      const next = cur + dir;
      if (next < 0 || next > maxCur) return;
      const lf = leaves[dir > 0 ? cur : cur - 1];
      lf.classList.add("turning");
      lf.style.zIndex = leafCount + 5; // tờ đang lật nằm trên cùng
      cur = next;
      render();
      clearTimeout(lf._t);
      lf._t = setTimeout(() => { lf.classList.remove("turning"); render(); }, 1150);
    }
    $("#bookNext").onclick = () => go(1);
    $("#bookPrev").onclick = () => go(-1);
    // Chạm phần phải của trang đang thấy để lật tới, phần trái để lật lui
    book.addEventListener("click", (e) => {
      const r = book.getBoundingClientRect();
      go(e.clientX > r.left + r.width / 2 ? 1 : -1);
    });
    let sx = null;
    book.addEventListener("touchstart", (e) => (sx = e.touches[0].clientX), { passive: true });
    book.addEventListener("touchend", (e) => {
      if (sx === null) return;
      const dx = e.changedTouches[0].clientX - sx;
      if (Math.abs(dx) > 40) { e.preventDefault(); go(dx < 0 ? 1 : -1); }
      sx = null;
    });
    $("#bookZoom").onclick = () => {
      const i = single ? cur : Math.max(2 * cur - 1, 0);
      openLightbox(Math.min(i, zoomList.length - 1), zoomList);
    };
    build();
    narrow.addEventListener("change", build);
    // Cỡ chữ bìa sau tính theo bề ngang một trang (--u = 1% trang)
    const setU = () => book.style.setProperty("--u", (single ? book.offsetWidth : book.offsetWidth / 2) / 100 + "px");
    setU();
    if (window.ResizeObserver) new ResizeObserver(setU).observe(book);
    // Luôn hiện trang bìa trước. Cuộn tới thì bìa hé lên nhẹ một lần để gợi ý chạm vào mở sách.
    const bookIO = new IntersectionObserver((es) => {
      if (!es[0].isIntersecting) return;
      bookIO.disconnect();
      loadNear();
      if (reduceMotion) return;
      setTimeout(() => {
        if (cur !== 0) return;
        leaves[0].classList.add("peek");
        setTimeout(() => leaves[0].classList.remove("peek"), 1700);
      }, 700);
    }, { threshold: 0.5 });
    bookIO.observe(book);
  })();

  /* ---------- Thông báo nhỏ ---------- */
  function toast(msg) {
    const t = $("#toast");
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(t._h);
    t._h = setTimeout(() => t.classList.remove("show"), 2600);
  }

  /* ---------- Lưu trữ tạm trên máy khách (chưa có máy chủ) ---------- */
  const store = {
    get(k) { try { return JSON.parse(localStorage.getItem(k)) || []; } catch { return []; } },
    push(k, v) { try { const a = store.get(k); a.push(v); localStorage.setItem(k, JSON.stringify(a)); } catch {} },
  };

  /* ---------- Gửi câu trả lời về Google Form ---------- */
  async function sendToGoogleForm(data) {
    const gf = W.googleForm;
    if (!gf) return;
    const body = new URLSearchParams();
    Object.entries(data).forEach(([k, v]) => gf.fields[k] && v && body.append(gf.fields[k], v));
    // Google Form không cho đọc phản hồi từ trang khác (no-cors), chỉ cần gửi được là xong
    await fetch(gf.action, { method: "POST", mode: "no-cors", body });
  }

  async function handleSubmit(form, type, okMsg, after) {
    const btn = form.querySelector("button[type=submit]");
    const data = { ...Object.fromEntries(new FormData(form)), type };
    btn.disabled = true;
    btn.dataset.label ??= btn.textContent;
    btn.textContent = "Đang gửi…";
    try {
      await sendToGoogleForm(data);
      store.push(type === "Lời chúc" ? "wishes" : "rsvp", { ...data, at: Date.now() });
      after?.(data);
      form.reset();
      form.dispatchEvent(new Event("reset-done"));
      if (okMsg) toast(okMsg);
    } catch {
      toast("Gửi chưa được, bạn kiểm tra mạng rồi thử lại nhé");
    } finally {
      btn.disabled = false;
      btn.textContent = btn.dataset.label;
    }
  }

  /* ---------- Xác nhận tham dự ---------- */
  const rsvp = $("#rsvpForm");
  // Mở từ link riêng: điền sẵn tên khách, gửi thêm lần nữa vẫn giữ tên
  if (guestName) rsvp.elements.name.value = rsvp.elements.name.defaultValue = guestName;
  const guests = rsvp.elements.guests;
  const guestsField = $(".guests-field", rsvp);
  const isGoing = () => rsvp.elements.attend.value !== "Rất tiếc, mình không đến được";

  // Không đến được thì ẩn ô số người (gửi đi là 0), đến thì phải từ 1 người trở lên
  function syncAttend() {
    const going = isGoing();
    guestsField.classList.toggle("collapsed", !going);
    guests.min = going ? 1 : 0;
    if (!going) guests.value = 0;
    else if (+guests.value < 1) guests.value = 1;
  }
  rsvp.addEventListener("change", (e) => e.target.name === "attend" && syncAttend());
  rsvp.addEventListener("reset-done", syncAttend);

  // Nút − / + chỉnh số người
  rsvp.querySelectorAll(".step").forEach((b) =>
    b.addEventListener("click", () => {
      const v = Math.min(20, Math.max(1, (+guests.value || 1) + +b.dataset.step));
      guests.value = v;
      guests.classList.remove("bump"); void guests.offsetWidth; guests.classList.add("bump");
    })
  );

  // Thẻ cảm ơn
  const thanks = $("#rsvpThanks");
  const party = W.parties[0] || {};
  function showThanks(d) {
    const name = d.name.trim();
    const going = d.attend !== "Rất tiếc, mình không đến được";
    $(".rt-title", thanks).textContent = `Cảm ơn ${name}!`;
    $(".rt-msg", thanks).textContent = going
      ? "Chúng mình rất vui khi có bạn cùng chung vui trong ngày trọng đại."
      : "Tiếc quá! Cảm ơn bạn đã gửi lời chúc, chúng mình sẽ nhớ đến bạn trong ngày vui.";
    $(".rt-detail", thanks).innerHTML = going
      ? `Hẹn gặp bạn${+d.guests > 1 ? ` cùng ${esc(d.guests)} người` : ""} lúc <b>${esc(party.time || "")}</b>,<br>` +
        `<span class="nowrap">${esc(W.weekday)} · ${esc(W.dateShort)}</span> tại <b class="nowrap">${esc(party.place || "")}</b>&nbsp;♡`
      : "Mong sớm được gặp bạn ♡";
    thanks.classList.toggle("is-sorry", !going);
    rsvp.hidden = true;
    thanks.hidden = false;
    thanks.classList.remove("pop"); void thanks.offsetWidth; thanks.classList.add("pop");
    thanks.scrollIntoView({ behavior: "smooth", block: "center" });
    if (going) heartBurst(thanks);
  }
  $("#rsvpAgain").addEventListener("click", () => {
    thanks.hidden = true;
    rsvp.hidden = false;
    rsvp.elements.name.focus();
  });

  // Tim bay lên từ thẻ cảm ơn
  function heartBurst(el) {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    for (let i = 0; i < 14; i++) {
      const h = document.createElement("span");
      h.className = "burst-heart";
      h.textContent = "♥";
      h.style.setProperty("--x", (Math.random() * 2 - 1) * 140 + "px");
      h.style.setProperty("--y", -(80 + Math.random() * 160) + "px");
      h.style.setProperty("--r", (Math.random() * 2 - 1) * 40 + "deg");
      h.style.setProperty("--delay", Math.random() * 0.3 + "s");
      h.style.fontSize = 12 + Math.random() * 14 + "px";
      el.appendChild(h);
      setTimeout(() => h.remove(), 2200);
    }
  }

  rsvp.addEventListener("submit", (e) => {
    e.preventDefault();
    const f = e.target;
    if (!f.elements.name.value.trim() || !f.elements.msg.value.trim()) {
      toast("Bạn điền đủ tên và lời chúc nhé");
      return;
    }
    handleSubmit(f, "Xác nhận tham dự", null, showThanks);
  });

  /* ---------- Đếm ngược ---------- */
  const target = new Date(W.date).getTime();
  const cd = $("#countdown");
  const UNITS = [["Ngày", 86400], ["Giờ", 3600], ["Phút", 60], ["Giây", 1]];
  cd.innerHTML = UNITS.map(([l]) => `<div class="cd-box"><b>--</b><span>${l}</span></div>`).join("");
  const cdNums = [...cd.querySelectorAll("b")];
  function tick() {
    let s = Math.floor((target - Date.now()) / 1000);
    if (s <= 0) {
      cd.innerHTML = `<p class="cd-done">${Date.now() - target < 864e5 ? "Hôm nay là ngày trọng đại!" : "Chúng mình đã về chung một nhà ♡"}</p>`;
      clearInterval(cdTimer);
      return;
    }
    UNITS.forEach(([, n], i) => {
      const v = Math.floor(s / n); s -= v * n;
      const txt = String(v).padStart(2, "0");
      const el = cdNums[i];
      if (el.textContent !== txt) {
        el.textContent = txt;
        el.classList.remove("flip"); void el.offsetWidth; el.classList.add("flip"); // chạy lại hiệu ứng lật số
      }
    });
  }
  const cdTimer = setInterval(tick, 1000);
  tick();

  /* ---------- Cánh hoa rơi ---------- */
  const petals = $("#petals");
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const PETAL_COLORS = ["#f2b8c0", "#e98d9a", "#f7d2d6", "#d9707f", "#fbe3e6", "#efd9a8"];
  const rand = (a, b) => a + Math.random() * (b - a);

  function makePetal({ shower = false } = {}) {
    const p = document.createElement("span");
    p.className = "petal" + (shower ? " shower" : "");
    const size = shower ? rand(10, 18) : rand(8, 17);
    const color = PETAL_COLORS[Math.floor(Math.random() * PETAL_COLORS.length)];
    p.style.cssText = `left:${rand(0, 100)}%;width:${size}px;height:${size * 0.85}px;` +
      `background:radial-gradient(circle at 30% 30%, rgba(255,255,255,.55), ${color} 60%);` +
      `--dur:${shower ? rand(3.5, 6) : rand(9, 18)}s;--delay:${shower ? rand(0, 1.2) : -rand(0, 18)}s;` +
      `--sway:${rand(20, 70)}px;--spin:${Math.random() > 0.5 ? 1 : -1}`;
    return p;
  }


  if (!reduceMotion) {
    for (let i = 0; i < 20; i++) petals.appendChild(makePetal());
  }

  // Mưa hoa hồng: rơi một lần rồi tự xoá
  function roseShower() {
    if (reduceMotion) return;
    const items = [];
    for (let i = 0; i < 36; i++) items.push(makePetal({ shower: true }));
    items.forEach((el) => {
      petals.appendChild(el);
      el.addEventListener("animationend", () => el.remove(), { once: true });
    });
  }

  /* ---------- Hiệu ứng hiện dần khi cuộn ---------- */
  document.querySelectorAll(".stagger").forEach((el) =>
    [...el.children].forEach((c, i) => c.style.setProperty("--k", i))
  );
  const io = new IntersectionObserver(
    (ents) => ents.forEach((en) => en.isIntersecting && (en.target.classList.add("in"), io.unobserve(en.target))),
    { threshold: 0.15 }
  );
  const heroReveals = [...document.querySelectorAll(".hero .reveal")];
  document.querySelectorAll(".reveal").forEach((el) => !el.closest(".hero") && io.observe(el));

  /* ---------- Nhạc nền (file mp3) ---------- */
  const musicBtn = $("#musicBtn");
  const audio = $("#music");
  // Danh sách bài: trộn ngẫu nhiên thứ tự, hết bài thì chuyển sang bài kế
  const tracks = [].concat(W.music || []).filter(Boolean);
  for (let i = tracks.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [tracks[i], tracks[j]] = [tracks[j], tracks[i]];
  }
  let track = 0;
  const loadTrack = () => { audio.src = withVersion(tracks[track]); };
  if (tracks.length) loadTrack();
  audio.loop = tracks.length < 2;
  audio.onended = () => {
    track = (track + 1) % tracks.length;
    loadTrack();
    audio.play().catch(() => {});
  };
  audio.volume = 0.8;
  audio.onerror = () => { if (!tracks.length || !audio.currentSrc) musicBtn.classList.add("no-music"); };
  if (!tracks.length) musicBtn.classList.add("no-music");
  const vinyl = $("#vinyl");
  audio.onplay = () => { musicBtn.classList.add("playing"); vinyl.classList.add("playing"); };
  audio.onpause = () => { musicBtn.classList.remove("playing"); vinyl.classList.remove("playing"); };
  const music = {
    play: () => audio.play().catch(() => {}),
    pause: () => audio.pause(),
  };
  musicBtn.onclick = (e) => {
    e.stopPropagation();
    if (musicBtn.classList.contains("no-music")) return toast("Chưa có nhạc nền");
    audio.paused ? music.play() : music.pause();
  };
  // Đĩa than: bấm để phát / dừng nhạc
  vinyl.onclick = (e) => {
    e.stopPropagation();
    if (musicBtn.classList.contains("no-music")) return toast("Chưa có nhạc nền");
    audio.paused ? music.play() : music.pause();
  };

  /* ---------- Tự cuộn ---------- */
  const pill = $("#autoPill");
  let auto = false, last = 0, autoStart = 0, carry = 0;
  function step(t) {
    if (!auto) return;
    if (!autoStart) autoStart = t;
    const ease = Math.min(1, (t - autoStart) / 1800); // tăng tốc dần trong ~2 giây
    // Mỗi khung hình chỉ cuộn chưa tới 1px (màn 120Hz còn ít hơn); điện thoại làm tròn về 0 nên đứng yên.
    // Cộng dồn phần lẻ, đủ 1px mới cuộn.
    if (last) carry += Math.min(t - last, 100) * 0.045 * ease * ease;
    const px = Math.floor(carry);
    if (px >= 1) { window.scrollBy(0, px); carry -= px; }
    last = t;
    if (window.innerHeight + window.scrollY >= document.body.scrollHeight - 2) return stopAuto();
    requestAnimationFrame(step);
  }
  function startAuto() { auto = true; last = 0; autoStart = 0; carry = 0; pill.classList.add("show"); requestAnimationFrame(step); }
  function stopAuto() { auto = false; pill.classList.remove("show"); }
  ["wheel", "touchstart", "mousedown", "keydown"].forEach((ev) =>
    window.addEventListener(ev, () => auto && stopAuto(), { passive: true })
  );

  /* ---------- Mở thiệp ---------- */
  // Bấm mở: trái tim bay lên khỏi phong bì, rồi bìa mờ dần để vào thiệp
  $("#openBtn").onclick = () => {
    const cover = $("#cover");
    if (cover.classList.contains("opening")) return;
    cover.classList.add("opening");
    music.play();
    const T = reduceMotion ? 0 : 1;
    // Bìa bắt đầu tan khi trái tim còn đang bay (không có khoảng chờ), nội dung hiện ra cùng lúc
    setTimeout(() => {
      cover.classList.add("opened");
      heroReveals.forEach((el, i) => { el.style.setProperty("--d", 0.15 + i * 0.12 + "s"); el.classList.add("in"); });
      roseShower();
    }, 650 * T);
    // Mở khoá cuộn khi bìa đã tan hẳn (trang đang ở đầu nên không bị nhảy)
    setTimeout(() => document.body.classList.remove("locked"), 1650 * T);
    setTimeout(startAuto, reduceMotion ? 100 : 2600);
  };
})();
