import { useCallback, useEffect, useState } from 'react';
import { fetchBoard, type Row } from '../board/board';

export type BoardState = { state: 'loading' } | { state: 'failed' } | { state: 'ready'; rows: Row[] };

export function useBoard(wanted = true): [BoardState, () => void] {
  const [board, setBoard] = useState<BoardState>({ state: 'loading' });
  const [tries, setTries] = useState(0);
  useEffect(() => {
    if (!wanted) return;
    const stop = new AbortController();
    setBoard({ state: 'loading' });
    fetchBoard(AbortSignal.any([stop.signal, AbortSignal.timeout(12_000)])).then(
      (rows) => setBoard({ state: 'ready', rows }),
      () => !stop.signal.aborted && setBoard({ state: 'failed' }),
    );
    return () => stop.abort();
  }, [wanted, tries]);
  return [board, useCallback(() => setTries((n) => n + 1), [])];
}
