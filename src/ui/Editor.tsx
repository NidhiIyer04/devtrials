import { useEffect, useRef } from 'react';
import { EditorView, keymap } from '@codemirror/view';
import { EditorState } from '@codemirror/state';
import { basicSetup } from 'codemirror';
import { javascript } from '@codemirror/lang-javascript';
import { HighlightStyle, syntaxHighlighting } from '@codemirror/language';
import { tags } from '@lezer/highlight';

const theme = EditorView.theme(
  {
    '&': { backgroundColor: 'transparent', color: 'var(--cream)', height: '100%', fontSize: '14.5px' },
    '&.cm-focused': { outline: 'none' },
    '.cm-content': { caretColor: 'var(--moon)', fontFamily: 'var(--mono)', padding: '12px 0 40px' },
    '.cm-scroller': { fontFamily: 'var(--mono)', lineHeight: '1.58' },
    '.cm-gutters': { backgroundColor: 'transparent', color: '#7fa596', border: 'none', paddingLeft: '8px' },
    '.cm-activeLine': { backgroundColor: 'rgba(59,154,132,.18)' },
    '.cm-activeLineGutter': { backgroundColor: 'transparent', color: 'var(--moon)' },
    '&.cm-focused .cm-cursor': { borderLeftColor: 'var(--moon)', borderLeftWidth: '2px' },
    '&.cm-focused .cm-selectionBackground, .cm-selectionBackground, ::selection': { backgroundColor: '#24695d !important' },
    '.cm-selectionMatch': { backgroundColor: '#1b6055' },
    '&.cm-focused .cm-matchingBracket, .cm-matchingBracket': { backgroundColor: '#24695d', outline: 'none' },
    '.cm-tooltip': { backgroundColor: 'var(--p1)', border: '2px solid var(--p4)', borderRadius: '8px' },
    '.cm-tooltip-autocomplete ul li[aria-selected]': { backgroundColor: 'var(--moss)', color: '#06201d' },
    '.cm-panels': { backgroundColor: 'var(--p1)', color: 'var(--cream)' },
  },
  { dark: true },
);

const highlight = HighlightStyle.define([
  { tag: [tags.keyword, tags.controlKeyword, tags.definitionKeyword, tags.moduleKeyword], color: '#ff8f73' },
  { tag: [tags.string, tags.special(tags.string)], color: '#fbe9a6' },
  { tag: [tags.number, tags.bool, tags.null], color: '#9fd8c0' },
  { tag: [tags.comment, tags.lineComment, tags.blockComment], color: '#8fb5a4' },
  { tag: [tags.operator, tags.punctuation], color: '#cfe0cf' },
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
        path.endsWith('.js') ? javascript() : [],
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
