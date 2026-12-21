/* Store assistant for the Matjar Agent demo.
 *
 * Free for every visitor: it runs in the browser, needs no key, sends nothing
 * anywhere. It asks a few short questions, recommends what to sell, a name,
 * colors and a starting offer — and either shows the plan for the visitor to
 * choose from, or builds the whole store itself through window.MatjarDemo
 * (the same actions the setup screens use).
 *
 * It is a guided assistant, not a language model: it says so in its own
 * footer, and it never invents numbers about markets or sales.
 */
(function () {
  "use strict";
  var D = window.MatjarDemo;
  if (!D) return;
  // The Gemini-backed helper (workers/demo-assistant). Empty = guided replies only.
  // Buttons always stay instant and free; typed messages go to the model when this is set.
  var AI_URL = window.MATJAR_ASSIST_URL || "https://matjar-demo-assistant.matjar-demo-assistant.workers.dev";
  var EN = (document.documentElement.lang || "").slice(0, 2) === "en";

  /* ---------- words ---------- */
  var T = EN ? {
    fab: "Need help? Ask the assistant",
    fabShort: "Assistant",
    title: "Store assistant",
    close: "Close",
    footer: "A free guided assistant inside the demo. It runs on your device and sends nothing anywhere.",
    footerAI: "Free. Typed messages are answered by Google Gemini, so don't type personal details. The buttons work on your device.",
    helloAI: " You can also write me any question about your store.",
    thinking: "Thinking…",
    noteAI: " Except what you type to the store assistant: it goes to Google Gemini so it can answer.",
    hello: "Hi! I can help you start your store. Want me to build it for you, or suggest and let you choose?",
    doIt: "Build it for me",
    suggest: "Suggest, I'll choose",
    noIdea: "I don't know what to sell yet",
    askKind: "What do you sell (or want to sell)?",
    other: "Something else",
    askOther: "Write your products, one per line: name - price - quantity. Example:\nHandmade candle - 150 - 20",
    otherBad: "I couldn't read a price. Write each product as: name - price - quantity.",
    askSource: "No problem, let's find it together. Which is closest to you?",
    srcHome: "I make things at home",
    srcBuy: "I can buy from wholesale",
    srcNone: "I have nothing yet",
    askBudget: "And how much can you start with?",
    bSmall: "Small budget",
    bMid: "Medium budget",
    recoIntro: "Here is what I'd start with, and why:",
    pick: "Choose",
    askStyle: "What feel do you want for the store?",
    sLux: "Luxury and elegant",
    sYoung: "Young and colorful",
    sSimple: "Simple and practical",
    askName: "Pick a name, or write your own:",
    ownName: "Write your shop name…",
    use: "Use it",
    planTitle: "Your store plan",
    pName: "Name", pKind: "Type", pColors: "Colors", pProducts: "Products", pFree: "Free delivery over", pCode: "Welcome code",
    sampleN: function (n) { return n + " sample products you can edit later"; },
    ownN: function (n) { return n + " products from your list"; },
    codeTxt: function (c, p) { return c + " (" + p + "% off the first order)"; },
    apply: "Build my store",
    change: "Change something",
    built: "Done! Your store is open. Here is what I set up:",
    whyColors: "Colors that match the feel you chose.",
    whyFree: "Free delivery a little above your average price nudges people to add a second item.",
    whyCode: "A small welcome discount helps a first-time buyer decide.",
    whySample: "Sample products so you can see the store working right away. Edit them from the dashboard.",
    openStore: "Open the store",
    openDash: "Dashboard",
    nextQ: "What should I do next?",
    allDone: "You tried everything in the demo! When you're ready, sign up and the first month is free.",
    join: "Sign up",
    nextIntro: "Next step:",
    go: "Take me there",
    tips: "Tips",
    tipList: [
      "Answer messages fast: most people buy from the shop that answers first.",
      "Use real photos of your products; the dashboard lets you add them in a minute.",
      "Turn on one clear offer at a time, so customers understand it."
    ],
    restart: "Start over",
    didntGet: "I didn't catch that. Pick one of the options, or write what you sell (perfume, clothes, food…).",
    you: "You",
    typeHere: "Write a message…",
    send: "Send"
  } : {
    fab: "محتاج مساعدة؟ اسأل المساعد",
    fabShort: "المساعد",
    title: "مساعد المتجر",
    close: "اقفل",
    footer: "مساعد مجاني جوه الديمو، بيشتغل على جهازك ومش بيبعت أي حاجة لأي مكان.",
    footerAI: "مجاني. الرسايل اللي بتكتبها بيرد عليها Google Gemini، فمتكتبش بيانات شخصية. الزراير بتشتغل على جهازك.",
    helloAI: " وتقدر كمان تكتبلي أي سؤال عن متجرك.",
    thinking: "بفكّر…",
    noteAI: " ما عدا اللي بتكتبه لمساعد المتجر: بيروح لـ Google Gemini عشان يرد عليك.",
    hello: "أهلًا! أنا هنا أساعدك تبدأ متجرك. تحب أعمله لك أنا، ولا أقترح عليك وإنت تختار؟",
    doIt: "اعمله إنت",
    suggest: "اقترح عليّا وأنا أختار",
    noIdea: "لسه مش عارف أبيع إيه",
    askKind: "بتبيع إيه (أو عايز تبيع إيه)؟",
    other: "حاجة تانية",
    askOther: "اكتب منتجاتك، كل منتج في سطر: الاسم - السعر - الكمية. مثلًا:\nشمعة هاند ميد - 150 - 20",
    otherBad: "مقدرتش أقرأ سعر. اكتب كل منتج كده: الاسم - السعر - الكمية.",
    askSource: "ولا يهمك، نلاقيها سوا. إيه أقرب حاجة ليك؟",
    srcHome: "بعمل حاجات في البيت",
    srcBuy: "أقدر أشتري من الجملة",
    srcNone: "لسه معنديش حاجة",
    askBudget: "وتقدر تبدأ بميزانية قد إيه؟",
    bSmall: "ميزانية صغيرة",
    bMid: "ميزانية متوسطة",
    recoIntro: "ده اللي أنصحك تبدأ بيه، وليه:",
    pick: "اختار ده",
    askStyle: "تحب متجرك يبان إزاي؟",
    sLux: "فاخر وشيك",
    sYoung: "شبابي وملوّن",
    sSimple: "بسيط وعملي",
    askName: "اختار اسم، أو اكتب اسمك:",
    ownName: "اكتب اسم محلك…",
    use: "استخدمه",
    planTitle: "خطة متجرك",
    pName: "الاسم", pKind: "النشاط", pColors: "الألوان", pProducts: "المنتجات", pFree: "توصيل مجاني فوق", pCode: "كود ترحيب",
    sampleN: function (n) { return n.toLocaleString("ar-EG") + " منتجات تجريبية تعدّلها بعدين"; },
    ownN: function (n) { return n.toLocaleString("ar-EG") + " منتجات من لستتك"; },
    codeTxt: function (c, p) { return c + " (خصم " + p.toLocaleString("ar-EG") + "٪ على أول طلب)"; },
    apply: "اعمل متجري",
    change: "غيّر حاجة",
    built: "خلصت! متجرك اشتغل. ده اللي عملته:",
    whyColors: "ألوان على نفس الإحساس اللي اخترته.",
    whyFree: "توصيل مجاني فوق متوسط أسعارك بشوية بيشجّع العميل يضيف قطعة تانية.",
    whyCode: "خصم ترحيب صغير بيساعد العميل الجديد ياخد القرار.",
    whySample: "منتجات تجريبية عشان تشوف المتجر شغال على طول. عدّلها من الداشبورد.",
    openStore: "افتح المتجر",
    openDash: "الداشبورد",
    nextQ: "أعمل إيه دلوقتي؟",
    allDone: "جرّبت كل حاجة في الديمو! لما تكون جاهز اشترك وأول شهر مجانًا.",
    join: "اشترك",
    nextIntro: "الخطوة الجاية:",
    go: "ودّيني هناك",
    tips: "نصايح",
    tipList: [
      "رد على الرسايل بسرعة: الناس غالبًا بتشتري من أول محل يرد عليها.",
      "حط صور حقيقية لمنتجاتك، الداشبورد بيخليك تضيفها في دقيقة.",
      "شغّل عرض واحد واضح في المرة، عشان العميل يفهمه."
    ],
    restart: "ابدأ من الأول",
    didntGet: "مفهمتش قصدك. اختار من الاختيارات، أو اكتب بتبيع إيه (عطور، هدوم، أكل…).",
    you: "إنت",
    typeHere: "اكتب رسالة…",
    send: "ابعت"
  };

  /* ---------- knowledge (qualitative only: no invented figures) ---------- */
  var KW = {
    perfume: ["عطر", "عطور", "برفان", "مسك", "بخور", "perfume", "fragrance", "scent", "oud", "musk"],
    clothes: ["هدوم", "ملابس", "لبس", "تيشيرت", "فساتين", "عبايات", "جزم", "clothes", "clothing", "fashion", "shirt", "dress", "shoes"],
    food: ["اكل", "أكل", "حلويات", "كيك", "مخبوزات", "جبن", "عسل", "food", "cake", "sweets", "bakery", "cookies", "honey"],
    electronics: ["موبايل", "سماعات", "شواحن", "الكترونيات", "إلكترونيات", "اكسسوارات موبايل", "electronics", "phone", "headphones", "charger", "gadgets"],
    beauty: ["ميكب", "مكياج", "بشرة", "كريم", "سيروم", "شعر", "تجميل", "makeup", "skincare", "beauty", "cream", "serum", "hair"]
  };
  var WHY = EN ? {
    food: "You can start from your own kitchen, and people who like it come back and order again.",
    other: "Handmade items are hard to copy, so you set your own price.",
    beauty: "Small, light products: cheap to ship, and people reorder when they run out.",
    perfume: "Small bottles that ship easily, and perfume makes a popular gift.",
    clothes: "Many sizes and colors from one design, and new collections give you a reason to post often.",
    electronics: "Accessories and chargers sell all year, and people search for them by name."
  } : {
    food: "تقدر تبدأ من مطبخك، واللي يعجبه بيرجع يطلب تاني.",
    other: "الشغل اليدوي صعب حد يقلّده، فإنت اللي بتحدد سعرك.",
    beauty: "منتجات صغيرة وخفيفة: شحنها رخيص، والناس بترجع تطلبها لما تخلص.",
    perfume: "إزايز صغيرة سهلة في الشحن، والعطر هدية الناس بتحبها.",
    clothes: "مقاسات وألوان كتير من نفس الموديل، والكولكشن الجديد بيديك سبب تنزل بوستات على طول.",
    electronics: "الإكسسوارات والشواحن بتتباع طول السنة، والناس بتدوّر عليها بالاسم."
  };
  var PAL = {
    lux: [["#1b2a4a", "#d4a24c"], ["#222222", "#c9a227"], ["#7a1f3d", "#f2c14e"]],
    young: [["#5b2ea8", "#ffd166"], ["#0e5e6f", "#ff7a59"], ["#7a1f3d", "#f2c14e"]],
    simple: [["#0B0D12", "#2F6BFF"], ["#0f6b37", "#f0a020"], ["#0e5e6f", "#ff7a59"]]
  };
  var NAMES = EN ? {
    perfume: { lux: ["Maison Musk", "Amber House", "Noir Scents"], young: ["Spritz", "Scent Club", "Mist & Co"], simple: ["Daily Scents", "Fresh Notes", "The Perfume Shelf"] },
    clothes: { lux: ["Atelier Nile", "Silk & Stone", "Linea"], young: ["Street Fit", "Loop Wear", "Fresh Drop"], simple: ["Basics Shop", "Everyday Wear", "Fit Store"] },
    food: { lux: ["Golden Oven", "Royal Treats", "The Patisserie"], young: ["Sugar Rush", "Bite Box", "Yum Lab"], simple: ["Home Kitchen", "Fresh Bakes", "Mama's Sweets"] },
    electronics: { lux: ["Volt Studio", "Prime Tech", "Signal"], young: ["Gadget Hub", "Plug & Play", "Techy"], simple: ["Charge Point", "Tech Corner", "Smart Basics"] },
    beauty: { lux: ["Glow Atelier", "Pure Rituals", "Velvet Skin"], young: ["Glow Up", "Blush Box", "Shine Lab"], simple: ["Care Shelf", "Skin Basics", "Daily Glow"] },
    other: { lux: ["The Craft House", "Atelier Hands", "Fine Made"], young: ["Made by Me", "Happy Crafts", "Little Studio"], simple: ["Handmade Corner", "Craft Shop", "Simple Things"] }
  } : {
    perfume: { lux: ["دار المسك", "عبق العود", "ليالي العنبر"], young: ["رشّة", "نوتة", "سبراي كلوب"], simple: ["ريحة حلوة", "رف العطور", "عطرك اليومي"] },
    clothes: { lux: ["أتيليه النيل", "حرير وكتان", "لمسة"], young: ["ستايل", "ترند", "لووك"], simple: ["هدوم كل يوم", "بيسك", "مقاسك"] },
    food: { lux: ["الفرن الذهبي", "حلويات الملكة", "باتيسري الدار"], young: ["سكّر زيادة", "بوكس حلو", "يمّي"], simple: ["مطبخ ماما", "خبيز البيت", "حلو البيت"] },
    electronics: { lux: ["فولت", "برايم تك", "سيجنال"], young: ["جادجت", "بلج", "تكّي"], simple: ["ركن الشواحن", "تك كورنر", "سمارت بيسك"] },
    beauty: { lux: ["أتيليه الجلو", "طقوس", "مخملية"], young: ["جلو أب", "بلاش بوكس", "لمعة"], simple: ["رف العناية", "بشرتك", "جلو يومي"] },
    other: { lux: ["بيت الصنعة", "أيادي", "صنعة فاخرة"], young: ["من إيدي", "هاند ميد", "ستوديو صغير"], simple: ["ركن الهاند ميد", "حاجات بسيطة", "صنعة"] }
  };
  var TASK_TARGETS = ["#store", "#inbox", "#dash", "#dash/products", "#dash/orders", "#dash/offers", "#dash/reports", "#dash/settings", "#setup"];
  var TASK_GO = { product: "#dash/products", order: "#store", confirm: "#dash/orders", ai: "#inbox", offer: "#dash/offers", theme: "#dash/settings", report: "#dash/reports", special: "#store", track: "#dash/orders" };

  /* ---------- helpers ---------- */
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function norm(s) { return String(s).toLowerCase().replace(/[ً-ْ]/g, "").replace(/[أإآ]/g, "ا").replace(/ة/g, "ه").replace(/ى/g, "ي"); }
  function toNum(s) { return Number(String(s == null ? "" : s).replace(/[٠-٩]/g, function (d) { return "٠١٢٣٤٥٦٧٨٩".indexOf(d); }).replace(/[٬,\s]/g, "")) || 0; }
  function kindLabel(k) { return k === "other" ? T.other : (D.samples[k] ? D.samples[k].label : k); }
  function guessKind(text) {
    var t = norm(text);
    for (var k in KW) for (var i = 0; i < KW[k].length; i++) if (t.indexOf(norm(KW[k][i])) >= 0) return k;
    return null;
  }
  function parseList(text) {
    return String(text).split("\n").map(function (r) { return r.split(/\s*[-–,،|]\s*/); })
      .filter(function (r) { return r[0] && r[0].trim() && toNum(r[1]) > 0; })
      .map(function (r) { return [r[0].trim(), toNum(r[1]), toNum(r[2]) || 10]; });
  }
  function avgPrice(kind, own) {
    var ps = own && own.length ? own.map(function (r) { return r[1]; })
      : (D.samples[kind] ? D.samples[kind].items.map(function (it) { return it[5] || (it[2][0] ? it[2][0][1] : 0); }) : []);
    ps = ps.filter(function (x) { return x > 0; });
    if (!ps.length) return 0;
    return ps.reduce(function (a, b) { return a + b; }, 0) / ps.length;
  }
  function freeOverFor(avg) { return avg ? Math.max(100, Math.round(avg * 1.5 / 50) * 50) : 0; }

  /* ---------- state ---------- */
  var plan = { mode: null, kind: null, style: null, name: "", pal: null, own: null };
  var step = "start";

  /* ---------- UI ---------- */
  var css = document.createElement("style");
  css.textContent =
    ".as-fab{position:fixed;bottom:16px;inset-inline-start:16px;z-index:40;display:inline-flex;align-items:center;gap:8px;min-height:48px;padding:0 18px;border-radius:999px;border:0;cursor:pointer;font:inherit;font-weight:700;background:var(--blue,#2F6BFF);color:#fff;box-shadow:0 14px 30px -12px rgba(47,107,255,.7)}" +
    ".as-fab svg{width:20px;height:20px}" +
    ".as-fab .s{display:none}" +
    ".as-panel{position:fixed;bottom:76px;inset-inline-start:16px;z-index:45;width:min(380px,calc(100vw - 32px));height:min(560px,calc(100vh - 120px));display:none;flex-direction:column;background:var(--panel,#fff);color:var(--text,#222);border:1px solid var(--line-d,#ddd);border-radius:18px;box-shadow:0 30px 60px -24px rgba(0,0,0,.55);overflow:hidden}" +
    ".as-panel.open{display:flex}" +
    ".as-head{display:flex;align-items:center;gap:10px;padding:12px 14px;border-bottom:1px solid var(--line-d,#ddd)}" +
    ".as-head b{flex:1;color:var(--white,#000);font-size:16px}" +
    ".as-head i{width:30px;height:30px;border-radius:9px;background:var(--blue,#2F6BFF);color:#fff;display:grid;place-items:center;font-style:normal;font-weight:700}" +
    ".as-x{border:0;background:transparent;color:var(--quiet,#666);font-size:22px;cursor:pointer;min-width:36px;min-height:36px;border-radius:10px}" +
    ".as-log{flex:1;overflow-y:auto;padding:14px;display:flex;flex-direction:column;gap:10px}" +
    ".as-m{max-width:88%;padding:9px 12px;border-radius:14px;line-height:1.55;white-space:pre-line;font-size:15px}" +
    ".as-m.bot{align-self:flex-start;background:var(--panel-2,#f2f2f2);color:var(--white,#111)}" +
    ".as-m.me{align-self:flex-end;background:var(--blue,#2F6BFF);color:#fff}" +
    ".as-chips{display:flex;flex-wrap:wrap;gap:8px}" +
    ".as-chip{border:1.5px solid var(--blue,#2F6BFF);background:transparent;color:var(--blue-text,#1D4ED8);border-radius:999px;padding:7px 13px;font:inherit;font-size:14px;font-weight:600;cursor:pointer}" +
    ".as-chip.main{background:var(--blue,#2F6BFF);color:#fff}" +
    ".as-card{background:var(--panel-2,#f2f2f2);border-radius:14px;padding:12px;color:var(--white,#111);font-size:14px}" +
    ".as-card h4{margin:0 0 8px;font-size:15px;color:var(--white,#111)}" +
    ".as-card dl{display:grid;grid-template-columns:auto 1fr;gap:6px 10px;margin:0}" +
    ".as-card dt{color:var(--quiet,#666)}.as-card dd{margin:0}" +
    ".as-card ul{margin:6px 0 0;padding-inline-start:18px}" +
    ".as-sw{display:inline-block;width:16px;height:16px;border-radius:5px;vertical-align:-3px;margin-inline-end:4px;border:1px solid rgba(127,127,127,.4)}" +
    ".as-reco{border-top:1px solid var(--line-d,#ddd);padding-top:8px;margin-top:8px}" +
    ".as-form{display:flex;gap:8px;padding:10px;border-top:1px solid var(--line-d,#ddd)}" +
    ".as-form textarea{flex:1;min-height:44px;max-height:120px;resize:none;padding:10px 12px;border-radius:12px;border:1.5px solid var(--line-d,#ddd);background:var(--panel-2,#fff);color:var(--white,#111);font:inherit;font-size:15px}" +
    ".as-form button{border:0;border-radius:12px;background:var(--blue,#2F6BFF);color:#fff;font:inherit;font-weight:700;padding:0 14px;cursor:pointer}" +
    ".as-foot{font-size:12px;color:var(--quiet,#666);padding:0 12px 10px}" +
    ".as-chip:focus-visible,.as-fab:focus-visible,.as-x:focus-visible,.as-form button:focus-visible{outline:3px solid var(--blue-hi,#5A8BFF);outline-offset:2px}" +
    "@media (max-width:700px){.as-fab{bottom:76px;min-height:44px;padding:0 14px}.as-fab .l{display:none}.as-fab .s{display:inline}.as-panel{bottom:128px;height:min(520px,calc(100vh - 150px))}}" +
    "@media (prefers-reduced-motion:no-preference){.as-panel.open{animation:asIn .18s ease-out}@keyframes asIn{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}}";
  document.head.appendChild(css);

  var fab = document.createElement("button");
  fab.type = "button"; fab.className = "as-fab"; fab.setAttribute("aria-expanded", "false"); fab.setAttribute("aria-controls", "as-panel");
  fab.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg><span class="l">' + esc(T.fab) + '</span><span class="s">' + esc(T.fabShort) + "</span>";
  var panel = document.createElement("section");
  panel.className = "as-panel"; panel.id = "as-panel"; panel.setAttribute("aria-label", T.title);
  panel.innerHTML = '<div class="as-head"><i aria-hidden="true">م</i><b>' + esc(T.title) + '</b><button type="button" class="as-x" aria-label="' + esc(T.close) + '">×</button></div>' +
    '<div class="as-log" aria-live="polite"></div>' +
    '<form class="as-form"><textarea rows="1" aria-label="' + esc(T.typeHere) + '" placeholder="' + esc(T.typeHere) + '"></textarea><button type="submit">' + esc(T.send) + "</button></form>" +
    '<p class="as-foot">' + esc(AI_URL ? T.footerAI : T.footer) + "</p>";
  // The demo's banner promises nothing leaves the device; say plainly what does when the model is on.
  var note = document.querySelector("main .note");
  if (AI_URL && note) note.appendChild(document.createTextNode(T.noteAI));
  document.body.appendChild(fab);
  document.body.appendChild(panel);
  var log = panel.querySelector(".as-log"), input = panel.querySelector("textarea");

  function scroll() { log.scrollTop = log.scrollHeight; }
  var history = []; // what the model sees: plain text only
  function remember(role, text) { history.push({ role: role, text: String(text).slice(0, 800) }); if (history.length > 12) history = history.slice(-12); }
  function bot(html) { var d = document.createElement("div"); d.className = "as-m bot"; d.innerHTML = html; log.appendChild(d); scroll(); remember("model", d.textContent); return d; }
  function me(text) { var d = document.createElement("div"); d.className = "as-m me"; d.textContent = text; log.appendChild(d); scroll(); remember("user", text); }
  function chips(list) {
    // list: [label, action, value, isMain]
    var d = document.createElement("div"); d.className = "as-chips";
    d.innerHTML = list.map(function (c) { return '<button type="button" class="as-chip' + (c[3] ? " main" : "") + '" data-as="' + esc(c[1]) + '" data-v="' + esc(c[2] || "") + '">' + esc(c[0]) + "</button>"; }).join("");
    log.appendChild(d); scroll();
  }
  function card(html) { var d = document.createElement("div"); d.className = "as-card"; d.innerHTML = html; log.appendChild(d); scroll(); }
  function retireChips() { log.querySelectorAll(".as-chips").forEach(function (c) { c.querySelectorAll("button").forEach(function (b) { b.disabled = true; b.style.opacity = ".45"; }); }); }

  /* ---------- conversation ---------- */
  function start() {
    var S = D.state;
    if (S.setup >= 3) return afterSetup();
    step = "start";
    bot(esc(T.hello + (AI_URL ? T.helloAI : "")));
    chips([[T.doIt, "mode", "do", true], [T.suggest, "mode", "suggest"], [T.noIdea, "noidea", ""]]);
  }
  function askKind() {
    step = "kind";
    bot(esc(T.askKind));
    var list = Object.keys(D.samples).map(function (k) { return [D.samples[k].label, "kind", k]; });
    list.push([T.other, "kind", "other"]);
    list.push([T.noIdea, "noidea", ""]);
    chips(list);
  }
  function askSource() { step = "source"; bot(esc(T.askSource)); chips([[T.srcHome, "src", "home"], [T.srcBuy, "src", "buy"], [T.srcNone, "src", "none"]]); }
  function askBudget(src) { plan.src = src; step = "budget"; bot(esc(T.askBudget)); chips([[T.bSmall, "budget", "small"], [T.bMid, "budget", "mid"]]); }
  function recommend(budget) {
    var picks = plan.src === "home" ? ["food", "other"]
      : budget === "small" ? ["beauty", "perfume"]
      : ["clothes", "electronics"];
    if (plan.src === "none") picks = budget === "small" ? ["beauty", "food"] : ["perfume", "clothes"];
    step = "kind";
    bot(esc(T.recoIntro));
    card(picks.map(function (k, i) { return (i ? '<div class="as-reco">' : "<div>") + "<b>" + esc(kindLabel(k)) + "</b><br>" + esc(WHY[k]) + "</div>"; }).join(""));
    chips(picks.map(function (k, i) { return [T.pick + ": " + kindLabel(k), "kind", k, i === 0]; }));
  }
  function setKind(k) {
    plan.kind = k;
    if (k === "other") { step = "list"; bot(esc(T.askOther)); input.focus(); return; }
    askStyle();
  }
  function askStyle() { step = "style"; bot(esc(T.askStyle)); chips([[T.sLux, "style", "lux"], [T.sYoung, "style", "young"], [T.sSimple, "style", "simple"]]); }
  function setStyle(s) {
    plan.style = s; plan.pal = PAL[s][0];
    if (plan.mode === "do") { plan.name = plan.name || D.state.shop.name || NAMES[plan.kind][s][0]; return showPlan(true); }
    step = "name";
    bot(esc(T.askName) + (D.state.shop.name ? "" : ""));
    var list = NAMES[plan.kind][s].map(function (n, i) { return [n, "name", n, i === 0]; });
    if (D.state.shop.name) list.unshift([D.state.shop.name, "name", D.state.shop.name, true]);
    chips(list);
    input.placeholder = T.ownName;
  }
  function planHTML() {
    var avg = avgPrice(plan.kind, plan.own), free = freeOverFor(avg);
    var code = EN ? "WELCOME10" : "AHLAN10";
    plan.free = free; plan.code = { code: code, pct: 10 };
    var count = plan.own ? plan.own.length : (D.samples[plan.kind] ? D.samples[plan.kind].items.length : 0);
    var hasProducts = D.state.products.length > 0;
    return "<h4>" + esc(T.planTitle) + "</h4><dl>" +
      "<dt>" + esc(T.pName) + "</dt><dd>" + esc(plan.name) + "</dd>" +
      "<dt>" + esc(T.pKind) + "</dt><dd>" + esc(kindLabel(plan.kind)) + "</dd>" +
      "<dt>" + esc(T.pColors) + '</dt><dd><span class="as-sw" style="background:' + plan.pal[0] + '"></span><span class="as-sw" style="background:' + plan.pal[1] + '"></span></dd>' +
      "<dt>" + esc(T.pProducts) + "</dt><dd>" + esc(hasProducts ? D.state.products.length.toLocaleString(EN ? "en-US" : "ar-EG") + (EN ? " products you added" : " منتجات إنت ضفتها") : plan.own ? T.ownN(count) : T.sampleN(count)) + "</dd>" +
      (free ? "<dt>" + esc(T.pFree) + "</dt><dd>" + esc(free.toLocaleString(EN ? "en-US" : "ar-EG")) + (EN ? " EGP" : " ج") + "</dd>" : "") +
      "<dt>" + esc(T.pCode) + "</dt><dd>" + esc(T.codeTxt(code, 10)) + "</dd></dl>";
  }
  function showPlan(auto) {
    step = "plan";
    if (auto) return build();
    card(planHTML());
    chips([[T.apply, "apply", "", true], [T.change, "change", ""]]);
  }
  function build() {
    var summary = planHTML(); // before building: it describes what is about to be added
    D.applyPlan({ name: plan.name, kind: plan.kind, pal: plan.pal, own: plan.own, freeOver: plan.free, code: plan.code });
    bot(esc(T.built));
    card(summary + "<ul><li>" + esc(T.whyColors) + "</li>" + (plan.free ? "<li>" + esc(T.whyFree) + "</li>" : "") + "<li>" + esc(T.whyCode) + "</li>" + (plan.own ? "" : "<li>" + esc(T.whySample) + "</li>") + "</ul>");
    chips([[T.openStore, "goto", "#store", true], [T.openDash, "goto", "#dash"], [T.nextQ, "next", ""]]);
    step = "after";
  }
  function afterSetup() {
    step = "after";
    var S = D.state, left = D.tasks.filter(function (t) { return !S.tasks[t[0]]; });
    if (!left.length) { bot(esc(T.allDone)); chips([[T.join, "join", "", true], [T.tips, "tips", ""]]); return; }
    bot(esc(T.nextIntro) + " <b>" + esc(left[0][1]) + "</b>");
    chips([[T.go, "goto", TASK_GO[left[0][0]] || "#dash", true], [T.tips, "tips", ""], [T.restart, "restart", ""]]);
  }

  function onChip(act, v, label) {
    retireChips(); me(label);
    if (act === "mode") { plan.mode = v; return askKind(); }
    if (act === "noidea") { if (!plan.mode) plan.mode = "suggest"; return askSource(); }
    if (act === "src") return askBudget(v);
    if (act === "budget") return recommend(v);
    if (act === "kind") return setKind(v);
    if (act === "style") return setStyle(v);
    if (act === "name") { plan.name = v; input.placeholder = T.typeHere; return showPlan(false); }
    if (act === "apply") return build();
    if (act === "change") { plan.name = ""; return askKind(); }
    if (act === "goto") { location.hash = v; if (window.matchMedia("(max-width:700px)").matches) toggle(false); return; }
    if (act === "next") return afterSetup();
    if (act === "tips") { bot(T.tipList.map(function (t) { return "• " + esc(t); }).join("<br>")); return afterSetup(); }
    if (act === "join") { location.href = "index.html#join"; return; }
    if (act === "say") return askAI(label, true);
    if (act === "restart") { plan = { mode: null, kind: null, style: null, name: "", pal: null, own: null }; D.reset(); log.innerHTML = ""; return start(); }
  }
  function onText(text) {
    // The guided steps that wait for a product list or a name stay on the device.
    if (AI_URL && step !== "list" && step !== "name") return askAI(text);
    me(text);
    rules(text);
  }
  function demoState() {
    var S = D.state, left = D.tasks.filter(function (t) { return !S.tasks[t[0]]; });
    return { built: S.setup >= 3, name: S.shop.name, kind: S.shop.kind, products: S.products.length, nextTask: left[0] ? left[0][1] : "" };
  }
  var busy = false;
  function askAI(text, already) {
    if (busy) return;
    if (!already) me(text);
    retireChips();
    busy = true;
    var wait = document.createElement("div"); wait.className = "as-m bot"; wait.setAttribute("aria-busy", "true"); wait.textContent = T.thinking; log.appendChild(wait); scroll();
    var ctl = new AbortController(), timer = setTimeout(function () { ctl.abort(); }, 25000);
    fetch(AI_URL.replace(/\/$/, "") + "/chat", {
      method: "POST", headers: { "content-type": "application/json" }, signal: ctl.signal,
      body: JSON.stringify({ lang: EN ? "en" : "ar", messages: history.slice(-12), state: demoState() })
    }).then(function (r) { return r.ok ? r.json() : Promise.reject(r.status); })
      .then(function (a) { wait.remove(); busy = false; clearTimeout(timer); showAI(a); })
      .catch(function () { wait.remove(); busy = false; clearTimeout(timer); rules(text); });
  }
  // The answer is checked again here: only known kinds, styles and demo tabs act.
  function showAI(a) {
    if (!a || typeof a.reply !== "string" || !a.reply) return bot(esc(T.didntGet));
    bot(esc(a.reply.slice(0, 1200)));
    var act = a.action;
    if (act && act.type === "goto" && TASK_TARGETS.indexOf(act.target) >= 0) { location.hash = act.target; }
    else if (act && (act.type === "build" || act.type === "show_plan") && act.plan && NAMES[act.plan.kind]) {
      var p = act.plan, style = PAL[p.style] ? p.style : "simple";
      var own = Array.isArray(p.products) ? p.products.filter(function (x) { return x && x.name && x.price > 0; }).slice(0, 20).map(function (x) { return [String(x.name).slice(0, 60), Number(x.price), Number(x.qty) || 10]; }) : [];
      if (p.kind !== "other" || own.length) {
        plan.kind = p.kind; plan.style = style; plan.pal = PAL[style][0];
        plan.name = String(p.name || "").trim().slice(0, 40) || D.state.shop.name || NAMES[p.kind][style][0];
        plan.own = own.length ? own : null; plan.free = undefined;
        return showPlan(act.type === "build");
      }
    }
    var cs = Array.isArray(a.chips) ? a.chips.filter(function (c) { return typeof c === "string" && c.trim(); }).slice(0, 3) : [];
    if (cs.length) chips(cs.map(function (c) { return [c.slice(0, 40), "say", c.slice(0, 40)]; }));
  }
  function rules(text) {
    if (step === "list") {
      var rows = parseList(text);
      if (!rows.length) return bot(esc(T.otherBad));
      plan.own = rows; retireChips(); return askStyle();
    }
    if (step === "name") { plan.name = text.trim().slice(0, 40); retireChips(); input.placeholder = T.typeHere; return showPlan(false); }
    var k = guessKind(text);
    if (k && (step === "start" || step === "kind" || step === "source" || step === "budget")) {
      retireChips(); if (!plan.mode) plan.mode = "suggest"; return setKind(k);
    }
    if (step === "after" || step === "plan") return afterSetup();
    bot(esc(T.didntGet));
  }

  log.addEventListener("click", function (e) {
    var b = e.target.closest("[data-as]"); if (!b || b.disabled) return;
    onChip(b.dataset.as, b.dataset.v, b.textContent);
  });
  panel.querySelector("form").addEventListener("submit", function (e) {
    e.preventDefault(); var t = input.value.trim(); if (!t) return; input.value = ""; onText(t);
  });
  input.addEventListener("keydown", function (e) {
    if (e.key === "Enter" && !e.shiftKey && step !== "list") { e.preventDefault(); panel.querySelector("form").requestSubmit(); }
  });

  var opened = false;
  function toggle(open) {
    panel.classList.toggle("open", open); fab.setAttribute("aria-expanded", String(open));
    if (open) {
      if (!opened) { opened = true; start(); }
      else if (step === "after" && D.state.setup >= 3) { /* keep the thread */ }
      input.focus({ preventScroll: true });
    } else fab.focus({ preventScroll: true });
  }
  fab.addEventListener("click", function () { toggle(!panel.classList.contains("open")); });
  panel.querySelector(".as-x").addEventListener("click", function () { toggle(false); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && panel.classList.contains("open")) toggle(false); });

  // Exposed for tests only.
  window.MatjarAssist = { open: function () { toggle(true); }, guessKind: guessKind, parseList: parseList, freeOverFor: freeOverFor, ai: Boolean(AI_URL) };
})();
