/**
 * Royal Rays Infratech — Main Vanilla JavaScript
 * Features: Sticky header, mobile menu, hero slider, scroll reveal,
 * animated counters, category filters, gallery & lightbox, URL product pre-fill,
 * static-ready quotation enquiry helper (with optional Formspree endpoint support), back-to-top.
 */

(function () {
  "use strict";

  /* 1. Sticky Header Scroll Shadow */
  const header = document.querySelector(".site-header");
  if (header) {
    const onScroll = () => {
      header.classList.toggle("is-scrolled", window.scrollY > 12);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  /* 2. Mobile Drawer Navigation */
  const navToggle = document.querySelector("[data-nav-toggle]");
  const navMobile = document.querySelector("[data-nav-mobile]");
  if (navToggle && navMobile) {
    const closeNav = () => {
      navMobile.classList.remove("is-open");
      navToggle.setAttribute("aria-expanded", "false");
      document.body.style.overflow = "";
    };

    navToggle.addEventListener("click", () => {
      const open = navMobile.classList.toggle("is-open");
      navToggle.setAttribute("aria-expanded", String(open));
      document.body.style.overflow = open ? "hidden" : "";
    });

    navMobile.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", closeNav);
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && navMobile.classList.contains("is-open")) {
        closeNav();
      }
    });
  }

  /* 3. Hero Slider (Home Page) */
  const slider = document.querySelector("[data-hero-slider]");
  if (slider) {
    const slides = Array.from(slider.querySelectorAll(".hero-slide"));
    const dots = Array.from(slider.querySelectorAll(".hero-dot"));
    const prevBtn = slider.querySelector("[data-hero-prev]");
    const nextBtn = slider.querySelector("[data-hero-next]");
    let current = 0;
    let timer = null;

    const goTo = (index) => {
      current = (index + slides.length) % slides.length;
      slides.forEach((s, i) => {
        s.classList.toggle("is-active", i === current);
        s.setAttribute("aria-hidden", String(i !== current));
      });
      dots.forEach((d, i) => {
        d.classList.toggle("is-active", i === current);
        d.setAttribute("aria-pressed", String(i === current));
      });
    };

    const startAuto = () => {
      stopAuto();
      timer = window.setInterval(() => goTo(current + 1), 6500);
    };
    const stopAuto = () => {
      if (timer) window.clearInterval(timer);
    };

    if (prevBtn) prevBtn.addEventListener("click", () => { goTo(current - 1); startAuto(); });
    if (nextBtn) nextBtn.addEventListener("click", () => { goTo(current + 1); startAuto(); });
    dots.forEach((dot, idx) => dot.addEventListener("click", () => { goTo(idx); startAuto(); }));

    slider.addEventListener("mouseenter", stopAuto);
    slider.addEventListener("mouseleave", startAuto);
    goTo(0);
    startAuto();
  }

  /* 4. Scroll Reveal Animations */
  const revealEls = document.querySelectorAll("[data-reveal]");
  if (revealEls.length && "IntersectionObserver" in window) {
    const revealObs = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-revealed");
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    revealEls.forEach((el) => revealObs.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("is-revealed"));
  }

  /* 5. Animated Stats Counter (only animates numeric data-count values) */
  const counters = document.querySelectorAll("[data-count]");
  if (counters.length && "IntersectionObserver" in window) {
    const countObs = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const el = entry.target;
          const target = parseInt(el.getAttribute("data-count"), 10);
          if (isNaN(target)) return;
          const suffix = el.getAttribute("data-suffix") || "";
          const duration = 1200;
          const start = performance.now();

          const step = (now) => {
            const progress = Math.min((now - start) / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3);
            el.textContent = Math.floor(eased * target).toLocaleString("en-IN") + suffix;
            if (progress < 1) {
              requestAnimationFrame(step);
            } else {
              el.textContent = target.toLocaleString("en-IN") + suffix;
            }
          };
          requestAnimationFrame(step);
          obs.unobserve(el);
        });
      },
      { threshold: 0.35 }
    );
    counters.forEach((c) => countObs.observe(c));
  }

  /* 6. Category Filtering (Products & Projects) */
  document.querySelectorAll("[data-filter-group]").forEach((group) => {
    const buttons = group.querySelectorAll("[data-filter]");
    const gridId = group.getAttribute("data-filter-group");
    const items = document.querySelectorAll(`[data-filter-grid="${gridId}"] .filter-item`);

    buttons.forEach((btn) => {
      btn.addEventListener("click", () => {
        const filter = btn.getAttribute("data-filter");
        buttons.forEach((b) => {
          b.classList.toggle("is-active", b === btn);
          b.setAttribute("aria-pressed", String(b === btn));
        });
        items.forEach((item) => {
          const cats = (item.getAttribute("data-category") || "").split(" ");
          const show = filter === "all" || cats.includes(filter);
          item.classList.toggle("is-hidden", !show);
        });
      });
    });
  });

  /* 7. Product Image Gallery Switcher */
  document.querySelectorAll("[data-gallery]").forEach((gallery) => {
    const mainImg = gallery.querySelector("[data-gallery-main]");
    const thumbs = gallery.querySelectorAll("[data-gallery-thumb]");
    thumbs.forEach((thumb) => {
      thumb.addEventListener("click", () => {
        const src = thumb.getAttribute("data-src");
        const alt = thumb.getAttribute("data-alt");
        if (mainImg && src) {
          mainImg.src = src;
          if (alt) mainImg.alt = alt;
          mainImg.setAttribute("data-lightbox-src", src);
          mainImg.setAttribute("data-lightbox-caption", alt || "");
        }
        thumbs.forEach((t) => t.classList.remove("is-active"));
        thumb.classList.add("is-active");
      });
    });
  });

  /* 8. Accessible Lightbox (Product & Project Galleries) */
  let lightbox = document.getElementById("rri-lightbox");
  if (!lightbox) {
    lightbox = document.createElement("div");
    lightbox.id = "rri-lightbox";
    lightbox.className = "lightbox";
    lightbox.setAttribute("role", "dialog");
    lightbox.setAttribute("aria-modal", "true");
    lightbox.setAttribute("aria-label", "Image preview");
    lightbox.innerHTML = `
      <button type="button" class="lightbox__close" aria-label="Close preview">&times;</button>
      <div class="lightbox__dialog">
        <img class="lightbox__img" src="" alt="" />
        <p class="lightbox__caption"></p>
      </div>
    `;
    document.body.appendChild(lightbox);
  }

  const lbImg = lightbox.querySelector(".lightbox__img");
  const lbCaption = lightbox.querySelector(".lightbox__caption");
  const lbClose = lightbox.querySelector(".lightbox__close");

  const closeLightbox = () => {
    lightbox.classList.remove("is-open");
    document.body.style.overflow = "";
  };

  document.addEventListener("click", (e) => {
    const trigger = e.target.closest("[data-lightbox-src]");
    if (!trigger) return;
    e.preventDefault();
    const src = trigger.getAttribute("data-lightbox-src");
    const caption = trigger.getAttribute("data-lightbox-caption") || trigger.getAttribute("alt") || "";
    lbImg.src = src;
    lbImg.alt = caption;
    lbCaption.textContent = caption;
    lightbox.classList.add("is-open");
    document.body.style.overflow = "hidden";
    lbClose.focus();
  });

  lbClose.addEventListener("click", closeLightbox);
  lightbox.addEventListener("click", (e) => {
    if (e.target === lightbox) closeLightbox();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && lightbox.classList.contains("is-open")) closeLightbox();
  });

  /* 9. Pre-fill Product Interest on Contact Page (?product=...) */
  const enquiryForm = document.getElementById("enquiry-form");
  if (enquiryForm) {
    const params = new URLSearchParams(window.location.search);
    const productParam = params.get("product");
    const productSelect = enquiryForm.querySelector("#product-interest");
    if (productParam && productSelect) {
      const match = Array.from(productSelect.options).find(
        (opt) => opt.value.toLowerCase() === productParam.toLowerCase()
      );
      if (match) {
        productSelect.value = match.value;
      }
    }

    /* 10. Enquiry Form Validation + Static Email/WhatsApp Draft Helper (or Live Formspree if configured) */
    const statusBox = document.getElementById("form-status");
    const submitBtn = enquiryForm.querySelector('button[type="submit"]');

    const showStatus = (msg, type) => {
      if (!statusBox) return;
      statusBox.textContent = msg;
      statusBox.className = `form-status is-visible form-status--${type}`;
      statusBox.scrollIntoView({ behavior: "smooth", block: "nearest" });
    };

    enquiryForm.querySelectorAll(".form-control").forEach((field) => {
      const clearInvalid = () => field.classList.remove("is-invalid");
      field.addEventListener("input", clearInvalid);
      field.addEventListener("change", clearInvalid);
    });

    enquiryForm.addEventListener("submit", async (e) => {
      e.preventDefault();

      // Honeypot spam check
      const hp = enquiryForm.querySelector('input[name="_gotcha"]');
      if (hp && hp.value.trim() !== "") {
        showStatus("Thank you! Please reach us directly by email or phone.", "success");
        enquiryForm.reset();
        return;
      }

      // Basic client-side validation
      const requiredFields = enquiryForm.querySelectorAll("[required]");
      let valid = true;
      requiredFields.forEach((field) => {
        const isEmpty = !field.value.trim();
        field.classList.toggle("is-invalid", isEmpty);
        if (isEmpty) valid = false;
      });

      const phoneField = enquiryForm.querySelector("#phone");
      if (phoneField && phoneField.value.trim()) {
        const digits = phoneField.value.replace(/\D/g, "");
        if (digits.length < 10) {
          phoneField.classList.add("is-invalid");
          valid = false;
          showStatus("Please enter a valid 10-digit phone or WhatsApp number.", "error");
          return;
        }
      }

      const emailField = enquiryForm.querySelector("#email");
      if (emailField && emailField.value.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailField.value.trim())) {
        emailField.classList.add("is-invalid");
        valid = false;
        showStatus("Please enter a valid email address.", "error");
        return;
      }

      if (!valid) {
        showStatus("Please fill in all required fields marked with *.", "error");
        return;
      }

      const actionUrl = (enquiryForm.getAttribute("action") || "").trim();

      // If a real external Formspree endpoint is configured, submit via AJAX
      if (actionUrl && actionUrl.startsWith("https://")) {
        const origHTML = submitBtn ? submitBtn.innerHTML : "Submit Quotation Enquiry";
        if (submitBtn) {
          submitBtn.disabled = true;
          submitBtn.textContent = "Sending Enquiry...";
        }

        try {
          const formData = new FormData(enquiryForm);
          const resp = await fetch(actionUrl, {
            method: "POST",
            body: formData,
            headers: { Accept: "application/json" },
          });
          if (resp.ok) {
            showStatus(
              "Thank you! Your quotation enquiry has been submitted to Royal Rays Infratech. Our team will get back to you within 1 business day.",
              "success"
            );
            enquiryForm.reset();
            enquiryForm.querySelectorAll(".is-invalid").forEach((el) => el.classList.remove("is-invalid"));
          } else {
            let errMsg =
              "We could not submit your enquiry right now. Please try again, or contact us at +91 63593 67651 or royalraysinfratech@gmail.com.";
            try {
              const data = await resp.json();
              if (data && Array.isArray(data.errors) && data.errors.length) {
                const detail = data.errors.map((item) => item.message).filter(Boolean).join(" ");
                if (detail) {
                  errMsg = `Submission failed: ${detail} Please review your details or contact us at +91 63593 67651.`;
                }
              }
            } catch (_) {
              // Keep default friendly fallback error message
            }
            showStatus(errMsg, "error");
          }
        } catch (err) {
          showStatus(
            "Network error while sending your enquiry. Please check your connection or reach us on WhatsApp (+91 63593 67651) or royalraysinfratech@gmail.com.",
            "error"
          );
        } finally {
          if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.innerHTML = origHTML;
          }
        }
        return;
      }

      // Default static GitHub Pages mode: build pre-addressed email & WhatsApp links
      const name = (enquiryForm.querySelector("#full-name")?.value || "").trim();
      const company = (enquiryForm.querySelector("#company")?.value || "").trim();
      const phone = (enquiryForm.querySelector("#phone")?.value || "").trim();
      const email = (enquiryForm.querySelector("#email")?.value || "").trim();
      const product = (enquiryForm.querySelector("#product-interest")?.value || "").trim();
      const location = (enquiryForm.querySelector("#location")?.value || "").trim();
      const message = (enquiryForm.querySelector("#message")?.value || "").trim();

      const subject = `Quotation Enquiry: ${product} — ${name}`;
      const bodyLines = [
        "Hello Royal Rays Infratech Team,",
        "",
        "Please share a quotation for the following precast concrete requirement:",
        "",
        `Name: ${name}`,
        company ? `Company / Organization: ${company}` : null,
        `Phone / WhatsApp: ${phone}`,
        `Email: ${email}`,
        `Product Interest: ${product}`,
        `Project Location: ${location}`,
        "",
        "Project Details / Sizes & Quantity:",
        message,
        "",
        "(If you have a BOQ or CAD drawing, please attach it to this email before sending.)"
      ].filter((line) => line !== null);

      const summaryText = bodyLines.join("\n");
      const mailtoHref = `mailto:royalraysinfratech@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(summaryText)}`;
      const waHref = `https://wa.me/916359367651?text=${encodeURIComponent(summaryText)}`;

      if (statusBox) {
        statusBox.className = "form-status is-visible form-status--success";
        statusBox.innerHTML = "";

        const leadP = document.createElement("p");
        leadP.style.marginBottom = "0";
        leadP.textContent =
          "Your enquiry draft is ready. Opening your email app addressed to royalraysinfratech@gmail.com — or use the options below to send via email, copy the details, or share on WhatsApp.";
        statusBox.appendChild(leadP);

        const actions = document.createElement("div");
        actions.className = "form-status__actions";

        const mailLink = document.createElement("a");
        mailLink.href = mailtoHref;
        mailLink.className = "btn btn--primary btn--sm";
        mailLink.textContent = "Open Email Draft";
        actions.appendChild(mailLink);

        const waLink = document.createElement("a");
        waLink.href = waHref;
        waLink.target = "_blank";
        waLink.rel = "noopener noreferrer";
        waLink.className = "btn btn--whatsapp btn--sm";
        waLink.textContent = "Send via WhatsApp";
        actions.appendChild(waLink);

        const copyBtn = document.createElement("button");
        copyBtn.type = "button";
        copyBtn.className = "btn btn--outline btn--sm";
        copyBtn.textContent = "Copy Enquiry Details";
        copyBtn.addEventListener("click", async () => {
          try {
            await navigator.clipboard.writeText(summaryText);
            copyBtn.textContent = "Copied!";
            window.setTimeout(() => { copyBtn.textContent = "Copy Enquiry Details"; }, 2200);
          } catch (err) {
            copyBtn.textContent = "Copy Manually from Email";
          }
        });
        actions.appendChild(copyBtn);

        statusBox.appendChild(actions);
      }

      window.location.href = mailtoHref;
    });
  }

  /* 11. Back-to-Top Smooth Scroll */
  const topBtn = document.querySelector("[data-back-to-top]");
  if (topBtn) {
    topBtn.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }
})();
