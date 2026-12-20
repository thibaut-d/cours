import type { Identifiant } from './calculs';
import type { Vue } from './dessin';
import { fondements } from './fondements';
import { sequences } from './sequences';
import { specialites } from './specialites';
import { systemes } from './systemes';
import { mondes } from './mondes';
import { approfondissements } from './approfondissements';

export const vues: Record<Identifiant, Vue> = {
  ...fondements,
  ...sequences,
  ...specialites,
  ...systemes,
  ...mondes,
  ...approfondissements,
};
