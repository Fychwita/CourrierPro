// Liste centralisée des départements
export const DEPARTEMENTS = [
  "Direction Général de l'Economie Bleu",
  "Secrétaire Générale",
  "Direction Général des Ressources Humaines",
  "Direction des Affaires Administratives et Financières",
  "Direction des Affaires Juridiques et Contentieux",
  "Direction de la Communication et du Système Informatique"
];

export const DEPARTEMENT_ABBR = {
  "Direction Général de l'Economie Bleu": "DGEB",
  "Secrétaire Générale": "SG",
  "Direction Général des Ressources Humaines": "DRH",
  "Direction des Affaires Administratives et Financières": "DAAF",
  "Direction des Affaires Juridiques et Contentieux": "DAJC",
  "Direction de la Communication et du Système Informatique": "DCSI"
};

export function abbreviateDepartement(name) {
  return DEPARTEMENT_ABBR[name] || name;
}


