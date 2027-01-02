import { useRef, useState } from 'react';
import type { Row } from '../board/board';
import type { Game } from '../game/game';
import { BADGES, MAX_NAME, cleanName, myProfile, rankTitle, type BadgeId, type Profile } from '../game/profile';
import { TRIALS, findTrial } from '../trials';
import { SEVENTY_FIVE } from '../trials/seventyFive';
import { profileLink } from './address';
import { BadgeArt, CardBack, Icon, SeventyHero } from './art';
import { LanternGrid } from './cards';
import { saveBlob } from './download';
import { useBoard } from './useBoard';

const day = (d: string) => new Date(`${d.slice(0, 10)}T12:00:00`).toLocaleDateString(undefined, { day: 'numeric', month: 'long', year: 'numeric' });
const plural = (n: number, one: string) => `${n} ${n === 1 ? one : `${one}s`}`;

/** What a leaderboard entry proves. Streaks and hints can't be checked, so they aren't shown. */
function checkedProfile(r: Row): Profile {
  const done = Object.entries(r.trials);
  const first = done.map(([, t]) => t.at).sort()[0]?.slice(0, 10) ?? '';
  const badges: Profile['badges'] = {};
  if (r.proven > 0) badges.witness = first;
  const swept = done.find(([, t]) => t.bugs > 1 && t.proven === t.bugs && t.fixed === t.bugs);
  if (swept) badges.sweep = swept[1].at.slice(0, 10);
  return {
    name: r.login,
    made: first,
    trials: Object.fromEntries(done.map(([id, t]) => [findTrial(id)!.code, t.score])),
    badges,
    streak: { current: 0, longest: 0, total: 0, activeToday: false },
    activity: {},
  };
}

export function ProfileScreen({ game }: { game: Game }) {
  const who = game.visiting;
  const [board, retry] = useBoard(who?.kind === 'player');
  if (!who) return <ProfilePage game={game} profile={myProfile(game.state)} kind="mine" />;
  if (who.kind === 'link') {
    return who.profile ? (
      <ProfilePage game={game} profile={who.profile} kind="link" />
    ) : (
      <Notice game={game} title="This link is broken" text="Part of it is missing, which can happen when a link is cut short. Ask for it again." />
    );
  }
  if (board.state === 'loading') return <Notice game={game} title="Fetching the scrolls…" text="" />;
  if (board.state === 'failed') return <Notice game={game} title="The leaderboard didn't answer" text="Check your connection, then try again." retry={retry} />;
  const row = board.rows.find((r) => r.login.toLowerCase() === who.login.toLowerCase());
  return row ? (
    <ProfilePage game={game} profile={checkedProfile(row)} kind="player" row={row} />
  ) : (
    <Notice game={game} title={`${who.login} isn't on the leaderboard`} text="New entries can take five minutes to appear." retry={retry} />
  );
}

function Bar({ game, title }: { game: Game; title: string }) {
  return (
    <header className="topbar">
      <button className="bar-btn" onClick={() => game.setScreen('title')}>
        <Icon name="back" size={18} /> DevTrials
      </button>
      <span className="bar-title">{title}</span>
      <div className="bar-right">
        <button className="bar-btn" onClick={() => game.setScreen('board')}>
          Leaderboard
        </button>
      </div>
    </header>
  );
}

function Notice({ game, title, text, retry }: { game: Game; title: string; text: string; retry?: () => void }) {
  return (
    <div className="screen seventy-screen">
      <Bar game={game} title="Profile" />
      <div className="seventy-scroll">
        <section className="seventy-hero">
          <SeventyHero mood="gentle" />
          <div className="seventy-lead" role="status">
            <h1>{title}</h1>
            <p>{text}</p>
            <div className="seventy-go">
              {retry && (
                <button className="btn red big" onClick={retry}>
                  Try again
                </button>
              )}
              <button className={`btn big ${retry ? 'line-ink' : 'red'}`} onClick={() => game.setScreen('title')}>
                Go to DevTrials
              </button>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

function ProfilePage({ game, profile: p, kind, row }: { game: Game; profile: Profile; kind: 'mine' | 'link' | 'player'; row?: Row }) {
  const mine = kind === 'mine';
  const cleared = TRIALS.filter((t) => t.code in p.trials);
  const rank = rankTitle((id) => cleared.some((t) => t.id === id));
  const badges = mine ? BADGES : BADGES.filter((b) => p.badges[b.id]);
  const won = BADGES.filter((b) => p.badges[b.id]).length;

  return (
    <div className="screen seventy-screen profile-screen">
      <Bar game={game} title={mine ? 'My profile' : 'Profile'} />
      <div className="seventy-scroll">
        <section className="seventy-hero">
          <SeventyHero mood={cleared.length ? 'proud' : 'calm'} />
          <div className="seventy-lead">
            <h1 className={p.name.length > 14 ? 'long' : ''}>{p.name || 'Who climbs?'}</h1>
            <p>
              {kind === 'player' ? `Number ${row!.rank} on the leaderboard` : rank} · {plural(cleared.length, 'trial')} cleared
              {p.streak.current > 0 && ` · ${p.streak.current}-day streak`}
            </p>
            {mine ? (
              <Share game={game} profile={p} />
            ) : (
              <div className="seventy-go">
                <button className="btn red big" onClick={() => game.setScreen('title')}>
                  Try DevTrials
                </button>
                {kind === 'player' && (
                  <a className="link-btn" href={`https://github.com/${p.name}`} target="_blank" rel="noreferrer">
                    {p.name} on GitHub
                  </a>
                )}
              </div>
            )}
          </div>
        </section>

        <main className="seventy-body">
          {kind === 'link' && (
            <p className="seventy-honest">
              <b>Self-reported.</b> {p.name} made this link on {day(p.made)}. Nobody has checked it. Scores on the leaderboard are checked.
            </p>
          )}
          {kind === 'player' && (
            <p className="seventy-honest">
              <b>Checked.</b> {p.name}'s solutions were run again on GitHub, and these are the results. It shows the code works, not who wrote it: the answers are public.
            </p>
          )}

          <section className="p-section">
            <h2>
              Badges {mine && <small>{`${won} of ${BADGES.length}`}</small>}
            </h2>
            {badges.length ? (
              <ul className="badges">
                {badges.map((b) => (
                  <Badge key={b.id} id={b.id} name={b.name} how={b.how} on={p.badges[b.id]} />
                ))}
              </ul>
            ) : (
              <p>No badges yet.</p>
            )}
          </section>

          <div className="p-two">
            <section className="p-section">
              <h2>Trials cleared</h2>
              {cleared.length ? (
                <ul className="p-trials">
                  {cleared.map((t) => (
                    <li key={t.id}>
                      <span>
                        <b>{t.title}</b>
                        <span>{t.skills.join(', ')}</span>
                      </span>
                      <b>
                        {p.trials[t.code]}
                        <small> / 100</small>
                      </b>
                    </li>
                  ))}
                </ul>
              ) : (
                <p>None yet.{mine && ' The Gate is the place to start.'}</p>
              )}
            </section>

            {kind !== 'player' && (
              <section className="p-section">
                <h2>Practice</h2>
                <div className="p-practice">
                  <LanternGrid activity={p.activity} until={mine ? undefined : p.made} />
                  <p>
                    Longest streak {plural(p.streak.longest, 'day')} · {plural(p.streak.total, 'day')} practised
                  </p>
                </div>
                {mine && (
                  <p className="p-saves">
                    Your progress is saved in this browser only.
                    <button className="link-btn" onClick={() => void game.execute('export')}>
                      Export my save
                    </button>
                    <button className="link-btn" onClick={() => void game.execute('import')}>
                      Load a save
                    </button>
                  </p>
                )}
              </section>
            )}
          </div>

          <section className="p-section">
            <h2>
              The DevTrials 75 <small>{cleared.length} of 75</small>
            </h2>
            <ul className="p-topics">
              {SEVENTY_FIVE.map((t) => {
                const done = t.trials.filter((x) => x.play && x.play in p.trials).length;
                return (
                  <li key={t.name}>
                    <b>{t.name}</b>
                    <span>
                      {done}/{t.trials.length}
                    </span>
                    <span className="s-bar" aria-hidden="true">
                      {t.trials.map((x, i) => (
                        <i key={x.name} className={i < done ? 'on' : ''} />
                      ))}
                    </span>
                  </li>
                );
              })}
            </ul>
            <p className="p-note">{TRIALS.length} of the 75 can be played so far.</p>
          </section>
        </main>
      </div>
    </div>
  );
}

function Badge({ id, name, how, on }: { id: BadgeId; name: string; how: string; on?: string }) {
  return (
    <li className={on ? 'won' : 'unwon'}>
      {on ? <BadgeArt badge={id} /> : <CardBack />}
      <b>{name}</b>
      <span>{how}</span>
      {on ? <small>{day(on)}</small> : <span className="sr-only">Not earned yet</span>}
    </li>
  );
}

/** The player's own name, and the two ways to show it off. */
function Share({ game, profile }: { game: Game; profile: Profile }) {
  const input = useRef<HTMLInputElement>(null);
  const [name, setName] = useState(profile.name);
  const [said, setSaid] = useState('');
  const [link, setLink] = useState('');

  /** The saved name, or null (and a nudge) if there isn't one. */
  const named = (): Profile | null => {
    const clean = cleanName(name);
    if (!clean) {
      setSaid('Add a name first. A nickname is fine.');
      input.current?.focus();
      return null;
    }
    game.rename(clean);
    return { ...profile, name: clean };
  };

  const copy = async () => {
    const p = named();
    if (!p) return;
    const url = profileLink(p);
    try {
      await navigator.clipboard.writeText(url);
      setLink('');
      setSaid('Link copied. It shows your progress as it is today.');
    } catch {
      setLink(url);
      setSaid('Copy this link:');
    }
  };

  const picture = async () => {
    const p = named();
    if (!p) return;
    try {
      const { drawShareCard } = await import('./shareCard');
      saveBlob('devtrials-card.png', await drawShareCard(p));
      setSaid('Card saved to your downloads. Attach it to a post.');
    } catch {
      setSaid("The card couldn't be made. Reload the page and try again.");
    }
  };

  return (
    <form
      className="p-share"
      onSubmit={(e) => {
        e.preventDefault();
        if (named()) setSaid('Name saved.');
      }}
    >
      <label htmlFor="p-name">Name on your profile</label>
      <input
        id="p-name"
        ref={input}
        value={name}
        maxLength={MAX_NAME}
        autoComplete="off"
        spellCheck={false}
        placeholder="Your name, or a nickname"
        onChange={(e) => setName(e.target.value)}
        onBlur={() => cleanName(name) && cleanName(name) !== profile.name && game.rename(name)}
      />
      <div className="seventy-go">
        <button type="button" className="btn red big" onClick={() => void copy()}>
          Copy my link
        </button>
        <button type="button" className="btn line-ink big" onClick={() => void picture()}>
          Download my card
        </button>
      </div>
      <p className="p-said" role="status">
        {said || 'Anyone with the link can see this page, and a shared link can’t be taken back.'}
      </p>
      {link && <input readOnly value={link} aria-label="Your profile link" onFocus={(e) => e.target.select()} />}
    </form>
  );
}
