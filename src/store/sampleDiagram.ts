import type { ClassNode, RelationEdge } from '../types/uml';

export const SAMPLE_NODES: ClassNode[] = [
  {
    id: 'c_animal',
    type: 'umlClass',
    position: { x: 320, y: 40 },
    data: {
      name: 'Animal',
      kind: 'abstract',
      attributes: [
        { id: 'a1', name: 'nom', type: 'String', visibility: 'protected' },
        { id: 'a2', name: 'age', type: 'int', visibility: 'private' },
      ],
      constructors: [
        { id: 'k1', visibility: 'protected', parameters: [{ id: 'kp1', name: 'nom', type: 'String' }] },
      ],
      methods: [
        { id: 'm1', name: 'getNom', returnType: 'String', visibility: 'public', parameters: [] },
        { id: 'm2', name: 'crier', returnType: 'void', visibility: 'public', parameters: [], isAbstract: true },
      ],
    },
  },
  {
    id: 'c_pet',
    type: 'umlClass',
    position: { x: 32, y: 48 },
    data: {
      name: 'Compagnon',
      kind: 'interface',
      attributes: [],
      constructors: [],
      methods: [
        {
          id: 'm3',
          name: 'jouer',
          returnType: 'void',
          visibility: 'public',
          parameters: [{ id: 'p1', name: 'duree', type: 'int' }],
        },
      ],
    },
  },
  {
    id: 'c_dog',
    type: 'umlClass',
    position: { x: 176, y: 320 },
    data: {
      name: 'Chien',
      kind: 'class',
      attributes: [{ id: 'a3', name: 'race', type: 'String', visibility: 'private' }],
      constructors: [
        {
          id: 'k2',
          visibility: 'public',
          parameters: [
            { id: 'kp2', name: 'nom', type: 'String' },
            { id: 'kp3', name: 'race', type: 'String' },
          ],
        },
      ],
      methods: [
        { id: 'm4', name: 'crier', returnType: 'void', visibility: 'public', parameters: [] },
        { id: 'm5', name: 'jouer', returnType: 'void', visibility: 'public', parameters: [{ id: 'p2', name: 'duree', type: 'int' }] },
      ],
    },
  },
  {
    id: 'c_owner',
    type: 'umlClass',
    position: { x: 608, y: 320 },
    data: {
      name: 'Proprietaire',
      kind: 'class',
      attributes: [{ id: 'a4', name: 'nom', type: 'String', visibility: 'private' }],
      constructors: [],
      methods: [
        { id: 'm6', name: 'adopter', returnType: 'void', visibility: 'public', parameters: [{ id: 'p3', name: 'a', type: 'Animal' }] },
      ],
    },
  },
];

export const SAMPLE_EDGES: RelationEdge[] = [
  {
    id: 'e_1',
    type: 'umlRelation',
    source: 'c_dog',
    sourceHandle: 'top',
    target: 'c_animal',
    targetHandle: 'bottom',
    data: { relationType: 'inheritance', label: '', sourceEnd: { multiplicity: '', role: '' }, targetEnd: { multiplicity: '', role: '' } },
  },
  {
    id: 'e_2',
    type: 'umlRelation',
    source: 'c_dog',
    sourceHandle: 'left',
    target: 'c_pet',
    targetHandle: 'bottom',
    data: { relationType: 'implementation', label: '', sourceEnd: { multiplicity: '', role: '' }, targetEnd: { multiplicity: '', role: '' } },
  },
  {
    id: 'e_3',
    type: 'umlRelation',
    source: 'c_animal',
    sourceHandle: 'right',
    target: 'c_owner',
    targetHandle: 'top',
    data: {
      relationType: 'aggregation',
      label: 'possède',
      sourceEnd: { multiplicity: '0..*', role: 'animaux' },
      targetEnd: { multiplicity: '1', role: 'maitre' },
    },
  },
];
