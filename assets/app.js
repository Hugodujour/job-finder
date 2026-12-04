(() => {
  "use strict";

  const STORAGE_KEY = "cap17.v1";
  const DEFAULT_PITCH =
    "Je suis développeur full-stack Java/Angular basé en Charente-Maritime, à la recherche d’un poste où je peux progresser sur des projets concrets.";

  const BANDS = {
    near: { label: "15–25 min", cities: "Pons, Saint-Jean-d’Angély", order: 1 },
    mid: { label: "30–45 min", cities: "Saintes, Rochefort, Niort", order: 2 },
    far: { label: "50 min", cities: "La Rochelle", order: 3 }
  };

  const STATUSES = {
    a_preparer: { label: "À préparer", priority: 1 },
    envoyee: { label: "Envoyée", priority: 2 },
    relance: { label: "Relancée", priority: 3 },
    entretien: { label: "Entretien", priority: 4 },
    offre: { label: "Offre reçue", priority: 5 },
    refus: { label: "Refus", priority: 6 }
  };

  const DEFAULT_STATE = {
    version: 1,
    customJobs: [],
    applications: {},
    profile: {
      name: "",
      email: "",
      phone: "",
      portfolio: "",
      cv: "",
      pitch: DEFAULT_PITCH
    },
    view: "offers",
    filters: {
      q: "",
      contract: "all",
      remote: "all",
      level: "all",
      band: "all",
      sort: "distance"
    }
  };

  const seedJobs = Array.isArray(window.SEED_JOBS) ? window.SEED_JOBS : [];

  let state = loadState();
  let currentJob = null;
  let lastFocused = null;
  let saveTimer = null;
  let searchTimer = null;
  let toastTimer = null;

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));

  function clone(value) {
    return JSON.parse(JSON.stringify(value));
  }

  function now() {
    return new Date().toISOString();
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return clone(DEFAULT_STATE);
      return normalizeState(JSON.parse(raw));
    } catch (error) {
      console.warn("Cap 17 : sauvegarde illisible, on repart du carnet de départ.", error);
      return clone(DEFAULT_STATE);
    }
  }

  function normalizeState(input) {
    const base = clone(DEFAULT_STATE);
    if (!input || typeof input !== "object") return base;
    return {
      ...base,
      ...input,
      profile: { ...base.profile, ...(input.profile || {}) },
      filters: { ...base.filters, ...(input.filters || {}) },
      customJobs: Array.isArray(input.customJobs) ? input.customJobs : [],
      applications:
        input.applications && typeof input.applications === "object"
          ? input.applications
          : {}
    };
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (error) {
      console.warn("Cap 17 : impossible d’enregistrer les données.", error);
    }
  }

  function scheduleSave() {
    window.clearTimeout(saveTimer);
    saveTimer = window.setTimeout(saveState, 180);
  }

  function toISODate(date = new Date()) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  }

  function addDays(days) {
    const date = new Date();
    date.setDate(date.getDate() + days);
    return toISODate(date);
  }

  function parseDate(iso) {
    return new Date(`${iso}T12:00:00`);
  }

  function esc(value) {
    return String(value ?? "").replace(/[&<>"']/g, (char) => {
      const map = {
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
      };
      return map[char];
    });
  }

  function safeUrl(value) {
    if (!value) return "#";
    try {
      const url = new URL(String(value), window.location.href);
      return ["http:", "https:"].includes(url.protocol) ? url.href : "#";
    } catch {
      return "#";
    }
  }

  function slug(value) {
    return String(value)
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/gi, "-")
      .replace(/^-+|-+$/g, "")
      .toLowerCase();
  }

  function relativeDate(iso) {
    if (!iso) return "";
    const days = Math.floor((Date.now() - parseDate(iso).getTime()) / 86400000);
    if (days <= 0) return "aujourd’hui";
    if (days === 1) return "hier";
    if (days < 7) return `il y a ${days} j`;
    if (days < 60) return `il y a ${Math.floor(days / 7)} sem.`;
    return new Intl.DateTimeFormat("fr-FR", {
      day: "numeric",
      month: "short"
    }).format(parseDate(iso));
  }

  function formatFollowUp(iso) {
    if (!iso) return "Pas de relance prévue";
    const today = toISODate();
    if (iso < today) {
      const days = Math.max(
        1,
        Math.round((parseDate(today).getTime() - parseDate(iso).getTime()) / 86400000)
      );
      return `Relance en retard de ${days} j`;
    }
    if (iso === today) return "Relance aujourd’hui";
    const days = Math.round(
      (parseDate(iso).getTime() - parseDate(today).getTime()) / 86400000
    );
    if (days === 1) return "Relance demain";
    if (days <= 14) return `Relance dans ${days} j`;
    return `Relance le ${new Intl.DateTimeFormat("fr-FR", {
      day: "numeric",
      month: "short"
    }).format(parseDate(iso))}`;
  }

  function bandFor(commute) {
    if (commute <= 25) return "near";
    if (commute <= 45) return "mid";
    return "far";
  }

  function allJobs() {
    const map = new Map();
    seedJobs.forEach((job) => map.set(job.id, job));
    state.customJobs.forEach((job) => map.set(job.id, job));
    return Array.from(map.values());
  }

  function getJob(id) {
    return allJobs().find((job) => job.id === id) || state.applications[id]?.job || null;
  }

  function isFiltering() {
    const filters = state.filters;
    return Boolean(
      filters.q ||
        filters.contract !== "all" ||
        filters.remote !== "all" ||
        filters.level !== "all" ||
        filters.band !== "all"
    );
  }

  function filteredJobs() {
    const filters = state.filters;
    const query = filters.q.trim().toLowerCase();

    const jobs = allJobs().filter((job) => {
      if (filters.band !== "all" && job.band !== filters.band) return false;
      if (filters.contract !== "all" && job.contract !== filters.contract) return false;
      if (filters.level !== "all" && job.level !== filters.level) return false;

      if (filters.remote !== "all") {
        const days = Number.isFinite(job.remoteDays) ? job.remoteDays : -1;
        if (filters.remote === "none") {
          if (days !== 0) return false;
        } else if (days < Number(filters.remote)) {
          return false;
        }
      }

      if (query) {
        const haystack = [
          job.title,
          job.company,
          job.location,
          job.source,
          job.note,
          ...(job.stack || [])
        ]
          .join(" ")
          .toLowerCase();
        if (!haystack.includes(query)) return false;
      }

      return true;
    });

    jobs.sort((a, b) => {
      if (filters.sort === "date") {
        return parseDate(b.publishedAt).getTime() - parseDate(a.publishedAt).getTime();
      }
      return a.commute - b.commute || parseDate(b.publishedAt).getTime() - parseDate(a.publishedAt).getTime();
    });

    return jobs;
  }

  function isFollowUpDue(app) {
    return Boolean(
      app.followUp &&
        app.followUp <= toISODate() &&
        ["envoyee", "relance", "entretien"].includes(app.status)
    );
  }

  function dueFollowUps() {
    return Object.values(state.applications).filter(isFollowUpDue).length;
  }

  function currentApp() {
    return currentJob ? state.applications[currentJob.id] : null;
  }

  /* ---------- Rendering ---------- */

  function renderAll() {
    renderStats();
    renderProfileSummary();
    renderView();
    renderFilters();
    renderOfferSummary();
    renderOffers();
    renderApplications();
  }

  function renderStats() {
    const apps = Object.values(state.applications);
    $("#stat-offers").textContent = allJobs().length;
    $("#stat-dossiers").textContent = apps.length;
    $("#stat-followups").textContent = dueFollowUps();
    $("#tab-app-count").textContent = apps.length;
  }

  function renderProfileSummary() {
    const profile = state.profile;
    const target = $("#profile-summary");
    if (!profile.name && !profile.email) {
      target.textContent =
        "Complète ton profil pour générer des lettres prêtes à envoyer.";
      return;
    }
    target.innerHTML = `
      <strong>${esc(profile.name || "Profil sans nom")}</strong>
      <span>${esc(profile.email || "Email à compléter")}</span>
      ${profile.phone ? `<span>${esc(profile.phone)}</span>` : ""}
    `;
  }

  function renderView() {
    const isOffers = state.view === "offers";
    $("#view-offers").hidden = !isOffers;
    $("#view-applications").hidden = isOffers;

    $$(".view-tab").forEach((tab) => {
      const active = tab.dataset.view === state.view;
      tab.classList.toggle("is-active", active);
      tab.setAttribute("aria-pressed", String(active));
    });

    document.title = isOffers ? "Offres — Cap 17" : "Candidatures — Cap 17";
  }

  function renderFilters() {
    $$(".chip").forEach((chip) => {
      const group = chip.closest("[data-filter]");
      if (!group) return;
      const key = group.dataset.filter;
      const active = state.filters[key] === chip.dataset.value;
      chip.classList.toggle("is-active", active);
      chip.setAttribute("aria-pressed", String(active));
    });

    $$(".route-stop").forEach((button) => {
      const active = state.filters.band === button.dataset.band;
      button.classList.toggle("is-active", active);
      button.setAttribute("aria-pressed", String(active));
    });

    $("#search-input").value = state.filters.q;
    $("#sort-select").value = state.filters.sort;
  }

  function renderOfferSummary() {
    const jobs = filteredJobs();
    const total = allJobs().length;
    const juniors = jobs.filter((job) => job.level === "junior").length;
    const due = dueFollowUps();
    const filtered = isFiltering();

    let text = filtered
      ? `<strong>${jobs.length}</strong> offre${jobs.length > 1 ? "s" : ""} affichée${
          jobs.length > 1 ? "s" : ""
        } sur ${total}.`
      : `<strong>${total}</strong> offres suivies, dont <strong>${juniors}</strong> ouverte${
          juniors > 1 ? "s" : ""
        } aux juniors.`;

    if (due > 0) {
      text += ` <span class="summary-alert">${due} relance${
        due > 1 ? "s" : ""
      } à faire.</span>`;
    }

    $("#offer-summary").innerHTML = text;
  }

  function renderOffers() {
    const list = $("#offers-list");
    const jobs = filteredJobs();

    if (!jobs.length) {
      list.innerHTML = `
        <div class="empty">
          <div class="empty__mark" aria-hidden="true">
            <svg class="icon" style="width:22px;height:22px"><use href="#i-map"></use></svg>
          </div>
          <h2>${isFiltering() ? "Aucune offre avec ces filtres" : "Le carnet est vide"}</h2>
          <p>${
            isFiltering()
              ? "Élargis la distance ou retire un filtre pour retrouver les offres du carnet."
              : "Ajoute une offre pour commencer à suivre tes candidatures."
          }</p>
          <button type="button" class="btn btn--primary" data-action="${
            isFiltering() ? "reset-filters" : "add-offer"
          }">${isFiltering() ? "Tout effacer" : "Ajouter une offre"}</button>
        </div>
      `;
      return;
    }

    const groups = { near: [], mid: [], far: [] };
    jobs.forEach((job) => {
      if (groups[job.band]) groups[job.band].push(job);
    });

    const sections = ["near", "mid", "far"]
      .map((band) => {
        const meta = BANDS[band];
        const items = groups[band];
        if (!items.length && isFiltering()) return "";

        return `
          <section class="band band--${band}">
            <header class="band__head">
              <span class="band__time">${meta.label}</span>
              <span class="band__cities">${meta.cities}</span>
              <span class="band__count">${items.length} offre${
                items.length > 1 ? "s" : ""
              }</span>
            </header>
            <div class="band__body">
              ${items.length ? items.map(jobCard).join("") : bandEmpty(band)}
            </div>
          </section>
        `;
      })
      .filter(Boolean);

    list.innerHTML = sections.join("");
  }

  function bandEmpty(band) {
    const messages = {
      near: "Peu d’offres à 15–25 min. Pons et Saint-Jean-d’Angély bougent surtout par réseau.",
      mid: "Aucune offre ne correspond à ces filtres entre Saintes, Rochefort et Niort.",
      far: "Aucune offre ne correspond à ces filtres à La Rochelle."
    };
    return `
      <div class="band-empty">
        <strong>Rien sur cette portion</strong>
        ${messages[band]}
      </div>
    `;
  }

  function jobCard(job) {
    const app = state.applications[job.id];
    const stamp = app
      ? `<span class="stamp stamp--${esc(app.status)}">${esc(
          STATUSES[app.status]?.label || app.status
        )}</span>`
      : "";
    const url = safeUrl(job.url);
    const openControl =
      url === "#"
        ? `<button class="btn btn--ghost" type="button" disabled>Ouvrir</button>`
        : `<a class="btn btn--ghost" href="${esc(url)}" target="_blank" rel="noopener noreferrer" data-action="open-offer" data-job-id="${esc(
            job.id
          )}">Ouvrir</a>`;

    const deleteControl = job.isCustom
      ? `<button class="icon-btn" type="button" data-action="delete-custom-job" data-job-id="${esc(
          job.id
        )}" aria-label="Supprimer cette offre">
          <svg class="icon" aria-hidden="true"><use href="#i-trash"></use></svg>
        </button>`
      : "";

    return `
      <article class="job-card job-card--${esc(job.band)}" data-job-id="${esc(job.id)}">
        <div class="job-card__route" aria-hidden="true">
          <span class="job-card__pin"></span>
          <span class="job-card__num">${esc(job.commute)}</span>
          <span class="job-card__unit">min</span>
        </div>
        <div class="job-card__body">
          <div class="job-card__top">
            <div>
              <p class="job-card__company">${esc(job.company)}</p>
              <h3>${esc(job.title)}</h3>
            </div>
            ${stamp}
          </div>
          <p class="job-card__note">${esc(job.note)}</p>
          <dl class="facts">
            <div><dt>Contrat</dt><dd title="${esc(job.contract)}">${esc(
              job.contract
            )}</dd></div>
            <div><dt>Salaire</dt><dd title="${esc(job.salary)}">${esc(
              job.salary
            )}</dd></div>
            <div><dt>Télétravail</dt><dd title="${esc(job.remote)}">${esc(
              job.remote
            )}</dd></div>
          </dl>
          <ul class="tags" aria-label="Technologies">
            ${(job.stack || [])
              .slice(0, 5)
              .map((item) => `<li class="tag">${esc(item)}</li>`)
              .join("")}
          </ul>
          <div class="job-card__foot">
            <span class="job-card__source">${esc(job.source)}, ${esc(
              relativeDate(job.publishedAt)
            )}</span>
            <div class="job-card__actions">
              ${deleteControl}
              ${openControl}
              <button class="btn btn--primary" type="button" data-action="prepare" data-job-id="${esc(
                job.id
              )}">Préparer</button>
            </div>
          </div>
        </div>
      </article>
    `;
  }

  function renderApplications() {
    const entries = Object.entries(state.applications)
      .map(([id, app]) => ({ id, app, job: getJob(id) || app.job }))
      .filter((entry) => entry.job);

    const sent = entries.filter(({ app }) => app.status !== "a_preparer").length;
    const interviews = entries.filter(({ app }) =>
      ["entretien", "offre"].includes(app.status)
    ).length;
    const due = entries.filter(({ app }) => isFollowUpDue(app)).length;

    $("#register-stats").innerHTML = [
      ["Dossiers", entries.length],
      ["Envoyées", sent],
      ["Entretiens", interviews],
      ["Relances dues", due]
    ]
      .map(
        ([label, value]) => `
          <div class="register-stat">
            <span class="register-stat__num">${value}</span>
            <span class="register-stat__label">${label}</span>
          </div>
        `
      )
      .join("");

    if (!entries.length) {
      $("#applications-list").innerHTML = `
        <div class="empty">
          <div class="empty__mark" aria-hidden="true">
            <svg class="icon" style="width:22px;height:22px"><use href="#i-map"></use></svg>
          </div>
          <h2>Le registre est vide</h2>
          <p>Ouvre une offre et clique sur « Préparer » pour créer ton premier dossier. Tout est enregistré dans ce navigateur.</p>
          <button type="button" class="btn btn--primary" data-view="offers">Voir les offres</button>
        </div>
      `;
      return;
    }

    entries.sort(
      (a, b) =>
        (STATUSES[a.app.status]?.priority || 99) -
          (STATUSES[b.app.status]?.priority || 99) ||
        new Date(b.app.updatedAt || 0) - new Date(a.app.updatedAt || 0)
    );

    $("#applications-list").innerHTML = entries
      .map(({ id, app, job }) => applicationRow(id, app, job))
      .join("");
  }

  function applicationRow(id, app, job) {
    const due = isFollowUpDue(app);
    return `
      <article class="application-row application-row--${esc(app.status)}">
        <div>
          <h3 class="application-row__title">${esc(job.title)}</h3>
          <p class="application-row__meta">${esc(job.company)}, ${esc(
            job.location
          )}, ${esc(job.contract)}</p>
        </div>
        <div class="application-row__status">
          <span class="stamp stamp--${esc(app.status)}">${esc(
            STATUSES[app.status]?.label || app.status
          )}</span>
        </div>
        <div class="application-row__follow ${due ? "is-due" : ""}">
          <svg class="icon" aria-hidden="true"><use href="#i-calendar"></use></svg>
          <span>${esc(formatFollowUp(app.followUp))}</span>
        </div>
        <div class="application-row__actions">
          <button class="btn btn--ghost" type="button" data-action="open-dossier" data-job-id="${esc(
            id
          )}">Dossier</button>
          ${
            due
              ? `<button class="btn btn--primary" type="button" data-action="relance" data-job-id="${esc(
                  id
                )}">Relancer</button>`
              : ""
          }
          <button class="icon-btn" type="button" data-action="delete-app" data-job-id="${esc(
            id
          )}" aria-label="Supprimer le dossier">
            <svg class="icon" aria-hidden="true"><use href="#i-trash"></use></svg>
          </button>
        </div>
      </article>
    `;
  }

  /* ---------- Application drawer ---------- */

  function ensureApplication(job) {
    if (!state.applications[job.id]) {
      state.applications[job.id] = {
        job: clone(job),
        status: "a_preparer",
        letter: "",
        letterEdited: false,
        motivation: "",
        checklist: { cv: false, letter: false, link: false, sent: false },
        notes: "",
        followUp: "",
        createdAt: now(),
        updatedAt: now(),
        sentAt: ""
      };
      saveState();
    }
    return state.applications[job.id];
  }

  function openApplication(jobId) {
    const job = getJob(jobId);
    if (!job) return;
    const app = ensureApplication(job);
    currentJob = job;
    fillDrawer(job, app);
    openDialog($("#application-dialog"));
    renderStats();
    renderOffers();
    renderApplications();
  }

  function fillDrawer(job, app) {
    $("#app-dialog-title").textContent = job.title;
    $("#app-dialog-subtitle").textContent = `${job.company}, ${job.location} (${job.commute} min)`;

    $("#dossier-summary").innerHTML = `
      <div>
        <h3>${esc(job.title)}</h3>
        <p>${esc(job.company)}, ${esc(job.location)}</p>
        <div class="dossier-summary__facts">
          <span>${esc(job.commute)} min</span>
          <span>${esc(job.contract)}</span>
          <span>${esc(job.salary)}</span>
          <span>${esc(job.remote)}</span>
          <span>${esc(job.levelLabel)}</span>
        </div>
      </div>
      <span class="stamp stamp--${esc(app.status)}">${esc(
        STATUSES[app.status]?.label || app.status
      )}</span>
    `;

    syncProfileFields();
    $("#motivation-input").value = app.motivation || "";
    $("#letter-input").value =
      app.letterEdited && app.letter
        ? app.letter
        : buildLetter(job, app.motivation || "");

    $("#status-select").value = app.status;
    $("#followup-input").value = app.followUp || "";
    $("#notes-input").value = app.notes || "";

    $$("[data-check]").forEach((checkbox) => {
      checkbox.checked = Boolean(app.checklist?.[checkbox.dataset.check]);
    });

    const url = safeUrl(job.url);
    $("#btn-open-offer").disabled = url === "#";
    $("#btn-delete-app").hidden = false;
    updateCompletion();
  }

  function syncProfileFields() {
    const profile = state.profile;
    $("#profile-name").value = profile.name || "";
    $("#profile-email").value = profile.email || "";
    $("#profile-phone").value = profile.phone || "";
    $("#profile-portfolio").value = profile.portfolio || "";
    $("#profile-cv").value = profile.cv || "";
  }

  function buildLetter(job, motivation) {
    const profile = state.profile;
    const name = profile.name || "[ton nom]";
    const email = profile.email || "[ton email]";
    const phone = profile.phone || "[ton téléphone]";
    const portfolio = profile.portfolio ? `\n${profile.portfolio}` : "";
    const cv = profile.cv || "[lien vers ton CV]";
    const stack = (job.stack || []).slice(0, 4).join(", ") || "les technologies du poste";
    const hook =
      motivation ||
      `le projet décrit dans l’offre et la possibilité de progresser sur ${stack}`;

    return `Objet : Candidature — ${job.title} (${job.company})

Bonjour,

Je vous adresse ma candidature pour le poste de ${job.title} à ${job.location}. ${profile.pitch || DEFAULT_PITCH}

Ce qui m’intéresse chez ${job.company} : ${hook}.

Les technologies du poste (${stack}) correspondent à ce que je souhaite approfondir. Mon CV est disponible ici : ${cv}.

Je reste disponible pour un échange afin de vous présenter ma motivation.

Bien cordialement,
${name}
${phone}, ${email}${portfolio}`;
  }

  function updateLetterIfPristine() {
    const app = currentApp();
    if (!app || !currentJob || app.letterEdited) return;
    const generated = buildLetter(currentJob, $("#motivation-input").value);
    $("#letter-input").value = generated;
    app.letter = generated;
    scheduleSave();
  }

  function updateCompletion() {
    const app = currentApp();
    if (!app) return;
    const complete = ["cv", "letter", "link", "sent"].every(
      (key) => app.checklist?.[key]
    );
    $("#completion-badge").hidden = !complete;
  }

  function syncAppFromDrawer(app) {
    app.motivation = $("#motivation-input").value;
    app.letter = $("#letter-input").value;
    app.status = $("#status-select").value;
    app.followUp = $("#followup-input").value;
    app.notes = $("#notes-input").value;
    ["cv", "letter", "link", "sent"].forEach((key) => {
      app.checklist[key] = Boolean($(`[data-check="${key}"]`).checked);
    });
    app.updatedAt = now();
  }

  /* ---------- Dialogs ---------- */

  function openDialog(dialog) {
    lastFocused = document.activeElement;
    if (!dialog.open) dialog.showModal();
    document.body.classList.add("no-scroll");
  }

  function closeDialog(dialog) {
    if (dialog?.open) dialog.close();
  }

  function bindDialogBehavior() {
    $$("dialog").forEach((dialog) => {
      dialog.addEventListener("click", (event) => {
        if (event.target === dialog) closeDialog(dialog);
      });
      dialog.addEventListener("close", () => {
        document.body.classList.remove("no-scroll");
        if (dialog.id === "application-dialog") currentJob = null;
        if (lastFocused && typeof lastFocused.focus === "function") {
          lastFocused.focus();
        }
      });
    });
  }

  /* ---------- Toast ---------- */

  function toast(message) {
    const element = $("#toast");
    element.textContent = message;
    element.classList.add("is-visible");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      element.classList.remove("is-visible");
    }, 3400);
  }

  /* ---------- Actions ---------- */

  function setView(view, updateHash = true) {
    state.view = view;
    saveState();
    if (updateHash) {
      history.replaceState(
        null,
        "",
        view === "applications" ? "#candidatures" : "#offres"
      );
    }
    renderView();
    if (view === "applications") renderApplications();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function resetFilters() {
    state.filters = {
      ...clone(DEFAULT_STATE.filters),
      sort: state.filters.sort
    };
    saveState();
    renderFilters();
    renderOfferSummary();
    renderOffers();
  }

  function copyLetter() {
    const text = $("#letter-input").value;
    if (!text.trim()) {
      toast("La lettre est vide.");
      return;
    }

    const fallback = () => {
      const textarea = $("#letter-input");
      textarea.focus();
      textarea.select();
      try {
        document.execCommand("copy");
        toast("Lettre copiée.");
      } catch {
        toast("Impossible de copier automatiquement. Sélectionne le texte à la main.");
      }
    };

    if (navigator.clipboard?.writeText) {
      navigator.clipboard
        .writeText(text)
        .then(() => toast("Lettre copiée."))
        .catch(fallback);
    } else {
      fallback();
    }
  }

  function downloadLetter() {
    const app = currentApp();
    if (!app || !currentJob) return;
    const text = $("#letter-input").value;
    const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `lettre-${slug(currentJob.company)}-${slug(currentJob.title)}.txt`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    toast("Lettre téléchargée.");
  }

  function openOfferFromDrawer() {
    const app = currentApp();
    if (!app || !currentJob) return;
    const url = safeUrl(currentJob.url);
    if (url === "#") {
      toast("Aucun lien n’est renseigné pour cette offre.");
      return;
    }
    syncAppFromDrawer(app);
    app.checklist.link = true;
    $(`[data-check="link"]`).checked = true;
    saveState();
    window.open(url, "_blank", "noopener,noreferrer");
    updateCompletion();
    renderOffers();
    renderApplications();
    toast("Offre ouverte. La checklist a été mise à jour.");
  }

  function markSent() {
    const app = currentApp();
    if (!app) return;
    syncAppFromDrawer(app);
    app.status = "envoyee";
    app.sentAt = app.sentAt || toISODate();
    app.checklist.sent = true;
    app.followUp = app.followUp || addDays(7);
    app.updatedAt = now();
    saveState();
    fillDrawer(currentJob, app);
    renderAll();
    toast(`Candidature marquée envoyée. Relance prévue le ${formatFollowUp(app.followUp).replace("Relance le ", "")}.`);
  }

  function deleteApplication(jobId) {
    const app = state.applications[jobId];
    if (!app) return;
    const job = getJob(jobId);
    const label = job ? `« ${job.title} »` : "ce dossier";
    if (!window.confirm(`Supprimer ${label} du registre ?`)) return;
    delete state.applications[jobId];
    saveState();
    if (currentJob?.id === jobId) closeDialog($("#application-dialog"));
    renderAll();
    toast("Dossier supprimé.");
  }

  function deleteCustomJob(jobId) {
    const job = state.customJobs.find((item) => item.id === jobId);
    if (!job) return;
    const hasApp = Boolean(state.applications[jobId]);
    const message = hasApp
      ? `Supprimer l’offre « ${job.title} » et son dossier ?`
      : `Supprimer l’offre « ${job.title} » du carnet ?`;
    if (!window.confirm(message)) return;
    state.customJobs = state.customJobs.filter((item) => item.id !== jobId);
    if (hasApp) delete state.applications[jobId];
    saveState();
    renderAll();
    toast("Offre supprimée.");
  }

  function relance(jobId) {
    const app = state.applications[jobId];
    if (!app) return;
    app.status = "relance";
    app.followUp = addDays(7);
    app.updatedAt = now();
    saveState();
    renderAll();
    toast("Relance enregistrée. Prochaine relance dans 7 jours.");
  }

  function exportData() {
    const payload = { ...state, exportedAt: new Date().toISOString() };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: "application/json"
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `cap17-sauvegarde-${toISODate()}.json`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    toast("Sauvegarde exportée.");
  }

  function importData(file) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (!parsed || typeof parsed !== "object") throw new Error("format");
        if (!window.confirm("Remplacer les données actuelles par cette sauvegarde ?")) {
          return;
        }
        state = normalizeState(parsed);
        saveState();
        renderAll();
        closeDialog($("#settings-dialog"));
        toast("Sauvegarde importée.");
      } catch {
        toast("Ce fichier ne ressemble pas à une sauvegarde Cap 17.");
      }
    };
    reader.readAsText(file);
  }

  function resetAll() {
    if (
      !window.confirm(
        "Effacer toutes les offres ajoutées, les dossiers et le profil de ce navigateur ?"
      )
    ) {
      return;
    }
    localStorage.removeItem(STORAGE_KEY);
    state = clone(DEFAULT_STATE);
    saveState();
    renderAll();
    closeDialog($("#settings-dialog"));
    toast("Carnet réinitialisé.");
  }

  function openProfileDialog() {
    const form = $("#profile-form");
    form.elements.name.value = state.profile.name || "";
    form.elements.email.value = state.profile.email || "";
    form.elements.phone.value = state.profile.phone || "";
    form.elements.portfolio.value = state.profile.portfolio || "";
    form.elements.cv.value = state.profile.cv || "";
    form.elements.pitch.value = state.profile.pitch || DEFAULT_PITCH;
    openDialog($("#profile-dialog"));
  }

  function openAddDialog() {
    const form = $("#add-form");
    form.reset();
    form.elements.commute.value = "40";
    openDialog($("#add-dialog"));
  }

  /* ---------- Events ---------- */

  function bindEvents() {
    document.addEventListener("click", (event) => {
      const viewButton = event.target.closest("[data-view]");
      if (viewButton) {
        event.preventDefault();
        setView(viewButton.dataset.view);
        return;
      }

      const routeStop = event.target.closest("[data-band]");
      if (routeStop) {
        state.filters.band = routeStop.dataset.band;
        saveState();
        renderFilters();
        renderOfferSummary();
        renderOffers();
        return;
      }

      const chip = event.target.closest(".chip[data-value]");
      if (chip) {
        const group = chip.closest("[data-filter]");
        if (!group) return;
        state.filters[group.dataset.filter] = chip.dataset.value;
        saveState();
        renderFilters();
        renderOfferSummary();
        renderOffers();
        return;
      }

      const action = event.target.closest("[data-action]");
      if (!action) {
        const closeButton = event.target.closest("[data-close]");
        if (closeButton) closeDialog(closeButton.closest("dialog"));
        return;
      }

      const jobId = action.dataset.jobId;
      const name = action.dataset.action;

      if (name === "prepare" || name === "open-dossier") {
        openApplication(jobId);
        return;
      }
      if (name === "open-offer") {
        const app = state.applications[jobId];
        if (app) {
          app.checklist.link = true;
          app.updatedAt = now();
          saveState();
          renderOffers();
          renderApplications();
        }
        return;
      }
      if (name === "delete-custom-job") {
        deleteCustomJob(jobId);
        return;
      }
      if (name === "delete-app") {
        deleteApplication(jobId);
        return;
      }
      if (name === "relance") {
        relance(jobId);
        return;
      }
      if (name === "reset-filters") {
        resetFilters();
        return;
      }
      if (name === "add-offer") {
        openAddDialog();
        return;
      }
    });

    $("#btn-add").addEventListener("click", openAddDialog);
    $("#btn-profile").addEventListener("click", openProfileDialog);
    $("#btn-settings").addEventListener("click", () => openDialog($("#settings-dialog")));
    $("#btn-export").addEventListener("click", exportData);
    $("#btn-export-settings").addEventListener("click", exportData);
    $("#btn-reset").addEventListener("click", resetAll);
    $("#import-input").addEventListener("change", (event) => {
      importData(event.target.files?.[0]);
      event.target.value = "";
    });

    $("#reset-filters").addEventListener("click", resetFilters);

    $("#search-input").addEventListener("input", (event) => {
      state.filters.q = event.target.value;
      saveState();
      window.clearTimeout(searchTimer);
      searchTimer = window.setTimeout(() => {
        renderOfferSummary();
        renderOffers();
      }, 120);
    });

    $("#sort-select").addEventListener("change", (event) => {
      state.filters.sort = event.target.value;
      saveState();
      renderOffers();
    });

    /* Add offer */
    $("#add-form").addEventListener("submit", (event) => {
      event.preventDefault();
      const form = event.currentTarget;
      const data = new FormData(form);
      const commute = Number(data.get("commute")) || 40;
      const level = String(data.get("level") || "non_precise");
      const levelLabels = {
        junior: "Junior",
        confirme: "Confirmé",
        senior: "Senior",
        non_precise: "Non précisé"
      };
      const remote = String(data.get("remote") || "").trim();

      const job = {
        id: `custom-${Date.now().toString(36)}`,
        title: String(data.get("title") || "").trim(),
        company: String(data.get("company") || "").trim(),
        location: String(data.get("location") || "").trim(),
        commute,
        band: bandFor(commute),
        contract: String(data.get("contract") || "CDI"),
        salary: String(data.get("salary") || "Non communiqué").trim(),
        remote: remote || "Non précisé",
        remoteDays: parseRemoteDays(remote),
        level,
        levelLabel: levelLabels[level] || "Non précisé",
        stack: String(data.get("stack") || "")
          .split(",")
          .map((item) => item.trim())
          .filter(Boolean),
        publishedAt: toISODate(),
        source: String(data.get("source") || "Ajout manuel").trim(),
        url: String(data.get("url") || "").trim(),
        note: String(data.get("note") || "").trim() || "Ajoutée à la main.",
        isCustom: true
      };

      if (!job.title || !job.company || !job.location) return;
      state.customJobs.push(job);
      saveState();
      closeDialog($("#add-dialog"));
      renderAll();
      toast("Offre ajoutée au carnet.");
    });

    /* Profile dialog */
    $("#profile-form").addEventListener("submit", (event) => {
      event.preventDefault();
      const data = new FormData(event.currentTarget);
      state.profile = {
        name: String(data.get("name") || "").trim(),
        email: String(data.get("email") || "").trim(),
        phone: String(data.get("phone") || "").trim(),
        portfolio: String(data.get("portfolio") || "").trim(),
        cv: String(data.get("cv") || "").trim(),
        pitch: String(data.get("pitch") || "").trim() || DEFAULT_PITCH
      };
      saveState();
      renderProfileSummary();
      closeDialog($("#profile-dialog"));
      if (currentJob) {
        syncProfileFields();
        updateLetterIfPristine();
        const app = currentApp();
        if (app) fillDrawer(currentJob, app);
      }
      toast("Profil enregistré.");
    });

    /* Drawer: keep form from submitting/closing */
    $("#application-form").addEventListener("submit", (event) => {
      event.preventDefault();
    });

    /* Drawer: profile fields */
    [
      ["profile-name", "name"],
      ["profile-email", "email"],
      ["profile-phone", "phone"],
      ["profile-portfolio", "portfolio"],
      ["profile-cv", "cv"]
    ].forEach(([id, key]) => {
      $(`#${id}`).addEventListener("input", (event) => {
        state.profile[key] = event.target.value;
        scheduleSave();
        renderProfileSummary();
        updateLetterIfPristine();
      });
    });

    $("#motivation-input").addEventListener("input", () => {
      const app = currentApp();
      if (!app) return;
      app.motivation = $("#motivation-input").value;
      scheduleSave();
      updateLetterIfPristine();
    });

    $("#letter-input").addEventListener("input", () => {
      const app = currentApp();
      if (!app) return;
      app.letter = $("#letter-input").value;
      app.letterEdited = true;
      app.updatedAt = now();
      scheduleSave();
      updateCompletion();
    });

    $$("[data-check]").forEach((checkbox) => {
      checkbox.addEventListener("change", () => {
        const app = currentApp();
        if (!app) return;
        app.checklist[checkbox.dataset.check] = checkbox.checked;
        if (checkbox.dataset.check === "sent" && checkbox.checked) {
          app.status = app.status === "a_preparer" ? "envoyee" : app.status;
          app.sentAt = app.sentAt || toISODate();
          $("#status-select").value = app.status;
        }
        app.updatedAt = now();
        saveState();
        updateCompletion();
        renderStats();
        renderOffers();
        renderApplications();
      });
    });

    $("#status-select").addEventListener("change", (event) => {
      const app = currentApp();
      if (!app) return;
      app.status = event.target.value;
      if (
        ["envoyee", "relance", "entretien", "offre", "refus"].includes(app.status) &&
        !app.sentAt
      ) {
        app.sentAt = toISODate();
      }
      if (app.status === "relance" && !app.followUp) {
        app.followUp = addDays(7);
        $("#followup-input").value = app.followUp;
      }
      app.updatedAt = now();
      saveState();
      fillDrawer(currentJob, app);
      renderStats();
      renderOffers();
      renderApplications();
    });

    $("#followup-input").addEventListener("change", () => {
      const app = currentApp();
      if (!app) return;
      app.followUp = $("#followup-input").value;
      app.updatedAt = now();
      saveState();
      renderStats();
      renderApplications();
    });

    $("#notes-input").addEventListener("input", () => {
      const app = currentApp();
      if (!app) return;
      app.notes = $("#notes-input").value;
      app.updatedAt = now();
      scheduleSave();
    });

    $("#btn-regen-letter").addEventListener("click", () => {
      const app = currentApp();
      if (!app || !currentJob) return;
      app.letterEdited = false;
      app.letter = buildLetter(currentJob, $("#motivation-input").value);
      $("#letter-input").value = app.letter;
      app.updatedAt = now();
      saveState();
      toast("Lettre régénérée à partir du profil.");
    });

    $("#btn-copy-letter").addEventListener("click", copyLetter);
    $("#btn-download-letter").addEventListener("click", downloadLetter);
    $("#btn-open-offer").addEventListener("click", openOfferFromDrawer);
    $("#btn-mark-sent").addEventListener("click", markSent);
    $("#btn-delete-app").addEventListener("click", () => {
      if (currentJob) deleteApplication(currentJob.id);
    });

    /* Keyboard shortcut: Escape is native; modal backdrop handling in bindDialogBehavior */
    window.addEventListener("hashchange", () => {
      const view = location.hash === "#candidatures" ? "applications" : "offers";
      if (state.view !== view) {
        state.view = view;
        saveState();
        renderView();
        if (view === "applications") renderApplications();
      }
    });
  }

  function parseRemoteDays(value) {
    const text = String(value || "").toLowerCase();
    if (!text.trim()) return null;
    if (/aucun|0\s*j|présentiel|presentiel|sur site|100\s*%?\s*site/.test(text)) {
      return 0;
    }
    const match = text.match(/(\d+)\s*j/);
    return match ? Number(match[1]) : null;
  }

  /* ---------- Boot ---------- */

  function init() {
    if (location.hash === "#candidatures") state.view = "applications";
    if (location.hash === "#offres") state.view = "offers";
    if (!state.profile.pitch) state.profile.pitch = DEFAULT_PITCH;
    bindDialogBehavior();
    bindEvents();
    renderAll();
  }

  init();
})();
