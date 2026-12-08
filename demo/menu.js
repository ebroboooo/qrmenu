/* منيو تجريبي — منطق الواجهة (بدون أي مكتبات) */
(function () {
  "use strict";

  var MENU = window.MENU;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var money = function (n) { return n + " " + MENU.restaurant.currency; };

  var byId = {};
  MENU.dishes.forEach(function (d) { byId[d.id] = d; });
  var catName = {};
  MENU.categories.forEach(function (c) { catName[c.id] = c.name; });

  /* ---------- الحالة ---------- */
  var CART_KEY = "qrmenu.cart";
  var TABLE_KEY = "qrmenu.table";
  var cart = load(CART_KEY, []); // [{id, qty}]
  var table = load(TABLE_KEY, "");
  var activeCat = "";

  function load(k, fallback) {
    try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? fallback : v; }
    catch (e) { return fallback; }
  }
  function save(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }

  /* ---------- بحث عربي مبسّط ---------- */
  function norm(s) {
    return String(s || "")
      .replace(/[\u064B-\u0652\u0670\u0640]/g, "")
      .replace(/[أإآٱ]/g, "ا")
      .replace(/ى/g, "ي")
      .replace(/ؤ/g, "و")
      .replace(/ئ/g, "ي")
      .replace(/ة/g, "ه")
      .replace(/\s+/g, " ")
      .trim()
      .toLowerCase();
  }

  /* ---------- رسم المنيو ---------- */
  var sectionsEl = $("#sections");
  var catsEl = $("#cats");

  function cardHTML(d) {
    var qty = qtyOf(d.id);
    return '<article class="card" data-id="' + d.id + '">' +
      (qty ? '<span class="card__qty">' + qty + '</span>' : "") +
      '<div class="card__media"><img src="img/' + d.img + '-400.webp" srcset="img/' + d.img + '-400.webp 400w, img/' + d.img + '.webp 700w" sizes="(min-width:760px) 350px, 110px" alt="' + d.name + '" width="700" height="525" loading="lazy" decoding="async"></div>' +
      '<div class="card__body">' +
        '<h3 class="card__name">' + d.name + '</h3>' +
        '<p class="card__desc">' + d.desc + '</p>' +
        '<div class="card__foot">' +
          '<span class="card__price">' + d.price + '<i>' + MENU.restaurant.currency + '</i></span>' +
          (d.tag ? '<span class="tag">' + d.tag + '</span>' : "") +
          '<button class="add" type="button" data-add="' + d.id + '" aria-label="ضيف ' + d.name + ' للطلب">' +
            '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>' +
          '</button>' +
        '</div>' +
      '</div>' +
    '</article>';
  }

  function renderAll() {
    var html = "";
    MENU.categories.forEach(function (c) {
      var items = MENU.dishes.filter(function (d) { return d.cat === c.id; });
      if (!items.length) return;
      html += '<section class="section" id="cat-' + c.id + '" data-cat="' + c.id + '">' +
        '<div class="section__head"><h2>' + c.name + '</h2><span>' + countLabel(items.length) + '</span></div>' +
        '<div class="grid">' + items.map(cardHTML).join("") + '</div>' +
      '</section>';
    });
    sectionsEl.innerHTML = html;
    renderCats();
    observeSections();
  }

  function countLabel(n) {
    if (n === 1) return "صنف واحد";
    if (n === 2) return "صنفين";
    return n + (n <= 10 ? " أصناف" : " صنف");
  }

  function renderCats() {
    catsEl.innerHTML = MENU.categories.map(function (c) {
      return '<button class="cat" type="button" data-cat="' + c.id + '" aria-current="' +
        (activeCat === c.id ? "true" : "false") + '">' + c.name + '</button>';
    }).join("");
  }

  catsEl.addEventListener("click", function (e) {
    var b = e.target.closest("[data-cat]");
    if (!b) return;
    var sec = $("#cat-" + b.dataset.cat);
    if (!sec) return;
    setActiveCat(b.dataset.cat);
    sec.scrollIntoView({ behavior: "smooth", block: "start" });
  });

  function setActiveCat(id) {
    activeCat = id;
    $$(".cat", catsEl).forEach(function (b) {
      b.setAttribute("aria-current", b.dataset.cat === id ? "true" : "false");
    });
  }

  var io = null;
  function observeSections() {
    if (io) io.disconnect();
    if (!("IntersectionObserver" in window)) return;
    io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) setActiveCat(en.target.dataset.cat);
      });
    }, { rootMargin: "-140px 0px -70% 0px", threshold: 0 });
    $$(".section", sectionsEl).forEach(function (s) { io.observe(s); });
  }

  /* ---------- شيت الطبق ---------- */
  var dishSheet = $("#dishSheet"), dishQty = 1, dishId = null;

  sectionsEl.addEventListener("click", function (e) {
    var addBtn = e.target.closest("[data-add]");
    if (addBtn) {
      e.stopPropagation();
      addToCart(addBtn.dataset.add, 1);
      return;
    }
    var card = e.target.closest(".card");
    if (card) openDish(card.dataset.id);
  });

  function openDish(id) {
    var d = byId[id];
    if (!d) return;
    dishId = id;
    dishQty = qtyOf(id) || 1;
    $("#dishImg").src = "img/" + d.img + ".webp";
    $("#dishImg").srcset = "img/" + d.img + "-400.webp 400w, img/" + d.img + ".webp 700w";
    $("#dishImg").sizes = "(min-width:760px) 520px, 100vw";
    $("#dishImg").alt = d.name;
    $("#dishName").textContent = d.name;
    $("#dishDesc").textContent = d.desc;
    $("#dishPrice").textContent = d.price;
    $("#dishUnit").textContent = MENU.restaurant.currency;
    $("#dishQty").textContent = dishQty;
    openSheet(dishSheet);
  }

  $("#dishStepper").addEventListener("click", function (e) {
    var b = e.target.closest("[data-step]");
    if (!b) return;
    dishQty = Math.max(1, Math.min(20, dishQty + Number(b.dataset.step)));
    $("#dishQty").textContent = dishQty;
  });

  $("#dishAdd").addEventListener("click", function () {
    if (!dishId) return;
    addToCart(dishId, dishQty);
    closeSheet(dishSheet);
  });

  /* ---------- السلة ---------- */
  function qtyOf(id) {
    for (var i = 0; i < cart.length; i++) if (cart[i].id === id) return cart[i].qty;
    return 0;
  }
  function setQty(id, qty) {
    var i;
    for (i = 0; i < cart.length; i++) if (cart[i].id === id) break;
    if (qty <= 0) { if (i < cart.length) cart.splice(i, 1); }
    else if (i < cart.length) cart[i].qty = qty;
    else cart.push({ id: id, qty: qty });
    save(CART_KEY, cart);
    syncCart();
  }
  function addToCart(id, qty) {
    setQty(id, qtyOf(id) + qty);
    toast("اتضاف للطلب: " + byId[id].name);
  }
  function cartCount() { return cart.reduce(function (s, l) { return s + l.qty; }, 0); }
  function cartSum() {
    return cart.reduce(function (s, l) { return s + l.qty * (byId[l.id] ? byId[l.id].price : 0); }, 0);
  }

  function syncCart() {
    var n = cartCount(), total = cartSum();
    var bar = $("#cartBar");
    $("#cartCount").textContent = n;
    $("#cartTotal").textContent = money(total);
    bar.hidden = n === 0;
    // تحديث الأرقام على الكروت
    $$(".card", sectionsEl).forEach(function (c) {
      var q = qtyOf(c.dataset.id);
      var badge = c.querySelector(".card__qty");
      if (q && !badge) {
        badge = document.createElement("span");
        badge.className = "card__qty";
        c.appendChild(badge);
      }
      if (badge) {
        if (q) badge.textContent = q; else badge.remove();
      }
    });
    renderCartSheet();
  }

  function renderCartSheet() {
    var list = $("#cartList"), foot = $("#cartFoot");
    if (!cart.length) {
      list.innerHTML = '<p class="cart-empty">لسه مضفتش حاجة. ارجع للمنيو واختار اللي يعجبك.</p>';
      foot.hidden = true;
      return;
    }
    foot.hidden = false;
    list.innerHTML = cart.map(function (l) {
      var d = byId[l.id];
      if (!d) return "";
      return '<div class="cart-item" data-id="' + d.id + '">' +
        '<img src="img/' + d.img + '-400.webp" alt="" width="54" height="54" loading="lazy">' +
        '<div class="cart-item__main">' +
          '<div class="cart-item__name">' + d.name + '</div>' +
          '<div class="cart-item__meta">' + d.price + ' ' + MENU.restaurant.currency + ' للطبق</div>' +
        '</div>' +
        '<div class="stepper">' +
          '<button type="button" data-cart-step="-1" aria-label="تقليل">−</button>' +
          '<output>' + l.qty + '</output>' +
          '<button type="button" data-cart-step="1" aria-label="زيادة">+</button>' +
        '</div>' +
        '<span class="cart-item__sum">' + (d.price * l.qty) + ' ' + MENU.restaurant.currency + '</span>' +
      '</div>';
    }).join("");
    $("#cartSum").textContent = money(cartSum());
    updateWaLink();
  }

  $("#cartList").addEventListener("click", function (e) {
    var b = e.target.closest("[data-cart-step]");
    if (!b) return;
    var row = b.closest(".cart-item");
    var id = row.dataset.id;
    setQty(id, qtyOf(id) + Number(b.dataset.cartStep));
  });

  $("#cartClear").addEventListener("click", function () {
    cart = [];
    save(CART_KEY, cart);
    syncCart();
    toast("اتمسح الطلب");
  });

  /* ---------- الترابيزة ---------- */
  function setTable(v) {
    table = String(v || "").replace(/[^\d]/g, "").slice(0, 3);
    save(TABLE_KEY, table);
    var pill = $("#tablePill");
    if (table) {
      $("#tableNo").textContent = table;
      pill.hidden = false;
      $("#tableInput").value = table;
    } else {
      pill.hidden = true;
    }
    updateWaLink();
  }
  $("#tableInput").addEventListener("input", function (e) { setTable(e.target.value); });

  function tableFromUrl() {
    var p = new URLSearchParams(location.search);
    var t = p.get("t") || p.get("table");
    if (t) setTable(t);
    else setTable(table);
  }

  /* ---------- واتساب ---------- */
  function updateWaLink() {
    var lines = ["طلب تجريبي (منيو ديمو) — " + MENU.restaurant.name];
    if (table) lines.push("ترابيزة: " + table);
    lines.push("—————");
    cart.forEach(function (l) {
      var d = byId[l.id];
      if (!d) return;
      lines.push(l.qty + " × " + d.name + " = " + (d.price * l.qty) + " " + MENU.restaurant.currency);
    });
    lines.push("—————");
    lines.push("الإجمالي: " + money(cartSum()));
    var note = ($("#noteInput") && $("#noteInput").value || "").trim();
    if (note) lines.push("ملاحظة: " + note);
    var url = "https://wa.me/" + MENU.restaurant.phone + "?text=" + encodeURIComponent(lines.join("\n"));
    $("#waSend").setAttribute("href", url);
    $("#waSend").setAttribute("aria-disabled", cart.length ? "false" : "true");
  }
  $("#noteInput").addEventListener("input", updateWaLink);

  /* ---------- الشيتات ---------- */
  var scrim = $("#scrim");
  function openSheet(el) {
    hideToast();
    el.hidden = false;
    scrim.hidden = false;
    requestAnimationFrame(function () {
      scrim.dataset.open = "1";
      el.dataset.open = "1";
    });
    document.body.style.overflow = "hidden";
  }
  function closeSheet(el) {
    el.dataset.open = "0";
    scrim.dataset.open = "0";
    document.body.style.overflow = "";
    setTimeout(function () {
      el.hidden = true;
      if (!$$(".sheet").some(function (s) { return s.dataset.open === "1"; })) scrim.hidden = true;
    }, 240);
  }
  function closeAll() { $$(".sheet").forEach(function (s) { if (s.dataset.open === "1") closeSheet(s); }); }
  scrim.addEventListener("click", closeAll);
  document.addEventListener("click", function (e) {
    if (e.target.closest("[data-close]")) { var s = e.target.closest(".sheet"); if (s) closeSheet(s); }
  });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeAll(); });

  $("#cartOpen").addEventListener("click", function () {
    renderCartSheet();
    openSheet($("#cartSheet"));
  });

  /* ---------- البحث ---------- */
  var q = $("#q"), qClear = $("#qClear"), emptyEl = $("#empty"), resultsHead = $("#resultsHead");

  function doSearch() {
    var term = norm(q.value);
    qClear.hidden = !q.value;
    if (!term) {
      sectionsEl.hidden = false;
      resultsHead.hidden = true;
      emptyEl.hidden = true;
      renderAll();
      return;
    }
    var hits = MENU.dishes.filter(function (d) {
      return norm(d.name).indexOf(term) > -1 || norm(d.desc).indexOf(term) > -1 ||
        norm(catName[d.cat]).indexOf(term) > -1;
    });
    resultsHead.hidden = false;
    emptyEl.hidden = hits.length > 0;
    sectionsEl.hidden = false;
    sectionsEl.innerHTML = hits.length
      ? '<section class="section"><div class="section__head"><h2>لقينا ' + hits.length + ' طبق</h2><span>«' + q.value + '»</span></div><div class="grid">' + hits.map(cardHTML).join("") + '</div></section>'
      : "";
  }
  var t = null;
  q.addEventListener("input", function () { clearTimeout(t); t = setTimeout(doSearch, 90); });
  $("#clearSearch").addEventListener("click", function () { q.value = ""; doSearch(); q.focus(); });
  qClear.addEventListener("click", function () { q.value = ""; doSearch(); });

  /* ---------- الوضع الليلي ---------- */
  $("#themeBtn").addEventListener("click", function () {
    var next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    try { localStorage.setItem("qrmenu.theme", next); } catch (e) {}
    $$('meta[name="theme-color"]').forEach(function (m) {
      m.setAttribute("content", next === "dark" ? "#14100d" : "#fbf7f1");
    });
  });

  /* ---------- توست ---------- */
  var toastEl = $("#toast"), toastT = null;
  function hideToast() {
    toastEl.dataset.open = "0";
    toastEl.hidden = true;
    clearTimeout(toastT);
  }
  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.hidden = false;
    requestAnimationFrame(function () { toastEl.dataset.open = "1"; });
    clearTimeout(toastT);
    toastT = setTimeout(function () {
      toastEl.dataset.open = "0";
      setTimeout(function () { toastEl.hidden = true; }, 220);
    }, 1600);
  }

  /* ---------- مصادر الصور + أوفلاين ---------- */
  function renderCredits() {
    fetch("img/credits.json").then(function (r) { return r.json(); }).then(function (data) {
      var rows = MENU.dishes.map(function (d) {
        var c = data[d.img];
        if (!c) return "";
        return '<li>' + d.name + ' — ' + (c.artist || "ويكيميديا كومنز") + ' (' + c.license +
          ') · <a href="' + c.page + '" rel="noopener nofollow">المصدر</a></li>';
      }).join("");
      $("#creditList").innerHTML = rows;
    }).catch(function () {});
  }

  if ("serviceWorker" in navigator) {
    window.addEventListener("load", function () {
      navigator.serviceWorker.register("sw.js").then(function () {
        if (!navigator.serviceWorker.controller) {
          toast("المنيو بقى متاح أوفلاين");
        }
      }).catch(function () {});
    });
  }

  // تنزيل باقي صور الأطباق في الخلفية بعد ما الصفحة تخلص، عشان المنيو يبقى كامل أوفلاين
  window.addEventListener("load", function () {
    if (!navigator.onLine) return;
    if (navigator.connection && navigator.connection.saveData) return;
    setTimeout(function () {
      if (!navigator.serviceWorker || !navigator.serviceWorker.controller) return;
      navigator.serviceWorker.controller.postMessage({
        type: "warm",
        urls: [].concat.apply([], MENU.dishes.map(function (d) {
          return ["img/" + d.img + ".webp", "img/" + d.img + "-400.webp"];
        }))
      });
    }, 2500);
  });

  /* ---------- بدء ---------- */
  $("#footHours").textContent = MENU.restaurant.hours + " · " + MENU.restaurant.area;
  renderAll();
  tableFromUrl();
  syncCart();
  renderCredits();
})();
