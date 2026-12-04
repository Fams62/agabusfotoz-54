"use strict";

const bookingForm = document.querySelector("#booking-form");
const formStatus = document.querySelector("#form-status");
const yearLabel = document.querySelector("#year");
const menuButton = document.querySelector(".menu-toggle");
const navigation = document.querySelector("#primary-nav");
const siteHeader = document.querySelector(".site-header");
const preferredDate = bookingForm?.querySelector('input[name="date"]');

if (yearLabel) yearLabel.textContent = new Date().getFullYear();

if (preferredDate) {
  const today = new Date();
  const localToday = new Date(today.getTime() - today.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 10);
  preferredDate.min = localToday;
}

function closeNavigation() {
  if (!menuButton || !navigation) return;
  menuButton.setAttribute("aria-expanded", "false");
  menuButton.setAttribute("aria-label", "Open navigation");
  navigation.classList.remove("open");
}

if (menuButton && navigation) {
  menuButton.addEventListener("click", () => {
    const isOpen = menuButton.getAttribute("aria-expanded") === "true";
    menuButton.setAttribute("aria-expanded", String(!isOpen));
    menuButton.setAttribute("aria-label", isOpen ? "Open navigation" : "Close navigation");
    navigation.classList.toggle("open", !isOpen);
  });

  navigation.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", closeNavigation);
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeNavigation();
  });
}

let scrollFrame = 0;
window.addEventListener("scroll", () => {
  if (scrollFrame) return;
  scrollFrame = window.requestAnimationFrame(() => {
    siteHeader?.classList.toggle("is-scrolled", window.scrollY > 12);
    scrollFrame = 0;
  });
}, { passive: true });

const revealTargets = document.querySelectorAll(
  ".intro-copy, .intro-image-wrap, .service-card, .gallery-item, .booking-intro, .booking-form"
);

if ("IntersectionObserver" in window) {
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("is-visible");
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -35px 0px" });

  revealTargets.forEach((element) => {
    element.classList.add("reveal-on-scroll");
    revealObserver.observe(element);
  });
} else {
  revealTargets.forEach((element) => element.classList.add("is-visible"));
}

function bookingMessage(values) {
  return [
    "Hello AGABUS FOTOZ, I’d like to request a photography booking.",
    "",
    `Name: ${values.name}`,
    `Phone: ${values.phone}`,
    `Email: ${values.email}`,
    `Service: ${values.service}`,
    `Preferred date: ${values.date || "Flexible / not specified"}`,
    `Preferred time: ${values.time || "Flexible / not specified"}`,
    `Location: ${values.location || "Not specified"}`,
    `More details: ${values.details || "None"}`,
    "",
    "I understand this is a request and the session is confirmed once you reply."
  ].join("\n");
}

if (bookingForm) {
  bookingForm.addEventListener("submit", (event) => {
    event.preventDefault();
    formStatus.textContent = "";

    if (!bookingForm.reportValidity()) return;

    const formData = new FormData(bookingForm);
    const values = Object.fromEntries(formData.entries());
    const message = bookingMessage(values);
    const method = event.submitter?.dataset.send || "whatsapp";

    if (method === "email") {
      const subject = `Photography booking request: ${values.service}`;
      window.location.href = `mailto:agabusphotoz@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(message)}`;
      formStatus.textContent = "Your email app is opening with the booking details filled in.";
      return;
    }

    // Ghana number: convert local 054... format to international 23354... for wa.me.
    const whatsappNumber = "233" + "0540413454".replace(/^0+/, "");
    const waUrl = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`;
    if (!window.open(waUrl, "_blank", "noopener")) window.location.href = waUrl;
    formStatus.textContent = "WhatsApp is opening with your booking request ready to send.";
  });
}
