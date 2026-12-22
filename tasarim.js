// Biniş Kartı tasarımı: kaydırınca belirme, hero'da uçan uçak, bilet şeritleri.
(function () {
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var els = document.querySelectorAll(".about-heading,.services-heading,.service,.footer-sutun");
  els.forEach(function (el, i) { el.classList.add("rv"); el.style.transitionDelay = (i % 3) * 110 + "ms"; });
  if (reduce || !("IntersectionObserver" in window)) {
    els.forEach(function (el) { el.classList.add("in"); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
    }, { threshold: 0.12 });
    els.forEach(function (el) { io.observe(el); });
  }
  var hero = document.querySelector(".hero");
  if (hero) {
    var deco = document.createElement("div");
    deco.className = "deco";
    deco.setAttribute("aria-hidden", "true");
    deco.innerHTML = '<svg viewBox="0 0 1200 600" preserveAspectRatio="xMidYMid slice"><path id="rota" d="M-40 520 C 300 160, 820 120, 1260 380"/>' +
      '<text class="ucak" dy="12">✈<animateMotion dur="10s" repeatCount="indefinite" rotate="auto"><mpath href="#rota"/></animateMotion></text></svg>';
    hero.prepend(deco);
  }
  ["IST ✈ DXB", "CHECK-IN", "VISA • GATE 3"].forEach(function (code, i) {
    var card = document.querySelectorAll(".service")[i];
    if (!card) return;
    var t = document.createElement("span");
    t.className = "bilet-kod"; t.setAttribute("aria-hidden", "true"); t.textContent = code;
    card.prepend(t);
  });
})();

// Dil değişince başlıklar kalkış panosu gibi dönerek yenilenir.
(function () {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  document.querySelectorAll("[data-language]").forEach(function (button) {
    button.addEventListener("click", function () {
      document.querySelectorAll(".hero h1,.hero p,.hero .btn,section h2,.section-kicker,.service h3,.visa-item h4").forEach(function (el, i) {
        el.classList.remove("cevir");
        void el.offsetWidth; // animasyonu baştan başlatmak için
        el.style.animationDelay = Math.min(i, 10) * 40 + "ms";
        el.classList.add("cevir");
      });
    });
  });
  document.addEventListener("animationend", function (e) {
    if (e.animationName === "cevir" || e.animationName === "giris") { e.target.classList.remove("cevir", "giris"); e.target.style.animationDelay = ""; }
  });
})();

// Hero yazıları sırayla girer; menü kaydırınca incelir.
(function () {
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!reduce) {
    document.querySelectorAll(".hero h1,.hero p,.hero .btn").forEach(function (el, i) {
      el.style.animationDelay = 150 + i * 200 + "ms";
      el.classList.add("giris");
    });
  }
  var nav = document.querySelector(".navbar");
  if (!nav) return;
  var guncelle = function () { nav.classList.toggle("kaydi", window.scrollY > 40); };
  window.addEventListener("scroll", guncelle, { passive: true });
  guncelle();
})();

// ================= VİZE KARTI: PASAPORT (2026-12-21) =================
// Vize kartı lacivert pasaport kapağı gibi görünür; üstüne gelince/dokununca kapak açılır,
// içeride vizeler damga olarak basılır. Bu bloğu ve style.css'teki "VİZE KARTI: PASAPORT"
// bloğunu silersen bilet tasarımı geri gelir.
(function () {
  var kart = document.querySelector(".visa-card");
  if (!kart) return;
  kart.classList.add("vize-tema", "vize-pasaport");
  var serit = kart.querySelector(".bilet-kod"); // yalnızca vize kartının bilet şeridi kalkar
  if (serit) serit.remove();

  // Telefonda hover yok: karta dokununca açılır/kapanır (linke dokunmak linki açar).
  kart.addEventListener("click", function (e) { if (!e.target.closest("a")) kart.classList.toggle("acik"); });
  // Klavye: kart odaktayken Enter/Boşluk açar-kapar; Tab ile içerideki bir vizeye gelinirse pasaport açılır.
  kart.addEventListener("keydown", function (e) {
    if (e.target === kart && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); kart.classList.toggle("acik"); }
  });
  kart.addEventListener("focusin", function (e) { if (e.target.closest("a")) kart.classList.add("acik"); });

  // Dil düğmesine basılınca (script.js metni değiştirdikten sonra) çalışır.
  function dilDegisince(fn) { document.querySelectorAll("[data-language]").forEach(function (b) { b.addEventListener("click", fn); }); }

  var kapak = document.createElement("div");
  kapak.className = "pasaport-kapak";
  kapak.setAttribute("aria-hidden", "true");
  kapak.innerHTML = '<svg class="amblem" viewBox="0 0 100 100"><circle cx="50" cy="50" r="30"/><ellipse cx="50" cy="50" rx="13" ry="30"/>' +
    '<path d="M20 50h60M24 36h52M24 64h52M14 64c-7-16-4-34 10-48M86 64c7-16 4-34-10-48"/></svg><b>PASAPORT</b><small>PASSPORT</small><em></em>';
  kart.appendChild(kapak);
  var baslik = function () { kapak.querySelector("em").textContent = kart.querySelector("h3").textContent; };
  baslik();
  dilDegisince(baslik);
})();

// ================= TR/EN TEK DÜĞME (2026-12-21) =================
// Görünen düğmenin ekran okuyucu adı "English" / "Türkçe" olur. Klavyeyle dil değişince
// basılan düğme gizlendiği için odak yeni görünen düğmeye taşınır.
(function () {
  var adlar = { en: "English", tr: "Türkçe" };
  document.querySelectorAll(".language-switch [data-language]").forEach(function (b) {
    b.setAttribute("aria-label", adlar[b.dataset.language] || b.textContent);
    b.setAttribute("lang", b.dataset.language);
    b.addEventListener("click", function () {
      var gorunen = document.querySelector('.language-switch [data-language][aria-pressed="false"]');
      if (gorunen && document.activeElement === b) gorunen.focus();
    });
  });
})();

// ================= HAKKIMIZDA: UÇUŞ ROTASI (2026-12-21) =================
// Kaydırdıkça IST'den inen rota dolar, uçak iner, 4 durak (ana cümle, 2 paragraf, değerler) sırayla yanar.
// İlerleme 0-1: bölüm ekranın altından girince 0, alt kenarı ekranın ortasına gelince 1. Yukarı kaydırınca geri döner.
// Hata olursa "rota-hazir" sınıfı kaldırılır, metinler normal görünür.
(function () {
  var bolum = document.getElementById("hakkimizda");
  var metin = bolum && bolum.querySelector(".about-copy");
  if (!metin) return;
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var rota = document.createElement("div");
  try {
    var paragraflar = metin.querySelectorAll(":scope > p:not(.about-lead):not(.about-next)");
    var duraklar = [metin.querySelector(".about-lead"), paragraflar[0], paragraflar[1], metin.querySelector(".about-values")].filter(Boolean);
    var son = metin.querySelector(".about-next");
    var imza = metin.querySelector(".about-imza");
    rota.className = "rota";
    rota.setAttribute("aria-hidden", "true");
    rota.innerHTML = '<span class="rota-ist">IST</span><span class="rota-cizgi"></span><span class="rota-dolu"></span>' +
      duraklar.map(function () { return '<span class="rota-nokta"></span>'; }).join("") + '<span class="rota-ucak">✈</span>';
    metin.insertBefore(rota, metin.firstChild);
    var dolu = rota.querySelector(".rota-dolu"), ucak = rota.querySelector(".rota-ucak"), noktalar = rota.querySelectorAll(".rota-nokta");
    var UST = 26, boy = 0, durakY = [], p = -1, bekliyor = false;

    var ilerleme = function () {
      if (reduce) return 1;
      var r = bolum.getBoundingClientRect(), vh = window.innerHeight;
      return Math.min(1, Math.max(0, (vh - r.top) / (vh / 2 + r.height)));
    };
    var guncelle = function () {
      bekliyor = false;
      var yeni = ilerleme();
      if (yeni === p) return;
      p = yeni;
      var y = UST + p * boy;
      dolu.style.transform = "scaleY(" + p + ")";
      ucak.style.transform = "translate(-50%,-50%) translateY(" + (p * boy).toFixed(1) + "px) rotate(90deg)";
      duraklar.forEach(function (d, i) {
        var geldi = y >= durakY[i] - 4;
        d.classList.toggle("durak-acik", geldi);
        noktalar[i].classList.toggle("yandi", geldi);
      });
      if (son) son.classList.toggle("durak-acik", p >= 0.99);
      // İmza (Oygut rozeti): rota bitince YA DA kendisi ekranın alt %20'lik kısmının üstüne çıkınca açılır.
      if (imza) imza.classList.toggle("imza-acik", p >= 0.99 || imza.getBoundingClientRect().top < window.innerHeight * 0.8);
    };
    // Durakların yeri: metin uzunluğu değişince (dil, ekran genişliği) yeniden ölçülür.
    var olc = function () {
      var bitis = son ? son.offsetTop + son.offsetHeight / 2 : metin.offsetHeight;
      boy = Math.max(0, bitis - UST);
      rota.style.setProperty("--ust", UST + "px");
      rota.style.setProperty("--boy", boy + "px");
      durakY = duraklar.map(function (d) { return d.offsetTop + Math.min(12, d.offsetHeight / 2); });
      noktalar.forEach(function (n, i) { n.style.setProperty("--y", durakY[i] + "px"); });
      p = -1;
      guncelle();
    };

    bolum.classList.add("rota-hazir");
    olc();
    window.addEventListener("scroll", function () {
      if (!bekliyor) { bekliyor = true; window.requestAnimationFrame(guncelle); }
    }, { passive: true });
    window.addEventListener("resize", olc);
    if ("ResizeObserver" in window) new ResizeObserver(olc).observe(metin);
  } catch (hata) {
    bolum.classList.remove("rota-hazir");
    if (rota.parentNode) rota.remove();
    console.warn("Uçuş rotası animasyonu kapatıldı:", hata);
  }
})();

// ================= ÜST MENÜ: AKTİF LİNK (2026-12-21) =================
// Ekranın ortasından geçen bölümün menü linki "aktif" olur (beyaz + altın çizgi).
// Sayfanın sonunda (footer göründüğünde) "İletişim" aktif olur. Kaydırma takibi IntersectionObserver ile.
(function () {
  if (!("IntersectionObserver" in window)) return;
  var linkler = {}, bolumler = [];
  document.querySelectorAll('.nav-links a[href^="#"]').forEach(function (a) {
    var hedef = document.getElementById(a.getAttribute("href").slice(1));
    if (hedef) { linkler[hedef.id] = a; bolumler.push(hedef); }
  });
  if (!bolumler.length) return;
  var ortadaki = bolumler[0].id, sondaki = bolumler[bolumler.length - 1], altta = false;
  var isaretle = function () {
    var aktif = altta ? sondaki.id : ortadaki;
    Object.keys(linkler).forEach(function (id) {
      var a = linkler[id], evet = id === aktif;
      a.classList.toggle("aktif", evet);
      if (evet) a.setAttribute("aria-current", "location"); else a.removeAttribute("aria-current");
    });
  };
  var orta = new IntersectionObserver(function (girdiler) {
    girdiler.forEach(function (g) { if (g.isIntersecting) ortadaki = g.target.id; });
    isaretle();
  }, { rootMargin: "-45% 0px -54% 0px" });
  bolumler.forEach(function (b) { orta.observe(b); });
  new IntersectionObserver(function (girdiler) {
    altta = girdiler[0].intersectionRatio >= 0.6;
    isaretle();
  }, { threshold: [0, 0.6, 1] }).observe(sondaki);
  isaretle();
})();

// ================= LOGO: MAVİ ZEMİNİ ŞEFFAF (2026-12-21) =================
// images/logo.jpeg değişmez. Mavi zemin lacivert menüde kutu gibi durduğu için tarayıcıda bir SVG filtresiyle
// yalnızca mavi kısım şeffaf yapılır: kırmızı kanalı düşük (mavi) pikseller görünmez, beyaz yazı ve turuncu kutu kalır.
// JS çalışmazsa logo altın çerçeveli hâliyle görünür.
(function () {
  var logo = document.querySelector(".navbar .logo");
  if (!logo) return;
  var ns = "http://www.w3.org/2000/svg";
  var svg = document.createElementNS(ns, "svg");
  svg.setAttribute("aria-hidden", "true");
  svg.setAttribute("width", "0");
  svg.setAttribute("height", "0");
  svg.style.position = "absolute";
  svg.innerHTML = '<filter id="logo-zemin-sil" color-interpolation-filters="sRGB">' +
    '<feColorMatrix type="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  2.2 0 0 0 -0.95"/></filter>';
  document.body.appendChild(svg);
  logo.classList.add("logo-seffaf");
})();

// ================= FOOTER GECE UÇUŞU (2026-12-21) =================
// Uçak, footer ekrana girince altın rota boyunca ~10 saniyede süzülür; burnu rotanın yönüne bakar.
// Yalnızca ekranın gördüğü rota parçası kullanılır (dar ekranda da uçak hep görünür kısımda uçar).
// Footer ekranda değilken requestAnimationFrame durur; yıldızlar da (footer.gece-aktif yoksa) durur.
// Hareket azaltılmışsa uçak rotanın ortasında sabit kalır. JS yoksa index.html'deki sabit konumda durur.
(function () {
  var footer = document.getElementById("iletisim");
  var gok = footer && footer.querySelector(".gece-gok");
  var yol = gok && gok.querySelector("#gece-rota");
  var ucak = gok && gok.querySelector(".gece-ucak");
  if (!yol || !ucak || !yol.getTotalLength) return;
  var svg = gok.querySelector("svg");
  var L = yol.getTotalLength(), SURE = 10000;
  var koy = function (t) {
    var s = t * L, p = yol.getPointAtLength(s);
    var a = yol.getPointAtLength(Math.max(0, s - 2)), b = yol.getPointAtLength(Math.min(L, s + 2));
    var aci = Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI;
    ucak.setAttribute("transform", "translate(" + p.x.toFixed(1) + " " + p.y.toFixed(1) + ") rotate(" + aci.toFixed(1) + ")");
  };
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { koy(0.5); return; }

  // Görünen rota aralığı [tBas, tSon]: SVG kırpıldığı için ekranın sol/sağ kenarına denk gelen rota noktaları.
  var tBas = 0, tSon = 1;
  var olc = function () {
    var r = svg.getBoundingClientRect(), m = svg.getScreenCTM();
    if (!m || !r.width) return;
    var x0 = (r.left - m.e) / m.a - 30, x1 = (r.right - m.e) / m.a + 30, ilk = null, son = null;
    for (var i = 0; i <= 200; i++) {
      var x = yol.getPointAtLength(L * i / 200).x;
      if (x >= x0 && ilk === null) ilk = i / 200;
      if (x <= x1) son = i / 200;
    }
    tBas = ilk === null ? 0 : ilk; tSon = son === null ? 1 : son;
  };

  var oran = 0, onceki = 0, calisiyor = false, kimlik = 0;
  var kare = function (zaman) {
    if (!calisiyor) return;
    if (onceki) oran = (oran + (zaman - onceki) / SURE) % 1;
    onceki = zaman;
    koy(tBas + oran * (tSon - tBas));
    kimlik = window.requestAnimationFrame(kare);
  };
  if (!("IntersectionObserver" in window)) { koy(0.5); return; }
  olc();
  koy(tBas);
  window.addEventListener("resize", olc);
  new IntersectionObserver(function (girdiler) {
    var gorunur = girdiler[0].isIntersecting;
    footer.classList.toggle("gece-aktif", gorunur);
    if (gorunur && !calisiyor) { calisiyor = true; onceki = 0; olc(); kimlik = window.requestAnimationFrame(kare); }
    else if (!gorunur && calisiyor) { calisiyor = false; window.cancelAnimationFrame(kimlik); }
  }).observe(gok);
})();
