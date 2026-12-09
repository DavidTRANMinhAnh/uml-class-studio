import { useEffect, useRef, useState } from 'react';

interface InlineInputProps {
  value: string;
  onCommit: (value: string) => void;
  onCancel: () => void;
  className?: string;
  placeholder?: string;
}

/**
 * Champ d'édition directe dans un nœud.
 * `nodrag nopan` empêche React Flow de déplacer le nœud / le canevas pendant la saisie.
 * Entrée valide, Échap annule, perte de focus valide.
 */
export function InlineInput({ value, onCommit, onCancel, className = '', placeholder }: InlineInputProps) {
  const [draft, setDraft] = useState(value);
  const ref = useRef<HTMLInputElement>(null);
  const done = useRef(false);

  useEffect(() => {
    ref.current?.focus();
    ref.current?.select();
  }, []);

  const finish = (commit: boolean) => {
    if (done.current) return;
    done.current = true;
    if (commit) onCommit(draft);
    else onCancel();
  };

  return (
    <input
      ref={ref}
      value={draft}
      placeholder={placeholder}
      onChange={(e) => setDraft(e.target.value)}
      onBlur={() => finish(true)}
      onKeyDown={(e) => {
        e.stopPropagation();
        if (e.key === 'Enter') finish(true);
        if (e.key === 'Escape') finish(false);
      }}
      onDoubleClick={(e) => e.stopPropagation()}
      spellCheck={false}
      className={`nodrag nopan w-full rounded-sm bg-indigo-50 px-1 text-inherit outline-none ring-1 ring-indigo-400 dark:bg-indigo-950/60 ${className}`}
    />
  );
}
