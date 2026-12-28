/** Catalogue. Un prix absent (null) s'affiche « Prix sur demande ». Source de chaque information : docs/A-CONFIRMER.md. */
export type Usage = 'petit-espace' | 'longues-journees' | 'jouer' | 'recevoir';
export interface Coloris { id: string; nom: string; teinte: string; photo: string }
export interface Chaise {
  id: string; nom: string; court: string; prix: number | null; avant?: number; usages: Usage[]; appuiTete: boolean;
  accroche: string; points: string[]; mesures: [string, string][]; coloris: Coloris[]; photos: { src: string; alt: string; pos?: string }[]; vue3d?: boolean;
}
export const USAGES: Record<Usage, string> = {
  'petit-espace': 'Petit espace', 'longues-journees': 'Longues journées', jouer: 'Jouer', recevoir: 'Bureau de direction',
};
export const CHAISES: Chaise[] = [
  {
    id: 'accoudoirs-rabattables', nom: 'Chaise à accoudoirs rabattables', court: 'Rabattable', prix: 299, usages: ['petit-espace', 'longues-journees'], appuiTete: false, vue3d: true,
    accroche: 'Relevez les accoudoirs et approchez-vous au maximum du bureau, même dans une petite chambre.',
    points: ['Accoudoirs qui se relèvent vers l’arrière', 'Dossier en maille qui soutient le dos', 'Assise en tissu rembourrée', 'Hauteur réglable, cinq roulettes'],
    mesures: [], coloris: [
      { id: 'noir', nom: 'Noir', teinte: '#1b1c1f', photo: 'flip-noir-reel' }, { id: 'gris', nom: 'Gris', teinte: '#6b7384', photo: 'flip-gris-reel' }, { id: 'turquoise', nom: 'Turquoise', teinte: '#5fb2c6', photo: 'flip-trio' }],
    photos: [{ src: 'flip-trio', alt: 'Les trois coloris de la chaise à accoudoirs rabattables : noir, gris et turquoise', pos: '12% 50%' }, { src: 'flip-noir-reel', alt: 'Chaise à accoudoirs rabattables noire, coque blanche' }, { src: 'flip-gris-reel', alt: 'Chaise à accoudoirs rabattables grise, coque blanche' }, { src: 'flip-noir-reel2', alt: 'Assise et dossier en maille de la chaise noire' }],
  },
  {
    id: 'gaming', nom: 'Chaise gaming noir et rouge', court: 'Gaming', prix: 614, usages: ['jouer', 'longues-journees'], appuiTete: true,
    accroche: 'Un dossier haut, un coussin pour la nuque, un autre pour les reins.',
    points: ['Dossier haut enveloppant', 'Coussin de nuque et coussin lombaire', 'Surpiqûres et liseré rouges', 'Piètement rouge, cinq roulettes'],
    mesures: [], coloris: [{ id: 'noir-rouge', nom: 'Noir et rouge', teinte: '#c8102e', photo: 'gaming-allee2' }],
    photos: [{ src: 'gaming-allee2', alt: 'Chaise gaming noire à liseré rouge, vue de trois quarts' }, { src: 'gaming-reel', alt: 'Chaise gaming avec coussin de nuque et coussin lombaire' }, { src: 'gaming-allee', alt: 'Chaise gaming vue de face' }],
  },
  {
    id: 'monaco', nom: 'Chaise de direction MONACO', court: 'MONACO', prix: 429, avant: 550, usages: ['recevoir'], appuiTete: false,
    accroche: 'Un dossier haut à surpiqûres horizontales et une base chromée, pour un bureau qui reçoit.',
    points: ['Dossier haut surpiqué', 'Accoudoirs rembourrés', 'Hauteur réglable et système d’inclinaison', 'Base chromée, roulettes pivotantes à 360°'],
    mesures: [], coloris: [{ id: 'noir', nom: 'Noir', teinte: '#1b1c1f', photo: 'monaco-seule' }],
    photos: [{ src: 'monaco-seule', alt: 'Chaise de direction MONACO noire à base chromée', pos: '50% 50%' }],
  },
  {
    id: 'direction-ergonomique', nom: 'Chaise de direction ergonomique', court: 'Ergonomique', prix: null, usages: ['recevoir', 'longues-journees'], appuiTete: true,
    accroche: 'Le dossier en maille suit le dos et l’appui-tête soutient la nuque quand la journée s’allonge.',
    points: ['Appui-tête', 'Dossier en maille avec soutien', 'Base chromée, cinq roulettes'],
    mesures: [['Hauteur du dossier', '65 cm'], ['Largeur du dossier', '50 cm'], ['Assise', '50 × 50 cm'], ['Appui-tête', '20 cm de haut']],
    coloris: [{ id: 'noir', nom: 'Noir', teinte: '#1b1c1f', photo: 'ergo-miroir' }],
    photos: [{ src: 'ergo-miroir', alt: 'Chaise de direction ergonomique noire avec appui-tête' }, { src: 'ergo-double', alt: 'La chaise ergonomique vue de face et de dos' }],
  },
  {
    id: 'maille-appui-tete', nom: 'Chaise en maille avec appui-tête', court: 'Maille + appui-tête', prix: null, usages: ['longues-journees'], appuiTete: true,
    accroche: 'Un dossier ajouré qui laisse passer l’air et un appui-tête large.',
    points: ['Appui-tête rembourré', 'Dossier ajouré à chevrons', 'Accoudoirs arrondis', 'Base chromée, cinq roulettes'],
    mesures: [['Hauteur du dossier', '45 cm'], ['Assise', '48 × 45 cm'], ['Hauteur d’assise', '45 cm'], ['Appui-tête', '30 × 18 cm']],
    coloris: [{ id: 'noir', nom: 'Noir', teinte: '#1b1c1f', photo: 'mesh-drapeau' }],
    photos: [{ src: 'mesh-drapeau', alt: 'Chaise noire en maille avec appui-tête devant un bureau en bois', pos: '0% 50%' }],
  },
  {
    id: 'maille-couleur', nom: 'Chaise en maille de couleur', court: 'Couleur', prix: null, usages: ['longues-journees', 'petit-espace'], appuiTete: true,
    accroche: 'La même silhouette ergonomique, avec une assise et des accoudoirs en couleur.',
    points: ['Appui-tête', 'Dossier en maille claire', 'Assise et accoudoirs colorés', 'Coque et piètement blancs'],
    mesures: [], coloris: [{ id: 'orange', nom: 'Orange', teinte: '#ee5a3c', photo: 'couleur-orange' }, { id: 'bleu', nom: 'Bleu', teinte: '#1e9be6', photo: 'couleur-bleu' }],
    photos: [{ src: 'couleur-orange', alt: 'Chaise blanche à assise et accoudoirs orange' }, { src: 'couleur-bleu', alt: 'Chaise blanche à assise bleue' }],
  },
  {
    id: 'maille-dossier-bas', nom: 'Chaise en maille, dossier bas', court: 'Dossier bas', prix: null, usages: ['petit-espace'], appuiTete: false,
    accroche: 'L’essentiel d’une chaise de bureau, dans un format qui prend moins de place.',
    points: ['Dossier ajouré à chevrons', 'Accoudoirs arrondis', 'Assise rembourrée', 'Cinq roulettes'],
    mesures: [], coloris: [{ id: 'noir', nom: 'Noir', teinte: '#1b1c1f', photo: 'mesh-basse' }],
    photos: [{ src: 'mesh-basse', alt: 'Chaise noire en maille à dossier bas, assise encore sous film' }],
  },
];
export const PIECES = [
  { id: 'verin', nom: 'Vérin', symptome: 'L’assise descend toute seule', aide: 'Le vérin ne tient plus la pression. On le remplace, la chaise repart.' },
  { id: 'roulettes', nom: 'Roulettes', symptome: 'Une roulette est cassée ou bloquée', aide: 'Elles se retirent en tirant dessus et se remplacent sans outil dans la plupart des cas.' },
];
export const MESSAGES = [
  'Merci pour votre professionnalisme, j’ai reçu la commande dans les délais. Bonne continuation.',
  'J’ai reçu ma commande, merci bien pour la rapidité et votre attention.',
  'Colis reçu. Merci pour votre collaboration.',
  'Merci bcp, commande bien reçue.',
];
export const GOUVERNORATS = ['Ariana', 'Béja', 'Ben Arous', 'Bizerte', 'Gabès', 'Gafsa', 'Jendouba', 'Kairouan', 'Kasserine', 'Kébili', 'Le Kef', 'Mahdia', 'La Manouba', 'Médenine', 'Monastir', 'Nabeul', 'Sfax', 'Sidi Bouzid', 'Siliana', 'Sousse', 'Tataouine', 'Tozeur', 'Tunis', 'Zaghouan'];
