import { describe, expect, it } from 'vitest';
import { analyserPhrase, analyseEnPoints, decouperPhrase, ETIQUETTES, normaliserReponse, texteBrut } from './grammaire';

const boutons = (p: string) => decouperPhrase(p).filter((s) => s.bouton);

describe('decouperPhrase', () => {
  it('fait un bouton par mot ou par groupe entre crochets', () => {
    const segs = decouperPhrase('[Le petit chat] *dort [sur le lit].');
    expect(boutons('[Le petit chat] *dort [sur le lit].').map((s) => s.texte)).toEqual(['Le petit chat', 'dort', 'sur le lit']);
    expect(boutons('[Le petit chat] *dort [sur le lit].').map((s) => s.juste)).toEqual([false, true, false]);
    expect(segs.find((s) => s.texte === '.')).toEqual({ texte: '.', bouton: false, juste: false });
  });
  it('marque juste seulement le mot précédé de *', () => {
    const b = boutons('Le chat voit *le chien.');
    expect(b.map((s) => s.juste)).toEqual([false, false, false, true, false]);
  });
  it('accepte * après le crochet ouvrant', () => {
    expect(boutons('[*sur le lit]')).toEqual([{ texte: 'sur le lit', bouton: true, juste: true }]);
  });
  it("garde l'apostrophe dans le mot", () => {
    expect(boutons("l'arbre").map((s) => s.texte)).toEqual(["l'arbre"]);
  });
  it("reconnaît l'étoile après une apostrophe", () => {
    expect(boutons("Le *chat d'*Ali boit.").map((s) => [s.texte, s.juste])).toEqual([
      ['Le', false], ['chat', true], ["d'Ali", true], ['boit', false],
    ]);
    expect(boutons("l'*arbre qu'*il d’*Ali").map((s) => [s.texte, s.juste])).toEqual([
      ["l'arbre", true], ["qu'il", true], ['d’Ali', true],
    ]);
  });
  it('sépare la ponctuation et les guillemets', () => {
    const segs = decouperPhrase('« Viens ! » dit-il, …');
    expect(segs.filter((s) => s.bouton).map((s) => s.texte)).toEqual(['Viens', 'dit-il']);
    expect(segs.filter((s) => !s.bouton && s.texte.trim()).map((s) => s.texte)).toEqual(['«', '!', '»', ',', '…']);
  });
  it('lance si un crochet est ouvert', () => {
    expect(() => decouperPhrase('[Le chat')).toThrow();
  });
});

describe('analyserPhrase', () => {
  const t = '[sujet:[det:Le] [adj:petit] [nom:chat]] [verbe:dort] dehors.';
  it('découpe en groupes et enfants', () => {
    const g = analyserPhrase(t);
    expect(g.map((x) => x.etiquette)).toEqual(['sujet', 'verbe', null]);
    expect(g[0]!.enfants.map((x) => x.etiquette)).toEqual(['det', 'adj', 'nom']);
    expect(g[2]!.texte).toBe('dehors.');
  });
  it('refuse trop d’imbrication, étiquette inconnue, crochet ouvert', () => {
    expect(() => analyserPhrase('[sujet:[det:[nom:x]]]')).toThrow();
    expect(() => analyserPhrase('[foo:x]')).toThrow();
    expect(() => analyserPhrase('[sujet:x')).toThrow();
    expect(() => analyserPhrase('x]')).toThrow();
  });
  it('rend le texte brut', () => {
    expect(texteBrut(analyserPhrase(t))).toBe('Le petit chat dort dehors.');
    expect(texteBrut(analyserPhrase('[sujet:Le chat] [verbe:dort].'))).toBe('Le chat dort.');
  });
  it('rend les points', () => {
    expect(analyseEnPoints('[sujet:Le chat] [verbe:dort].')).toEqual(['Le chat : sujet', 'dort : verbe']);
  });
});

describe('ETIQUETTES', () => {
  it('contient les libellés attendus', () => {
    expect(ETIQUETTES['cc-lieu']).toEqual({ libelle: 'complément circonstanciel de lieu', court: 'CC de lieu', famille: 'circonstanciel' });
    expect(Object.keys(ETIQUETTES)).toHaveLength(27);
    // Leçon 1 : « groupe de mots », avant que les rôles soient appris.
    expect(ETIQUETTES.groupe).toEqual({ libelle: 'groupe de mots', famille: 'repere' });
  });
});

describe('familles des étiquettes', () => {
  it('suit la table de la spec', () => {
    const attendu: Record<string, string[]> = {
      sujet: ['sujet'],
      verbe: ['verbe'],
      complement: ['cod', 'coi', 'attribut'],
      circonstanciel: ['cc', 'cc-lieu', 'cc-temps', 'cc-cause', 'cc-maniere'],
      classe: ['det', 'nom', 'adj', 'epithete', 'cdn', 'pronom', 'adverbe', 'preposition', 'conj-coord', 'conj-sub', 'interjection'],
      repere: ['prop', 'principale', 'subordonnee', 'antecedent', 'mot', 'groupe'],
    };
    for (const [famille, noms] of Object.entries(attendu))
      for (const n of noms) expect(ETIQUETTES[n as keyof typeof ETIQUETTES].famille, n).toBe(famille);
  });
});

describe('normaliserReponse', () => {
  it('met en minuscules et nettoie les espaces', () => {
    expect(normaliserReponse('  Chantons ')).toBe('chantons');
    expect(normaliserReponse('Le   Chat')).toBe('le chat');
  });
  it('unifie les formes Unicode et les apostrophes', () => {
    expect(normaliserReponse('é')).toBe(normaliserReponse('é'));
    expect(normaliserReponse('l’arbre')).toBe(normaliserReponse("l'arbre"));
  });
  it('conserve les accents', () => {
    expect(normaliserReponse('à')).not.toBe(normaliserReponse('a'));
  });
  it('accepte les écritures égales d’un même nombre décimal', () => {
    for (const s of ['2,7', '2.7', '2,70', ' 2,700 ']) expect(normaliserReponse(s)).toBe('2,7');
    for (const s of ['-2,5', '− 2.50', '–2,5']) expect(normaliserReponse(s)).toBe('−2,5');
    expect(normaliserReponse('-π/3')).toBe('−π/3');
    expect(normaliserReponse('- ils chantent')).toBe('- ils chantent');
    expect(normaliserReponse('-2')).not.toBe(normaliserReponse('2'));
    expect(normaliserReponse('3,00')).toBe('3');
    expect(normaliserReponse('1\u202f200')).toBe('1200');
    expect(normaliserReponse('2,07')).not.toBe(normaliserReponse('2,7'));
    expect(normaliserReponse('460')).not.toBe(normaliserReponse('46'));
  });
  it('ignore les espaces autour de la barre de fraction, sans simplifier', () => {
    expect(normaliserReponse('2 / 3')).toBe('2/3');
    expect(normaliserReponse('4/6')).not.toBe(normaliserReponse('2/3'));
  });
});
