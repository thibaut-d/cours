// Écrit les deux versions d’une leçon de simulation depuis un fichier de travail bilingue, et signale les défauts de forme.
//   node scripts/ecrire-lecon-simulation.mjs <chemin/leçon.mjs>
// Format du fichier : docs/recettes/consigne-auteur-simulation.md.
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import YAML from 'yaml';

const { default: l } = await import(pathToFileURL(path.resolve(process.argv[2])));
const dossier = path.join('contenu/superieur/simulation', l.slug);
const defauts = new Set();
const noter = (ou, quoi) => defauts.add(`${ou} : ${quoi}`);

/** Une formule de plusieurs lignes ne garde « = » que si la ligne prolonge le calcul. */
const formules = (t) =>
  t.split('\n').map((s, i, a) => (i && a[i - 1].startsWith('= ') && s.startsWith('= ') && /[=≤≥<>←≈:]/.test(s.slice(1)) ? s.slice(2).trimStart() : s)).join('\n');

function controlerPlus(ou, t) {
  const n = t.split(/\s+/).length;
  if (n < 55 || n > 170) noter(ou, `« en savoir plus » de ${n} mots`);
  for (const bloc of t.split(/\n\s*\n/)) {
    const lignes = bloc.split('\n');
    if (bloc.startsWith('= ')) for (const x of lignes) if ([...x.replace(/^= /, '')].length > 30) noter(ou, `formule longue : ${x}`);
    if (bloc.startsWith('- ')) for (const x of lignes) if (/^- [:;!?]/.test(x)) noter(ou, `la typographie casserait cette liste : ${x}`); else if (!/^- (.{1,30}?)\s?:\s+/.test(x)) noter(ou, `liste sans terme : ${x}`);
  }
}

fs.mkdirSync(dossier, { recursive: true });
for (const [k, langue] of [[0, 'fr'], [1, 'en']]) {
  const t = (v, ou = '') => {
    const s = Array.isArray(v) ? v[k] : v;
    if (typeof s !== 'string' || !s.trim()) { noter(ou || langue, `texte ${langue} absent`); return ''; }
    // Le code cité (« … », “…”, lignes « = ») garde ses apostrophes droites et ses points décimaux.
    const prose = s.replace(/« [^»]*»|“[^”]*”|^=.*$/gm, '').replace(/https?:\S+/g, '');
    if (prose.includes("'")) noter(ou || langue, `apostrophe droite : …${prose.slice(Math.max(0, prose.indexOf("'") - 20), prose.indexOf("'") + 15)}…`);
    if (langue === 'fr' && /\d\.\d/.test(prose)) noter(ou, `point décimal en français : ${prose.match(/.{0,15}\d\.\d.{0,10}/)[0]}`);
    if (langue === 'en' && /\d,\d(?!\d\d)/.test(prose)) noter(ou, `virgule décimale en anglais : ${prose.match(/.{0,15}\d,\d.{0,10}/)[0]}`);
    return s;
  };
  const d = {
    titre: t(l.titre, 'titre'), public: 'superieur', matiere: 'simulation',
    matiereLibelle: k ? 'Simulation and scientific computing' : 'Simulation et calcul scientifique',
    sujets: ['simulation'], ordre: l.ordre, langue, statut: 'brouillon', resume: t(l.resume, 'résumé'),
    sources: l.sources.map(([n, url]) => ({ libelle: Array.isArray(n) ? n[k] : n, url })),
    introduction: t(l.introduction, 'introduction'),
    chapitres: l.chapitres.map((ch, i) => ({
      titre: t(ch.titre, `chapitre ${i + 1}`), introduction: t(ch.introduction, `chapitre ${i + 1}`), ensemble: { type: 'mosaique' },
      cartes: ch.cartes.map((c) => {
        const plus = formules(t(c.plus, c.fig));
        controlerPlus(`${c.fig} ${langue}`, plus);
        if (!c.formule !== !c.tex) noter(c.fig, 'formule et tex vont ensemble');
        if (c.p[0].length !== c.p[1].length) noter(c.fig, 'nombre de phrases différent entre les langues');
        if (!fs.existsSync(path.join(dossier, `${c.fig}.webp`))) noter(c.fig, 'image absente');
        return {
          motCle: t(c.mot, c.fig), phrases: c.p[k].map((s) => t(s, c.fig)),
          ...(c.formule && { formule: t(c.formule, c.fig), formuleTex: Array.isArray(c.tex) ? c.tex[k] : c.tex }),
          ...(c.simulation && { simulation: c.simulation }), ...(c.code && { code: c.code }),
          image: { fichier: `${c.fig}.webp`, credit: 'originale', alt: t(c.alt, c.fig) }, enSavoirPlus: plus,
        };
      }),
      questions: ch.questions.map(([q, r]) => ({ question: t(q, `questions ${i + 1}`), reponse: t(r, `questions ${i + 1}`) })),
    })),
  };
  fs.writeFileSync(path.join(dossier, k ? 'lecon.en.yaml' : 'lecon.yaml'), l.entete + YAML.stringify(d, { lineWidth: 110 }));
  console.log(`${l.slug} ${langue} : ${d.chapitres.reduce((n, c) => n + c.cartes.length, 0)} cartes`);
}
for (const x of defauts) console.log(`  à voir, ${x}`);
