export const SCROLL_ANIMATION_CLASSES = [
  "fade-in",
  "fade-in-right",
  "fade-in-left",
  "fade-in-top",
  "fade-in-bottom",
  "text-pop-up-top",
];

export function initScrollAnimations(root = document) {
  document.documentElement.classList.add("has-scroll-animations");

  if (!("IntersectionObserver" in window)) {
    root.querySelectorAll("[data-scroll-animate], .fade-in, .fade-in-right, .fade-in-left, .fade-in-top, .fade-in-bottom, .text-pop-up-top, .reveal-on-scroll")
      .forEach((element) => {
        element.classList.add(element.classList.contains("reveal-on-scroll") ? "is-visible" : "is-animated");
      });
    return null;
  }

  const selector = "[data-scroll-animate], .fade-in, .fade-in-right, .fade-in-left, .fade-in-top, .fade-in-bottom, .text-pop-up-top, .reveal-on-scroll";
  const observedElements = new WeakSet();

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;

      const element = entry.target;
      const delay = element.dataset.scrollDelay;
      if (delay) element.style.setProperty("--scroll-delay", `${delay}ms`);

      element.classList.add(element.classList.contains("reveal-on-scroll") ? "is-visible" : "is-animated");
      observer.unobserve(element);
    });
  }, {
    threshold: 0.15,
    rootMargin: "0px 0px -8% 0px",
  });

  const observeElements = () => {
    Array.from(root.querySelectorAll(selector)).forEach((element) => {
      const alreadyAnimated = element.classList.contains("is-animated")
        || element.classList.contains("is-visible");
      if (alreadyAnimated || observedElements.has(element)) return;

      observedElements.add(element);
      observer.observe(element);
    });
  };

  observeElements();
  const scanFrame = window.requestAnimationFrame(observeElements);

  const mutationObserver = new MutationObserver(observeElements);
  mutationObserver.observe(root.documentElement ?? root, {
    childList: true,
    subtree: true,
  });

  return {
    disconnect() {
      window.cancelAnimationFrame(scanFrame);
      observer.disconnect();
      mutationObserver.disconnect();
    },
  };
}
