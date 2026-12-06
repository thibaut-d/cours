import { describe, expect, it } from 'vitest';
import { z } from 'zod';
import { adresseBillet, billetsLies, billetsVisibles, categoriesDe, etiquettesDe, libelleCategorie, slugifier } from './billets';
import { champsBillet, telechargementSchema } from './schema';
import { typographierHtml } from './typographie-html';

type Donnees = { titre: string; date: Date; brouillon: boolean; categorie: 'article' | 'introduction' | 'cours-et-manifestes'; etiquettes: string[] };

const billet = (id: string, d: Partial<Donnees> = {}) => ({
  id,
  data: { titre: id, date: new Date('2026-01-01'), brouillon: false, categorie: 'article' as const, etiquettes: [], ...d },
});

describe('billetsVisibles', () => {
  const tous = [
    billet('ancien', { date: new Date('2026-01-01') }),
    billet('recent', { date: new Date('2026-12-06') }),
    billet('brouillon', { date: new Date('2026-06-01'), brouillon: true }),
  ];

  it('trie du plus récent au plus ancien et écarte les brouillons hors aperçu', () => {
    expect(billetsVisibles(tous, false).map((b) => b.id)).toEqual(['recent', 'ancien']);
  });

  it('en aperçu, les brouillons sont publiés comme les autres', () => {
    expect(billetsVisibles(tous, true).map((b) => b.id)).toEqual(['recent', 'brouillon', 'ancien']);
  });
});

describe('catégories et étiquettes', () => {
  it('chaque catégorie a son libellé français', () => {
    expect(libelleCategorie('article')).toBe('Article');
    expect(libelleCategorie('introduction')).toBe('Introduction');
    expect(libelleCategorie('cours-et-manifestes')).toBe('Cours et manifestes');
  });

  it('adresse d’une étiquette : minuscules, sans accent ni espace', () => {
    expect(slugifier('NLP')).toBe('nlp');
    expect(slugifier('Écriture inclusive')).toBe('ecriture-inclusive');
    expect(slugifier('  Agents & outils ')).toBe('agents-outils');
  });

  it('étiquettes et catégories présentes, une entrée par adresse', () => {
    const tous = [billet('a', { etiquettes: ['NLP', 'RAG'] }), billet('b', { etiquettes: ['nlp'], categorie: 'introduction' })];
    expect([...etiquettesDe(tous).entries()]).toEqual([
      ['nlp', 'NLP'],
      ['rag', 'RAG'],
    ]);
    expect(categoriesDe(tous)).toEqual(['article', 'introduction']);
  });

  it('adresse d’un billet : sous /blog/', () => {
    expect(adresseBillet(billet('cours-nlp'))).toBe('/blog/cours-nlp/');
  });
});

describe('billetsLies', () => {
  const courant = billet('courant', { etiquettes: ['NLP', 'LLM', 'RAG'] });
  const tous = [
    courant,
    billet('un-commun', { etiquettes: ['RAG'], date: new Date('2026-05-01') }),
    billet('deux-communs', { etiquettes: ['NLP', 'LLM'] }),
    billet('aucun', { etiquettes: ['Histoire'] }),
    billet('un-commun-recent', { etiquettes: ['nlp'], date: new Date('2026-11-01') }),
  ];

  it('les billets qui partagent le plus d’étiquettes d’abord, puis les plus récents, sans le billet lui-même', () => {
    expect(billetsLies(courant, tous).map((b) => b.id)).toEqual(['deux-communs', 'un-commun-recent', 'un-commun']);
  });

  it('n billets au plus, aucun sans étiquette commune', () => {
    expect(billetsLies(courant, tous, 1).map((b) => b.id)).toEqual(['deux-communs']);
    expect(billetsLies(billet('seul', { etiquettes: ['Autre'] }), tous)).toEqual([]);
  });
});

describe('schéma d’un billet', () => {
  const schema = champsBillet(z.string());
  const minimal = { titre: 'T', date: '2026-12-06', extrait: 'E', categorie: 'introduction', auteur: 'A' };

  it('billet minimal : pas d’image, pas de téléchargement, pas un brouillon', () => {
    const b = schema.parse(minimal);
    expect(b.image).toBeUndefined();
    expect(b.telechargements).toEqual([]);
    expect(b.etiquettes).toEqual([]);
    expect(b.brouillon).toBe(false);
    expect(b.date).toEqual(new Date('2026-12-06'));
  });

  it('refuse une catégorie inconnue', () => {
    expect(schema.safeParse({ ...minimal, categorie: 'tutoriel' }).success).toBe(false);
  });

  it('téléchargement : adresse https seulement', () => {
    const t = { libelle: 'Diaporama', format: 'pptx', href: 'https://docs.google.com/presentation/d/x/edit' };
    expect(telechargementSchema.safeParse(t).success).toBe(true);
    expect(telechargementSchema.safeParse({ ...t, href: 'http://exemple.org/cours.pptx' }).success).toBe(false);
    expect(telechargementSchema.safeParse({ ...t, href: 'javascript:alert(1)' }).success).toBe(false);
    expect(telechargementSchema.safeParse({ ...t, format: 'docx' }).success).toBe(false);
  });
});

describe('typographie du corps des billets', () => {
  it('espace fine insécable avant « : » dans le texte, jamais dans les balises ni dans le code', () => {
    const html = '<p title="a : b">Le cours : <a href="https://x.org/?a=1">sept leçons</a> !</p><pre><code>a : b</code></pre><p>fin ?</p>';
    expect(typographierHtml(html)).toBe(
      '<p title="a : b">Le cours : <a href="https://x.org/?a=1">sept leçons</a> !</p><pre><code>a : b</code></pre><p>fin ?</p>',
    );
  });
});
