---
titre: "Comment je garde un gros projet cohérent avec plusieurs agents de code"
date: 2026-12-19
extrait: >-
  Comment reprendre avec Codex un travail commencé avec Claude Code, sans lui raconter toute l’histoire du projet ?
  Dans Prisme, je garde les décisions, les plans et les vérifications dans Git, à côté du code.
categorie: article
etiquettes: [IA, Développement logiciel, Claude Code, Codex]
image: ./prisme-agents-de-code/architecture-commune.webp
vignetteEntiere: true
auteur: Thibaut Deveraux
---

Un agent peut réussir chacune des tâches que je lui confie et laisser derrière lui un projet de plus en plus difficile à maintenir. D’une session à l’autre, on développe plusieurs fois les mêmes fonctions, les conventions divergent et les décisions prises au début du projet se perdent.

**Comment un agent peut-il reprendre le travail d’un autre sans avoir accès à nos conversations précédentes ?**

C’est la question qui m’a conduit à créer [Prisme](https://github.com/thibaut-d/prisme), un modèle de dépôt GitHub pour démarrer un projet avec Claude Code ou Codex. J’y conserve, à côté du code, des fichiers Markdown qui expliquent comment le projet est organisé, pourquoi on a fait certains choix et où en est le travail.

## Pourquoi je consacre des tokens à la documentation

Au début de chaque session, je demande à l’agent de lire les fichiers Markdown utiles à sa tâche. Je lui demande aussi de les tenir à jour au fil de ses modifications. La lecture et la mise à jour de ces fichiers consomment des *tokens*, les unités de texte que traite le modèle. À l’usage, j’y gagne sur deux plans.

**La première économie se fait avant même d’écrire une ligne de code.** Sans ces repères, l’agent doit reconstituer l’organisation du dépôt à chaque session. Il enchaîne les recherches avec `grep`, ouvre des fichiers et lit parfois de grandes quantités de code pour comprendre le rôle de chaque module.

Avec une documentation à jour, l’agent sait déjà où chercher et comment les modules s’articulent. Il fait moins de recherches et les cible mieux. Il peut ainsi concentrer sa lecture sur le code qu’il va modifier et sur les composants qui en dépendent.

**La seconde économie se voit dans la durée.** Quand l’agent comprend les choix d’architecture, il sait où intégrer son travail et ce qu’il peut réutiliser. On limite ainsi les doublons et les incohérences qui, à force de s’accumuler, obligent parfois à réécrire des pans entiers du projet.

## Comment l’agent sait-il quels fichiers lire ?

Quand j’ouvre le projet à la racine du dépôt, Codex y trouve [AGENTS.md](https://github.com/thibaut-d/prisme/blob/main/AGENTS.md). Claude Code lit [CLAUDE.md](https://github.com/thibaut-d/prisme/blob/main/CLAUDE.md), qui importe `AGENTS.md`. Je n’ai donc qu’un fichier à mettre à jour quand les consignes communes évoluent.

Avant de coder, l’agent vérifie dans Git si des modifications sont en cours pour éviter d’écraser le travail de quelqu’un d’autre. Il lit le code concerné, le test le plus proche et les règles utiles du guide de code.

La suite dépend de la tâche. Dans `AGENTS.md`, j’indique où trouver les documents utiles et les *skills*, des procédures écrites en Markdown pour les tâches récurrentes. Le fichier d’entrée peut ainsi rester court, même quand le dépôt grandit.

Le schéma se lit de haut en bas. Après les premières vérifications, l’agent peut suivre plusieurs branches pour une même tâche.

<style>
.prisme-parcours {margin:2rem auto}
.prisme-parcours figcaption {text-align:center;font-size:.95rem;margin-bottom:1rem}
.prisme-parcours svg {display:block;width:100%;height:auto}
.prisme-parcours .map-phone {display:none}
.prisme-parcours a {text-decoration:none}
@media screen and (max-width:740px) {
  .prisme-parcours .map-wide {display:none}
  .prisme-parcours .map-phone {display:block;max-width:26rem;margin:auto}
}
</style>

<figure class="prisme-parcours not-prose">
<figcaption>Cliquez sur un fichier ou une skill pour l’ouvrir sur GitHub. Les audits de fond se lancent à la demande.</figcaption>
<svg xmlns="http://www.w3.org/2000/svg" class="prisme-map map-wide" width="840" height="1322" viewBox="0 0 840 1322" role="group" aria-labelledby="pnwidetitle pnwidedesc" lang="fr"><title id="pnwidetitle">Comment l’agent s’oriente</title><desc id="pnwidedesc">Claude Code lit CLAUDE.md, qui importe AGENTS.md. Codex lit AGENTS.md directement. Les branches indiquent les fichiers et les skills utiles selon la tâche. Les contrôles automatiques, les audits ciblés et les revues de fond ont chacun leur parcours. Un audit avec suivi produit un rapport local et des actions dans le TODO. Les liens ouvrent le dépôt public.</desc>
<defs><marker id="pnwideto" orient="auto" markerWidth="8" markerHeight="8" refX="6.3" refY="4" markerUnits="userSpaceOnUse"><path d="M0 0 L7.5 4 L0 8 L1.7 4 Z" fill="#366761"/></marker></defs>
<style>.map-wide a{cursor:pointer;outline:none}.map-wide a:hover .node,.map-wide a:focus .node{stroke:#ad4728;stroke-width:2.5}.map-wide a:hover text,.map-wide a:focus text{text-decoration:underline}</style>
<rect x="1" y="1" width="838" height="1320" rx="14" fill="#fff7e9" stroke="#e1cfb1" stroke-width="1.5"/>
<text x="29" y="48" font-family="Georgia, 'Times New Roman', serif" font-size="31" font-weight="700" fill="#143538" text-anchor="start" >Comment l’agent s’oriente</text>
<g transform="translate(505 38) scale(1)" fill="none" stroke="#123d3e" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M-6.5 -8.5 H1.5 L6.5 -3.5 V8.5 H-6.5 Z M1.5 -8.5 V-3.5 H6.5 M-3 0H3 M-3 4H1.5"/></g>
<text x="522" y="43" font-family="Arial, Helvetica, sans-serif" font-size="16" font-weight="600" fill="#123d3e" text-anchor="start" >Document</text>
<path transform="translate(643 38) scale(1)" d="M0 -10 L2.1 -3.5 L7 -7 L3.5 -2 L10 0 L3.5 2 L7 7 L2.1 3.5 L0 10 L-2.1 3.5 L-7 7 L-3.5 2 L-10 0 L-3.5 -2 L-7 -7 L-2.1 -3.5 Z" fill="#a73f22"/>
<text x="660" y="43" font-family="Arial, Helvetica, sans-serif" font-size="16" font-weight="700" fill="#a73f22" text-anchor="start" >Skill</text>
<text x="700" y="43" font-family="Consolas, 'Courier New', monospace" font-size="16" font-weight="400" fill="#a73f22" text-anchor="start" >(SKILL.md)</text>
<path d="M29 70H811" fill="none" stroke="#d9cdb7" stroke-width="1.3" stroke-linejoin="round" stroke-linecap="round"/>
<g transform="translate(53 119) scale(1)">
<path d="M0 -12 V-22" fill="none" stroke="#123d3e" stroke-width="3.8" stroke-linejoin="round" stroke-linecap="round"/>
<circle cx="0" cy="-22.6" r="4.6" fill="#efaf38"/>
<rect x="-24" y="-5" width="48" height="13" rx="4" fill="#123d3e" />
<rect x="-20" y="-15" width="40" height="33" rx="9" fill="#d75e31" />
<rect x="-16" y="-9" width="32" height="20" rx="6" fill="#fff7e9" />
<rect x="-14.5" y="-7.5" width="29" height="17" rx="5" fill="#123d3e" />
<circle cx="-6.3" cy="1" r="2.7" fill="#fff7e9"/>
<circle cx="6.3" cy="1" r="2.7" fill="#fff7e9"/>
</g>
<text x="86" y="125" font-family="Arial, Helvetica, sans-serif" font-size="18" font-weight="700" fill="#143538" text-anchor="start" >Claude Code</text>
<path d="M206 119 L231 119" fill="none" stroke="#366761" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round" marker-end="url(#pnwideto)"/>
<a href="https://github.com/thibaut-d/prisme/blob/main/CLAUDE.md" target="_blank" rel="noopener noreferrer" aria-label="CLAUDE.md" tabindex="0"><title>CLAUDE.md</title>
<rect x="239" y="97" width="141" height="44" rx="6" fill="#d9eee3" class="node"/>
<g transform="translate(260.545 119) scale(0.92)" fill="none" stroke="#123d3e" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M-6.5 -8.5 H1.5 L6.5 -3.5 V8.5 H-6.5 Z M1.5 -8.5 V-3.5 H6.5 M-3 0H3 M-3 4H1.5"/></g>
<text x="276.545" y="124.94" font-family="Consolas, 'Courier New', monospace" font-size="18" font-weight="700" fill="#123d3e" text-anchor="start" textLength="89.91" lengthAdjust="spacingAndGlyphs">CLAUDE.md</text>
</a>
<path d="M389 119 L487 119" fill="none" stroke="#366761" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round" marker-end="url(#pnwideto)"/>
<text x="438" y="110" font-family="Arial, Helvetica, sans-serif" font-size="15" font-weight="500" fill="#465e5d" text-anchor="middle" >importe</text>
<a href="https://github.com/thibaut-d/prisme/blob/main/AGENTS.md" target="_blank" rel="noopener noreferrer" aria-label="AGENTS.md" tabindex="0"><title>AGENTS.md</title>
<rect x="496" y="97" width="143" height="44" rx="6" fill="#123d3e" class="node"/>
<g transform="translate(518.5450000000001 119) scale(0.92)" fill="none" stroke="#fffdf8" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M-6.5 -8.5 H1.5 L6.5 -3.5 V8.5 H-6.5 Z M1.5 -8.5 V-3.5 H6.5 M-3 0H3 M-3 4H1.5"/></g>
<text x="534.5450000000001" y="124.94" font-family="Consolas, 'Courier New', monospace" font-size="18" font-weight="700" fill="#fffdf8" text-anchor="start" textLength="89.91" lengthAdjust="spacingAndGlyphs">AGENTS.md</text>
</a>
<path d="M690 119 L648 119" fill="none" stroke="#366761" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round" marker-end="url(#pnwideto)"/>
<g transform="translate(724 119) scale(1)">
<path d="M0 -12 V-22" fill="none" stroke="#123d3e" stroke-width="3.8" stroke-linejoin="round" stroke-linecap="round"/>
<circle cx="0" cy="-22.6" r="4.6" fill="#efaf38"/>
<rect x="-24" y="-5" width="48" height="13" rx="4" fill="#123d3e" />
<rect x="-20" y="-15" width="40" height="33" rx="9" fill="#498d82" />
<rect x="-16" y="-9" width="32" height="20" rx="6" fill="#fff7e9" />
<rect x="-14.5" y="-7.5" width="29" height="17" rx="5" fill="#123d3e" />
<circle cx="-6.3" cy="1" r="2.7" fill="#fff7e9"/>
<circle cx="6.3" cy="1" r="2.7" fill="#fff7e9"/>
</g>
<text x="758" y="125" font-family="Arial, Helvetica, sans-serif" font-size="18" font-weight="700" fill="#143538" text-anchor="start" >Codex</text>
<path d="M567 142 L567 164" fill="none" stroke="#366761" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round" marker-end="url(#pnwideto)"/>
<rect x="27" y="170" width="786" height="61" rx="9" fill="#123d3e" />
<text x="47" y="207" font-family="Arial, Helvetica, sans-serif" font-size="18" font-weight="700" fill="#ffcb71" text-anchor="start" >Avant de coder</text>
<path d="M199 185V216" fill="none" stroke="#76a39a" stroke-width="1" stroke-linejoin="round" stroke-linecap="round"/>
<text x="218" y="207" font-family="Arial, Helvetica, sans-serif" font-size="16" font-weight="400" fill="#fffdf8" text-anchor="start" >État de Git, code concerné et test le plus proche</text>
<a href="https://github.com/thibaut-d/prisme/blob/main/docs/CODE_GUIDE.md" target="_blank" rel="noopener noreferrer" aria-label="docs/CODE_GUIDE.md" tabindex="0"><title>docs/CODE_GUIDE.md</title>
<rect x="583" y="184.5" width="211" height="33" rx="6" fill="#fffdf8" class="node"/>
<g transform="translate(602.0825 201) scale(0.92)" fill="none" stroke="#123d3e" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M-6.5 -8.5 H1.5 L6.5 -3.5 V8.5 H-6.5 Z M1.5 -8.5 V-3.5 H6.5 M-3 0H3 M-3 4H1.5"/></g>
<text x="618.0825" y="206.445" font-family="Consolas, 'Courier New', monospace" font-size="16.5" font-weight="700" fill="#123d3e" text-anchor="start" textLength="164.84" lengthAdjust="spacingAndGlyphs">docs/CODE_GUIDE.md</text>
</a>
<text x="28" y="281" font-family="Georgia, 'Times New Roman', serif" font-size="25" font-weight="700" fill="#143538" text-anchor="start" >Selon la tâche</text>
<text x="810" y="280" font-family="Arial, Helvetica, sans-serif" font-size="16" font-weight="400" fill="#465e5d" text-anchor="end" >Plusieurs branches peuvent se combiner.</text>
<path d="M41 308V704" fill="none" stroke="#366761" stroke-width="2.15" stroke-linejoin="round" stroke-linecap="round"/>
<circle cx="41" cy="308" r="4.5" fill="#366761"/>
<path d="M41 314 V321 Q41 334 54 334 H68" fill="none" stroke="#366761" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round" marker-end="url(#pnwideto)"/>
<text x="80" y="340" font-family="Arial, Helvetica, sans-serif" font-size="17" font-weight="700" fill="#143538" text-anchor="start" >Reprendre une tâche</text>
<path d="M277 334 L298 334" fill="none" stroke="#366761" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round" marker-end="url(#pnwideto)"/>
<path d="M79 364 H810" fill="none" stroke="#d9cdb7" stroke-width="1" stroke-linejoin="round" stroke-linecap="round"/>
<path d="M41 374 V381 Q41 394 54 394 H68" fill="none" stroke="#366761" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round" marker-end="url(#pnwideto)"/>
<text x="80" y="400" font-family="Arial, Helvetica, sans-serif" font-size="17" font-weight="700" fill="#143538" text-anchor="start" >Revoir la structure</text>
<path d="M277 394 L298 394" fill="none" stroke="#366761" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round" marker-end="url(#pnwideto)"/>
<path d="M79 424.5 H810" fill="none" stroke="#d9cdb7" stroke-width="1" stroke-linejoin="round" stroke-linecap="round"/>
<path d="M41 447 V454 Q41 467 54 467 H68" fill="none" stroke="#366761" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round" marker-end="url(#pnwideto)"/>
<text x="80" y="473" font-family="Arial, Helvetica, sans-serif" font-size="17" font-weight="700" fill="#143538" text-anchor="start" >Préparer un plan</text>
<path d="M277 467 L298 467" fill="none" stroke="#366761" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round" marker-end="url(#pnwideto)"/>
<path d="M79 511.5 H810" fill="none" stroke="#d9cdb7" stroke-width="1" stroke-linejoin="round" stroke-linecap="round"/>
<path d="M41 524 V531 Q41 544 54 544 H68" fill="none" stroke="#366761" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round" marker-end="url(#pnwideto)"/>
<text x="80" y="550" font-family="Arial, Helvetica, sans-serif" font-size="17" font-weight="700" fill="#143538" text-anchor="start" >Créer une bibliothèque</text>
<path d="M277 544 L298 544" fill="none" stroke="#366761" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round" marker-end="url(#pnwideto)"/>
<path d="M79 574 H810" fill="none" stroke="#d9cdb7" stroke-width="1" stroke-linejoin="round" stroke-linecap="round"/>
<path d="M41 584 V591 Q41 604 54 604 H68" fill="none" stroke="#366761" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round" marker-end="url(#pnwideto)"/>
<text x="80" y="610" font-family="Arial, Helvetica, sans-serif" font-size="17" font-weight="700" fill="#143538" text-anchor="start" >Modifier l’API</text>
<path d="M277 604 L298 604" fill="none" stroke="#366761" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round" marker-end="url(#pnwideto)"/>
<path d="M79 634 H810" fill="none" stroke="#d9cdb7" stroke-width="1" stroke-linejoin="round" stroke-linecap="round"/>
<path d="M41 644 V651 Q41 664 54 664 H68" fill="none" stroke="#366761" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round" marker-end="url(#pnwideto)"/>
<text x="80" y="670" font-family="Arial, Helvetica, sans-serif" font-size="17" font-weight="700" fill="#143538" text-anchor="start" >Modifier l’interface</text>
<path d="M277 664 L298 664" fill="none" stroke="#366761" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round" marker-end="url(#pnwideto)"/>
<path d="M79 694 H810" fill="none" stroke="#d9cdb7" stroke-width="1" stroke-linejoin="round" stroke-linecap="round"/>
<path d="M41 704 V711 Q41 724 54 724 H68" fill="none" stroke="#366761" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round" marker-end="url(#pnwideto)"/>
<text x="80" y="730" font-family="Arial, Helvetica, sans-serif" font-size="17" font-weight="700" fill="#143538" text-anchor="start" >Corriger un défaut</text>
<path d="M277 724 L298 724" fill="none" stroke="#366761" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round" marker-end="url(#pnwideto)"/>
<a href="https://github.com/thibaut-d/prisme/blob/main/TODO.md" target="_blank" rel="noopener noreferrer" aria-label="TODO.md" tabindex="0"><title>TODO.md</title>
<rect x="308" y="316" width="116" height="36" rx="6" fill="#d9eee3" class="node"/>
<g transform="translate(328.9775 334) scale(0.92)" fill="none" stroke="#123d3e" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M-6.5 -8.5 H1.5 L6.5 -3.5 V8.5 H-6.5 Z M1.5 -8.5 V-3.5 H6.5 M-3 0H3 M-3 4H1.5"/></g>
<text x="344.9775" y="339.61" font-family="Consolas, 'Courier New', monospace" font-size="17" font-weight="700" fill="#123d3e" text-anchor="start" textLength="66.05" lengthAdjust="spacingAndGlyphs">TODO.md</text>
</a>
<path d="M433 334 L459 334" fill="none" stroke="#366761" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round" marker-end="url(#pnwideto)"/>
<a href="https://github.com/thibaut-d/prisme/tree/main/todo" target="_blank" rel="noopener noreferrer" aria-label="Fiche de suivi" tabindex="0"><title>Fiche de suivi</title>
<rect x="470" y="318" width="150" height="32" rx="4" fill="#fffdf8" class="node" stroke="#cbc4b1" stroke-width="1"/>
<text x="545" y="339.25" font-family="Arial, Helvetica, sans-serif" font-size="16" font-weight="500" fill="#123d3e" text-anchor="middle" >Fiche de suivi</text>
</a>
<path d="M627 334 L645 334" fill="none" stroke="#366761" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round" marker-end="url(#pnwideto)"/>
<text x="653" y="339" font-family="Arial, Helvetica, sans-serif" font-size="15" font-weight="400" fill="#465e5d" text-anchor="start" >Dernière vérification</text>
<a href="https://github.com/thibaut-d/prisme/blob/main/ARCHITECTURE.md" target="_blank" rel="noopener noreferrer" aria-label="ARCHITECTURE.md" tabindex="0"><title>ARCHITECTURE.md</title>
<rect x="308" y="376" width="185" height="36" rx="6" fill="#d9eee3" class="node"/>
<g transform="translate(325.7375 394) scale(0.92)" fill="none" stroke="#123d3e" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M-6.5 -8.5 H1.5 L6.5 -3.5 V8.5 H-6.5 Z M1.5 -8.5 V-3.5 H6.5 M-3 0H3 M-3 4H1.5"/></g>
<text x="341.7375" y="399.61" font-family="Consolas, 'Courier New', monospace" font-size="17" font-weight="700" fill="#123d3e" text-anchor="start" textLength="141.53" lengthAdjust="spacingAndGlyphs">ARCHITECTURE.md</text>
</a>
<path d="M503 394 L529 394" fill="none" stroke="#366761" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round" marker-end="url(#pnwideto)"/>
<a href="https://github.com/thibaut-d/prisme/tree/main/docs/architecture" target="_blank" rel="noopener noreferrer" aria-label="Composants et dépendances" tabindex="0"><title>Composants et dépendances</title>
<rect x="540" y="378" width="263" height="32" rx="4" fill="#fffdf8" class="node" stroke="#cbc4b1" stroke-width="1"/>
<text x="671.5" y="399.25" font-family="Arial, Helvetica, sans-serif" font-size="16" font-weight="500" fill="#123d3e" text-anchor="middle" >Composants et dépendances</text>
</a>
<a href="https://github.com/thibaut-d/prisme/blob/main/.agents/skills/plan-change/SKILL.md" target="_blank" rel="noopener noreferrer" aria-label="Skill plan-change" tabindex="0"><title>Skill plan-change</title>
<rect x="308" y="449" width="155" height="36" rx="18" fill="#ffe1c8" class="node"/>
<path transform="translate(329.6075 467) scale(0.91)" d="M0 -10 L2.1 -3.5 L7 -7 L3.5 -2 L10 0 L3.5 2 L7 7 L2.1 3.5 L0 10 L-2.1 3.5 L-7 7 L-3.5 2 L-10 0 L-3.5 -2 L-7 -7 L-2.1 -3.5 Z" fill="#a73f22"/>
<text x="345.6075" y="472.61" font-family="Consolas, 'Courier New', monospace" font-size="17" font-weight="700" fill="#a73f22" text-anchor="start" textLength="103.79" lengthAdjust="spacingAndGlyphs">plan-change</text>
</a>
<path d="M472 467H480 Q488 467 488 457V455 Q488 446 498 446H508" fill="none" stroke="#366761" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round" marker-end="url(#pnwideto)"/>
<path d="M480 467Q488 467 488 477V479Q488 488 498 488H508" fill="none" stroke="#366761" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round" marker-end="url(#pnwideto)"/>
<a href="https://github.com/thibaut-d/prisme/blob/main/TODO.md" target="_blank" rel="noopener noreferrer" aria-label="TODO.md" tabindex="0"><title>TODO.md</title>
<rect x="519" y="430.5" width="111" height="31" rx="6" fill="#d9eee3" class="node"/>
<g transform="translate(539.42 446) scale(0.92)" fill="none" stroke="#123d3e" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M-6.5 -8.5 H1.5 L6.5 -3.5 V8.5 H-6.5 Z M1.5 -8.5 V-3.5 H6.5 M-3 0H3 M-3 4H1.5"/></g>
<text x="555.42" y="451.28" font-family="Consolas, 'Courier New', monospace" font-size="16" font-weight="700" fill="#123d3e" text-anchor="start" textLength="62.16" lengthAdjust="spacingAndGlyphs">TODO.md</text>
</a>
<a href="https://github.com/thibaut-d/prisme/blob/main/ARCHITECTURE.md" target="_blank" rel="noopener noreferrer" aria-label="ARCHITECTURE.md" tabindex="0"><title>ARCHITECTURE.md</title>
<rect x="639" y="430.5" width="168" height="31" rx="6" fill="#d9eee3" class="node"/>
<g transform="translate(652.4 446) scale(0.92)" fill="none" stroke="#123d3e" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M-6.5 -8.5 H1.5 L6.5 -3.5 V8.5 H-6.5 Z M1.5 -8.5 V-3.5 H6.5 M-3 0H3 M-3 4H1.5"/></g>
<text x="668.4" y="451.28" font-family="Consolas, 'Courier New', monospace" font-size="16" font-weight="700" fill="#123d3e" text-anchor="start" textLength="133.20" lengthAdjust="spacingAndGlyphs">ARCHITECTURE.md</text>
</a>
<a href="https://github.com/thibaut-d/prisme/blob/main/docs/specs/modele.md" target="_blank" rel="noopener noreferrer" aria-label="docs/specs/modele.md" tabindex="0"><title>docs/specs/modele.md</title>
<rect x="519" y="472.5" width="212" height="31" rx="6" fill="#d9eee3" class="node"/>
<g transform="translate(533.31 488) scale(0.92)" fill="none" stroke="#123d3e" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M-6.5 -8.5 H1.5 L6.5 -3.5 V8.5 H-6.5 Z M1.5 -8.5 V-3.5 H6.5 M-3 0H3 M-3 4H1.5"/></g>
<text x="549.31" y="493.214" font-family="Consolas, 'Courier New', monospace" font-size="15.8" font-weight="700" fill="#123d3e" text-anchor="start" textLength="175.38" lengthAdjust="spacingAndGlyphs">docs/specs/modele.md</text>
</a>
<text x="738" y="493" font-family="Arial, Helvetica, sans-serif" font-size="15" font-weight="400" fill="#465e5d" text-anchor="start" >si utile</text>
<a href="https://github.com/thibaut-d/prisme/blob/main/.agents/skills/add-uv-package/SKILL.md" target="_blank" rel="noopener noreferrer" aria-label="Skill add-uv-package" tabindex="0"><title>Skill add-uv-package</title>
<rect x="308" y="526" width="183" height="36" rx="18" fill="#ffe1c8" class="node"/>
<path transform="translate(329.455 544) scale(0.91)" d="M0 -10 L2.1 -3.5 L7 -7 L3.5 -2 L10 0 L3.5 2 L7 7 L2.1 3.5 L0 10 L-2.1 3.5 L-7 7 L-3.5 2 L-10 0 L-3.5 -2 L-7 -7 L-2.1 -3.5 Z" fill="#a73f22"/>
<text x="345.455" y="549.61" font-family="Consolas, 'Courier New', monospace" font-size="17" font-weight="700" fill="#a73f22" text-anchor="start" textLength="132.09" lengthAdjust="spacingAndGlyphs">add-uv-package</text>
</a>
<path d="M502 544 L518 544" fill="none" stroke="#366761" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round" marker-end="url(#pnwideto)"/>
<a href="https://github.com/thibaut-d/prisme/blob/main/docs/architecture/python.md" target="_blank" rel="noopener noreferrer" aria-label="docs/architecture/python.md" tabindex="0"><title>docs/architecture/python.md</title>
<rect x="529" y="526" width="278" height="36" rx="6" fill="#d9eee3" class="node"/>
<g transform="translate(544.12 544) scale(0.92)" fill="none" stroke="#123d3e" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M-6.5 -8.5 H1.5 L6.5 -3.5 V8.5 H-6.5 Z M1.5 -8.5 V-3.5 H6.5 M-3 0H3 M-3 4H1.5"/></g>
<text x="560.12" y="549.28" font-family="Consolas, 'Courier New', monospace" font-size="16" font-weight="700" fill="#123d3e" text-anchor="start" textLength="239.76" lengthAdjust="spacingAndGlyphs">docs/architecture/python.md</text>
</a>
<a href="https://github.com/thibaut-d/prisme/blob/main/.agents/skills/change-api/SKILL.md" target="_blank" rel="noopener noreferrer" aria-label="Skill change-api" tabindex="0"><title>Skill change-api</title>
<rect x="308" y="586" width="153" height="36" rx="18" fill="#ffe1c8" class="node"/>
<path transform="translate(333.325 604) scale(0.91)" d="M0 -10 L2.1 -3.5 L7 -7 L3.5 -2 L10 0 L3.5 2 L7 7 L2.1 3.5 L0 10 L-2.1 3.5 L-7 7 L-3.5 2 L-10 0 L-3.5 -2 L-7 -7 L-2.1 -3.5 Z" fill="#a73f22"/>
<text x="349.325" y="609.61" font-family="Consolas, 'Courier New', monospace" font-size="17" font-weight="700" fill="#a73f22" text-anchor="start" textLength="94.35" lengthAdjust="spacingAndGlyphs">change-api</text>
</a>
<path d="M472 604 L518 604" fill="none" stroke="#366761" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round" marker-end="url(#pnwideto)"/>
<a href="https://github.com/thibaut-d/prisme/blob/main/docs/architecture/http.md" target="_blank" rel="noopener noreferrer" aria-label="docs/architecture/http.md" tabindex="0"><title>docs/architecture/http.md</title>
<rect x="529" y="586" width="278" height="36" rx="6" fill="#d9eee3" class="node"/>
<g transform="translate(553 604) scale(0.92)" fill="none" stroke="#123d3e" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M-6.5 -8.5 H1.5 L6.5 -3.5 V8.5 H-6.5 Z M1.5 -8.5 V-3.5 H6.5 M-3 0H3 M-3 4H1.5"/></g>
<text x="569" y="609.28" font-family="Consolas, 'Courier New', monospace" font-size="16" font-weight="700" fill="#123d3e" text-anchor="start" textLength="222.00" lengthAdjust="spacingAndGlyphs">docs/architecture/http.md</text>
</a>
<a href="https://github.com/thibaut-d/prisme/blob/main/docs/architecture/web.md" target="_blank" rel="noopener noreferrer" aria-label="docs/architecture/web.md" tabindex="0"><title>docs/architecture/web.md</title>
<rect x="308" y="646" width="256" height="36" rx="6" fill="#d9eee3" class="node"/>
<g transform="translate(325.44 664) scale(0.92)" fill="none" stroke="#123d3e" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M-6.5 -8.5 H1.5 L6.5 -3.5 V8.5 H-6.5 Z M1.5 -8.5 V-3.5 H6.5 M-3 0H3 M-3 4H1.5"/></g>
<text x="341.44" y="669.28" font-family="Consolas, 'Courier New', monospace" font-size="16" font-weight="700" fill="#123d3e" text-anchor="start" textLength="213.12" lengthAdjust="spacingAndGlyphs">docs/architecture/web.md</text>
</a>
<path d="M574 664 L600 664" fill="none" stroke="#366761" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round" marker-end="url(#pnwideto)"/>
<text x="614" y="670" font-family="Arial, Helvetica, sans-serif" font-size="16" font-weight="400" fill="#143538" text-anchor="start" >Maquette si nécessaire</text>
<text x="309" y="730" font-family="Arial, Helvetica, sans-serif" font-size="17" font-weight="500" fill="#143538" text-anchor="start" >Code et test associés</text>
<path d="M487 724 L521 724" fill="none" stroke="#366761" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round" marker-end="url(#pnwideto)"/>
<text x="536" y="730" font-family="Arial, Helvetica, sans-serif" font-size="16" font-weight="400" fill="#143538" text-anchor="start" >Reproduire puis tester le correctif</text>
<path d="M28 764H812" fill="none" stroke="#d9cdb7" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"/>
<text x="29" y="805" font-family="Georgia, 'Times New Roman', serif" font-size="25" font-weight="700" fill="#143538" text-anchor="start">Quels contrôles lancer ?</text>
<rect x="27" y="824" width="786" height="54" rx="7" fill="#f6e5c4" />
<text x="43" y="857" font-family="Arial, Helvetica, sans-serif" font-size="17" font-weight="700" fill="#143538" text-anchor="start">À chaque livraison</text>
<path d="M213 851H250" fill="none" stroke="#366761" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round" marker-end="url(#pnwideto)"/>
<a href="https://github.com/thibaut-d/prisme/blob/main/scripts/check.py" target="_blank" rel="noopener noreferrer" aria-label="scripts/check.py" tabindex="0"><title>scripts/check.py</title>
<rect x="260" y="833" width="210" height="36" rx="6" fill="#fffdf8" class="node"/>
<g transform="translate(282.92 851) scale(0.90)" fill="none" stroke="#123d3e" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M-6.5 -8.5 H1.5 L6.5 -3.5 V8.5 H-6.5 Z M1.5 -8.5 V-3.5 H6.5 M-3 0H3 M-3 4H1.5"/></g>
<text x="376" y="856.28" font-family="Consolas, 'Courier New', monospace" font-size="16" font-weight="700" fill="#123d3e" text-anchor="middle">scripts/check.py</text>
</a>
<text x="491" y="857" font-family="Arial, Helvetica, sans-serif" font-size="17" font-weight="400" fill="#143538" text-anchor="start">Contrôles automatiques de la CI</text>
<text x="34" y="922" font-family="Arial, Helvetica, sans-serif" font-size="17" font-weight="700" fill="#143538" text-anchor="start">Après une modification</text>
<path d="M239 916H303" fill="none" stroke="#366761" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round" marker-end="url(#pnwideto)"/>
<a href="https://github.com/thibaut-d/prisme/blob/main/docs/AUDITS.md" target="_blank" rel="noopener noreferrer" aria-label="docs/AUDITS.md" tabindex="0"><title>docs/AUDITS.md</title>
<rect x="313" y="895" width="214" height="42" rx="6" fill="#123d3e" class="node"/>
<g transform="translate(339.14 916) scale(0.90)" fill="none" stroke="#fffdf8" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M-6.5 -8.5 H1.5 L6.5 -3.5 V8.5 H-6.5 Z M1.5 -8.5 V-3.5 H6.5 M-3 0H3 M-3 4H1.5"/></g>
<text x="431" y="921.94" font-family="Consolas, 'Courier New', monospace" font-size="18" font-weight="700" fill="#fffdf8" text-anchor="middle">docs/AUDITS.md</text>
</a>
<path d="M561 916H537" fill="none" stroke="#366761" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round" marker-end="url(#pnwideto)"/>
<a href="https://github.com/thibaut-d/prisme/blob/main/.agents/skills/audit-change/SKILL.md" target="_blank" rel="noopener noreferrer" aria-label="Skill audit-change" tabindex="0"><title>.agents/skills/audit-change/SKILL.md</title>
<rect x="571" y="898" width="160" height="36" rx="18" fill="#ffe1c8" class="node"/>
<path transform="translate(588.44 916) scale(0.91)" d="M0 -10 L2.1 -3.5 L7 -7 L3.5 -2 L10 0 L3.5 2 L7 7 L2.1 3.5 L0 10 L-2.1 3.5 L-7 7 L-3.5 2 L-10 0 L-3.5 -2 L-7 -7 L-2.1 -3.5 Z" fill="#a73f22"/>
<text x="662" y="921.28" font-family="Consolas, 'Courier New', monospace" font-size="16" font-weight="700" fill="#a73f22" text-anchor="middle">audit-change</text>
</a>
<text x="738" y="921" font-family="Arial, Helvetica, sans-serif" font-size="14.8" font-weight="700" fill="#143538" text-anchor="start">Audit ciblé</text>
<path d="M420 937V949H126Q119 949 119 956V962" fill="none" stroke="#366761" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round" marker-end="url(#pnwideto)"/>
<path d="M420 937V949H326Q319 949 319 956V962" fill="none" stroke="#366761" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round" marker-end="url(#pnwideto)"/>
<path d="M420 937V949H514Q521 949 521 956V962" fill="none" stroke="#366761" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round" marker-end="url(#pnwideto)"/>
<path d="M420 937V949H714Q721 949 721 956V962" fill="none" stroke="#366761" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round" marker-end="url(#pnwideto)"/>
<text x="120" y="985" font-family="Arial, Helvetica, sans-serif" font-size="16" font-weight="700" fill="#143538" text-anchor="middle">Calcul</text>
<a href="https://github.com/thibaut-d/prisme/blob/main/docs/audits/science.md" target="_blank" rel="noopener noreferrer" aria-label="science.md" tabindex="0"><title>docs/audits/science.md</title>
<rect x="28" y="995" width="184" height="36" rx="6" fill="#d8eee4" class="node"/>
<g transform="translate(67.2 1013) scale(0.90)" fill="none" stroke="#143538" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M-6.5 -8.5 H1.5 L6.5 -3.5 V8.5 H-6.5 Z M1.5 -8.5 V-3.5 H6.5 M-3 0H3 M-3 4H1.5"/></g>
<text x="131" y="1018.28" font-family="Consolas, 'Courier New', monospace" font-size="16" font-weight="700" fill="#143538" text-anchor="middle">science.md</text>
</a>
<text x="320" y="985" font-family="Arial, Helvetica, sans-serif" font-size="16" font-weight="700" fill="#143538" text-anchor="middle">API</text>
<a href="https://github.com/thibaut-d/prisme/blob/main/docs/audits/contrats.md" target="_blank" rel="noopener noreferrer" aria-label="contrats.md" tabindex="0"><title>docs/audits/contrats.md</title>
<rect x="228" y="995" width="184" height="36" rx="6" fill="#d8eee4" class="node"/>
<g transform="translate(262.32 1013) scale(0.90)" fill="none" stroke="#143538" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M-6.5 -8.5 H1.5 L6.5 -3.5 V8.5 H-6.5 Z M1.5 -8.5 V-3.5 H6.5 M-3 0H3 M-3 4H1.5"/></g>
<text x="331" y="1018.28" font-family="Consolas, 'Courier New', monospace" font-size="16" font-weight="700" fill="#143538" text-anchor="middle">contrats.md</text>
</a>
<text x="520" y="985" font-family="Arial, Helvetica, sans-serif" font-size="16" font-weight="700" fill="#143538" text-anchor="middle">Interface</text>
<a href="https://github.com/thibaut-d/prisme/blob/main/docs/audits/interface.md" target="_blank" rel="noopener noreferrer" aria-label="interface.md" tabindex="0"><title>docs/audits/interface.md</title>
<rect x="428" y="995" width="184" height="36" rx="6" fill="#d8eee4" class="node"/>
<g transform="translate(457.44 1013) scale(0.90)" fill="none" stroke="#143538" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M-6.5 -8.5 H1.5 L6.5 -3.5 V8.5 H-6.5 Z M1.5 -8.5 V-3.5 H6.5 M-3 0H3 M-3 4H1.5"/></g>
<text x="531" y="1018.28" font-family="Consolas, 'Courier New', monospace" font-size="16" font-weight="700" fill="#143538" text-anchor="middle">interface.md</text>
</a>
<text x="720" y="985" font-family="Arial, Helvetica, sans-serif" font-size="16" font-weight="700" fill="#143538" text-anchor="middle">Publication</text>
<a href="https://github.com/thibaut-d/prisme/blob/main/docs/audits/publication.md" target="_blank" rel="noopener noreferrer" aria-label="publication.md" tabindex="0"><title>docs/audits/publication.md</title>
<rect x="628" y="995" width="184" height="36" rx="6" fill="#d8eee4" class="node"/>
<g transform="translate(647.6800000000001 1013) scale(0.90)" fill="none" stroke="#143538" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M-6.5 -8.5 H1.5 L6.5 -3.5 V8.5 H-6.5 Z M1.5 -8.5 V-3.5 H6.5 M-3 0H3 M-3 4H1.5"/></g>
<text x="731" y="1018.28" font-family="Consolas, 'Courier New', monospace" font-size="16" font-weight="700" fill="#143538" text-anchor="middle">publication.md</text>
</a>
<path d="M28 1052H812" fill="none" stroke="#d9cdb7" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round" />
<text x="30" y="1088" font-family="Georgia, 'Times New Roman', serif" font-size="24" font-weight="700" fill="#143538" text-anchor="start">Auditer le projet dans la durée</text>
<text x="810" y="1087" font-family="Arial, Helvetica, sans-serif" font-size="16" font-weight="400" fill="#465e5d" text-anchor="end">Même sans modification récente</text>
<text x="30" y="1126" font-family="Arial, Helvetica, sans-serif" font-size="17" font-weight="700" fill="#143538" text-anchor="start">Sur demande</text>
<path d="M151 1120H178" fill="none" stroke="#366761" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round" marker-end="url(#pnwideto)"/>
<a href="https://github.com/thibaut-d/prisme/blob/main/.agents/skills/audit-change/SKILL.md" target="_blank" rel="noopener noreferrer" aria-label="Skill audit-change" tabindex="0"><title>.agents/skills/audit-change/SKILL.md</title>
<rect x="188" y="1102" width="163" height="36" rx="18" fill="#ffe1c8" class="node"/>
<path transform="translate(206.94 1120) scale(0.91)" d="M0 -10 L2.1 -3.5 L7 -7 L3.5 -2 L10 0 L3.5 2 L7 7 L2.1 3.5 L0 10 L-2.1 3.5 L-7 7 L-3.5 2 L-10 0 L-3.5 -2 L-7 -7 L-2.1 -3.5 Z" fill="#a73f22"/>
<text x="280.5" y="1125.28" font-family="Consolas, 'Courier New', monospace" font-size="16" font-weight="700" fill="#a73f22" text-anchor="middle">audit-change</text>
</a>
<path d="M362 1120H396" fill="none" stroke="#366761" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round" marker-end="url(#pnwideto)"/>
<a href="https://github.com/thibaut-d/prisme/blob/main/docs/AUDITS.md" target="_blank" rel="noopener noreferrer" aria-label="docs/AUDITS.md" tabindex="0"><title>docs/AUDITS.md</title>
<rect x="406" y="1102" width="200" height="36" rx="6" fill="#123d3e" class="node"/>
<g transform="translate(433.68 1120) scale(0.90)" fill="none" stroke="#fffdf8" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M-6.5 -8.5 H1.5 L6.5 -3.5 V8.5 H-6.5 Z M1.5 -8.5 V-3.5 H6.5 M-3 0H3 M-3 4H1.5"/></g>
<text x="517" y="1125.28" font-family="Consolas, 'Courier New', monospace" font-size="16" font-weight="700" fill="#fffdf8" text-anchor="middle">docs/AUDITS.md</text>
</a>
<text x="620" y="1126" font-family="Arial, Helvetica, sans-serif" font-size="16" font-weight="400" fill="#143538" text-anchor="start">Choisir les fiches utiles</text>
<path d="M506 1139V1152H160Q153 1152 153 1159V1164" fill="none" stroke="#366761" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round" marker-end="url(#pnwideto)"/>
<path d="M506 1139V1152H427Q420 1152 420 1159V1164" fill="none" stroke="#366761" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round" marker-end="url(#pnwideto)"/>
<path d="M506 1139V1152H680Q687 1152 687 1159V1164" fill="none" stroke="#366761" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round" marker-end="url(#pnwideto)"/>
<text x="153" y="1186" font-family="Arial, Helvetica, sans-serif" font-size="16" font-weight="700" fill="#143538" text-anchor="middle">Un risque précis</text>
<a href="https://github.com/thibaut-d/prisme/blob/main/docs/audits/catalogue.md" target="_blank" rel="noopener noreferrer" aria-label="catalogue.md" tabindex="0"><title>docs/audits/catalogue.md</title>
<rect x="28" y="1196" width="250" height="35" rx="6" fill="#d8eee4" class="node"/>
<g transform="translate(90.44 1213.5) scale(0.90)" fill="none" stroke="#143538" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M-6.5 -8.5 H1.5 L6.5 -3.5 V8.5 H-6.5 Z M1.5 -8.5 V-3.5 H6.5 M-3 0H3 M-3 4H1.5"/></g>
<text x="164" y="1218.78" font-family="Consolas, 'Courier New', monospace" font-size="16" font-weight="700" fill="#143538" text-anchor="middle">catalogue.md</text>
</a>
<text x="420" y="1186" font-family="Arial, Helvetica, sans-serif" font-size="16" font-weight="700" fill="#143538" text-anchor="middle">Un bilan de santé</text>
<a href="https://github.com/thibaut-d/prisme/blob/main/docs/audits/transversal.md" target="_blank" rel="noopener noreferrer" aria-label="transversal.md" tabindex="0"><title>docs/audits/transversal.md</title>
<rect x="295" y="1196" width="250" height="35" rx="6" fill="#d8eee4" class="node"/>
<g transform="translate(347.68 1213.5) scale(0.90)" fill="none" stroke="#143538" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M-6.5 -8.5 H1.5 L6.5 -3.5 V8.5 H-6.5 Z M1.5 -8.5 V-3.5 H6.5 M-3 0H3 M-3 4H1.5"/></g>
<text x="431" y="1218.78" font-family="Consolas, 'Courier New', monospace" font-size="16" font-weight="700" fill="#143538" text-anchor="middle">transversal.md</text>
</a>
<text x="687" y="1186" font-family="Arial, Helvetica, sans-serif" font-size="16" font-weight="700" fill="#143538" text-anchor="middle">Les six personas</text>
<a href="https://github.com/thibaut-d/prisme/blob/main/docs/audits/personas/README.md" target="_blank" rel="noopener noreferrer" aria-label="personas/" tabindex="0"><title>docs/audits/personas/README.md</title>
<rect x="562" y="1196" width="250" height="35" rx="6" fill="#d8eee4" class="node"/>
<g transform="translate(639.08 1213.5) scale(0.90)" fill="none" stroke="#143538" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M-6.5 -8.5 H1.5 L6.5 -3.5 V8.5 H-6.5 Z M1.5 -8.5 V-3.5 H6.5 M-3 0H3 M-3 4H1.5"/></g>
<text x="698" y="1218.78" font-family="Consolas, 'Courier New', monospace" font-size="16" font-weight="700" fill="#143538" text-anchor="middle">personas/</text>
</a>
<rect x="27" y="1250" width="786" height="51" rx="7" fill="#123d3e" />
<text x="42" y="1281" font-family="Arial, Helvetica, sans-serif" font-size="17" font-weight="700" fill="#ffce7e" text-anchor="start">Modèle</text>
<a href="https://github.com/thibaut-d/prisme/blob/main/docs/audits/rapport.md" target="_blank" rel="noopener noreferrer" aria-label="rapport.md" tabindex="0"><title>docs/audits/rapport.md</title>
<rect x="123" y="1259" width="151" height="33" rx="6" fill="#fffdf8" class="node"/>
<g transform="translate(145.7 1275.5) scale(0.90)" fill="none" stroke="#123d3e" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M-6.5 -8.5 H1.5 L6.5 -3.5 V8.5 H-6.5 Z M1.5 -8.5 V-3.5 H6.5 M-3 0H3 M-3 4H1.5"/></g>
<text x="209.5" y="1280.78" font-family="Consolas, 'Courier New', monospace" font-size="16" font-weight="700" fill="#123d3e" text-anchor="middle">rapport.md</text>
</a>
<text x="287" y="1281" font-family="Arial, Helvetica, sans-serif" font-size="16" font-weight="400" fill="#fffdf8" text-anchor="start">Rapport local</text>
<text x="450" y="1281" font-family="Arial, Helvetica, sans-serif" font-size="16" font-weight="400" fill="#fffdf8" text-anchor="start">Actions à suivre</text>
<path d="M588 1276H643" fill="none" stroke="#d9cdb7" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round" />
<path d="M644 1276l-7 -4v8Z" fill="#fffdf8"/>
<a href="https://github.com/thibaut-d/prisme/blob/main/TODO.md" target="_blank" rel="noopener noreferrer" aria-label="TODO.md" tabindex="0"><title>TODO.md</title>
<rect x="658" y="1259" width="139" height="33" rx="6" fill="#fffdf8" class="node"/>
<g transform="translate(689.34 1275.5) scale(0.90)" fill="none" stroke="#123d3e" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M-6.5 -8.5 H1.5 L6.5 -3.5 V8.5 H-6.5 Z M1.5 -8.5 V-3.5 H6.5 M-3 0H3 M-3 4H1.5"/></g>
<text x="738.5" y="1280.78" font-family="Consolas, 'Courier New', monospace" font-size="16" font-weight="700" fill="#123d3e" text-anchor="middle">TODO.md</text>
</a>
</svg>
<svg xmlns="http://www.w3.org/2000/svg" class="prisme-map map-phone" width="352" height="1832" viewBox="0 0 352 1832" role="group" aria-labelledby="pnphonetitle pnphonedesc" lang="fr"><title id="pnphonetitle">Comment l’agent s’oriente</title><desc id="pnphonedesc">Claude Code lit CLAUDE.md, qui importe AGENTS.md. Codex lit AGENTS.md directement. Les branches indiquent les fichiers et les skills utiles selon la tâche. Les contrôles automatiques, les audits ciblés et les revues de fond ont chacun leur parcours. Un audit avec suivi produit un rapport local et des actions dans le TODO. Les liens ouvrent le dépôt public.</desc>
<defs><marker id="pnphoneto" orient="auto" markerWidth="8" markerHeight="8" refX="6.3" refY="4" markerUnits="userSpaceOnUse"><path d="M0 0 L7.5 4 L0 8 L1.7 4 Z" fill="#366761"/></marker></defs>
<style>.map-phone a{cursor:pointer;outline:none}.map-phone a:hover .node,.map-phone a:focus .node{stroke:#ad4728;stroke-width:2.5}.map-phone a:hover text,.map-phone a:focus text{text-decoration:underline}</style>
<rect x="1" y="1" width="350" height="1830" rx="14" fill="#fff7e9" stroke="#e1cfb1" stroke-width="1.5"/>
<text x="16" y="35" font-family="Georgia, 'Times New Roman', serif" font-size="22" font-weight="700" fill="#143538" text-anchor="start" >Comment l’agent s’oriente</text>
<g transform="translate(27 61) scale(0.84)" fill="none" stroke="#123d3e" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M-6.5 -8.5 H1.5 L6.5 -3.5 V8.5 H-6.5 Z M1.5 -8.5 V-3.5 H6.5 M-3 0H3 M-3 4H1.5"/></g>
<text x="41" y="66" font-family="Arial, Helvetica, sans-serif" font-size="14" font-weight="600" fill="#123d3e" text-anchor="start" >Document</text>
<path transform="translate(147 61) scale(0.82)" d="M0 -10 L2.1 -3.5 L7 -7 L3.5 -2 L10 0 L3.5 2 L7 7 L2.1 3.5 L0 10 L-2.1 3.5 L-7 7 L-3.5 2 L-10 0 L-3.5 -2 L-7 -7 L-2.1 -3.5 Z" fill="#a73f22"/>
<text x="161" y="66" font-family="Arial, Helvetica, sans-serif" font-size="14" font-weight="700" fill="#a73f22" text-anchor="start" >Skill</text>
<text x="195" y="66" font-family="Consolas, 'Courier New', monospace" font-size="14" font-weight="400" fill="#a73f22" text-anchor="start" >(SKILL.md)</text>
<path d="M16 79H336" fill="none" stroke="#d9cdb7" stroke-width="1.3" stroke-linejoin="round" stroke-linecap="round"/>
<g transform="translate(34 112) scale(0.76)">
<path d="M0 -12 V-22" fill="none" stroke="#123d3e" stroke-width="3.8" stroke-linejoin="round" stroke-linecap="round"/>
<circle cx="0" cy="-22.6" r="4.6" fill="#efaf38"/>
<rect x="-24" y="-5" width="48" height="13" rx="4" fill="#123d3e" />
<rect x="-20" y="-15" width="40" height="33" rx="9" fill="#d75e31" />
<rect x="-16" y="-9" width="32" height="20" rx="6" fill="#fff7e9" />
<rect x="-14.5" y="-7.5" width="29" height="17" rx="5" fill="#123d3e" />
<circle cx="-6.3" cy="1" r="2.7" fill="#fff7e9"/>
<circle cx="6.3" cy="1" r="2.7" fill="#fff7e9"/>
</g>
<text x="61" y="117" font-family="Arial, Helvetica, sans-serif" font-size="15" font-weight="700" fill="#143538" text-anchor="start" >Claude Code</text>
<path d="M159 112 L189 112" fill="none" stroke="#366761" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round" marker-end="url(#pnphoneto)"/>
<a href="https://github.com/thibaut-d/prisme/blob/main/CLAUDE.md" target="_blank" rel="noopener noreferrer" aria-label="CLAUDE.md" tabindex="0"><title>CLAUDE.md</title>
<rect x="198" y="94" width="136" height="36" rx="6" fill="#d9eee3" class="node"/>
<g transform="translate(222.04 112) scale(0.92)" fill="none" stroke="#123d3e" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M-6.5 -8.5 H1.5 L6.5 -3.5 V8.5 H-6.5 Z M1.5 -8.5 V-3.5 H6.5 M-3 0H3 M-3 4H1.5"/></g>
<text x="238.04" y="117.28" font-family="Consolas, 'Courier New', monospace" font-size="16" font-weight="700" fill="#123d3e" text-anchor="start" textLength="79.92" lengthAdjust="spacingAndGlyphs">CLAUDE.md</text>
</a>
<path d="M266 131 L266 155" fill="none" stroke="#366761" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round" marker-end="url(#pnphoneto)"/>
<text x="253" y="148" font-family="Arial, Helvetica, sans-serif" font-size="13" font-weight="500" fill="#465e5d" text-anchor="end" >importe</text>
<g transform="translate(34 178) scale(0.76)">
<path d="M0 -12 V-22" fill="none" stroke="#123d3e" stroke-width="3.8" stroke-linejoin="round" stroke-linecap="round"/>
<circle cx="0" cy="-22.6" r="4.6" fill="#efaf38"/>
<rect x="-24" y="-5" width="48" height="13" rx="4" fill="#123d3e" />
<rect x="-20" y="-15" width="40" height="33" rx="9" fill="#498d82" />
<rect x="-16" y="-9" width="32" height="20" rx="6" fill="#fff7e9" />
<rect x="-14.5" y="-7.5" width="29" height="17" rx="5" fill="#123d3e" />
<circle cx="-6.3" cy="1" r="2.7" fill="#fff7e9"/>
<circle cx="6.3" cy="1" r="2.7" fill="#fff7e9"/>
</g>
<text x="61" y="183" font-family="Arial, Helvetica, sans-serif" font-size="15" font-weight="700" fill="#143538" text-anchor="start" >Codex</text>
<path d="M117 178 L189 178" fill="none" stroke="#366761" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round" marker-end="url(#pnphoneto)"/>
<a href="https://github.com/thibaut-d/prisme/blob/main/AGENTS.md" target="_blank" rel="noopener noreferrer" aria-label="AGENTS.md" tabindex="0"><title>AGENTS.md</title>
<rect x="198" y="160" width="136" height="36" rx="6" fill="#123d3e" class="node"/>
<g transform="translate(222.04 178) scale(0.92)" fill="none" stroke="#fffdf8" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M-6.5 -8.5 H1.5 L6.5 -3.5 V8.5 H-6.5 Z M1.5 -8.5 V-3.5 H6.5 M-3 0H3 M-3 4H1.5"/></g>
<text x="238.04" y="183.28" font-family="Consolas, 'Courier New', monospace" font-size="16" font-weight="700" fill="#fffdf8" text-anchor="start" textLength="79.92" lengthAdjust="spacingAndGlyphs">AGENTS.md</text>
</a>
<path d="M266 197 L266 214" fill="none" stroke="#366761" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round" marker-end="url(#pnphoneto)"/>
<rect x="14" y="220" width="324" height="98" rx="8" fill="#123d3e" />
<text x="176" y="243" font-family="Arial, Helvetica, sans-serif" font-size="16" font-weight="700" fill="#ffcb71" text-anchor="middle" >Avant de coder</text>
<text x="176" y="266" font-family="Arial, Helvetica, sans-serif" font-size="15" font-weight="400" fill="#fffdf8" text-anchor="middle" >État de Git, code et test le plus proche</text>
<a href="https://github.com/thibaut-d/prisme/blob/main/docs/CODE_GUIDE.md" target="_blank" rel="noopener noreferrer" aria-label="docs/CODE_GUIDE.md" tabindex="0"><title>docs/CODE_GUIDE.md</title>
<rect x="76" y="275" width="200" height="32" rx="6" fill="#fffdf8" class="node"/>
<g transform="translate(93.07899999999998 291) scale(0.92)" fill="none" stroke="#123d3e" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M-6.5 -8.5 H1.5 L6.5 -3.5 V8.5 H-6.5 Z M1.5 -8.5 V-3.5 H6.5 M-3 0H3 M-3 4H1.5"/></g>
<text x="109.07899999999998" y="296.214" font-family="Consolas, 'Courier New', monospace" font-size="15.8" font-weight="700" fill="#123d3e" text-anchor="start" textLength="157.84" lengthAdjust="spacingAndGlyphs">docs/CODE_GUIDE.md</text>
</a>
<text x="16" y="354" font-family="Georgia, 'Times New Roman', serif" font-size="22" font-weight="700" fill="#143538" text-anchor="start" >Selon la tâche</text>
<text x="16" y="376" font-family="Arial, Helvetica, sans-serif" font-size="14.4" font-weight="400" fill="#465e5d" text-anchor="start" >Plusieurs branches peuvent se combiner.</text>
<path d="M21 394V1061" fill="none" stroke="#366761" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round"/>
<circle cx="21" cy="394" r="3.8" fill="#366761"/>
<path d="M21 392 V398 Q21 411 34 411 H38" fill="none" stroke="#366761" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round" marker-end="url(#pnphoneto)"/>
<text x="47" y="416" font-family="Arial, Helvetica, sans-serif" font-size="16" font-weight="700" fill="#143538" text-anchor="start" >Reprendre une tâche</text>
<path d="M47 494 H334" fill="none" stroke="#d9cdb7" stroke-width="1" stroke-linejoin="round" stroke-linecap="round"/>
<path d="M21 498 V504 Q21 517 34 517 H38" fill="none" stroke="#366761" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round" marker-end="url(#pnphoneto)"/>
<text x="47" y="522" font-family="Arial, Helvetica, sans-serif" font-size="16" font-weight="700" fill="#143538" text-anchor="start" >Revoir la structure</text>
<path d="M47 601 H334" fill="none" stroke="#d9cdb7" stroke-width="1" stroke-linejoin="round" stroke-linecap="round"/>
<path d="M21 605 V611 Q21 624 34 624 H38" fill="none" stroke="#366761" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round" marker-end="url(#pnphoneto)"/>
<text x="47" y="629" font-family="Arial, Helvetica, sans-serif" font-size="16" font-weight="700" fill="#143538" text-anchor="start" >Préparer un plan</text>
<path d="M47 733 H334" fill="none" stroke="#d9cdb7" stroke-width="1" stroke-linejoin="round" stroke-linecap="round"/>
<path d="M21 737 V743 Q21 756 34 756 H38" fill="none" stroke="#366761" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round" marker-end="url(#pnphoneto)"/>
<text x="47" y="761" font-family="Arial, Helvetica, sans-serif" font-size="16" font-weight="700" fill="#143538" text-anchor="start" >Créer une bibliothèque</text>
<path d="M47 864 H334" fill="none" stroke="#d9cdb7" stroke-width="1" stroke-linejoin="round" stroke-linecap="round"/>
<path d="M21 868 V874 Q21 887 34 887 H38" fill="none" stroke="#366761" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round" marker-end="url(#pnphoneto)"/>
<text x="47" y="892" font-family="Arial, Helvetica, sans-serif" font-size="16" font-weight="700" fill="#143538" text-anchor="start" >Modifier l’API</text>
<path d="M47 955 H334" fill="none" stroke="#d9cdb7" stroke-width="1" stroke-linejoin="round" stroke-linecap="round"/>
<path d="M21 959 V965 Q21 978 34 978 H38" fill="none" stroke="#366761" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round" marker-end="url(#pnphoneto)"/>
<text x="47" y="983" font-family="Arial, Helvetica, sans-serif" font-size="16" font-weight="700" fill="#143538" text-anchor="start" >Modifier l’interface</text>
<path d="M47 1057 H334" fill="none" stroke="#d9cdb7" stroke-width="1" stroke-linejoin="round" stroke-linecap="round"/>
<path d="M21 1061 V1067 Q21 1080 34 1080 H38" fill="none" stroke="#366761" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round" marker-end="url(#pnphoneto)"/>
<text x="47" y="1085" font-family="Arial, Helvetica, sans-serif" font-size="16" font-weight="700" fill="#143538" text-anchor="start" >Corriger un défaut</text>
<a href="https://github.com/thibaut-d/prisme/blob/main/TODO.md" target="_blank" rel="noopener noreferrer" aria-label="TODO.md" tabindex="0"><title>TODO.md</title>
<rect x="47" y="428.5" width="109" height="31" rx="6" fill="#d9eee3" class="node"/>
<g transform="translate(67.39125 444) scale(0.92)" fill="none" stroke="#123d3e" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M-6.5 -8.5 H1.5 L6.5 -3.5 V8.5 H-6.5 Z M1.5 -8.5 V-3.5 H6.5 M-3 0H3 M-3 4H1.5"/></g>
<text x="83.39125" y="449.115" font-family="Consolas, 'Courier New', monospace" font-size="15.5" font-weight="700" fill="#123d3e" text-anchor="start" textLength="60.22" lengthAdjust="spacingAndGlyphs">TODO.md</text>
</a>
<path d="M164 444 L181 444" fill="none" stroke="#366761" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round" marker-end="url(#pnphoneto)"/>
<a href="https://github.com/thibaut-d/prisme/tree/main/todo" target="_blank" rel="noopener noreferrer" aria-label="Fiche de suivi" tabindex="0"><title>Fiche de suivi</title>
<rect x="190" y="428" width="142" height="32" rx="4" fill="#fffdf8" class="node" stroke="#cbc4b1" stroke-width="1"/>
<text x="261" y="449.25" font-family="Arial, Helvetica, sans-serif" font-size="14.8" font-weight="500" fill="#123d3e" text-anchor="middle" >Fiche de suivi</text>
</a>
<text x="47" y="476" font-family="Arial, Helvetica, sans-serif" font-size="14.6" font-weight="400" fill="#465e5d" text-anchor="start" >Relire la dernière vérification.</text>
<a href="https://github.com/thibaut-d/prisme/blob/main/ARCHITECTURE.md" target="_blank" rel="noopener noreferrer" aria-label="ARCHITECTURE.md" tabindex="0"><title>ARCHITECTURE.md</title>
<rect x="47" y="528.5" width="177" height="31" rx="6" fill="#d9eee3" class="node"/>
<g transform="translate(66.98124999999999 544) scale(0.92)" fill="none" stroke="#123d3e" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M-6.5 -8.5 H1.5 L6.5 -3.5 V8.5 H-6.5 Z M1.5 -8.5 V-3.5 H6.5 M-3 0H3 M-3 4H1.5"/></g>
<text x="82.98124999999999" y="549.115" font-family="Consolas, 'Courier New', monospace" font-size="15.5" font-weight="700" fill="#123d3e" text-anchor="start" textLength="129.04" lengthAdjust="spacingAndGlyphs">ARCHITECTURE.md</text>
</a>
<path d="M58 565V568Q58 578 69 578 H70" fill="none" stroke="#366761" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" marker-end="url(#pnphoneto)"/>
<a href="https://github.com/thibaut-d/prisme/tree/main/docs/architecture" target="_blank" rel="noopener noreferrer" aria-label="Composants et dépendances" tabindex="0"><title>Composants et dépendances</title>
<rect x="76" y="562" width="245" height="32" rx="4" fill="#fffdf8" class="node" stroke="#cbc4b1" stroke-width="1"/>
<text x="198.5" y="583.25" font-family="Arial, Helvetica, sans-serif" font-size="14.5" font-weight="500" fill="#123d3e" text-anchor="middle" >Composants et dépendances</text>
</a>
<a href="https://github.com/thibaut-d/prisme/blob/main/.agents/skills/plan-change/SKILL.md" target="_blank" rel="noopener noreferrer" aria-label="Skill plan-change" tabindex="0"><title>Skill plan-change</title>
<rect x="201" y="606" width="135" height="36" rx="18" fill="#ffe1c8" class="node"/>
<path transform="translate(219.62825 624) scale(0.91)" d="M0 -10 L2.1 -3.5 L7 -7 L3.5 -2 L10 0 L3.5 2 L7 7 L2.1 3.5 L0 10 L-2.1 3.5 L-7 7 L-3.5 2 L-10 0 L-3.5 -2 L-7 -7 L-2.1 -3.5 Z" fill="#a73f22"/>
<text x="235.62825" y="628.851" font-family="Consolas, 'Courier New', monospace" font-size="14.7" font-weight="700" fill="#a73f22" text-anchor="start" textLength="89.74" lengthAdjust="spacingAndGlyphs">plan-change</text>
</a>
<path d="M58 643V648Q58 658 68 658H72" fill="none" stroke="#366761" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round" marker-end="url(#pnphoneto)"/>
<a href="https://github.com/thibaut-d/prisme/blob/main/TODO.md" target="_blank" rel="noopener noreferrer" aria-label="TODO.md" tabindex="0"><title>TODO.md</title>
<rect x="81" y="642.5" width="91" height="31" rx="6" fill="#d9eee3" class="node"/>
<g transform="translate(94.33375 658) scale(0.92)" fill="none" stroke="#123d3e" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M-6.5 -8.5 H1.5 L6.5 -3.5 V8.5 H-6.5 Z M1.5 -8.5 V-3.5 H6.5 M-3 0H3 M-3 4H1.5"/></g>
<text x="110.33375" y="662.785" font-family="Consolas, 'Courier New', monospace" font-size="14.5" font-weight="700" fill="#123d3e" text-anchor="start" textLength="56.33" lengthAdjust="spacingAndGlyphs">TODO.md</text>
</a>
<a href="https://github.com/thibaut-d/prisme/blob/main/ARCHITECTURE.md" target="_blank" rel="noopener noreferrer" aria-label="ARCHITECTURE.md" tabindex="0"><title>ARCHITECTURE.md</title>
<rect x="179" y="642.5" width="155" height="31" rx="6" fill="#d9eee3" class="node"/>
<g transform="translate(191.7275 658) scale(0.92)" fill="none" stroke="#123d3e" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M-6.5 -8.5 H1.5 L6.5 -3.5 V8.5 H-6.5 Z M1.5 -8.5 V-3.5 H6.5 M-3 0H3 M-3 4H1.5"/></g>
<text x="207.7275" y="662.818" font-family="Consolas, 'Courier New', monospace" font-size="14.6" font-weight="700" fill="#123d3e" text-anchor="start" textLength="121.55" lengthAdjust="spacingAndGlyphs">ARCHITECTURE.md</text>
</a>
<path d="M58 648 V687 Q58 697 68 697 H72" fill="none" stroke="#366761" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round" marker-end="url(#pnphoneto)"/>
<a href="https://github.com/thibaut-d/prisme/blob/main/docs/specs/modele.md" target="_blank" rel="noopener noreferrer" aria-label="docs/specs/modele.md" tabindex="0"><title>docs/specs/modele.md</title>
<rect x="81" y="681.5" width="190" height="31" rx="6" fill="#d9eee3" class="node"/>
<g transform="translate(92.63499999999999 697) scale(0.92)" fill="none" stroke="#123d3e" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M-6.5 -8.5 H1.5 L6.5 -3.5 V8.5 H-6.5 Z M1.5 -8.5 V-3.5 H6.5 M-3 0H3 M-3 4H1.5"/></g>
<text x="108.63499999999999" y="701.719" font-family="Consolas, 'Courier New', monospace" font-size="14.3" font-weight="700" fill="#123d3e" text-anchor="start" textLength="158.73" lengthAdjust="spacingAndGlyphs">docs/specs/modele.md</text>
</a>
<text x="279" y="702" font-family="Arial, Helvetica, sans-serif" font-size="14.3" font-weight="400" fill="#465e5d" text-anchor="start" >si utile</text>
<a href="https://github.com/thibaut-d/prisme/blob/main/.agents/skills/add-uv-package/SKILL.md" target="_blank" rel="noopener noreferrer" aria-label="Skill add-uv-package" tabindex="0"><title>Skill add-uv-package</title>
<rect x="47" y="773" width="168" height="36" rx="18" fill="#ffe1c8" class="node"/>
<path transform="translate(66.7825 791) scale(0.91)" d="M0 -10 L2.1 -3.5 L7 -7 L3.5 -2 L10 0 L3.5 2 L7 7 L2.1 3.5 L0 10 L-2.1 3.5 L-7 7 L-3.5 2 L-10 0 L-3.5 -2 L-7 -7 L-2.1 -3.5 Z" fill="#a73f22"/>
<text x="82.7825" y="796.115" font-family="Consolas, 'Courier New', monospace" font-size="15.5" font-weight="700" fill="#a73f22" text-anchor="start" textLength="120.44" lengthAdjust="spacingAndGlyphs">add-uv-package</text>
</a>
<path d="M59 810 V818Q59 831 70 831 H76" fill="none" stroke="#366761" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" marker-end="url(#pnphoneto)"/>
<a href="https://github.com/thibaut-d/prisme/blob/main/docs/architecture/python.md" target="_blank" rel="noopener noreferrer" aria-label="docs/architecture/python.md" tabindex="0"><title>docs/architecture/python.md</title>
<rect x="84" y="815.5" width="252" height="31" rx="6" fill="#d9eee3" class="node"/>
<g transform="translate(99.6065 831) scale(0.92)" fill="none" stroke="#123d3e" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M-6.5 -8.5 H1.5 L6.5 -3.5 V8.5 H-6.5 Z M1.5 -8.5 V-3.5 H6.5 M-3 0H3 M-3 4H1.5"/></g>
<text x="115.6065" y="835.686" font-family="Consolas, 'Courier New', monospace" font-size="14.2" font-weight="700" fill="#123d3e" text-anchor="start" textLength="212.79" lengthAdjust="spacingAndGlyphs">docs/architecture/python.md</text>
</a>
<a href="https://github.com/thibaut-d/prisme/blob/main/.agents/skills/change-api/SKILL.md" target="_blank" rel="noopener noreferrer" aria-label="Skill change-api" tabindex="0"><title>Skill change-api</title>
<rect x="186" y="869" width="146" height="36" rx="18" fill="#ffe1c8" class="node"/>
<path transform="translate(212.265 887) scale(0.91)" d="M0 -10 L2.1 -3.5 L7 -7 L3.5 -2 L10 0 L3.5 2 L7 7 L2.1 3.5 L0 10 L-2.1 3.5 L-7 7 L-3.5 2 L-10 0 L-3.5 -2 L-7 -7 L-2.1 -3.5 Z" fill="#a73f22"/>
<text x="228.265" y="892.082" font-family="Consolas, 'Courier New', monospace" font-size="15.4" font-weight="700" fill="#a73f22" text-anchor="start" textLength="85.47" lengthAdjust="spacingAndGlyphs">change-api</text>
</a>
<path d="M59 901 V906Q59 924 70 924 H76" fill="none" stroke="#366761" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" marker-end="url(#pnphoneto)"/>
<a href="https://github.com/thibaut-d/prisme/blob/main/docs/architecture/http.md" target="_blank" rel="noopener noreferrer" aria-label="docs/architecture/http.md" tabindex="0"><title>docs/architecture/http.md</title>
<rect x="84" y="909" width="250" height="30" rx="6" fill="#d9eee3" class="node"/>
<g transform="translate(103.01875 924) scale(0.92)" fill="none" stroke="#123d3e" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M-6.5 -8.5 H1.5 L6.5 -3.5 V8.5 H-6.5 Z M1.5 -8.5 V-3.5 H6.5 M-3 0H3 M-3 4H1.5"/></g>
<text x="119.01875" y="928.851" font-family="Consolas, 'Courier New', monospace" font-size="14.7" font-weight="700" fill="#123d3e" text-anchor="start" textLength="203.96" lengthAdjust="spacingAndGlyphs">docs/architecture/http.md</text>
</a>
<a href="https://github.com/thibaut-d/prisme/blob/main/docs/architecture/web.md" target="_blank" rel="noopener noreferrer" aria-label="docs/architecture/web.md" tabindex="0"><title>docs/architecture/web.md</title>
<rect x="47" y="996.5" width="262" height="31" rx="6" fill="#d9eee3" class="node"/>
<g transform="translate(70.76999999999998 1012) scale(0.92)" fill="none" stroke="#123d3e" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M-6.5 -8.5 H1.5 L6.5 -3.5 V8.5 H-6.5 Z M1.5 -8.5 V-3.5 H6.5 M-3 0H3 M-3 4H1.5"/></g>
<text x="86.76999999999998" y="1017.115" font-family="Consolas, 'Courier New', monospace" font-size="15.5" font-weight="700" fill="#123d3e" text-anchor="start" textLength="206.46" lengthAdjust="spacingAndGlyphs">docs/architecture/web.md</text>
</a>
<text x="47" y="1048" font-family="Arial, Helvetica, sans-serif" font-size="14.7" font-weight="400" fill="#465e5d" text-anchor="start" >Maquette si nécessaire</text>
<text x="47" y="1109" font-family="Arial, Helvetica, sans-serif" font-size="15" font-weight="500" fill="#143538" text-anchor="start" >Code et test associés</text>
<text x="47" y="1131" font-family="Arial, Helvetica, sans-serif" font-size="14.7" font-weight="400" fill="#465e5d" text-anchor="start" >Reproduire puis tester le correctif.</text>
<path d="M16 1150H336" fill="none" stroke="#d9cdb7" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"/>
<text x="16" y="1185" font-family="Georgia, 'Times New Roman', serif" font-size="22" font-weight="700" fill="#143538" text-anchor="start">Quels contrôles lancer ?</text>
<rect x="11" y="1200" width="330" height="49" rx="7" fill="#f6e5c4" />
<text x="19" y="1230" font-family="Arial, Helvetica, sans-serif" font-size="15" font-weight="700" fill="#143538" text-anchor="start">Livraison · CI</text>
<a href="https://github.com/thibaut-d/prisme/blob/main/scripts/check.py" target="_blank" rel="noopener noreferrer" aria-label="scripts/check.py" tabindex="0"><title>scripts/check.py</title>
<rect x="146" y="1208" width="185" height="33" rx="6" fill="#fffdf8" class="node"/>
<g transform="translate(164.716 1224.5) scale(0.90)" fill="none" stroke="#123d3e" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M-6.5 -8.5 H1.5 L6.5 -3.5 V8.5 H-6.5 Z M1.5 -8.5 V-3.5 H6.5 M-3 0H3 M-3 4H1.5"/></g>
<text x="249.5" y="1229.219" font-family="Consolas, 'Courier New', monospace" font-size="14.3" font-weight="700" fill="#123d3e" text-anchor="middle">scripts/check.py</text>
</a>
<text x="16" y="1279" font-family="Arial, Helvetica, sans-serif" font-size="14.5" font-weight="700" fill="#143538" text-anchor="start">Après une modification</text>
<text x="228" y="1279" font-family="Arial, Helvetica, sans-serif" font-size="14.5" font-weight="700" fill="#143538" text-anchor="start">Audit ciblé</text>
<a href="https://github.com/thibaut-d/prisme/blob/main/.agents/skills/audit-change/SKILL.md" target="_blank" rel="noopener noreferrer" aria-label="Skill audit-change" tabindex="0"><title>.agents/skills/audit-change/SKILL.md</title>
<rect x="190" y="1289" width="142" height="35" rx="17.5" fill="#ffe1c8" class="node"/>
<path transform="translate(203.93 1306.5) scale(0.91)" d="M0 -10 L2.1 -3.5 L7 -7 L3.5 -2 L10 0 L3.5 2 L7 7 L2.1 3.5 L0 10 L-2.1 3.5 L-7 7 L-3.5 2 L-10 0 L-3.5 -2 L-7 -7 L-2.1 -3.5 Z" fill="#a73f22"/>
<text x="272" y="1311.285" font-family="Consolas, 'Courier New', monospace" font-size="14.5" font-weight="700" fill="#a73f22" text-anchor="middle">audit-change</text>
</a>
<path d="M90 1291V1318Q90 1330 105 1330H113Q122 1330 122 1342" fill="none" stroke="#366761" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round" marker-end="url(#pnphoneto)"/>
<path d="M262 1324V1325Q262 1331 254 1331H240Q230 1331 230 1342" fill="none" stroke="#366761" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round" marker-end="url(#pnphoneto)"/>
<a href="https://github.com/thibaut-d/prisme/blob/main/docs/AUDITS.md" target="_blank" rel="noopener noreferrer" aria-label="docs/AUDITS.md" tabindex="0"><title>docs/AUDITS.md</title>
<rect x="66" y="1349" width="220" height="36" rx="6" fill="#123d3e" class="node"/>
<g transform="translate(103.68 1367) scale(0.90)" fill="none" stroke="#fffdf8" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M-6.5 -8.5 H1.5 L6.5 -3.5 V8.5 H-6.5 Z M1.5 -8.5 V-3.5 H6.5 M-3 0H3 M-3 4H1.5"/></g>
<text x="187" y="1372.28" font-family="Consolas, 'Courier New', monospace" font-size="16" font-weight="700" fill="#fffdf8" text-anchor="middle">docs/AUDITS.md</text>
</a>
<text x="94" y="1411" font-family="Arial, Helvetica, sans-serif" font-size="14.3" font-weight="700" fill="#143538" text-anchor="middle">Calcul</text>
<a href="https://github.com/thibaut-d/prisme/blob/main/docs/audits/science.md" target="_blank" rel="noopener noreferrer" aria-label="science.md" tabindex="0"><title>docs/audits/science.md</title>
<rect x="14" y="1418" width="160" height="30" rx="6" fill="#d8eee4" class="node"/>
<g transform="translate(47.910000000000004 1433) scale(0.90)" fill="none" stroke="#143538" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M-6.5 -8.5 H1.5 L6.5 -3.5 V8.5 H-6.5 Z M1.5 -8.5 V-3.5 H6.5 M-3 0H3 M-3 4H1.5"/></g>
<text x="105" y="1437.554" font-family="Consolas, 'Courier New', monospace" font-size="13.8" font-weight="700" fill="#143538" text-anchor="middle">science.md</text>
</a>
<text x="258" y="1411" font-family="Arial, Helvetica, sans-serif" font-size="14.3" font-weight="700" fill="#143538" text-anchor="middle">API</text>
<a href="https://github.com/thibaut-d/prisme/blob/main/docs/audits/contrats.md" target="_blank" rel="noopener noreferrer" aria-label="contrats.md" tabindex="0"><title>docs/audits/contrats.md</title>
<rect x="178" y="1418" width="160" height="30" rx="6" fill="#d8eee4" class="node"/>
<g transform="translate(207.701 1433) scale(0.90)" fill="none" stroke="#143538" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M-6.5 -8.5 H1.5 L6.5 -3.5 V8.5 H-6.5 Z M1.5 -8.5 V-3.5 H6.5 M-3 0H3 M-3 4H1.5"/></g>
<text x="269" y="1437.554" font-family="Consolas, 'Courier New', monospace" font-size="13.8" font-weight="700" fill="#143538" text-anchor="middle">contrats.md</text>
</a>
<text x="94" y="1474" font-family="Arial, Helvetica, sans-serif" font-size="14.3" font-weight="700" fill="#143538" text-anchor="middle">Interface</text>
<a href="https://github.com/thibaut-d/prisme/blob/main/docs/audits/interface.md" target="_blank" rel="noopener noreferrer" aria-label="interface.md" tabindex="0"><title>docs/audits/interface.md</title>
<rect x="14" y="1481" width="160" height="30" rx="6" fill="#d8eee4" class="node"/>
<g transform="translate(39.492 1496) scale(0.90)" fill="none" stroke="#143538" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M-6.5 -8.5 H1.5 L6.5 -3.5 V8.5 H-6.5 Z M1.5 -8.5 V-3.5 H6.5 M-3 0H3 M-3 4H1.5"/></g>
<text x="105" y="1500.554" font-family="Consolas, 'Courier New', monospace" font-size="13.8" font-weight="700" fill="#143538" text-anchor="middle">interface.md</text>
</a>
<text x="258" y="1474" font-family="Arial, Helvetica, sans-serif" font-size="14.3" font-weight="700" fill="#143538" text-anchor="middle">Publication</text>
<a href="https://github.com/thibaut-d/prisme/blob/main/docs/audits/publication.md" target="_blank" rel="noopener noreferrer" aria-label="publication.md" tabindex="0"><title>docs/audits/publication.md</title>
<rect x="178" y="1481" width="160" height="30" rx="6" fill="#d8eee4" class="node"/>
<g transform="translate(195.074 1496) scale(0.90)" fill="none" stroke="#143538" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M-6.5 -8.5 H1.5 L6.5 -3.5 V8.5 H-6.5 Z M1.5 -8.5 V-3.5 H6.5 M-3 0H3 M-3 4H1.5"/></g>
<text x="269" y="1500.554" font-family="Consolas, 'Courier New', monospace" font-size="13.8" font-weight="700" fill="#143538" text-anchor="middle">publication.md</text>
</a>
<path d="M16 1526H336" fill="none" stroke="#d9cdb7" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round" />
<text x="16" y="1558" font-family="Georgia, 'Times New Roman', serif" font-size="22" font-weight="700" fill="#143538" text-anchor="start">Les audits de fond</text>
<text x="16" y="1581" font-family="Arial, Helvetica, sans-serif" font-size="14.3" font-weight="400" fill="#465e5d" text-anchor="start">Sur demande, même sans changement récent.</text>
<a href="https://github.com/thibaut-d/prisme/blob/main/.agents/skills/audit-change/SKILL.md" target="_blank" rel="noopener noreferrer" aria-label="Skill audit-change" tabindex="0"><title>.agents/skills/audit-change/SKILL.md</title>
<rect x="14" y="1594" width="138" height="33" rx="16.5" fill="#ffe1c8" class="node"/>
<path transform="translate(27.759999999999998 1610.5) scale(0.91)" d="M0 -10 L2.1 -3.5 L7 -7 L3.5 -2 L10 0 L3.5 2 L7 7 L2.1 3.5 L0 10 L-2.1 3.5 L-7 7 L-3.5 2 L-10 0 L-3.5 -2 L-7 -7 L-2.1 -3.5 Z" fill="#a73f22"/>
<text x="94" y="1615.12" font-family="Consolas, 'Courier New', monospace" font-size="14" font-weight="700" fill="#a73f22" text-anchor="middle">audit-change</text>
</a>
<path d="M158 1610H169" fill="none" stroke="#366761" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round" marker-end="url(#pnphoneto)"/>
<a href="https://github.com/thibaut-d/prisme/blob/main/docs/AUDITS.md" target="_blank" rel="noopener noreferrer" aria-label="docs/AUDITS.md" tabindex="0"><title>docs/AUDITS.md</title>
<rect x="177" y="1594" width="161" height="33" rx="6" fill="#123d3e" class="node"/>
<g transform="translate(193.72 1610.5) scale(0.90)" fill="none" stroke="#fffdf8" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M-6.5 -8.5 H1.5 L6.5 -3.5 V8.5 H-6.5 Z M1.5 -8.5 V-3.5 H6.5 M-3 0H3 M-3 4H1.5"/></g>
<text x="268.5" y="1615.12" font-family="Consolas, 'Courier New', monospace" font-size="14" font-weight="700" fill="#fffdf8" text-anchor="middle">docs/AUDITS.md</text>
</a>
<text x="17" y="1660" font-family="Arial, Helvetica, sans-serif" font-size="14.5" font-weight="700" fill="#143538" text-anchor="start">Un risque précis</text>
<a href="https://github.com/thibaut-d/prisme/blob/main/docs/audits/catalogue.md" target="_blank" rel="noopener noreferrer" aria-label="catalogue.md" tabindex="0"><title>docs/audits/catalogue.md</title>
<rect x="165" y="1640" width="172" height="30" rx="6" fill="#d8eee4" class="node"/>
<g transform="translate(195.76 1655) scale(0.90)" fill="none" stroke="#143538" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M-6.5 -8.5 H1.5 L6.5 -3.5 V8.5 H-6.5 Z M1.5 -8.5 V-3.5 H6.5 M-3 0H3 M-3 4H1.5"/></g>
<text x="262" y="1659.62" font-family="Consolas, 'Courier New', monospace" font-size="14" font-weight="700" fill="#143538" text-anchor="middle">catalogue.md</text>
</a>
<text x="17" y="1699" font-family="Arial, Helvetica, sans-serif" font-size="14.5" font-weight="700" fill="#143538" text-anchor="start">Un bilan de santé</text>
<a href="https://github.com/thibaut-d/prisme/blob/main/docs/audits/transversal.md" target="_blank" rel="noopener noreferrer" aria-label="transversal.md" tabindex="0"><title>docs/audits/transversal.md</title>
<rect x="165" y="1679" width="172" height="30" rx="6" fill="#d8eee4" class="node"/>
<g transform="translate(187.22 1694) scale(0.90)" fill="none" stroke="#143538" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M-6.5 -8.5 H1.5 L6.5 -3.5 V8.5 H-6.5 Z M1.5 -8.5 V-3.5 H6.5 M-3 0H3 M-3 4H1.5"/></g>
<text x="262" y="1698.62" font-family="Consolas, 'Courier New', monospace" font-size="14" font-weight="700" fill="#143538" text-anchor="middle">transversal.md</text>
</a>
<text x="17" y="1738" font-family="Arial, Helvetica, sans-serif" font-size="14.5" font-weight="700" fill="#143538" text-anchor="start">Les six personas</text>
<a href="https://github.com/thibaut-d/prisme/blob/main/docs/audits/personas/README.md" target="_blank" rel="noopener noreferrer" aria-label="personas/" tabindex="0"><title>docs/audits/personas/README.md</title>
<rect x="165" y="1718" width="172" height="30" rx="6" fill="#d8eee4" class="node"/>
<g transform="translate(208.57 1733) scale(0.90)" fill="none" stroke="#143538" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M-6.5 -8.5 H1.5 L6.5 -3.5 V8.5 H-6.5 Z M1.5 -8.5 V-3.5 H6.5 M-3 0H3 M-3 4H1.5"/></g>
<text x="262" y="1737.62" font-family="Consolas, 'Courier New', monospace" font-size="14" font-weight="700" fill="#143538" text-anchor="middle">personas/</text>
</a>
<rect x="11" y="1758" width="330" height="62" rx="7" fill="#123d3e" />
<text x="84" y="1779" font-family="Arial, Helvetica, sans-serif" font-size="14" font-weight="700" fill="#fffdf8" text-anchor="middle">Rapport local</text>
<text x="252" y="1779" font-family="Arial, Helvetica, sans-serif" font-size="14" font-weight="700" fill="#fffdf8" text-anchor="middle">Actions à suivre</text>
<a href="https://github.com/thibaut-d/prisme/blob/main/docs/audits/rapport.md" target="_blank" rel="noopener noreferrer" aria-label="rapport.md" tabindex="0"><title>docs/audits/rapport.md</title>
<rect x="21" y="1786" width="130" height="27" rx="6" fill="#fffdf8" class="node"/>
<g transform="translate(39.300000000000004 1799.5) scale(0.90)" fill="none" stroke="#123d3e" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M-6.5 -8.5 H1.5 L6.5 -3.5 V8.5 H-6.5 Z M1.5 -8.5 V-3.5 H6.5 M-3 0H3 M-3 4H1.5"/></g>
<text x="97" y="1804.12" font-family="Consolas, 'Courier New', monospace" font-size="14" font-weight="700" fill="#123d3e" text-anchor="middle">rapport.md</text>
</a>
<path d="M161 1799H194" fill="none" stroke="#d9cdb7" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round" />
<path d="M195 1799l-7 -4v8Z" fill="#fffdf8"/>
<a href="https://github.com/thibaut-d/prisme/blob/main/TODO.md" target="_blank" rel="noopener noreferrer" aria-label="TODO.md" tabindex="0"><title>TODO.md</title>
<rect x="207" y="1786" width="122" height="27" rx="6" fill="#fffdf8" class="node"/>
<g transform="translate(234.11 1799.5) scale(0.90)" fill="none" stroke="#123d3e" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M-6.5 -8.5 H1.5 L6.5 -3.5 V8.5 H-6.5 Z M1.5 -8.5 V-3.5 H6.5 M-3 0H3 M-3 4H1.5"/></g>
<text x="279" y="1804.12" font-family="Consolas, 'Courier New', monospace" font-size="14" font-weight="700" fill="#123d3e" text-anchor="middle">TODO.md</text>
</a>
</svg>
</figure>

## Garder le fil entre deux sessions

[TODO.md](https://github.com/thibaut-d/prisme/blob/main/TODO.md) recense les travaux en cours ou à venir. Chaque ligne indique où en est le travail, précise à quelle condition on pourra clore le sujet et renvoie à sa fiche de suivi.

**Quel résultat veut-on obtenir ?** La [spécification](https://github.com/thibaut-d/prisme/blob/main/docs/specs/modele.md) décrit le besoin et les critères de réussite. J’y distingue ce que j’ai demandé, les hypothèses à vérifier et les choix proposés par l’agent. J’évite ainsi qu’une simple suggestion passe pour une exigence quelques sessions plus tard.

**Comment y parvenir ?** Quand une évolution touche plusieurs composants, je demande à l’agent de préparer un plan avant de coder. Il retrouve les décisions déjà prises, repère les dépendances et précise comment vérifier chaque étape. Je garde ce plan dans la fiche de suivi.

Pour une correction locale, il suffit souvent de reproduire le défaut et de montrer que le test associé échoue avant la correction et réussit après.

![Deux agents se transmettent une fiche qui indique ce qui est déjà vérifié, le blocage et la prochaine action.](./prisme-agents-de-code/passage-de-relais.webp)

Si la session s’interrompt, la fiche indique **ce qui a été vérifié, les blocages éventuels et la prochaine étape**. À la reprise, l’agent consulte les résultats de la dernière vérification et regarde ce qui a changé depuis. Il peut alors décider si un test coûteux mérite d’être relancé.

Quand plusieurs agents travaillent en parallèle, chacun doit aussi savoir qui s’occupe de quoi. On consigne cette information à un seul endroit, visible de tous. On isole les modifications et les ressources de test pour éviter qu’une session perturbe les autres.

## Éviter que chaque agent redéfinisse l’architecture

[ARCHITECTURE.md](https://github.com/thibaut-d/prisme/blob/main/ARCHITECTURE.md) donne une vue d’ensemble du projet et renvoie à des documents plus détaillés. On y décrit le rôle de chaque composant, les données qu’il gère et les autres composants dont il dépend. J’y consigne aussi les raisons des décisions importantes.

Avant d’ajouter une fonctionnalité, l’agent cherche où elle s’intègre et ce qu’il peut réutiliser. S’il propose une nouvelle couche, je lui demande quelle dépendance elle permettra d’éviter et comment le vérifier par un test. On peut alors discuter de son intérêt avant de modifier l’architecture.

Prisme fournit aussi un squelette d’application fonctionnel. Dès la première session, l’agent peut réutiliser les bibliothèques Python du monorepo géré avec uv et les composants React communs aux pages du site. On peut adapter ces choix techniques à chaque projet. L’important, c’est que la structure décrite dans la documentation existe déjà dans le code.

Pour l’interface, une [page dédiée](https://github.com/thibaut-d/prisme/blob/main/docs/architecture/web.md) décrit les règles de navigation, de présentation et de gestion de l’état. Quand le parcours de l’utilisateur change, je peux joindre un croquis ou une maquette à la spécification. L’agent sait ainsi ce qui doit changer à l’écran et ce qui doit rester cohérent d’une page à l’autre.

## Du guide de code aux skills

Le [guide de code](https://github.com/thibaut-d/prisme/blob/main/docs/CODE_GUIDE.md) fixe les pratiques de programmation communes à tout le dépôt. Dès que possible, j’automatise les vérifications. Je peux ainsi contrôler en local le typage strict en Python et les dépendances entre bibliothèques. [GitHub exécute](https://github.com/thibaut-d/prisme/blob/main/.github/workflows/ci.yml) les mêmes contrôles à chaque envoi de code.

Pour les tâches qui reviennent souvent, je décris la démarche dans une *skill*. Son fichier `SKILL.md` indique quand l’utiliser, quels documents consulter, quelles questions trancher et comment vérifier le résultat. L’agent retrouve ainsi la méthode de travail du projet au moment où il en a besoin.

Prisme contient [quatre skills](https://github.com/thibaut-d/prisme/tree/main/.agents/skills) pour préparer une évolution, créer une bibliothèque, modifier l’API et mener un audit. Je ne modifie que la fiche de référence dans `.agents/skills`. Je lance ensuite le [script de synchronisation](https://github.com/thibaut-d/prisme/blob/main/scripts/sync_skills.py) qui la recopie pour Claude Code. Un test vérifie que les deux versions restent identiques.

## À quoi servent les audits ?

Quand je relis le travail d’un agent, je me pose deux questions. A-t-il bien résolu le problème que je lui ai soumis ? Le projet reste-t-il cohérent et facile à faire évoluer au fil des modifications ?

![Une loupe révèle un lien rompu entre deux composants malgré les vérifications déjà cochées.](./prisme-agents-de-code/audit-des-dependances.webp)

Les tests automatiques apportent une partie de la réponse. Pour le reste, je m’appuie sur un [catalogue d’audits](https://github.com/thibaut-d/prisme/blob/main/docs/AUDITS.md) qui indique aux agents quels problèmes rechercher et comment les mettre en évidence.

**Après une modification**, je demande une vérification ciblée. Un agent qui a mal compris le besoin peut reproduire la même erreur dans le code et dans les tests. Je lui demande donc de repartir du besoin initial et d’établir le résultat attendu sans s’appuyer sur le code qu’il vient d’écrire. Il vérifie aussi les conséquences sur les composants qui en dépendent et, si nécessaire, sur les résultats déjà produits.

**À intervalles réguliers**, je demande un [audit de fond](https://github.com/thibaut-d/prisme/blob/main/docs/audits/transversal.md). L’agent examine un module ou le dépôt entier, y compris les fichiers qui n’ont pas changé récemment. En comparant les modules, on voit mieux les règles réécrites à plusieurs endroits, les couches devenues inutiles et les conventions qui ont divergé.

Si je sais ce que je cherche, je choisis un [contrôle spécialisé](https://github.com/thibaut-d/prisme/blob/main/docs/audits/catalogue.md). La fiche indique où regarder, comment vérifier le problème et dans quels cas ce qui paraît suspect est en fait justifié.

Une seule skill, [audit-change](https://github.com/thibaut-d/prisme/blob/main/.agents/skills/audit-change/SKILL.md), guide ces revues. L’agent ouvre uniquement les fiches utiles à sa tâche. Les [six personas](https://github.com/thibaut-d/prisme/blob/main/docs/audits/personas/README.md) décrivent des rôles que peuvent tenir des humains ou des agents de code IA, de la première relecture d’un module au diagnostic d’une panne.

## Quelques questions pour guider un audit

Je choisis les questions en fonction de ce qui risque de mal tourner. Pour chacune, je demande à l’agent de montrer sur quoi il fonde sa réponse.

- **[Justesse des résultats](https://github.com/thibaut-d/prisme/blob/main/docs/audits/science.md).** Le résultat affiché reste-t-il conforme à une référence indépendante, même après les conversions et les arrondis ?
- **[Utilité des tests](https://github.com/thibaut-d/prisme/blob/main/docs/audits/fiabilite/tests.md#assertions).** Si l’on introduit volontairement une erreur dans une copie du code, quel test échoue et pourquoi ?
- **[Simplicité de l’architecture](https://github.com/thibaut-d/prisme/blob/main/docs/audits/qualite/abstractions.md#couches).** Quand plusieurs couches se contentent de transmettre les mêmes arguments, que perdrait-on en les supprimant ?
- **[Maintenance](https://github.com/thibaut-d/prisme/blob/main/docs/audits/qualite/couplage.md#modification).** Peut-on modifier une règle à un seul endroit et identifier les composants qui en dépendent ?
- **[Recherche dans le code](https://github.com/thibaut-d/prisme/blob/main/docs/audits/qualite/coherence.md#accueil).** Un agent qui découvre le projet peut-il retrouver une règle et ses tests avec `git grep` en utilisant les mots de la spécification ?
- **[Compatibilité](https://github.com/thibaut-d/prisme/blob/main/docs/audits/contrats.md).** Après une modification de l’API, les clients déjà déployés savent-ils toujours interpréter les réponses et les erreurs ?
- **[Erreurs silencieuses](https://github.com/thibaut-d/prisme/blob/main/docs/audits/fiabilite/erreurs.md#silence).** Si une étape échoue, peut-on distinguer cet échec d’un traitement réussi qui n’a trouvé aucun résultat ?
- **[Passage à l’échelle](https://github.com/thibaut-d/prisme/blob/main/docs/audits/fiabilite/ressources.md#volume).** Quand le volume de données double, comment évoluent le temps de calcul et la mémoire utilisée ?

## Comment les constats rejoignent le TODO

Je veux savoir ce que l’agent a réellement vérifié. Si un contrôle ne trouve aucune des données attendues, la vérification reste incomplète. Pour chaque problème confirmé, l’agent précise où il se trouve, comment le reproduire et quelles en sont les conséquences. Il classe ensuite les constats par gravité.

Pour une vérification courante, un compte rendu suffit. Si je demande une **revue seule**, l’agent me remet ses conclusions sans modifier les fichiers du dépôt. Par défaut, un audit comprend aussi le suivi des corrections.

Je conserve alors le [rapport détaillé](https://github.com/thibaut-d/prisme/blob/main/docs/audits/rapport.md) en local pour comparer les résultats d’une passe à l’autre. Un défaut qu’on vient de découvrir peut être ancien. Pour parler de régression, je vérifie que le même contrôle réussissait auparavant dans des conditions comparables.

L’agent inscrit les corrections à faire dans les fiches de suivi reliées à `TODO.md`. Si plusieurs contrôles révèlent le même problème, une seule tâche suffit. Elle indique où intervenir, quelle correction envisager et comment vérifier le résultat. Un autre agent peut la reprendre sans avoir accès au rapport local.

Une fois la correction vérifiée, je retire la tâche de la fiche. Quand toutes les tâches sont terminées, je retire la ligne correspondante de `TODO.md`. Les tests et les décisions d’architecture restent dans le dépôt. **La taille du TODO dépend ainsi du travail en cours, quelle que soit l’ancienneté du projet.**

## Ce que je garde d’une session à l’autre

Quand un problème revient, je me demande ce qui a manqué à l’agent pour l’éviter. Si je peux écrire un test, l’intégration continue le rejouera à chaque envoi de code. Si le diagnostic demande de comprendre le contexte, j’enrichis la fiche d’audit. Ce qu’un agent a appris au cours d’une session profite ainsi aux agents qui prennent la suite.

Je réserve la [mémoire personnelle de Claude Code et de Codex](https://github.com/thibaut-d/prisme/blob/main/docs/agents.md) à mes préférences de travail. Les décisions dont dépend le reste de l’équipe ont leur place dans le dépôt.

C’est à la session suivante que je juge si cette organisation fonctionne. Est-ce que je peux changer d’agent et reprendre le travail là où on s’était arrêté, sans avoir à raconter toute l’histoire du projet ?

[Prisme est disponible sur GitHub](https://github.com/thibaut-d/prisme) sous licence MIT. On peut en créer une copie avec **Use this template** et adapter le squelette de l’application aux besoins du projet.
