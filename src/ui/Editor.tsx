import { useEffect, useRef, useState } from 'react';
import { EditorView, keymap } from '@codemirror/view';
import { EditorState } from '@codemirror/state';
import { basicSetup } from 'codemirror';
import { javascript } from '@codemirror/lang-javascript';
import { HighlightStyle, syntaxHighlighting } from '@codemirror/language';
import { tags } from '@lezer/highlight';

const theme = EditorView.theme(
  {
    '&': { backgroundColor: 'var(--bg)', color: 'var(--text)', height: '100%' },
    '.cm-content': { caretColor: 'var(--amber)', fontFamily: 'var(--mono)' },
    '.cm-scroller': { fontFamily: 'var(--mono)', lineHeight: '1.55' },
    '.cm-gutters': { backgroundColor: 'var(--bg)', color: 'var(--dim)', border: 'none' },
    '.cm-activeLine': { backgroundColor: '#1a1c1f' },
    '.cm-activeLineGutter': { backgroundColor: '#1a1c1f', color: 'var(--text)' },
    '&.cm-focused .cm-cursor': { borderLeftColor: 'var(--amber)' },
    '&.cm-focused .cm-selectionBackground, .cm-selectionBackground, ::selection': { backgroundColor: '#2c3a4a' },
    '.cm-matchingBracket': { backgroundColor: '#2c3a4a', outline: 'none' },
    '.cm-tooltip': { backgroundColor: 'var(--panel)', border: '1px solid var(--line)' },
  },
  { dark: true },
);

const highlight = HighlightStyle.define([
  { tag: [tags.keyword, tags.controlKeyword, tags.definitionKeyword, tags.moduleKeyword], color: '#c79bd1' },
  { tag: [tags.string, tags.special(tags.string)], color: '#a9c48a' },
  { tag: [tags.number, tags.bool, tags.null], color: '#d6a656' },
  { tag: [tags.comment, tags.lineComment, tags.blockComment], color: '#6c7178', fontStyle: 'italic' },
  { tag: [tags.function(tags.variableName), tags.function(tags.propertyName)], color: '#7aa2c7' },
  { tag: [tags.propertyName], color: '#cfc7b6' },
  { tag: [tags.operator, tags.punctuation], color: '#9aa0a6' },
]);

interface Props {
  path: string;
  initial: string;
  onSave: (content: string) => void;
  onClose: () => void;
}

export function Editor({ path, initial, onSave, onClose }: Props) {
  const host = useRef<HTMLDivElement>(null);
  const view = useRef<EditorView | null>(null);
  const [dirty, setDirty] = useState(false);
  const saved = useRef(initial);
  const readOnly = !path.endsWith('.js');

  useEffect(() => {
    const save = () => {
      const content = view.current?.state.doc.toString() ?? '';
      saved.current = content;
      setDirty(false);
      onSave(content);
      return true;
    };
    const close = () => {
      if (view.current && view.current.state.doc.toString() !== saved.current) save();
      onClose();
      return true;
    };
    const state = EditorState.create({
      doc: initial,
      extensions: [
        basicSetup,
        javascript(),
        theme,
        syntaxHighlighting(highlight),
        EditorState.readOnly.of(readOnly),
        keymap.of([
          { key: 'Mod-s', preventDefault: true, run: save },
          { key: 'Escape', run: close },
        ]),
        EditorView.updateListener.of((u) => {
          if (u.docChanged) setDirty(u.state.doc.toString() !== saved.current);
        }),
      ],
    });
    view.current = new EditorView({ state, parent: host.current! });
    view.current.focus();
    return () => view.current?.destroy();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const doSave = () => {
    const content = view.current?.state.doc.toString() ?? '';
    saved.current = content;
    setDirty(false);
    onSave(content);
  };
  const doClose = () => {
    if (dirty) doSave();
    onClose();
  };

  return (
    <div className="editor" role="dialog" aria-label={`Editing ${path}`}>
      <div className="editor-bar">
        <span>
          {path}
          {dirty ? ' ●' : ''}
          {readOnly ? ' (read-only)' : ''}
        </span>
        <span className="editor-actions">
          {!readOnly && (
            <button onClick={doSave} disabled={!dirty}>
              Save <kbd>Ctrl+S</kbd>
            </button>
          )}
          <button onClick={doClose}>
            Close <kbd>Esc</kbd>
          </button>
        </span>
      </div>
      <div className="editor-host" ref={host} />
    </div>
  );
}
