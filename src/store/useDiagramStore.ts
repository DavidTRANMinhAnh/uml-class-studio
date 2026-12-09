import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import {
  addEdge,
  applyEdgeChanges,
  applyNodeChanges,
  type Connection,
  type EdgeChange,
  type NodeChange,
  type XYPosition,
} from '@xyflow/react';
import type {
  Attribute,
  ClassData,
  ClassNode,
  Constructor,
  DiagramDocument,
  Method,
  RelationData,
  RelationEdge,
  RelationEnd,
  RelationType,
  Theme,
} from '../types/uml';
import { createId } from '../lib/id';
import { newAttribute, newConstructor, newMethod } from '../lib/uml/format';
import { SAMPLE_EDGES, SAMPLE_NODES } from './sampleDiagram';

const HISTORY_LIMIT = 100;
/** Deux modifications avec la même clé à moins de COALESCE_MS = une seule étape d'historique */
const COALESCE_MS = 1000;

interface Snapshot {
  nodes: ClassNode[];
  edges: RelationEdge[];
}

export interface DiagramState {
  diagramName: string;
  nodes: ClassNode[];
  edges: RelationEdge[];
  theme: Theme;
  /** Type appliqué aux nouveaux liens tirés entre deux classes */
  newRelationType: RelationType;

  past: Snapshot[];
  future: Snapshot[];
  lastCommit: { key: string; at: number } | null;

  /* React Flow */
  onNodesChange: (changes: NodeChange<ClassNode>[]) => void;
  onEdgesChange: (changes: EdgeChange<RelationEdge>[]) => void;
  onConnect: (connection: Connection) => void;

  /* Historique */
  commit: (coalesceKey?: string) => void;
  undo: () => void;
  redo: () => void;

  /* Classes */
  addClass: (position: XYPosition, data?: Partial<ClassData>) => string;
  updateClass: (id: string, patch: Partial<ClassData>, coalesceKey?: string) => void;
  addAttribute: (nodeId: string) => string;
  updateAttribute: (nodeId: string, attrId: string, patch: Partial<Attribute>, coalesceKey?: string) => void;
  removeAttribute: (nodeId: string, attrId: string) => void;
  addConstructor: (nodeId: string) => string;
  updateConstructor: (nodeId: string, ctorId: string, patch: Partial<Constructor>, coalesceKey?: string) => void;
  removeConstructor: (nodeId: string, ctorId: string) => void;
  addMethod: (nodeId: string) => string;
  updateMethod: (nodeId: string, methodId: string, patch: Partial<Method>, coalesceKey?: string) => void;
  removeMethod: (nodeId: string, methodId: string) => void;

  /* Relations */
  updateRelation: (id: string, patch: Partial<RelationData>, coalesceKey?: string) => void;
  updateRelationEnd: (id: string, end: 'sourceEnd' | 'targetEnd', patch: Partial<RelationEnd>, coalesceKey?: string) => void;
  reverseRelation: (id: string) => void;

  /* Sélection / document */
  deleteSelection: () => void;
  clearSelection: () => void;
  loadDocument: (doc: Pick<DiagramDocument, 'name' | 'nodes' | 'edges'>) => void;
  newDiagram: () => void;
  setDiagramName: (name: string) => void;
  setTheme: (theme: Theme) => void;
  toggleTheme: () => void;
  setNewRelationType: (type: RelationType) => void;
}

const snapshotOf = (nodes: ClassNode[], edges: RelationEdge[]): Snapshot => ({
  nodes: nodes.map((n) => ({ ...n, dragging: false })),
  edges,
});

const emptyEnd = (): RelationEnd => ({ multiplicity: '', role: '' });

const prefersDark = () =>
  typeof window !== 'undefined' && window.matchMedia?.('(prefers-color-scheme: dark)').matches;

export const useDiagramStore = create<DiagramState>()(
  persist(
    (set, get) => {
      /** Applique une transformation sur les données d'une classe */
      const mapClass = (id: string, fn: (d: ClassData) => ClassData) =>
        set({ nodes: get().nodes.map((n) => (n.id === id ? { ...n, data: fn(n.data) } : n)) });

      const mapRelation = (id: string, fn: (d: RelationData) => RelationData) =>
        set({
          edges: get().edges.map((e) => (e.id === id && e.data ? { ...e, data: fn(e.data) } : e)),
        });

      return {
        diagramName: 'Diagramme sans titre',
        nodes: SAMPLE_NODES,
        edges: SAMPLE_EDGES,
        theme: prefersDark() ? 'dark' : 'light',
        newRelationType: 'association',
        past: [],
        future: [],
        lastCommit: null,

        /* ------------------------------ React Flow ------------------------------ */
        onNodesChange: (changes) => set({ nodes: applyNodeChanges(changes, get().nodes) }),
        onEdgesChange: (changes) => set({ edges: applyEdgeChanges(changes, get().edges) }),
        onConnect: (connection) => {
          get().commit();
          const edge: RelationEdge = {
            ...connection,
            id: createId('e'),
            type: 'umlRelation',
            data: {
              relationType: get().newRelationType,
              label: '',
              sourceEnd: emptyEnd(),
              targetEnd: emptyEnd(),
            },
          };
          set({ edges: addEdge(edge, get().edges) });
        },

        /* ------------------------------ Historique ------------------------------ */
        commit: (coalesceKey) => {
          const { nodes, edges, past, lastCommit } = get();
          const now = Date.now();
          if (coalesceKey && lastCommit?.key === coalesceKey && now - lastCommit.at < COALESCE_MS) {
            set({ lastCommit: { key: coalesceKey, at: now } });
            return;
          }
          set({
            past: [...past, snapshotOf(nodes, edges)].slice(-HISTORY_LIMIT),
            future: [],
            lastCommit: coalesceKey ? { key: coalesceKey, at: now } : null,
          });
        },
        undo: () => {
          const { past, future, nodes, edges } = get();
          const prev = past[past.length - 1];
          if (!prev) return;
          set({
            nodes: prev.nodes,
            edges: prev.edges,
            past: past.slice(0, -1),
            future: [snapshotOf(nodes, edges), ...future].slice(0, HISTORY_LIMIT),
            lastCommit: null,
          });
        },
        redo: () => {
          const { past, future, nodes, edges } = get();
          const next = future[0];
          if (!next) return;
          set({
            nodes: next.nodes,
            edges: next.edges,
            past: [...past, snapshotOf(nodes, edges)].slice(-HISTORY_LIMIT),
            future: future.slice(1),
            lastCommit: null,
          });
        },

        /* ------------------------------- Classes -------------------------------- */
        addClass: (position, data) => {
          get().commit();
          const id = createId('c');
          const count = get().nodes.length + 1;
          const node: ClassNode = {
            id,
            type: 'umlClass',
            position,
            selected: true,
            data: {
              name: `Classe${count}`,
              kind: 'class',
              attributes: [],
              constructors: [],
              methods: [],
              ...data,
            },
          };
          set({
            nodes: [...get().nodes.map((n) => ({ ...n, selected: false })), node],
            edges: get().edges.map((e) => ({ ...e, selected: false })),
          });
          return id;
        },
        updateClass: (id, patch, coalesceKey) => {
          get().commit(coalesceKey);
          mapClass(id, (d) => ({ ...d, ...patch }));
        },
        addAttribute: (nodeId) => {
          get().commit();
          const attr = newAttribute();
          mapClass(nodeId, (d) => ({ ...d, attributes: [...d.attributes, attr] }));
          return attr.id;
        },
        updateAttribute: (nodeId, attrId, patch, coalesceKey) => {
          get().commit(coalesceKey);
          mapClass(nodeId, (d) => ({
            ...d,
            attributes: d.attributes.map((a) => (a.id === attrId ? { ...a, ...patch } : a)),
          }));
        },
        removeAttribute: (nodeId, attrId) => {
          get().commit();
          mapClass(nodeId, (d) => ({ ...d, attributes: d.attributes.filter((a) => a.id !== attrId) }));
        },
        addConstructor: (nodeId) => {
          get().commit();
          const ctor = newConstructor();
          mapClass(nodeId, (d) => ({ ...d, constructors: [...(d.constructors ?? []), ctor] }));
          return ctor.id;
        },
        updateConstructor: (nodeId, ctorId, patch, coalesceKey) => {
          get().commit(coalesceKey);
          mapClass(nodeId, (d) => ({
            ...d,
            constructors: d.constructors.map((c) => (c.id === ctorId ? { ...c, ...patch } : c)),
          }));
        },
        removeConstructor: (nodeId, ctorId) => {
          get().commit();
          mapClass(nodeId, (d) => ({ ...d, constructors: d.constructors.filter((c) => c.id !== ctorId) }));
        },
        addMethod: (nodeId) => {
          get().commit();
          const method = newMethod();
          mapClass(nodeId, (d) => ({ ...d, methods: [...d.methods, method] }));
          return method.id;
        },
        updateMethod: (nodeId, methodId, patch, coalesceKey) => {
          get().commit(coalesceKey);
          mapClass(nodeId, (d) => ({
            ...d,
            methods: d.methods.map((m) => (m.id === methodId ? { ...m, ...patch } : m)),
          }));
        },
        removeMethod: (nodeId, methodId) => {
          get().commit();
          mapClass(nodeId, (d) => ({ ...d, methods: d.methods.filter((m) => m.id !== methodId) }));
        },

        /* ------------------------------ Relations ------------------------------- */
        updateRelation: (id, patch, coalesceKey) => {
          get().commit(coalesceKey);
          mapRelation(id, (d) => ({ ...d, ...patch }));
        },
        updateRelationEnd: (id, end, patch, coalesceKey) => {
          get().commit(coalesceKey);
          mapRelation(id, (d) => ({ ...d, [end]: { ...d[end], ...patch } }));
        },
        reverseRelation: (id) => {
          get().commit();
          set({
            edges: get().edges.map((e) =>
              e.id === id && e.data
                ? {
                    ...e,
                    source: e.target,
                    target: e.source,
                    sourceHandle: e.targetHandle,
                    targetHandle: e.sourceHandle,
                    data: { ...e.data, sourceEnd: e.data.targetEnd, targetEnd: e.data.sourceEnd },
                  }
                : e,
            ),
          });
        },

        /* --------------------------- Sélection / doc ---------------------------- */
        deleteSelection: () => {
          const { nodes, edges } = get();
          const removedNodes = new Set(nodes.filter((n) => n.selected).map((n) => n.id));
          const hasSelectedEdge = edges.some((e) => e.selected);
          if (removedNodes.size === 0 && !hasSelectedEdge) return;
          get().commit();
          set({
            nodes: nodes.filter((n) => !removedNodes.has(n.id)),
            edges: edges.filter(
              (e) => !e.selected && !removedNodes.has(e.source) && !removedNodes.has(e.target),
            ),
          });
        },
        clearSelection: () =>
          set({
            nodes: get().nodes.map((n) => (n.selected ? { ...n, selected: false } : n)),
            edges: get().edges.map((e) => (e.selected ? { ...e, selected: false } : e)),
          }),
        loadDocument: (doc) => {
          get().commit();
          set({ diagramName: doc.name, nodes: doc.nodes, edges: doc.edges });
        },
        newDiagram: () => {
          get().commit();
          set({ diagramName: 'Diagramme sans titre', nodes: [], edges: [] });
        },
        setDiagramName: (diagramName) => set({ diagramName }),
        setTheme: (theme) => set({ theme }),
        toggleTheme: () => set({ theme: get().theme === 'dark' ? 'light' : 'dark' }),
        setNewRelationType: (newRelationType) => set({ newRelationType }),
      };
    },
    {
      name: 'uml-class-studio:v1',
      version: 2,
      // v1 → v2 : ajout du compartiment constructeurs
      migrate: (persisted, version) => {
        const state = persisted as Partial<DiagramState>;
        if (version < 2 && state.nodes) {
          state.nodes = state.nodes.map((n) => ({ ...n, data: { ...n.data, constructors: n.data.constructors ?? [] } }));
        }
        return state as DiagramState;
      },
      storage: createJSONStorage(() => localStorage),
      // Sauvegarde automatique : uniquement le document et les préférences, pas l'historique
      partialize: (s) => ({
        diagramName: s.diagramName,
        nodes: s.nodes.map((n) => ({ ...n, selected: false, dragging: false })),
        edges: s.edges.map((e) => ({ ...e, selected: false })),
        theme: s.theme,
        newRelationType: s.newRelationType,
      }),
    },
  ),
);

/* Sélecteurs pratiques */
export const selectCanUndo = (s: DiagramState) => s.past.length > 0;
export const selectCanRedo = (s: DiagramState) => s.future.length > 0;
