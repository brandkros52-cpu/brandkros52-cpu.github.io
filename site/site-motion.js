(() => {
  document.documentElement.classList.add("js-ready");

  const nav = document.getElementById("nav");
  const onScroll = () => {
    if (!nav) return;
    nav.classList.toggle("is-scrolled", window.scrollY > 12);
  };
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  document.querySelectorAll(".nav-links a[href^='#']").forEach((link) => {
    link.addEventListener("click", (event) => {
      const id = link.getAttribute("href").slice(1);
      const target = document.getElementById(id);
      if (!target) return;
      event.preventDefault();
      const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      target.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
      history.pushState(null, "", `#${id}`);
    });
  });

  const nodes = [...document.querySelectorAll("[data-reveal]")];
  if (!nodes.length) return;

  const reveal = (el) => el.classList.add("is-in");

  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    nodes.forEach(reveal);
    return;
  }

  // 首屏与近屏内容立刻显示
  nodes.forEach((el, i) => {
    if (el.getBoundingClientRect().top < window.innerHeight * 0.95) {
      el.style.transitionDelay = `${Math.min(i, 5) * 50}ms`;
      reveal(el);
    }
  });

  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        reveal(e.target);
        io.unobserve(e.target);
      });
    },
    { rootMargin: "0px 0px -4% 0px", threshold: 0.06 },
  );

  nodes.forEach((el) => {
    if (!el.classList.contains("is-in")) io.observe(el);
  });
})();
