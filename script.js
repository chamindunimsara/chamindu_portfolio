
/* Portfolio interactions — accessible, responsive and defensive */
(() => {
  "use strict";

  const menuButton = document.querySelector(".menu-toggle");
  const navigation = document.querySelector(".nav-links");
  const header = document.querySelector(".site-header");
  const navLinks = [...document.querySelectorAll('.nav-links a[href^="#"]')];
  const sections = [...document.querySelectorAll("main section[id]")];
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Mobile navigation
  const closeMenu = () => {
    if (!menuButton || !navigation) return;
    navigation.classList.remove("open");
    menuButton.setAttribute("aria-expanded", "false");
  };

  if (menuButton && navigation) {
    menuButton.addEventListener("click", () => {
      const isOpen = menuButton.getAttribute("aria-expanded") === "true";
      menuButton.setAttribute("aria-expanded", String(!isOpen));
      navigation.classList.toggle("open", !isOpen);
    });

    navLinks.forEach((link) => {
      link.addEventListener("click", (event) => {
        const target = document.querySelector(link.getAttribute("href"));
        if (target) {
          event.preventDefault();
          closeMenu();
          const headerHeight = header?.getBoundingClientRect().height || 0;
          const top = target.getBoundingClientRect().top + window.scrollY - headerHeight - 10;
          window.scrollTo({
            top: Math.max(0, top),
            behavior: reducedMotion ? "auto" : "smooth"
          });
          history.replaceState(null, "", link.getAttribute("href"));
        } else {
          closeMenu();
        }
      });
    });

    document.addEventListener("click", (event) => {
      if (!navigation.contains(event.target) && !menuButton.contains(event.target)) {
        closeMenu();
      }
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        closeMenu();
        menuButton.focus();
      }
    });

    window.addEventListener("resize", () => {
      if (window.innerWidth > 700) closeMenu();
    });
  }

  // Highlight the navigation item for the section currently in view.
  if ("IntersectionObserver" in window && sections.length && navLinks.length) {
    const sectionObserver = new IntersectionObserver((entries) => {
      const visible = entries
        .filter((entry) => entry.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];

      if (!visible) return;

      navLinks.forEach((link) => {
        const active = link.getAttribute("href") === `#${visible.target.id}`;
        link.classList.toggle("active", active);

        if (active) {
          link.setAttribute("aria-current", "location");
        } else {
          link.removeAttribute("aria-current");
        }
      });
    }, {
      rootMargin: "-25% 0px -55% 0px",
      threshold: [0, 0.1, 0.25, 0.5]
    });

    sections.forEach((section) => sectionObserver.observe(section));
  }

  // Reveal-on-scroll. Show content immediately if IntersectionObserver is unavailable.
  const revealItems = document.querySelectorAll(".reveal");

  if ("IntersectionObserver" in window && !reducedMotion) {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          observer.unobserve(entry.target);
        }
      });
    }, {
      threshold: 0.08,
      rootMargin: "0px 0px -35px 0px"
    });

    revealItems.forEach((item) => revealObserver.observe(item));
  } else {
    revealItems.forEach((item) => item.classList.add("visible"));
  }

  // Subtle pointer glow and portrait tilt only on devices with a precise pointer.
  const finePointer = window.matchMedia("(pointer: fine)").matches;
  const glow = document.querySelector(".cursor-glow");

  if (finePointer && glow && !reducedMotion) {
    let framePending = false;

    document.addEventListener("pointermove", (event) => {
      if (framePending) return;

      framePending = true;

      requestAnimationFrame(() => {
        glow.style.left = `${event.clientX}px`;
        glow.style.top = `${event.clientY}px`;
        glow.style.opacity = "1";
        framePending = false;
      });
    }, { passive: true });

    document.addEventListener("pointerleave", () => {
      glow.style.opacity = "0";
    });
  }

  const tilt = document.querySelector("[data-tilt]");

  if (finePointer && tilt && !reducedMotion) {
    tilt.addEventListener("pointermove", (event) => {
      const rect = tilt.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width - 0.5;
      const y = (event.clientY - rect.top) / rect.height - 0.5;

      tilt.style.transform = `rotateY(${x * 4}deg) rotateX(${-y * 3}deg)`;
    });

    tilt.addEventListener("pointerleave", () => {
      tilt.style.transform = "";
    });
  }

  // Lightweight background particles. Disabled on small screens and reduced-motion devices.
  const canvas = document.getElementById("particle-canvas");
  const context = canvas?.getContext?.("2d");

  if (canvas && context && !reducedMotion && window.innerWidth > 700) {
    let particles = [];
    let width = 0;
    let height = 0;
    let animationId = 0;

    const pixelRatio = Math.min(window.devicePixelRatio || 1, 1.5);

    const resizeCanvas = () => {
      width = window.innerWidth;
      height = window.innerHeight;

      canvas.width = Math.floor(width * pixelRatio);
      canvas.height = Math.floor(height * pixelRatio);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;

      context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);

      const count = Math.min(55, Math.floor(width / 22));

      particles = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        radius: Math.random() * 1.3 + 0.3,
        vx: (Math.random() - 0.5) * 0.18,
        vy: (Math.random() - 0.5) * 0.18,
        alpha: Math.random() * 0.35 + 0.12
      }));
    };

    const drawParticles = () => {
      context.clearRect(0, 0, width, height);

      particles.forEach((particle) => {
        particle.x += particle.vx;
        particle.y += particle.vy;

        if (particle.x < 0 || particle.x > width) {
          particle.vx *= -1;
        }

        if (particle.y < 0 || particle.y > height) {
          particle.vy *= -1;
        }

        context.beginPath();
        context.arc(
          particle.x,
          particle.y,
          particle.radius,
          0,
          Math.PI * 2
        );

        context.fillStyle = `rgba(120, 191, 255, ${particle.alpha})`;
        context.fill();
      });

      for (let i = 0; i < particles.length; i += 1) {
        for (let j = i + 1; j < particles.length; j += 1) {
          const first = particles[i];
          const second = particles[j];

          const distance = Math.hypot(
            first.x - second.x,
            first.y - second.y
          );

          if (distance < 95) {
            context.beginPath();
            context.moveTo(first.x, first.y);
            context.lineTo(second.x, second.y);

            context.strokeStyle =
              `rgba(120, 191, 255, ${(1 - distance / 95) * 0.09})`;

            context.stroke();
          }
        }
      }

      animationId = requestAnimationFrame(drawParticles);
    };

    resizeCanvas();
    drawParticles();

    window.addEventListener("resize", () => {
      if (window.innerWidth <= 700) {
        cancelAnimationFrame(animationId);
        context.clearRect(0, 0, width, height);
      } else {
        resizeCanvas();
      }
    }, { passive: true });
  }

  // Footer year
  const year = document.getElementById("year");

  if (year) {
    year.textContent = new Date().getFullYear();
  }

  // Contact form: validate, then prepare a message in the visitor's email application.
  const messageForm = document.getElementById("message-form");

  if (messageForm) {
    messageForm.addEventListener("submit", (event) => {
      event.preventDefault();

      if (!messageForm.reportValidity()) return;

      const formData = new FormData(messageForm);

      const name = String(formData.get("name") || "").trim();
      const email = String(formData.get("email") || "").trim();
      const message = String(formData.get("message") || "").trim();

      if (!name || !email || !message) return;

      const subject = encodeURIComponent(`Portfolio message from ${name}`);

      const body = encodeURIComponent(
        `Name: ${name}\nEmail: ${email}\n\n${message}`
      );

      window.location.href =
        `mailto:chamidunimsara872@gmail.com?subject=${subject}&body=${body}`;
    });
  }
})();
