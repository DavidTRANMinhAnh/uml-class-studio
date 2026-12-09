import {
  SYMBOL_VISIBILITY,
  VISIBILITY_SYMBOL,
  type Attribute,
  type Constructor,
  type Method,
  type Parameter,
} from '../../types/uml';
import { createId } from '../id';

export const formatParameters = (params: Parameter[]): string =>
  params.map((p) => (p.type ? `${p.name}: ${p.type}` : p.name)).join(', ');

export const formatAttribute = (a: Attribute): string => {
  let out = `${VISIBILITY_SYMBOL[a.visibility]} ${a.name}`;
  if (a.type) out += `: ${a.type}`;
  if (a.defaultValue) out += ` = ${a.defaultValue}`;
  return out;
};

export const formatMethod = (m: Method): string => {
  let out = `${VISIBILITY_SYMBOL[m.visibility]} ${m.name}(${formatParameters(m.parameters)})`;
  if (m.returnType) out += `: ${m.returnType}`;
  return out;
};

export const formatConstructor = (c: Constructor, className: string): string =>
  `${VISIBILITY_SYMBOL[c.visibility]} ${className}(${formatParameters(c.parameters)})`;

const ATTRIBUTE_RE = /^\s*([+\-#~])?\s*([^:=]+?)\s*(?::\s*([^=]+?))?\s*(?:=\s*(.+?))?\s*$/;
const METHOD_RE = /^\s*([+\-#~])?\s*([^(]+?)\s*\(([^)]*)\)\s*(?::\s*(.+?))?\s*$/;

/** Parse « - name: Type = défaut ». Retourne null si la saisie est vide/invalide. */
export const parseAttribute = (text: string, base: Attribute): Attribute | null => {
  const m = ATTRIBUTE_RE.exec(text);
  if (!m || !m[2]) return null;
  return {
    ...base,
    visibility: m[1] ? SYMBOL_VISIBILITY[m[1]] : base.visibility,
    name: m[2].trim(),
    type: (m[3] ?? '').trim(),
    defaultValue: m[4]?.trim() || undefined,
  };
};

export const parseParameters = (text: string, previous: Parameter[] = []): Parameter[] =>
  text
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean)
    .map((chunk, i) => {
      const [name, ...rest] = chunk.split(':');
      return {
        id: previous[i]?.id ?? createId('p'),
        name: name.trim(),
        type: rest.join(':').trim(),
      };
    });

/** Parse « + doIt(a: int, b: String): void ». Sans parenthèses, on les ajoute. */
export const parseMethod = (text: string, base: Method): Method | null => {
  const normalized = text.includes('(') ? text : `${text.replace(/:.*$/, '')}()${text.includes(':') ? text.slice(text.indexOf(':')) : ''}`;
  const m = METHOD_RE.exec(normalized);
  if (!m || !m[2]) return null;
  return {
    ...base,
    visibility: m[1] ? SYMBOL_VISIBILITY[m[1]] : base.visibility,
    name: m[2].trim(),
    parameters: parseParameters(m[3] ?? '', base.parameters),
    returnType: (m[4] ?? '').trim(),
  };
};

/** Parse « + NomClasse(a: int) » ou « + (a: int) » ; le nom saisi est ignoré. */
export const parseConstructor = (text: string, base: Constructor): Constructor | null => {
  const m = /^\s*([+\-#~])?\s*[^(]*\(([^)]*)\)?\s*$/.exec(text.includes('(') ? text : `${text}()`);
  if (!m || !text.trim()) return null;
  return {
    ...base,
    visibility: m[1] ? SYMBOL_VISIBILITY[m[1]] : base.visibility,
    parameters: parseParameters(m[2] ?? '', base.parameters),
  };
};

export const newConstructor = (): Constructor => ({
  id: createId('k'),
  visibility: 'public',
  parameters: [],
});

export const newAttribute = (): Attribute => ({
  id: createId('a'),
  name: 'attribut',
  type: 'String',
  visibility: 'private',
});

export const newMethod = (): Method => ({
  id: createId('m'),
  name: 'methode',
  returnType: 'void',
  visibility: 'public',
  parameters: [],
});
