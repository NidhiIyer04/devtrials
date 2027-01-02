import { useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent } from 'react';
import type { Game } from '../game/game';

export function Terminal({ game }: { game: Game }) {
  const [input, setInput] = useState('');
  const [cursor, setCursor] = useState<number | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const lines = game.lines;
  const lastId = lines.length ? lines[lines.length - 1].id : 0;

  useLayoutEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    const toEnd = () => (el.scrollTop = el.scrollHeight);
    toEnd();
    // Lines get taller when the font arrives on a first visit.
    if (document.fonts.status === 'loading') void document.fonts.ready.then(toEnd);
  }, [lastId, game.busy]);

  // After a command typed here finishes, keep the prompt focused (but never steal focus from the code panel).
  useEffect(() => {
    const el = document.activeElement;
    if (!game.busy && (el === document.body || el === inputRef.current)) inputRef.current?.focus({ preventScroll: true });
  }, [game.busy]);

  const submit = () => {
    const value = input;
    setInput('');
    setCursor(null);
    void game.execute(value);
  };

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      if (!game.busy) submit();
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      const h = game.history;
      if (!h.length) return;
      const next = cursor === null ? h.length - 1 : Math.max(0, cursor - 1);
      setCursor(next);
      setInput(h[next]);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      const h = game.history;
      if (cursor === null) return;
      const next = cursor + 1;
      if (next >= h.length) {
        setCursor(null);
        setInput('');
      } else {
        setCursor(next);
        setInput(h[next]);
      }
    } else if (e.key === 'Tab') {
      e.preventDefault();
      const options = game.completions(input);
      if (options.length === 1) {
        const parts = input.split(/\s+/);
        parts[parts.length - 1] = options[0];
        setInput(parts.join(' ') + (parts.length === 1 ? ' ' : ''));
      } else if (options.length > 1) {
        game.printNow(options.join('    '), 'dim');
        // Fill in the longest shared prefix.
        let prefix = options[0];
        for (const o of options) while (!o.startsWith(prefix)) prefix = prefix.slice(0, -1);
        const parts = input.split(/\s+/);
        parts[parts.length - 1] = prefix;
        setInput(parts.join(' '));
      }
    } else if (e.key === 'l' && e.ctrlKey) {
      e.preventDefault();
      void game.execute('clear');
    }
  };

  return (
    <div className="terminal" onClick={() => window.getSelection()?.isCollapsed && inputRef.current?.focus()}>
      <div className="scroll" ref={scrollRef} role="log" aria-live="polite">
        {lines.map((l) => (
          <div key={l.id} className={`line ${l.kind}`}>
            {l.text || ' '}
          </div>
        ))}
        {game.busy && <div className="line dim busy">working</div>}
        <div className="prompt-row">
          <span className="prompt">{game.prompt()}</span>
          <input
            ref={inputRef}
            className="input"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={onKeyDown}
            disabled={game.busy}
            autoCapitalize="off"
            autoComplete="off"
            autoCorrect="off"
            spellCheck={false}
            aria-label="Terminal input"
          />
        </div>
      </div>
    </div>
  );
}
