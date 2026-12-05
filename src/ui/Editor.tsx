import { useEffect, useRef } from 'react';
import { EditorView, keymap } from '@codemirror/view';
import { EditorState } from '@codemirror/state';
import { basicSetup } from 'codemirror';
import { javascript } from '@codemirror/lang-javascript';
import { HighlightStyle, syntaxHighlighting } from '@codemirror/language';
import { tags } from '@lezer/highlight';

const theme = EditorView.theme(
  {
    '&': { backgroundColor: 'transparent', color: 'var(--text)', height: '100%' },
    '.cm-content': { caretColor: 'var(--amber)', fontFamily: 'var(--mono)' },
    '.cm-scroller': { fontFamily: 'var(--mono)', lineHeight: '1.55' },
    '.cm-gutters': { backgroundColor: 'transparent', color: '#4d535b', border: 'none' },
    '.cm-activeLine': { backgroundColor: 'rgba(214,166,86,0.05)' },
    '.cm-activeLineGutter': { backgroundColor: 'transparent', color: 'var(--amber)' },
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
  content: string;
  readOnly: boolean;
  onSave: (path: string, content: string) => void;
  onDirty: (dirty: boolean) => void;
  /** Lets the parent trigger a save (e.g. before running tests). */
  saveRef: { current: (() => void) | null };
}

/** The embedded code panel. One instance per open file; content updates from outside (reset, restart) are applied when there are no unsaved edits. */
export function Editor({ path, content, readOnly, onSave, onDirty, saveRef }: Props) {
  const host = useRef<HTMLDivElement>(null);
  const view = useRef<EditorView | null>(null);
  const saved = useRef(content);
  const cb = useRef({ onSave, onDirty });
  cb.current = { onSave, onDirty };

  useEffect(() => {
    const save = () => {
      const text = view.current?.state.doc.toString() ?? '';
      if (text === saved.current) return true;
      saved.current = text;
      cb.current.onDirty(false);
      cb.current.onSave(path, text);
      return true;
    };
    saveRef.current = save;
    const state = EditorState.create({
      doc: content,
      extensions: [
        basicSetup,
        javascript(),
        theme,
        syntaxHighlighting(highlight),
        EditorState.readOnly.of(readOnly),
        EditorView.lineWrapping,
        keymap.of([{ key: 'Mod-s', preventDefault: true, run: save }]),
        EditorView.updateListener.of((u) => {
          if (u.docChanged) cb.current.onDirty(u.state.doc.toString() !== saved.current);
        }),
      ],
    });
    view.current = new EditorView({ state, parent: host.current! });
    return () => {
      // Never lose work: switching tabs saves what was typed.
      save();
      saveRef.current = null;
      view.current?.destroy();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // The file changed outside the editor (reset, restart, import).
  useEffect(() => {
    const v = view.current;
    if (!v || content === saved.current) return;
    if (v.state.doc.toString() !== saved.current) return; // unsaved edits win
    saved.current = content;
    v.dispatch({ changes: { from: 0, to: v.state.doc.length, insert: content } });
  }, [content]);

  return <div className="editor-host" ref={host} aria-label={`Code: ${path}`} />;
}
