/* ════════════════════════════════════════════════════════════════════
   PROGRAMME DU KOTOPO — le seul fichier à modifier chaque mois

   Ce fichier se trouve à côté de index.html sur l’hébergement.
   On peut le modifier directement avec n’importe quel éditeur de texte :
   le site se met à jour tout seul, sans rien reconstruire.

   Règles simples :
   • le texte va toujours entre guillemets "comme ceci" ;
   • chaque ligne d’une liste se termine par une virgule ;
   • ce qui suit // est un commentaire, le site l’ignore.
   ════════════════════════════════════════════════════════════════════ */

window.KTP_PROGRAMME = {

  /* ── 1. Programmes PDF ──────────────────────────────────────────────
     Un mois par ligne : ["AAAA-MM", "lien vers le PDF"],
     Les mois passés disparaissent tout seuls du site : inutile de les
     effacer (le site garde au moins le dernier). Le nom du mois est
     traduit automatiquement dans chaque langue.                        */
  pdf: [
    ["2026-11", "http://kotopo.net/documents/2026-11_KoToPo_programme_NOVEMBRE.pdf"],
    ["2026-12", "http://kotopo.net/documents/2026-12_KoToPo_programme_DECEMBRE.pdf"],
    // ["2027-01", "http://kotopo.net/documents/2027-01_KoToPo_programme_JANVIER.pdf"],
  ],

  /* ── 2. Soirs sans rencontres (fermeture, jour férié…) ─────────────
     Une date par ligne, au format "AAAA-MM-JJ".
     Le bandeau « Ce soir au KoToPo » de l’accueil sautera ces jours-là. */
  fermetures: [
    // "2026-12-24",
    // "2026-12-31",
  ],

  /* ── 3. Rencontres linguistiques régulières ─────────────────────────
     langue  : code de la langue (en, es, ar, ko, eo, ja, it, ru, zh, de,
               pt, ro, fa, uk, nl, ca, id, lsf, sc…). Pour une langue qui
               n’est pas dans cette liste, ajoutez  nom: "Swahili"
     bonjour : la salutation affichée en grand
     quand   : "chaque semaine"  (à 19h)
               "1er"  "2e"  "3e"  "dernier"  "1er et 3e"  "2e et 4e"
               (= le combientième lundi, mardi… du mois, à 20h)          */
  lundi: [
    { langue: "en", bonjour: "What’s up?", quand: "chaque semaine" },
    { langue: "ca", bonjour: "Com anem?", quand: "1er" },
    { langue: "nl", bonjour: "Hoe gaat het?", quand: "dernier" },
  ],
  mardi: [
    { langue: "es", bonjour: "¿Qué tal?", quand: "chaque semaine" },
    { langue: "ko", bonjour: "Djal djinayio?", quand: "1er et 3e" },
    { langue: "ar", bonjour: "Kayfa haalok?", quand: "1er et 3e" },
    { langue: "uk", bonjour: "Як справи?", quand: "2e" },
    { langue: "sc", bonjour: "Hvernig erð þú? Hur mår du?", quand: "2e" },
    { langue: "eo", bonjour: "Kiel vi?", quand: "dernier" },
  ],
  mercredi: [
    { langue: "ja", bonjour: "Genki desuka?", quand: "chaque semaine" },
    { langue: "id", bonjour: "Apa kabar?", quand: "2e et 4e" },
  ],
  jeudi: [
    { langue: "it", bonjour: "Come stai?", quand: "chaque semaine" },
    { langue: "ru", bonjour: "Kak dila?", quand: "1er et 3e" },
    { langue: "zh", bonjour: "Nĭ hăo ma?", quand: "1er et 3e" },
    { langue: "fa", bonjour: "فارسی", quand: "3e" },
    { langue: "lsf", bonjour: "Fais-moi signes !", quand: "3e" },
    { langue: "de", bonjour: "Wie geht’s?", quand: "2e et 4e" },
    { langue: "pt", bonjour: "Como vai você?", quand: "2e et 4e" },
    { langue: "ro", bonjour: "Ce faci?", quand: "dernier" },
  ],
};
