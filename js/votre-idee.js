(() => {
  const form = document.querySelector("#idea-form");
  if (!form) return;

  const STORAGE_KEY = "indxone:votre-idee:draft:v1";
  const steps = [...form.querySelectorAll("[data-step]")];
  const progressBar = document.querySelector("#idea-progress-bar");
  const progressLabel = document.querySelector("#idea-progress-label");
  const status = document.querySelector("#idea-form-status");
  const projectTypeInput = form.querySelector('[data-serialized="project-type"]');
  const projectTypeChoices = [...form.querySelectorAll('input[name="project-type-choice"]')];
  const submitButton = form.querySelector('button[type="submit"]');
  const offerIntent = form.elements["offer-intent"];
  const allowedOffers = ["autre", "cadrage_si", "diagnostic_si", "collectivites"];
  const projectTypeMap = {
    "piloter un projet SI": "pilotage",
    "structurer un besoin": "besoin",
    "créer une solution numérique": "solution",
    "automatiser un processus": "processus",
    "créer un site": "site",
    "créer une application": "application",
    "présenter une activité": "activite",
    "créer un site événementiel": "mariage",
    "préciser une idée": "idee_floue",
  };
  // Closed list of ?type= values. "collectivite" is a historical alias, kept as is.
  const queryTypeMap = {
    pilotage: "piloter un projet SI",
    besoin: "structurer un besoin",
    solution: "créer une solution numérique",
    processus: "automatiser un processus",
    collectivite: "créer une solution numérique",
    site: "créer un site",
    application: "créer une application",
    activite: "présenter une activité",
    mariage: "créer un site événementiel",
    idee_floue: "préciser une idée",
  };
  const COLLECTIVITE_GOAL = "Un site officiel clair pour notre collectivité.";
  const moreButton = form.querySelector(".idea-more");
  const moreGrid = form.querySelector("#idea-more-choices");
  const contextNote = form.querySelector("#idea-context-note");
  const goalLabel = form.querySelector("[data-goal-label]");
  const branch = {
    title: form.querySelector("[data-branch-title]"),
    oneLabel: form.querySelector("[data-branch-one-label]"),
  };

  const branchCopy = {
    "piloter un projet SI": {
      title: "Votre projet",
      goal: "Que souhaitez-vous faire avancer ?",
      one: "Où en est-il aujourd’hui ?",
    },
    "structurer un besoin": {
      title: "Votre besoin",
      goal: "Que souhaitez-vous clarifier ?",
      one: "Qu’est-ce qui pose problème aujourd’hui ?",
    },
    "créer une solution numérique": {
      title: "Votre solution",
      goal: "Que souhaitez-vous créer ?",
      one: "À qui sera-t-elle utile ?",
    },
    "automatiser un processus": {
      title: "Votre tâche",
      goal: "Quelle tâche voulez-vous alléger ?",
      one: "Quels outils utilisez-vous aujourd’hui ?",
    },
    "créer un site": { title: "Votre site", goal: "Quel site souhaitez-vous ?", one: "À qui s’adresse-t-il ?" },
    "créer une application": {
      title: "Votre outil",
      goal: "Quel outil imaginez-vous ?",
      one: "Qui l’utilisera au quotidien ?",
    },
    "présenter une activité": {
      title: "Votre activité",
      goal: "Quelle activité souhaitez-vous présenter ?",
      one: "Qui sont vos clients ou vos publics ?",
    },
    "créer un site événementiel": {
      title: "Votre événement",
      goal: "Quel événement ou projet souhaitez-vous présenter ?",
      one: "Qui doit pouvoir y accéder ?",
    },
    "préciser une idée": {
      title: "Votre idée",
      goal: "Quelle est votre idée, même imparfaite ?",
      one: "Qu’est-ce qui vous bloque pour avancer ?",
    },
  };

  const reviewIndex = steps.length - 1;
  const contactIndex = reviewIndex - 1;
  let currentStep = 0;
  let startedAt = new Date().toISOString();
  let submissionId = createSubmissionId();
  let submitting = false;
  const track = (name, props, callback) => (window.indxTrack ? window.indxTrack(name, props, callback) : false);
  const selectedType = () => projectTypeMap[projectTypeChoices.find((choice) => choice.checked)?.value || ""];
  let started = false;
  // Dernier envoi tracé pour l'identifiant courant : { fp, outcome }.
  //   outcome "failed"  : échec CONFIRMÉ par le serveur (aucune livraison possible) ;
  //   outcome "unknown" : résultat ambigu (réseau, délai, 409, 5xx autre) : l'identifiant ne change jamais.
  let attempt = null;
  // true while the draft only holds values seeded from a link (no user edit yet).
  let seeded = false;

  function saveDraft() {
    const data = Object.fromEntries(new FormData(form).entries());
    data["project-type-choice"] = projectTypeChoices.find((choice) => choice.checked)?.value || "";
    data.started_at = startedAt;
    data.submission_id = submissionId;
    data.url_seeded = seeded;
    if (attempt) {
      data.attempt_fp = attempt.fp;
      data.attempt_outcome = attempt.outcome;
    }
    // Never persist a trap value or a previous consent decision.
    delete data.company_name;
    delete data.consent;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {}
  }

  function restoreDraft() {
    let data;
    try {
      data = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
    } catch {
      data = null;
    }
    if (!data || typeof data !== "object" || Array.isArray(data)) return;
    if (
      typeof data.started_at === "string" &&
      Number.isFinite(Date.parse(data.started_at)) &&
      Date.parse(data.started_at) <= Date.now()
    )
      startedAt = data.started_at;
    if (
      typeof data.submission_id === "string" &&
      /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(data.submission_id)
    )
      submissionId = data.submission_id;
    else data.attempt_fp = undefined;

    if (
      typeof data.attempt_fp === "string" &&
      /^[0-9a-f]{1,32}$/.test(data.attempt_fp) &&
      (data.attempt_outcome === "failed" || data.attempt_outcome === "unknown")
    )
      attempt = { fp: data.attempt_fp, outcome: data.attempt_outcome };
    seeded = data.url_seeded === true;
    projectTypeChoices.forEach((choice) => {
      choice.checked = choice.value === data["project-type-choice"];
    });
    [...form.elements].forEach((element) => {
      if (
        !element.name ||
        element.name === "form-name" ||
        element.name === "bot-field" ||
        element.name === "company_name" ||
        element.name === "consent"
      )
        return;
      if (element.type === "checkbox") element.checked = data[element.name] === "on";
      else if (element.type === "radio") return;
      else if (data[element.name] !== undefined) element.value = data[element.name];
    });
    syncBranch();
  }

  function readLink() {
    const params = new URLSearchParams(window.location.search);
    const type = params.get("type") || "";
    const offer = params.get("offre") || "";
    const choice = Object.hasOwn(queryTypeMap, type) ? queryTypeMap[type] : "";
    let offerValue = "";
    if (allowedOffers.includes(offer)) offerValue = offer;
    else if (type === "collectivite") offerValue = "collectivites";
    return { type, choice, offerValue };
  }

  const selectedValue = () => projectTypeChoices.find((choice) => choice.checked)?.value || "";

  function hasUserContent() {
    return (
      Boolean(selectedValue()) ||
      offerIntent.value !== "autre" ||
      [
        "goal",
        "branch-one",
        "organization_name",
        "contact_role",
        "name",
        "firstname",
        "email",
        "phone",
        "start",
        "support",
      ].some((name) => form.elements[name].value.trim())
    );
  }

  // Link values never overwrite a user draft silently: on conflict the draft is kept
  // and the visitor chooses explicitly. A draft holding only link values is replaced.
  function applyLink(link, force) {
    if (!link.choice && !link.offerValue) return;
    const current = selectedValue();
    const conflict =
      (link.choice && current && current !== link.choice) ||
      (link.offerValue && offerIntent.value !== "autre" && offerIntent.value !== link.offerValue);
    if (conflict && hasUserContent() && !seeded && !force) {
      const target = projectTypeChoices.find((choice) => choice.value === link.choice);
      const label =
        target?.closest("label")?.querySelector("strong")?.textContent ||
        [...offerIntent.options].find((option) => option.value === link.offerValue)?.textContent ||
        "";
      contextNote.querySelector("[data-context-text]").textContent =
        "Votre brouillon est conservé. Le lien proposait : " + label + ".";
      const apply = contextNote.querySelector("[data-context-apply]");
      apply.textContent = "Utiliser ce choix";
      apply.onclick = () => applyLink(link, true);
      contextNote.hidden = false;
      return;
    }
    const wasEmpty = !hasUserContent() || seeded;
    if (seeded) {
      // Values left by a previous link are not user choices: start from defaults.
      offerIntent.value = "autre";
      if (form.elements.goal.value === COLLECTIVITE_GOAL) {
        form.elements.goal.value = "";
        form.elements.audience.value = "";
      }
    }
    const target = projectTypeChoices.find((choice) => choice.value === link.choice);
    if (target) target.checked = true;
    if (link.offerValue) offerIntent.value = link.offerValue;
    if (link.type === "collectivite" && !form.elements.goal.value.trim() && !form.elements.audience.value.trim()) {
      form.elements.goal.value = COLLECTIVITE_GOAL;
      form.elements.audience.value = "Habitants, élus et services municipaux";
    }
    if (wasEmpty) seeded = true;
    contextNote.hidden = true;
    syncBranch();
    saveDraft();
  }

  function setMore(open) {
    moreGrid.hidden = !open;
    moreButton.setAttribute("aria-expanded", String(open));
    moreButton.textContent = open ? "Masquer les autres situations" : "Mon besoin est autre chose";
  }

  function createSubmissionId() {
    if (window.crypto?.randomUUID) return window.crypto.randomUUID();
    const bytes = window.crypto.getRandomValues(new Uint8Array(16));
    bytes[6] = (bytes[6] & 0x0f) | 0x40;
    bytes[8] = (bytes[8] & 0x3f) | 0x80;
    const hex = [...bytes].map((value) => value.toString(16).padStart(2, "0")).join("");
    return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
  }

  // Empreinte du contenu envoyé (hors horodatages et identifiant), miroir de l'identité côté serveur.
  // Non cryptographique : une collision ne peut que conserver l'identifiant (comportement sûr).
  function fingerprint(body) {
    const identity = JSON.stringify({
      ...body,
      submission_id: undefined,
      created_at: undefined,
      started_at: undefined,
      consent: { accepted: body.consent.accepted },
    });
    let h1 = 0xdeadbeef;
    let h2 = 0x41c6ce57;
    for (let i = 0; i < identity.length; i++) {
      const code = identity.charCodeAt(i);
      h1 = Math.imul(h1 ^ code, 2654435761);
      h2 = Math.imul(h2 ^ code, 1597334677);
    }
    h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
    h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
    return (h2 >>> 0).toString(16).padStart(8, "0") + (h1 >>> 0).toString(16).padStart(8, "0");
  }

  // Message exact renvoyé par le serveur lorsque Netlify Forms a refusé l'envoi (état serveur "failed").
  // Toute autre réponse d'échec reste considérée comme ambiguë : l'identifiant n'est alors jamais régénéré.
  const CONFIRMED_FAILURE = "Erreur de transmission. Réessayez.";
  const REJECTED_BEFORE_DELIVERY = [400, 403, 413, 415];
  function classify(response, result) {
    if (result.simulated) return "simulated";
    if (response.ok && result.ok && !result.fallback) return "sent";
    if (response.status === 502 && result.error === CONFIRMED_FAILURE) return "failed";
    if (REJECTED_BEFORE_DELIVERY.includes(response.status)) return "rejected";
    return "unknown";
  }

  function buildPayload() {
    const selected = projectTypeChoices.find((choice) => choice.checked)?.value || "";
    const now = new Date().toISOString();
    return {
      form_version: "1.0.0",
      submission_id: submissionId,
      project_type: projectTypeMap[selected],
      offer_intent: offerIntent.value,
      created_at: now,
      started_at: startedAt,
      company_name: form.elements.company_name.value,
      organization_name: form.elements.organization_name.value,
      contact_role: form.elements.contact_role.value,
      contact: {
        nom: form.elements.name.value,
        prenom: form.elements.firstname.value,
        email: form.elements.email.value,
        phone: form.elements.phone.value,
      },
      consent: { accepted: form.elements.consent.checked, accepted_at: now },
      responses: {
        trunk: {
          goal: form.elements.goal.value,
          audience: form.elements.audience.value,
          style: form.elements.style.value,
          examples: form.elements.examples.value,
          start: form.elements.start.value,
          budget: form.elements.budget.value,
          support: form.elements.support.value,
        },
        conditional: {
          branch_one: form.elements["branch-one"].value,
          branch_two: form.elements["branch-two"].value,
        },
      },
      meta: {
        origin: window.location.href,
        referrer: document.referrer,
        language: document.documentElement.lang || "fr",
      },
    };
  }

  function syncBranch() {
    const selected = projectTypeChoices.find((choice) => choice.checked)?.value || "";
    projectTypeInput.value = selected;
    const copy = branchCopy[selected] || branchCopy["structurer un besoin"];
    branch.title.textContent = copy.title;
    branch.oneLabel.textContent = copy.one + " (facultatif)";
    goalLabel.textContent = copy.goal + " *";
    if (moreGrid.contains(projectTypeChoices.find((choice) => choice.checked) || null)) setMore(true);
  }

  function showError(message, focusElement) {
    status.textContent = message;
    if (focusElement) focusElement.focus({ preventScroll: false });
  }

  function clearError() {
    status.textContent = "";
    form.querySelectorAll("[data-error]").forEach((element) => {
      element.textContent = "";
    });
  }

  function validateStep(stepIndex) {
    const step = steps[stepIndex];
    if (stepIndex === 0 && !projectTypeChoices.some((choice) => choice.checked)) {
      showError("Choisissez un type de projet pour continuer.");
      return false;
    }
    const fields = [...step.querySelectorAll("input, textarea, select")].filter(
      (field) => !field.disabled && field.type !== "hidden"
    );
    const invalid = fields.find((field) => !field.checkValidity());
    if (invalid) {
      invalid.reportValidity();
      showError("Vérifiez la réponse indiquée avant de continuer.", invalid);
      return false;
    }
    return true;
  }

  function renderSummary() {
    const summary = document.querySelector("#idea-summary");
    const checked = projectTypeChoices.find((choice) => choice.checked);
    const labels = [
      ["Votre besoin", checked?.closest("label")?.querySelector("strong")?.textContent || ""],
      ["Prestation", offerIntent.selectedOptions[0]?.textContent || ""],
      ["Votre projet", form.elements.goal.value],
      ["Contexte", form.elements["branch-one"].value],
      ["Échéance", form.elements.start.value],
      ["Organisation", form.elements.organization_name.value],
      ["Fonction", form.elements.contact_role.selectedOptions[0]?.textContent || ""],
      ["Accompagnement", form.elements.support.selectedOptions[0]?.textContent],
      [
        "Contact",
        [form.elements.firstname.value, form.elements.name.value, form.elements.email.value]
          .filter(Boolean)
          .join(" · "),
      ],
    ].filter(([label, value]) => value || ["Votre besoin", "Votre projet", "Contact"].includes(label));
    summary.replaceChildren();
    labels.forEach(([label, value]) => {
      const wrapper = document.createElement("div");
      const term = document.createElement("dt");
      const description = document.createElement("dd");
      term.textContent = label;
      description.textContent = value || "Non renseigné";
      wrapper.append(term, description);
      summary.append(wrapper);
    });
  }

  function updateProgress() {
    const total = contactIndex + 1;
    const visibleIndex = Math.min(currentStep, contactIndex);
    progressBar.style.width = (Math.max(1, visibleIndex + 1) / total) * 100 + "%";
    progressLabel.textContent =
      currentStep === reviewIndex ? "Récapitulatif" : "Étape " + (visibleIndex + 1) + " sur " + total;
  }

  function showStep(nextStep, moveFocus = true) {
    currentStep = nextStep;
    steps.forEach((step) => {
      step.hidden = Number(step.dataset.step) !== currentStep;
    });
    const review = steps[reviewIndex];
    if (review) review.hidden = currentStep !== reviewIndex;
    updateProgress();
    clearError();
    if (!moveFocus) return;
    window.scrollTo({ top: 0, behavior: "smooth" });
    const heading = (currentStep === reviewIndex ? review : steps[currentStep]).querySelector("legend, h2");
    heading?.focus?.({ preventScroll: true });
  }

  moreButton.addEventListener("click", () => setMore(moreGrid.hidden));
  projectTypeChoices.forEach((choice) =>
    choice.addEventListener("change", () => {
      contextNote.hidden = true;
      syncBranch();
    })
  );
  const onUserEdit = () => {
    seeded = false;
    saveDraft();
  };
  form.addEventListener("input", onUserEdit);
  form.addEventListener("change", onUserEdit);

  form.querySelectorAll(".idea-next").forEach((button) => {
    button.addEventListener("click", () => {
      if (!validateStep(currentStep)) return;
      syncBranch();
      if (currentStep === 0 && !started) {
        started = true;
        track("Parcours Demarre", { type: selectedType() });
      }
      if (currentStep === contactIndex) {
        renderSummary();
        track("Recapitulatif Atteint", { type: selectedType() });
      }
      showStep(Math.min(reviewIndex, currentStep + 1));
    });
  });

  form.querySelectorAll(".idea-back").forEach((button) => {
    button.addEventListener("click", () => showStep(Math.max(0, currentStep - 1)));
  });

  form.addEventListener("submit", async (event) => {
    if (currentStep !== reviewIndex) {
      event.preventDefault();
      return;
    }
    if (!validateStep(contactIndex)) {
      event.preventDefault();
      showStep(contactIndex);
      return;
    }
    event.preventDefault();
    if (submitting) return;
    submitting = true;
    saveDraft();
    clearError();
    submitButton.disabled = true;
    submitButton.textContent = "Envoi en cours…";
    status.textContent = "Votre demande est en cours d’envoi…";
    let sentFp = "";
    let sending = false;
    let classified = false;
    try {
      const body = buildPayload();
      sentFp = fingerprint(body);
      // Nouvel identifiant uniquement si le dernier envoi de cet identifiant a échoué de façon CONFIRMÉE
      // et que le contenu a changé. Jamais après un résultat ambigu ni un simple 409.
      if (attempt && attempt.outcome === "failed" && attempt.fp !== sentFp) {
        submissionId = createSubmissionId();
        body.submission_id = submissionId;
        attempt = null;
        saveDraft();
      }
      const payloadType = body.project_type;
      sending = true;
      const response = await fetch("/api/submit-idee", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(body),
      });
      const result = await response.json().catch(() => ({}));
      const outcome = classify(response, result);
      classified = true;
      if (outcome === "simulated") {
        showError(result.message || "Mode Preview : demande validée, aucun envoi effectué.");
        return;
      }
      if (outcome === "failed" || outcome === "unknown") {
        attempt = { fp: sentFp, outcome };
        saveDraft();
      }
      if (outcome !== "sent") {
        let message = result.error || "La demande n’a pas pu être envoyée. Vérifiez votre connexion puis réessayez.";
        if (response.status === 409 && /autre demande/.test(message))
          message += " Contactez contact@indxone.com avant un nouvel envoi.";
        throw new Error(message);
      }
      try {
        localStorage.removeItem(STORAGE_KEY);
      } catch {}
      // Conversion : uniquement après confirmation réelle (jamais en simulation).
      let moved = false;
      const go = () => {
        if (moved) return;
        moved = true;
        window.location.assign("/merci/");
      };
      if (track("Demande Envoyee", { type: payloadType }, go)) setTimeout(go, 800);
      else go();
    } catch (error) {
      // Échec réseau après l'envoi de la requête : résultat ambigu, l'identifiant est conservé.
      if (sending && sentFp && !classified) {
        attempt = { fp: sentFp, outcome: "unknown" };
        saveDraft();
      }
      showError(error.message || "Connexion interrompue. Réessayez sans modifier votre demande.");
    } finally {
      submitting = false;
      submitButton.disabled = false;
      submitButton.textContent = "Envoyer ma demande";
    }
  });

  restoreDraft();
  saveDraft();
  applyLink(readLink(), false);
  syncBranch();
  showStep(0, false);
})();
