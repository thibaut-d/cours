import { describe, expect, it } from 'vitest';
import { CLE_INVITE_ROTATION, clicSimple, inviteRotationMasquee, masquerInviteRotation } from './visionneuse';

const clic = { button: 0, ctrlKey: false, metaKey: false, shiftKey: false, altKey: false };

describe('clicSimple', () => {
  it('un clic gauche sans touche ouvre la visionneuse', () => {
    expect(clicSimple(clic)).toBe(true);
  });
  it('Ctrl, Cmd, Maj, Alt ou un autre bouton : le navigateur garde le lien (nouvel onglet, enregistrement)', () => {
    expect(clicSimple({ ...clic, ctrlKey: true })).toBe(false);
    expect(clicSimple({ ...clic, metaKey: true })).toBe(false);
    expect(clicSimple({ ...clic, shiftKey: true })).toBe(false);
    expect(clicSimple({ ...clic, altKey: true })).toBe(false);
    expect(clicSimple({ ...clic, button: 1 })).toBe(false);
  });
});

describe('invite de rotation', () => {
  const memoire = () => {
    const m = new Map<string, string>();
    return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v) };
  };
  it('affichée tant que le lecteur ne l’a pas fermée, puis masquée pour la session', () => {
    const s = memoire();
    expect(inviteRotationMasquee(s)).toBe(false);
    masquerInviteRotation(s);
    expect(inviteRotationMasquee(s)).toBe(true);
    expect(s.getItem(CLE_INVITE_ROTATION)).toBe('1');
  });
  it('stockage absent ou refusé (navigation privée) : affichée, sans erreur', () => {
    const refuse = {
      getItem: () => {
        throw new Error('refusé');
      },
      setItem: () => {
        throw new Error('refusé');
      },
    };
    expect(inviteRotationMasquee(undefined)).toBe(false);
    expect(inviteRotationMasquee(refuse)).toBe(false);
    expect(() => masquerInviteRotation(refuse)).not.toThrow();
  });
});
