import { liens, reperes, type Paire } from './reperes';
import { filiations } from './filiations';
import type { Lecon } from '../lecon/schema';

export const fondamentaux = ['MLP', 'CNN', 'Transformer'];

// Identifiant de la première carte du chapitre → carte utile pour l’aborder.
const bases: Record<string, string> = {
  perceptron: 'neurone',
  noyau: 'mlp',
  dilation: 'cnn',
  rnn: 'gradient',
  projections: 'alignement',
  vit: 'transformer',
  s4: 'rnn',
  gnn: 'equivariance',
  ae: 'mlp',
  ar: 'ae',
  ddpm: 'vae',
  yolo: 'cnn',
  tcn: 'dilation',
  pinn: 'gradient',
  ntm: 'transformer',
  hopfield: 'rnn',
  sup: 'gradient',
  quant: 'distill',
  industrie: 'latency',
  monde: 'vjepa',
  risque: 'sup',
  chaine: 'gradient',
  decodeur: 'masque',
  budget: 'latency',
  dino: 'simclr',
  tabcat: 'transformer',
  chronos: 'patch',
  dual: 'clip',
  vla: 'planet',
};

export function parcours(lecon: Lecon) {
  const cartes = lecon.chapitres.flatMap((ch) => ch.cartes);
  return lecon.chapitres.map((ch) => {
    const debut = ch.cartes[0]!.identifiant!;
    const cle = fondamentaux.find((n) => ch.cartes.some((c) => c.identifiant === n.toLowerCase())) ?? debut;
    const base = cartes.find((c) => c.identifiant === bases[debut]);
    return { cle, base };
  });
}

// Ces liens décrivent une opération commune, sans supposer de priorité historique.
const reprises: [string, string, Paire][] = [
  ['VAE', 'World Models', ['encode une observation', 'encodes an observation']],
  ['World Models', 'PlaNet', ['compare les dynamiques latentes', 'compare latent dynamics']],
  [
    'PlaNet',
    'DreamerV3',
    [
      'compare planification et apprentissage par imagination',
      'compare planning and learning in imagination',
    ],
  ],
  ['DreamerV3', 'Dreamer 4', ['compare les simulateurs appris', 'compare learned simulators']],
  ['V-JEPA 2', 'V-JEPA 2-AC', ['ajoute les actions au prédicteur', 'adds actions to the predictor']],
  [
    'V-JEPA 2',
    'V-JEPA 2.1',
    ['étend la supervision aux régions visibles', 'extends supervision to visible regions'],
  ],
  [
    'V-JEPA 2-AC',
    'LeWorldModel',
    ['compare les encodeurs figés et entraînés conjointement', 'compare frozen and jointly trained encoders'],
  ],
  [
    'LeWorldModel',
    'H-JEPA',
    ['compare une et plusieurs échelles de temps', 'compare one and several timescales'],
  ],
  ['Dreamer 4', 'Genie 4', ['compare les simulations interactives', 'compare interactive simulations']],
  ['PlaNet', 'V-JEPA 2-AC', ['compare récompense et distance au but', 'compare reward and goal distance']],
  ['Perceptron', 'MLP', ['ajoute des couches cachées', 'adds hidden layers']],
  ['CNN', 'LeNet', ['combine filtrage et réduction', 'combines filtering and downsampling']],
  ['AlexNet', 'VGG', ['compare la taille des filtres', 'compare filter sizes']],
  ['Group convolution', 'MobileNet', ['isole chaque canal', 'isolates each channel']],
  ['MobileNet', 'EfficientNet', ['compare la répartition du calcul', 'compare compute allocation']],
  ['Dilation', 'DeepLab', ['combine plusieurs échelles', 'combines scales']],
  ['Dilation', 'TCN', ['étend le passé accessible', 'extends accessible history']],
  ['RNN', 'LSTM', ['ajoute une mémoire à portes', 'adds gated memory']],
  ['RNN', 'Seq2Seq', ['encode puis décode', 'encodes then decodes']],
  ['Seq2Seq', 'Attention', ['ouvre le résumé aux états passés', 'opens access to past states']],
  ['GNN', 'GraphSAGE', ['échantillonne les voisins', 'samples neighbors']],
  ['GNN', 'HGNN', ['regroupe plusieurs sommets', 'groups several vertices']],
  ['GNN', 'MeshGraphNets', ['propage sur un maillage', 'propagates on a mesh']],
  ['Transformer', 'Graph Transformer', ['ajoute un biais structurel', 'adds structural bias']],
  ['Transformer', 'DETR', ['décode des requêtes d’objet', 'decodes object queries']],
  ['ViT', 'MAE', ['masque des tuiles', 'masks patches']],
  ['ViT', 'SAM', ['encode l’image', 'encodes the image']],
  ['Autoencoder', 'VAE', ['encode une distribution', 'encodes a distribution']],
  ['Autoencoder', 'Latent Diffusion', ['comprime avant de débruiter', 'compresses before denoising']],
  ['GAN', 'cGAN', ['ajoute une condition', 'adds conditioning']],
  ['GAN', 'WGAN', ['remplace le juge par un critique', 'replaces the judge with a critic']],
  ['DDPM', 'DDIM', ['réutilise le prédicteur', 'reuses the predictor']],
  ['Faster R-CNN', 'Mask R-CNN', ['ajoute un masque', 'adds a mask']],
  ['Boltzmann', 'RBM', ['restreint les connexions', 'restricts connections']],
  ['RBM', 'DBN', ['préentraîne chaque étage', 'pretrains each level']],
  ['MoE', 'Jamba', ['route les jetons', 'routes tokens']],
  ['ResNet', 'Neural ODE', ['compare les pas de calcul', 'compare integration steps']],
  ['Siamese', 'SimCLR', ['partage l’encodeur', 'shares the encoder']],
];

export function indexer(lecon: Lecon) {
  const langue = lecon.langue === 'fr' ? 0 : 1;
  const notices = reperes.map((r) => ({
    ...r,
    entree: r.entree[langue],
    principe: r.principe[langue],
    limite: r.limite[langue],
    id: '',
  }));
  const relations = [...liens, ...reprises];
  for (const chap of lecon.chapitres) {
    for (const c of chap.cartes) {
      const p = c.profil;
      if (!p || p.type === 'case') continue;
      const { nom, annee, url, type, voisin } = p;
      const id = c.identifiant!;
      const connue = notices.find((r) => r.nom === nom);
      if (connue) connue.id = id;
      else
        notices.push({
          nom,
          annee,
          url,
          type,
          id,
          entree: chap.titre,
          principe: c.phrases![0]!,
          limite: c.phrases![1]!,
        });
      if (!relations.some(([u, v]) => (u === nom && v === voisin) || (u === voisin && v === nom))) {
        const legende = filiations[id];
        if (!legende) throw new Error('Relation à préciser pour ' + id);
        relations.push([voisin, nom, legende]);
      }
    }
  }
  notices.sort((a, b) => a.annee - b.annee);
  return { notices, relations };
}
