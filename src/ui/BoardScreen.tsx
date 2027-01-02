import { useEffect, useState } from 'react';
import { codeTrials, entryLink, leaveLink } from '../board/submission';
import type { Game } from '../game/game';
import { Icon, SeventyHero } from './art';
import { useBoard } from './useBoard';

export function BoardScreen({ game }: { game: Game }) {
  const [board, retry] = useBoard();
  const rows = board.state === 'ready' ? board.rows : [];

  return (
    <div className="screen seventy-screen board-screen">
      <header className="topbar">
        <button className="bar-btn" onClick={() => game.setScreen('title')}>
          <Icon name="back" size={18} /> DevTrials
        </button>
        <span className="bar-title">Leaderboard</span>
        <div className="bar-right">
          <button className="bar-btn" onClick={() => game.setScreen('profile')}>
            My profile
          </button>
        </div>
      </header>
      <div className="seventy-scroll">
        <section className="seventy-hero">
          <SeventyHero mood="grumpy" />
          <div className="seventy-lead">
            <h1>Who proved it?</h1>
            <p>Every score here was checked: the player's code was run again before they were added.</p>
            <Enter game={game} />
          </div>
          <p className="bubble seventy-says">I don't rank speed. Fast and wrong is still wrong.</p>
        </section>

        <main className="seventy-body">
          {board.state === 'loading' && <p role="status">Fetching the leaderboard…</p>}
          {board.state === 'failed' && (
            <div role="alert" className="b-empty">
              <h2>The leaderboard didn't answer</h2>
              <p>Check your connection, then try again.</p>
              <button className="btn ink" onClick={retry}>
                Try again
              </button>
            </div>
          )}
          {board.state === 'ready' && !rows.length && (
            <div className="b-empty">
              <h2>Nobody has made it up here yet</h2>
              <p>Clear {codeTrials.map((t) => t.title).join(' or ')}, and the first place is yours.</p>
            </div>
          )}
          {rows.length > 0 && (
            <table className="board">
              <thead>
                <tr>
                  <th scope="col">Place</th>
                  <th scope="col">Player</th>
                  <th scope="col" className="n wide">
                    Trials
                  </th>
                  <th scope="col" className="n wide">
                    Bugs proven
                  </th>
                  <th scope="col" className="n">
                    Points
                  </th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.id} className={r.rank <= 3 ? 'top' : ''}>
                    <td>{r.rank}</td>
                    <td>
                      <a href={`#u=${r.login}`}>{r.login}</a>
                    </td>
                    <td className="n wide">{r.cleared}</td>
                    <td className="n wide">{r.proven}</td>
                    <td className="n">{r.points}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
          <div className="b-rules">
            <h2>How it works</h2>
            <p>
              Points are your scores added up, out of 100 for each trial with code: {codeTrials.map((t) => t.title).join(' and ')} so far. Equal points share a place. Hints and time don't count, because they can't be checked.
            </p>
            <p>The trials and their answers are open source, so a place here shows that the code works, not who wrote it.</p>
            <p>
              On it and want to leave?{' '}
              <a href={leaveLink} target="_blank" rel="noreferrer">
                Take my name off
              </a>
            </p>
          </div>
        </main>
      </div>
    </div>
  );
}

function Enter({ game }: { game: Game }) {
  const [entry, setEntry] = useState<{ url: string; paste?: string } | null>(null);
  const [said, setSaid] = useState('');
  const [copied, setCopied] = useState(false);
  const ready = codeTrials.filter((t) => game.state.progress[t.id]?.cleared);

  // Packed before the click: browsers block a tab that opens after a wait.
  useEffect(() => {
    let live = true;
    void entryLink(game.state).then((e) => live && setEntry(e));
    return () => {
      live = false;
    };
  }, [game]);

  if (!ready.length) {
    const next = codeTrials[0];
    return (
      <div className="seventy-go">
        <button className="btn red big" onClick={() => void game.execute(`start ${next.code}`)}>
          Clear {next.title} to enter
        </button>
      </div>
    );
  }

  const copy = () =>
    navigator.clipboard.writeText(entry!.paste!).then(
      () => {
        setCopied(true);
        setSaid('Copied. Now open GitHub, paste it in, and create the issue.');
      },
      () => setSaid("Your browser wouldn't let DevTrials copy your entry. Allow copying for this page and try again."),
    );

  return (
    <div className="b-enter">
      <div className="seventy-go">
        {entry?.paste && !copied ? (
          <button className="btn red big" onClick={() => void copy()}>
            Copy my entry
          </button>
        ) : (
          <a
            className="btn red big"
            href={entry?.url}
            target="_blank"
            rel="noreferrer"
            onClick={() => setSaid('On the GitHub page, create the issue. You’ll be on the leaderboard in about five minutes.')}
          >
            {copied ? 'Open GitHub' : 'Enter with GitHub'}
          </a>
        )}
        <b>{ready.map((t) => t.title).join(' and ')}</b>
      </div>
      <p className="p-said" role="status">
        {said ||
          (entry?.paste
            ? 'Your solution is too long for a link, so copy it first. Your GitHub name and your code will be public.'
            : 'This opens GitHub with your solution filled in. Your GitHub name and your code will be public.')}
      </p>
    </div>
  );
}
