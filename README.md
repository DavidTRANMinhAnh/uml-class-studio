# UML Class Studio

Éditeur web de diagrammes de classes UML : React 19 + TypeScript, Tailwind CSS v4, @xyflow/react (React Flow v12), Zustand, lucide-react, html-to-image.

## Démarrer

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # vérification TypeScript + build de production
```

## Architecture

```
src/
├── main.tsx                     # Point d'entrée (styles React Flow + Tailwind)
├── App.tsx                      # Mise en page : canevas + UI flottante + inspecteur
├── index.css                    # Tailwind, variante dark, styles des ancres React Flow
├── types/
│   └── uml.ts                   # Modèle : Attribute, Constructor, Method, Parameter, ClassData/ClassNode,
│                                #          RelationData/RelationEdge, DiagramDocument
├── store/
│   ├── useDiagramStore.ts       # Zustand : état du diagramme, historique (undo/redo),
│   │                            # actions métier, persistance localStorage
│   └── sampleDiagram.ts         # Exemple chargé au premier lancement
├── lib/
│   ├── id.ts                    # Générateur d'identifiants
│   ├── theme.ts                 # Couleurs concrètes du canevas (fidèles à l'export)
│   ├── uml/
│   │   ├── format.ts            # Formatage et parsing « - nom: Type », « + f(a: int): void »
│   │   └── relations.ts         # Style de chaque relation (pointillés, marqueur)
│   └── export/
│       ├── json.ts              # Sérialisation / validation du projet .json
│       ├── mermaid.ts           # Génération Mermaid.js (classDiagram)
│       ├── plantuml.ts          # Génération PlantUML
│       └── download.ts          # Téléchargements
├── hooks/
│   ├── useImageExport.ts        # Export PNG / SVG de tout le diagramme (html-to-image)
│   └── useKeyboardShortcuts.ts  # Ctrl+Z, Ctrl+Y / Ctrl+Shift+Z, Échap
└── components/
    ├── canvas/DiagramCanvas.tsx # <ReactFlow> : grille magnétique, double-clic, connexions
    ├── nodes/UMLClassNode.tsx   # Nœud classe : nom, attributs, constructeurs, méthodes, édition inline, ancres, resize
    ├── edges/
    │   ├── UMLRelationEdge.tsx  # Lien : tracé orthogonal, multiplicités, rôles, libellé
    │   └── UMLMarker.tsx        # Marqueurs SVG UML (triangle creux, losanges, flèche ouverte)
    ├── panels/
    │   ├── PropertiesPanel.tsx  # Inspecteur à droite (selon la sélection)
    │   ├── ClassInspector.tsx   # Nom, type, stéréotype, attributs, méthodes, paramètres
    │   └── RelationInspector.tsx# Type de relation, libellé, multiplicités, rôles, inverser
    ├── toolbar/
    │   ├── Toolbar.tsx          # Barre flottante : classe, type de lien, undo/redo, import/export, thème
    │   └── CodeExportDialog.tsx # Aperçu + copie Mermaid / PlantUML
    └── ui/                      # Primitives (inputs, segmented, dropdown, icônes de relation)
```

## Choix de conception

- **Une seule source de vérité** : `nodes`/`edges` React Flow vivent dans Zustand (flux contrôlé). Les données UML sont dans `node.data` / `edge.data`.
- **Historique** : `commit(clé?)` empile un instantané avant chaque mutation. Les frappes successives dans un même champ (même clé, < 1 s) sont fusionnées en une seule étape. Déplacement, redimensionnement et suppression appellent `commit()` via `onNodeDragStart`, `onResizeStart` et `onBeforeDelete`.
- **Direction des liens** : le marqueur UML est toujours côté **cible**. Héritage : enfant → parent ; implémentation : classe → interface ; agrégation/composition : partie → tout ; dépendance : client → fournisseur. Le bouton « Inverser le sens » corrige un lien tiré à l'envers.
- **Export image fidèle** : les marqueurs SVG sont définis dans chaque lien et les couleurs sont des valeurs concrètes, pour que html-to-image capture tout correctement.
- **Persistance** : middleware `persist` de Zustand (`uml-class-studio:v1`), sans l'historique ni la sélection.

## Interactions

| Action | Geste |
| --- | --- |
| Nouvelle classe | Double-clic sur le canevas ou bouton « Classe » |
| Renommer / éditer un membre | Double-clic sur le nom, un attribut ou une méthode (vider le texte pour le supprimer) |
| Ajouter un attribut / constructeur / méthode | Bouton `+` au survol d'un compartiment, ou l'inspecteur |
| Créer une relation | Glisser depuis un point d'ancrage vers une autre classe (type choisi dans la barre d'outils) |
| Sélection multiple | Glisser un rectangle sur le fond, ou Maj/Ctrl + clic |
| Déplacer la vue | Molette, clic droit/milieu glissé, ou Espace + glisser |
| Annuler / Rétablir | `Ctrl+Z` / `Ctrl+Y` (ou `Ctrl+Maj+Z`) |
| Supprimer | `Suppr` ou `Retour arrière` |
