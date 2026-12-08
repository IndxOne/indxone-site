// Mesure d'audience : événements Plausible personnalisés, sans donnée personnelle.
// Voir docs/site-02/SITE-02F-analytics-events.md.
(function () {
  var HOSTS = ["indxone.com", "www.indxone.com"];
  var TYPES = ["pilotage", "besoin", "solution", "processus", "mariage", "site", "application", "activite", "idee_floue", "collectivite"];
  var OFFERS = ["autre", "cadrage_si", "diagnostic_si", "collectivites"];
  // Liste fermée : nom d'événement -> propriétés autorisées.
  var EVENTS = {
    "CTA Contact": ["page", "type", "offre"],
    "Parcours Demarre": ["type"],
    "Recapitulatif Atteint": ["type"],
    "Demande Envoyee": ["type"],
  };
  var CHECK = {
    page: function (v) {
      return /^\/[a-z0-9\-\/]*$/.test(v) && v.length <= 60 ? v : "autre";
    },
    type: function (v) {
      return TYPES.indexOf(v) > -1 ? v : "";
    },
    offre: function (v) {
      return OFFERS.indexOf(v) > -1 ? v : "";
    },
  };

  // Retourne true si l'événement a été transmis à Plausible. Jamais d'erreur levée.
  function track(name, props, callback) {
    var allowed = EVENTS[name];
    if (!allowed || HOSTS.indexOf(window.location.hostname) < 0 || typeof window.plausible !== "function") return false;
    var clean = {};
    allowed.forEach(function (key) {
      var value = CHECK[key](String((props && props[key]) || ""));
      if (value) clean[key] = value;
    });
    try {
      window.plausible(name, { props: clean, callback: callback });
      return true;
    } catch (error) {
      return false;
    }
  }
  window.indxTrack = track;

  // Intention : clic sur un lien vers le parcours de contact.
  document.addEventListener("click", function (event) {
    var link = event.target && event.target.closest && event.target.closest("a[href]");
    if (!link) return;
    var url;
    try {
      url = new URL(link.getAttribute("href"), window.location.href);
    } catch (error) {
      return;
    }
    if (url.origin !== window.location.origin || url.pathname !== "/votre-idee/") return;
    track("CTA Contact", {
      page: window.location.pathname,
      type: url.searchParams.get("type"),
      offre: url.searchParams.get("offre"),
    });
  });
})();
