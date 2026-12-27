(() => {
  var __create = Object.create;
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __getProtoOf = Object.getPrototypeOf;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __require = /* @__PURE__ */ ((x) => typeof require !== "undefined" ? require : typeof Proxy !== "undefined" ? new Proxy(x, {
    get: (a, b) => (typeof require !== "undefined" ? require : a)[b]
  }) : x)(function(x) {
    if (typeof require !== "undefined") return require.apply(this, arguments);
    throw Error('Dynamic require of "' + x + '" is not supported');
  });
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, { get: all[name], enumerable: true });
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
    // If the importer is in node compatibility mode or this is not an ESM
    // file that has been converted to a CommonJS file using a Babel-
    // compatible transform (i.e. "__esModule" has not been set), then set
    // "default" to the CommonJS "module.exports" for node compatibility.
    isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
    mod
  ));

  // assets/moments/giant-type-pass/moment.js
  function moment_default(root, opts, lib) {
    const type = root.querySelector(".mo-gt__type") || root.querySelector("h1, h2");
    if (!type) return {};
    const src = opts.image || type.dataset.image;
    if (!src) return {};
    type.style.setProperty("--mo-img", `url("${src}")`);
    type.style.setProperty("--mo-x", `${lib.clamp(+(opts.focus ?? 50), 0, 100)}%`);
    const fy = lib.clamp(+(opts.focusY ?? 62), 0, 100);
    type.style.setProperty("--mo-y", `${fy}%`);
    root.classList.add("is-live");
    if (lib.reduced()) return {};
    const travel = Math.max(0, Math.min(100, +opts.travel || 60));
    const lo = lib.clamp(fy - travel / 2, 0, 100), hi = lib.clamp(fy + travel / 2, 0, 100);
    const s = lib.scrub(root, (p) => {
      type.style.setProperty("--mo-y", `${lib.lerp(hi, lo, p).toFixed(2)}%`);
    }, { mode: "view" });
    return { destroy() {
      s.destroy();
      type.style.removeProperty("--mo-y");
    } };
  }

  // assets/moments/lib.js
  var lib_exports = {};
  __export(lib_exports, {
    blocks: () => blocks,
    clamp: () => clamp,
    coarse: () => coarse,
    ease: () => ease,
    fontsReady: () => fontsReady,
    inCard: () => inCard,
    lerp: () => lerp,
    lines: () => lines,
    once: () => once,
    phone: () => phone,
    reduced: () => reduced,
    scrub: () => scrub,
    split: () => split,
    still: () => still,
    stillWhy: () => stillWhy
  });
  var rq = typeof matchMedia === "function" ? matchMedia("(prefers-reduced-motion: reduce)") : null;
  var reduced = () => !!(rq && rq.matches);
  var pq = typeof matchMedia === "function" ? [matchMedia("(max-width: 639px)"), matchMedia("(pointer: coarse) and (max-height: 499px) and (max-width: 959px)")] : [];
  var phone = () => pq.some((q) => q.matches);
  var still = () => reduced() || phone();
  var stillWhy = () => reduced() ? "reduced" : phone() ? "phone" : "";
  var inCard = (el) => !!(el && el.closest && el.closest(".card, .plan, .result, .knock, [data-card], .bento > *"));
  var coarse = () => typeof matchMedia === "function" && matchMedia("(pointer: coarse)").matches;
  var clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  var lerp = (a, b, t) => a + (b - a) * t;
  var ease = {
    out: (t) => 1 - Math.pow(1 - t, 3),
    quint: (t) => 1 - Math.pow(1 - t, 5),
    expo: (t) => t >= 1 ? 1 : 1 - Math.pow(2, -10 * t),
    inOut: (t) => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2,
    smooth: (a, b, x) => {
      const t = clamp((x - a) / (b - a));
      return t * t * (3 - 2 * t);
    }
  };
  function scrub(el, fn, { mode = "hold", margin = "25% 0px" } = {}) {
    let on = true, raf = 0, last = -1;
    const tick = () => {
      raf = 0;
      if (!on) return;
      const r = el.getBoundingClientRect(), vh = innerHeight;
      let p = mode === "view" ? (vh - r.top) / (vh + r.height) : -r.top / Math.max(1, r.height - vh);
      p = clamp(p);
      if (p !== last) {
        last = p;
        fn(p, r);
      }
    };
    const req = () => {
      if (!raf) raf = requestAnimationFrame(tick);
    };
    const io = new IntersectionObserver((es) => {
      on = es[es.length - 1].isIntersecting;
      removeEventListener("scroll", req);
      removeEventListener("resize", req);
      if (on) {
        addEventListener("scroll", req, { passive: true });
        addEventListener("resize", req);
        req();
      }
    }, { rootMargin: margin });
    io.observe(el);
    addEventListener("scroll", req, { passive: true });
    addEventListener("resize", req);
    req();
    return {
      update: () => {
        last = -1;
        req();
      },
      destroy() {
        io.disconnect();
        removeEventListener("scroll", req);
        removeEventListener("resize", req);
        if (raf) cancelAnimationFrame(raf);
      }
    };
  }
  function once(el, fn, { threshold = 0.35, margin = "0px", rescue = 3e3 } = {}) {
    let timer = 0, starve = 0, done = false;
    const go = () => {
      if (done) return;
      done = true;
      clearTimeout(timer);
      clearTimeout(starve);
      io.disconnect();
      fn();
    };
    const steps = [0];
    for (let t = 0.1; t < threshold - 1e-6; t += 0.1) steps.push(+t.toFixed(2));
    steps.push(threshold);
    const io = new IntersectionObserver((es) => {
      clearTimeout(starve);
      const e = es[es.length - 1];
      if (!e.isIntersecting) {
        clearTimeout(timer);
        timer = 0;
        return;
      }
      const vh = e.rootBounds ? e.rootBounds.height : innerHeight;
      if (e.intersectionRatio >= threshold || e.intersectionRect.height >= vh * threshold) return go();
      if (!timer) timer = setTimeout(go, rescue);
    }, { threshold: steps, rootMargin: margin });
    const wait = () => {
      starve = setTimeout(() => document.hidden ? wait() : go(), 1500);
    };
    wait();
    io.observe(el);
    return { destroy() {
      done = true;
      clearTimeout(timer);
      clearTimeout(starve);
      io.disconnect();
    } };
  }
  function split(el, unit = "words") {
    if (!el.getAttribute("aria-label")) el.setAttribute("aria-label", el.textContent.replace(/\s+/g, " ").trim());
    const inners = [];
    const wrap = (text2, cls) => {
      const s = document.createElement("span");
      s.className = cls;
      const i = document.createElement("span");
      i.className = "mo-i";
      i.textContent = text2;
      s.append(i);
      inners.push(i);
      return s;
    };
    const walk = (node) => {
      [...node.childNodes].forEach((n) => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach((part) => {
            if (!part) return;
            if (/^\s+$/.test(part)) {
              frag.append(" ");
              return;
            }
            if (unit === "chars") {
              const w = document.createElement("span");
              w.className = "mo-w";
              for (const ch of part) w.append(wrap(ch, "mo-c"));
              frag.append(w);
            } else frag.append(wrap(part, "mo-w"));
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1 && !n.classList.contains("mo-w")) {
          if (n.matches("a[href], button") && !n.getAttribute("aria-label") && n.textContent.trim()) n.setAttribute("aria-label", n.textContent.replace(/\s+/g, " ").trim());
          walk(n);
        }
      });
    };
    walk(el);
    el.querySelectorAll(".mo-w").forEach((w) => w.setAttribute("aria-hidden", "true"));
    return inners;
  }
  function lines(words) {
    const out = [];
    let top = null;
    for (const w of words) {
      const t = w.offsetTop;
      if (top === null || Math.abs(t - top) > 2) {
        out.push([]);
        top = t;
      }
      out[out.length - 1].push(w);
    }
    return out;
  }
  var fontsReady = (ms = 900) => Promise.race([document.fonts ? document.fonts.ready : Promise.resolve(), new Promise((r) => setTimeout(r, ms))]);
  var BLOCK = "h1,h2,h3,h4,h5,h6,p,li,dt,dd,blockquote,figcaption,label,a,button,img,picture,video,canvas,svg,table,figure,.frame,.dw,[data-moment-block]";
  function blocks(root, skip = []) {
    const list = [];
    const walk = (el) => {
      for (const c of el.children) {
        if (skip.includes(c) || /^(SCRIPT|STYLE|NOSCRIPT|TEMPLATE)$/.test(c.tagName)) continue;
        const own = [...c.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim());
        if (c.matches(BLOCK) || own) list.push({ el: c, was: c.style.opacity, l: 0, t: 0, r: 0, b: 0 });
        else walk(c);
      }
    };
    walk(root);
    const measure = () => {
      const rr = root.getBoundingClientRect();
      for (const b of list) {
        const r = b.el.getBoundingClientRect();
        b.l = r.left - rr.left;
        b.t = r.top - rr.top;
        b.r = r.right - rr.left;
        b.b = r.bottom - rr.top;
      }
    };
    measure();
    const set = (fn) => {
      for (const b of list) {
        const o = fn(b);
        b.el.style.opacity = o >= 0.999 ? b.was : o <= 0 ? "0" : o.toFixed(3);
      }
    };
    const release = () => {
      for (const b of list) b.el.style.opacity = b.was;
    };
    return { list, measure, set, release };
  }

  // .taste-skill/src/entrance.js
  var rate = document.querySelector('[data-moment="giant-type-pass"]');
  var text = rate.querySelector(".mo-gt__type");
  text.dataset.image = document.querySelector("#pickup-photo img").src;
  if (!document.currentScript?.src || location.protocol === "file:" || location.protocol === "blob:" || location.protocol === "data:") {
    moment_default(rate, JSON.parse(rate.dataset.momentOpts), { ...lib_exports, reduced: still });
    requestAnimationFrame(() => document.documentElement.classList.add("m-enter-done"));
  } else {
    Promise.all([import("./motion/motion.js"), import("./moments/moments.js")]).catch(() => document.documentElement.classList.add("m-enter-done"));
  }
})();
