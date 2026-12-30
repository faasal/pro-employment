/* ---------- Settings ---------- */

// Form messages are handled by _worker.js, which emails them to you.
const FORM_ENDPOINT = "/api/contact";
// Shown to visitors if a message can't be sent.
const CONTACT_EMAIL = "info@proemployment.com.mv";

/* ---------- Mobile menu ---------- */

const header = document.querySelector(".site-header");
const menu = document.querySelector(".nav");
const menuToggle = document.querySelector(".nav-toggle");

function setMenu(open) {
  menu.classList.toggle("is-open", open);
  document.documentElement.classList.toggle("menu-open", open);
  menuToggle.setAttribute("aria-expanded", String(open));
  menuToggle.setAttribute("aria-label", open ? "Close navigation menu" : "Open navigation menu");
}

menuToggle.addEventListener("click", () => setMenu(!menu.classList.contains("is-open")));
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && menu.classList.contains("is-open")) {
    setMenu(false);
    menuToggle.focus();
  }
});
window.matchMedia("(min-width: 861px)").addEventListener("change", () => setMenu(false));

/* ---------- Header hides on scroll down, returns on scroll up ---------- */

const toTop = document.querySelector(".to-top");
let lastY = window.scrollY;

window.addEventListener("scroll", () => {
  const y = window.scrollY;
  if (Math.abs(y - lastY) > 4) {
    const hide = y > lastY && y > header.offsetHeight && !menu.classList.contains("is-open");
    header.classList.toggle("is-hidden", hide);
    lastY = y;
  }
  toTop.classList.toggle("is-visible", y > 300);
}, { passive: true });

header.addEventListener("focusin", () => header.classList.remove("is-hidden"));

/* ---------- Reveal on scroll ---------- */

const revealed = document.querySelectorAll(".reveal");
if ("IntersectionObserver" in window) {
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    }
  }, { threshold: 0.05 });
  revealed.forEach((element) => observer.observe(element));
} else {
  revealed.forEach((element) => element.classList.add("is-visible"));
}

/* ---------- Forms ---------- */

document.querySelectorAll("form[data-contact-form]").forEach((form) => {
  const status = form.querySelector(".form-status");
  const button = form.querySelector("button[type=submit]");

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(form));

    button.disabled = true;
    status.textContent = "Sending…";
    try {
      const response = await fetch(FORM_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!response.ok) throw new Error(`Form endpoint returned ${response.status}`);
      form.reset();
      status.textContent = "Thanks for submitting!";
    } catch (error) {
      console.error(error);
      status.textContent = `Your message wasn't sent. Please try again, or email us at ${CONTACT_EMAIL}.`;
    } finally {
      button.disabled = false;
    }
  });
});
