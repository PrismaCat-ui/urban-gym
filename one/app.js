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

  const header = document.getElementById("header");
  const burger = document.getElementById("burger");
  const nav = document.getElementById("nav");
  const variantPill = document.querySelector(".variant-pill");

  const onScroll = () => {
    if (header) header.classList.toggle("is-scrolled", window.scrollY > 24);
    if (variantPill) variantPill.classList.toggle("is-visible", window.scrollY > 420);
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
      if (window.innerWidth > 900) closeNav();
    });
  }

  /* ---------- directions filter ---------- */

  const grid = document.getElementById("dirGrid");
  const filterButtons = document.querySelectorAll("[data-filter]");
  const showAllButton = document.getElementById("showAll");
  const dirCount = document.getElementById("dirCount");

  if (grid && filterButtons.length) {
    const cards = Array.from(grid.querySelectorAll(".dir-card"));
    let filter = "all";
    let expanded = false;
    const initialLimit = 9;

    const apply = () => {
      const matching = cards.filter((card) => filter === "all" || card.dataset.cat === filter);
      const visible = expanded ? matching : matching.slice(0, filter === "all" ? initialLimit : matching.length);

      cards.forEach((card) => card.classList.add("is-hidden"));
      visible.forEach((card) => card.classList.remove("is-hidden"));

      if (dirCount) {
        dirCount.textContent = `Показано ${visible.length} из ${matching.length}`;
      }

      if (showAllButton) {
        if (filter === "all") {
          showAllButton.innerHTML = expanded
            ? `Свернуть до ${initialLimit} направлений <span>↑</span>`
            : `Показать все ${matching.length} направлений <span>↓</span>`;
        } else {
          showAllButton.innerHTML = `Показать все направления <span>↓</span>`;
        }
      }
    };

    filterButtons.forEach((button) => {
      button.addEventListener("click", () => {
        filter = button.dataset.filter || "all";
        expanded = filter !== "all";
        filterButtons.forEach((item) => item.classList.toggle("is-active", item === button));
        apply();
      });
    });

    if (showAllButton) {
      showAllButton.addEventListener("click", () => {
        if (filter !== "all") {
          filter = "all";
          expanded = true;
          filterButtons.forEach((item) => item.classList.toggle("is-active", item.dataset.filter === "all"));
          apply();
          return;
        }
        expanded = !expanded;
        apply();
      });
    }

    apply();
  }

  /* ---------- trainers scroller ---------- */

  const track = document.getElementById("trainersTrack");
  const prev = document.getElementById("trainersPrev");
  const next = document.getElementById("trainersNext");

  const scrollAmount = () => {
    const card = track ? track.querySelector(".trainer-card") : null;
    return card ? card.getBoundingClientRect().width + 16 : 330;
  };

  if (track && prev && next) {
    prev.addEventListener("click", () => track.scrollBy({ left: -scrollAmount(), behavior: "smooth" }));
    next.addEventListener("click", () => track.scrollBy({ left: scrollAmount(), behavior: "smooth" }));

    let dragging = false;
    let startX = 0;
    let startScroll = 0;

    track.addEventListener("pointerdown", (event) => {
      if (event.pointerType === "mouse" && event.button !== 0) return;
      dragging = true;
      startX = event.clientX;
      startScroll = track.scrollLeft;
    });

    track.addEventListener("pointermove", (event) => {
      if (!dragging) return;
      const diff = event.clientX - startX;
      if (Math.abs(diff) > 6) {
        track.scrollLeft = startScroll - diff;
        if (track.hasPointerCapture && track.hasPointerCapture(event.pointerId)) {
          track.releasePointerCapture(event.pointerId);
        }
      }
    });

    const endDrag = () => {
      dragging = false;
    };

    track.addEventListener("pointerup", endDrag);
    track.addEventListener("pointercancel", endDrag);
    track.addEventListener("pointerleave", endDrag);
  }

  /* ---------- trainer modal ---------- */

  const modal = document.getElementById("trainerModal");
  const trainerDataScript = document.getElementById("trainers-data");

  if (modal && trainerDataScript) {
    const data = JSON.parse(trainerDataScript.textContent);
    const el = {
      photo: document.getElementById("modalPhoto"),
      initials: document.getElementById("modalInitials"),
      badge: document.getElementById("modalBadge"),
      quote: document.getElementById("modalQuote"),
      role: document.getElementById("modalRole"),
      name: document.getElementById("modalName"),
      bio: document.getElementById("modalBio"),
      tags: document.getElementById("modalTags"),
      classes: document.getElementById("modalClasses")
    };
    let lastFocus = null;
    const visual = modal.querySelector(".modal-visual");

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
      const closeButton = modal.querySelector(".modal-close");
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

      const card = event.target.closest(".trainer-card");
      if (card && !event.target.closest("a, button")) {
        open(card.dataset.trainer);
        return;
      }

      if (event.target.closest("[data-close-modal]")) close();
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && modal.classList.contains("is-open")) close();
    });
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
      const current = schedule[club];
      daySwitch.innerHTML = current.days
        .map(
          (item) =>
            `<button class="day-tab${item.id === day ? " is-active" : ""}" type="button" role="tab" aria-selected="${item.id === day}" data-day="${item.id}"><b>${item.label}</b><span>${item.date}</span></button>`
        )
        .join("");
    };

    const renderList = () => {
      const current = schedule[club];
      const currentDay = current.days.find((item) => item.id === day);
      if (!currentDay || currentDay.items.length === 0) {
        scheduleList.innerHTML = `<div class="schedule-empty"><b>Групповых занятий нет</b>Тренажёрный зал работает по обычному графику клуба. Уточни персональные тренировки по телефону.</div>`;
        return;
      }

      const items = currentDay.items
        .slice()
        .sort((a, b) => a.time.localeCompare(b.time));

      scheduleList.innerHTML = items
        .map(
          (item) => `<div class="schedule-item">
          <span class="schedule-time">${escapeHtml(item.time)}</span>
          <span class="schedule-title">${escapeHtml(item.title)}</span>
          <span class="schedule-trainer">${escapeHtml(item.trainer)}</span>
          <span class="schedule-room">${escapeHtml(item.room)}</span>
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
        const hasDay = schedule[club].days.some((item) => item.id === day);
        if (!hasDay) day = "mon";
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
      ".section-head, .dir-card, .trainer-card, .schedule-shell, .club-card, .price-card, .gallery-head, .cta-inner, .footer-brand"
    );

    targets.forEach((target, index) => {
      target.classList.add("reveal");
      target.style.transitionDelay = `${Math.min(index % 4, 3) * 50}ms`;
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
        { rootMargin: "0px 0px -8% 0px", threshold: 0.06 }
      );
      targets.forEach((target) => observer.observe(target));
    } else {
      targets.forEach((target) => target.classList.add("is-visible"));
    }
  }
})();
