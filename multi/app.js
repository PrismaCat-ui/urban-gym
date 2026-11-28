(() => {
  "use strict";

  const escapeHtml = (value) =>
    String(value ?? "").replace(/[&<>"']/g, (character) => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    })[character]);

  const photoSrc = (value) => {
    const text = String(value || "");
    if (/^data:image\//i.test(text)) return text;
    if (/^https?:\/\//i.test(text)) return text;
    return `../assets/img/${text.replace(/^\.\.?\/+/, "")}`;
  };

  const header = document.getElementById("mHeader");
  const burger = document.getElementById("mBurger");
  const nav = document.getElementById("mNav");

  const onScroll = () => {
    if (!header) return;
    header.classList.toggle("is-scrolled", window.scrollY > 12);
  };
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  if (burger && nav) {
    const closeNav = () => {
      burger.classList.remove("is-open");
      nav.classList.remove("is-open");
      burger.setAttribute("aria-expanded", "false");
      burger.setAttribute("aria-label", "Открыть меню");
    };

    burger.addEventListener("click", () => {
      const open = !nav.classList.contains("is-open");
      nav.classList.toggle("is-open", open);
      burger.classList.toggle("is-open", open);
      burger.setAttribute("aria-expanded", String(open));
      burger.setAttribute("aria-label", open ? "Закрыть меню" : "Открыть меню");
    });

    nav.querySelectorAll("a").forEach((link) => link.addEventListener("click", closeNav));
    window.addEventListener("resize", () => {
      if (window.innerWidth > 960) closeNav();
    });
  }

  /* ---------- trainer filters ---------- */

  const coachGrid = document.getElementById("coachGrid");
  const coachFilters = document.querySelectorAll("[data-coach-filter]");
  const coachEmpty = document.getElementById("coachEmpty");

  if (coachGrid && coachFilters.length) {
    const cards = Array.from(coachGrid.querySelectorAll("[data-open-trainer]"));

    coachFilters.forEach((button) => {
      button.addEventListener("click", () => {
        const filter = button.dataset.coachFilter || "all";
        coachFilters.forEach((item) => {
          const active = item === button;
          item.classList.toggle("is-active", active);
          item.setAttribute("aria-pressed", String(active));
        });

        let shown = 0;
        cards.forEach((card) => {
          const match = filter === "all" || (card.dataset.cat || "").split(" ").includes(filter);
          card.classList.toggle("is-hidden", !match);
          if (match) shown += 1;
        });

        if (coachEmpty) coachEmpty.hidden = shown !== 0;
      });
    });
  }

  /* ---------- trainer modal ---------- */

  const modal = document.getElementById("mTrainerModal");
  const trainerDataScript = document.getElementById("trainers-data");

  if (modal && trainerDataScript) {
    const data = JSON.parse(trainerDataScript.textContent);
    const el = {
      photo: document.getElementById("mModalPhoto"),
      initials: document.getElementById("mModalInitials"),
      badge: document.getElementById("mModalBadge"),
      quote: document.getElementById("mModalQuote"),
      role: document.getElementById("mModalRole"),
      name: document.getElementById("mModalName"),
      bio: document.getElementById("mModalBio"),
      tags: document.getElementById("mModalTags"),
      classes: document.getElementById("mModalClasses")
    };
    let lastFocus = null;
    const visual = modal.querySelector(".m-modal-visual");

    const detectTone = (image) => {
      if (!visual || !image) return;
      const compute = () => {
        try {
          const canvas = document.createElement("canvas");
          canvas.width = 24;
          canvas.height = 24;
          const context = canvas.getContext("2d", { willReadFrequently: true });
          context.drawImage(image, 0, 0, 24, 24);
          const pixels = context.getImageData(0, 0, 24, 24).data;
          let sum = 0;
          let count = 0;
          for (let i = 0; i < pixels.length; i += 4) {
            if (pixels[i + 3] < 32) continue;
            sum += (0.2126 * pixels[i] + 0.7152 * pixels[i + 1] + 0.0722 * pixels[i + 2]) / 255;
            count += 1;
          }
          visual.dataset.tone = count && sum / count > 0.56 ? "light" : "dark";
        } catch (error) {
          visual.dataset.tone = "dark";
        }
      };
      image.onerror = () => {
        visual.dataset.tone = "dark";
      };
      if (image.complete && image.naturalWidth) compute();
      else image.onload = compute;
    };

    const open = (id) => {
      const trainer = data[id];
      if (!trainer) return;
      lastFocus = document.activeElement;
      if (trainer.photo) {
        el.photo.src = photoSrc(trainer.photo);
        el.photo.alt = trainer.name;
        el.photo.style.display = "block";
        el.initials.style.display = "none";
        if (visual) visual.classList.add("has-photo");
        detectTone(el.photo);
      } else {
        el.photo.style.display = "none";
        el.photo.removeAttribute("src");
        el.photo.alt = "";
        el.photo.onload = null;
        if (visual) {
          visual.classList.remove("has-photo");
          visual.removeAttribute("data-tone");
        }
        el.initials.style.display = "";
      }
      el.initials.textContent = trainer.initials;
      el.badge.textContent = trainer.badge || "";
      el.quote.textContent = trainer.quote ? `«${trainer.quote}»` : "";
      el.role.textContent = trainer.role;
      el.name.textContent = trainer.name;
      el.bio.textContent = trainer.bio;
      el.tags.innerHTML = (trainer.tags || []).map((tag) => `<span>${escapeHtml(tag)}</span>`).join("");
      el.classes.innerHTML = (trainer.classes || []).map((item) => `<li>${escapeHtml(item)}</li>`).join("");
      modal.classList.add("is-open");
      modal.setAttribute("aria-hidden", "false");
      document.body.classList.add("is-locked");
      const closeButton = modal.querySelector(".m-modal-close");
      if (closeButton) closeButton.focus();
    };

    const close = () => {
      modal.classList.remove("is-open");
      modal.setAttribute("aria-hidden", "true");
      document.body.classList.remove("is-locked");
      if (lastFocus && lastFocus.focus) lastFocus.focus();
    };

    document.addEventListener("click", (event) => {
      const trigger = event.target.closest("[data-open-trainer]");
      if (trigger) {
        event.preventDefault();
        open(trigger.dataset.openTrainer);
        return;
      }
      if (event.target.closest("[data-close-modal]")) close();
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && modal.classList.contains("is-open")) close();
    });

    const hash = window.location.hash.replace("#", "");
    if (hash && data[hash]) {
      window.setTimeout(() => open(hash), 250);
    }
  }

  /* ---------- schedule ---------- */

  const scheduleDataScript = document.getElementById("schedule-data");
  const clubSwitch = document.getElementById("clubSwitch");
  const daySwitch = document.getElementById("daySwitch");
  const scheduleList = document.getElementById("scheduleList");

  if (scheduleDataScript && clubSwitch && daySwitch && scheduleList) {
    const schedule = JSON.parse(scheduleDataScript.textContent);
    let club = "one";
    let day = "mon";

    const renderDays = () => {
      daySwitch.innerHTML = schedule[club].days
        .map(
          (item) =>
            `<button class="m-day-tab${item.id === day ? " is-active" : ""}" type="button" role="tab" aria-selected="${item.id === day}" data-day="${item.id}"><b>${item.label}</b><span>${item.date}</span></button>`
        )
        .join("");
    };

    const renderList = () => {
      const currentDay = schedule[club].days.find((item) => item.id === day);
      if (!currentDay || currentDay.items.length === 0) {
        scheduleList.innerHTML = `<div class="m-schedule-empty"><b>Групповых занятий нет</b>Тренажёрный зал работает по обычному графику клуба. Персональные тренировки — по записи.</div>`;
        return;
      }

      scheduleList.innerHTML = currentDay.items
        .slice()
        .sort((a, b) => a.time.localeCompare(b.time))
        .map(
          (item) => `<div class="m-schedule-item">
          <span class="m-schedule-time">${escapeHtml(item.time)}</span>
          <span class="m-schedule-title">${escapeHtml(item.title)}</span>
          <span class="m-schedule-trainer">${escapeHtml(item.trainer)}</span>
          <span class="m-schedule-room">${escapeHtml(item.room)}</span>
        </div>`
        )
        .join("");
    };

    const renderAll = () => {
      renderDays();
      renderList();
    };

    clubSwitch.querySelectorAll("[data-club]").forEach((button) => {
      button.addEventListener("click", () => {
        club = button.dataset.club;
        clubSwitch.querySelectorAll("[data-club]").forEach((item) => {
          const active = item === button;
          item.classList.toggle("is-active", active);
          item.setAttribute("aria-selected", String(active));
        });
        if (!schedule[club].days.some((item) => item.id === day)) day = "mon";
        renderAll();
      });
    });

    daySwitch.addEventListener("click", (event) => {
      const button = event.target.closest("[data-day]");
      if (!button) return;
      day = button.dataset.day;
      renderAll();
    });

    renderAll();
  }

  /* ---------- lead forms ---------- */

  document.querySelectorAll(".js-lead-form").forEach((form) => {
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      if (!form.checkValidity()) {
        form.reportValidity();
        return;
      }

      const data = new FormData(form);
      const clubField = data.get("club") || form.dataset.club || "Урбан-1";
      const recipientSelect = form.elements.recipient;
      const recipientOption = recipientSelect ? recipientSelect.selectedOptions[0] : null;
      const recipientLabel = recipientOption ? recipientOption.textContent.trim() : "";
      const phone = (recipientOption && recipientOption.dataset.wa) || form.dataset.wa || "79935284619";
      const lines = [
        "Заявка с сайта Urban Gym",
        `Имя: ${data.get("name") || ""}`,
        `Телефон: ${data.get("phone") || ""}`,
        `Клуб: ${clubField}`,
        `Куда отправить: ${recipientLabel}`,
        `Интересует: ${data.get("goal") || "не указано"}`
      ];
      const message = data.get("message");
      if (message) lines.push(`Комментарий: ${message}`);

      const url = `https://wa.me/${phone}?text=${encodeURIComponent(lines.join("\n"))}`;
      const submit = form.querySelector('button[type="submit"]');
      const original = submit ? submit.innerHTML : "";
      if (submit) {
        submit.textContent = "Открываем WhatsApp…";
        submit.disabled = true;
      }
      window.open(url, "_blank", "noopener");
      window.setTimeout(() => {
        if (submit) {
          submit.innerHTML = original;
          submit.disabled = false;
        }
      }, 3000);
    });
  });

  /* ---------- reveal on scroll ---------- */

  if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const targets = document.querySelectorAll(
      ".m-section-head, .m-coach-card, .m-dir-row, .m-class-card, .m-schedule-board, .m-plan, .m-contact-club, .m-cta-inner, .m-footer-brand, .m-about-copy"
    );

    targets.forEach((target, index) => {
      target.classList.add("reveal");
      target.style.transitionDelay = `${Math.min(index % 4, 3) * 45}ms`;
    });

    if ("IntersectionObserver" in window) {
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-visible");
              observer.unobserve(entry.target);
            }
          });
        },
        { rootMargin: "0px 0px -8% 0px", threshold: 0.05 }
      );
      targets.forEach((target) => observer.observe(target));
    } else {
      targets.forEach((target) => target.classList.add("is-visible"));
    }
  }
})();
