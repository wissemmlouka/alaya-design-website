export const MARQUE = {
  nom: 'ALAYA Design', tel: '24 900 993', telLien: 'tel:+21624900993', whatsapp: '21624900993', ville: 'Nabeul', cp: '8000',
  facebook: 'https://www.facebook.com/ALAYA.design.0', instagram: 'https://www.instagram.com/alayaadesign/', messenger: 'https://m.me/ALAYA.design.0',
};
const B = import.meta.env.BASE_URL.replace(/\/?$/, '/');
export const u = (p = '') => B + p.replace(/^\//, '');
export const dt = (n: number) => `${n.toLocaleString('fr-FR')} DT`;
