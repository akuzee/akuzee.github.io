// Mobile menu
const nav = document.querySelector(".site-nav");
const toggle = nav?.querySelector(".nav-toggle");
const covered = document.querySelectorAll(".site-title, main, .site-footer"); // hidden behind the open menu
function setMenu(open) {
  nav.classList.toggle("is-open", open);
  toggle.setAttribute("aria-expanded", String(open));
  toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  covered.forEach((el) => (el.inert = open));
}
const closeMenu = () => nav?.classList.contains("is-open") && setMenu(false);
toggle?.addEventListener("click", () => setMenu(!nav.classList.contains("is-open")));
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && nav?.classList.contains("is-open")) {
    setMenu(false);
    toggle.focus();
  }
});
window.addEventListener("pagehide", closeMenu); // so the Back button doesn't return to an open menu
window.matchMedia("(min-width: 600px)").addEventListener("change", closeMenu);

// Carousels: dots are generated from however many slides the HTML has
document.querySelectorAll(".carousel").forEach((carousel) => {
  const track = carousel.querySelector(".carousel__track");
  const count = track.children.length;
  const prev = carousel.querySelector(".carousel__arrow--prev");
  const next = carousel.querySelector(".carousel__arrow--next");
  const dotsBox = carousel.querySelector(".carousel__dots");
  let current = 0; // the slide in view
  let target = 0; // the slide it is heading to, so quick clicks add up
  let settled;

  function goTo(i) {
    target = Math.max(0, Math.min(i, count - 1));
    track.scrollTo({ left: target * track.clientWidth, behavior: "smooth" });
  }

  const dots = Array.from({ length: count }, (_, i) => {
    const dot = document.createElement("button");
    dot.type = "button";
    dot.setAttribute("aria-label", `Go to slide ${i + 1}`);
    dot.addEventListener("click", () => goTo(i));
    dotsBox.append(dot);
    return dot;
  });

  function update() {
    current = Math.round(track.scrollLeft / track.clientWidth);
    dots.forEach((dot, i) => dot.setAttribute("aria-current", String(i === current)));
    prev.disabled = current === 0;
    next.disabled = current === count - 1;
    clearTimeout(settled);
    settled = setTimeout(() => (target = current), 150);
  }

  prev.addEventListener("click", () => goTo(target - 1));
  next.addEventListener("click", () => goTo(target + 1));
  track.addEventListener("scroll", update, { passive: true });
  update();
});
