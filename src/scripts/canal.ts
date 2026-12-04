// Logique pure partagée par le diaporama projeté et la vue présentateur : nom du canal de synchronisation,
// format des messages, durée du chronomètre.

/** Nom du canal : un par leçon et par langue, pour que deux leçons ouvertes ne se pilotent pas. */
export function nomCanal(id: string, langue: string): string {
  return `diaporama-${id}-${langue}`;
}

export type Message = { type: 'aller'; numero: number };

export function messageAller(numero: number): Message {
  return { type: 'aller', numero };
}

/** Numéro de diapositive porté par un message reçu ; undefined si le message n'est pas à nous ou est mal formé. */
export function numeroDuMessage(donnee: unknown, total: number): number | undefined {
  if (typeof donnee !== 'object' || donnee === null) return undefined;
  const { type, numero } = donnee as Record<string, unknown>;
  if (type !== 'aller' || typeof numero !== 'number' || !Number.isInteger(numero)) return undefined;
  return Math.min(Math.max(numero, 1), Math.max(total, 1));
}

/** Durée écoulée : 05:07, ou 1:05:07 à partir d'une heure. */
export function formaterDuree(secondes: number): string {
  const s = Math.max(0, Math.floor(secondes));
  const deux = (n: number) => String(n).padStart(2, '0');
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  return h > 0 ? `${h}:${deux(m)}:${deux(s % 60)}` : `${deux(m)}:${deux(s % 60)}`;
}
