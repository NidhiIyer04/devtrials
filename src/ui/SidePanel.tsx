import type { Game } from '../game/game';

function Meter({ label, value, max, title }: { label: string; value: number; max: number; title: string }) {
  // Log scale: real runs use a tiny fraction of the budget, so a linear bar would always look empty.
  const ratio = value <= 0 ? 0 : Math.min(1, Math.log10(value + 1) / Math.log10(max + 1));
  return (
    <div className="meter" title={title}>
      <div className="meter-head">
        <span>{label}</span>
        <span className="muted">{value.toLocaleString('en-US')}</span>
      </div>
      <div className="meter-track">
        <div className={`meter-fill ${label.toLowerCase()}`} style={{ width: `${ratio * 100}%` }} />
      </div>
    </div>
  );
}

export function SidePanel({ game }: { game: Game }) {
  const t = game.trial;
  const p = game.progress;

  if (!t || !p) {
    const rank = game.rank();
    return (
      <div className="panel">
        <section>
          <h3>TRIALIST</h3>
          <p className="big">{rank.title}</p>
          <p className="muted">{rank.detail}</p>
        </section>
        <section>
          <h3>HOW IT WORKS</h3>
          <ol className="steps">
            <li>Explore an unfamiliar system</li>
            <li>Reproduce what's going wrong</li>
            <li>Prove it with a failing test</li>
            <li>Fix it without breaking anything</li>
            <li>Ship, and read your report</li>
          </ol>
        </section>
        <SageBox text={game.sageSays} />
      </div>
    );
  }

  // The number of hidden bugs stays secret until the player ships.
  const total = t.kind === 'debug' && p.report ? String(t.bugs.length) : '?';

  return (
    <div className="panel">
      <section>
        <h3>{t.label}</h3>
        <p className="big">{t.title}</p>
        <p className="muted">
          {t.difficulty} · {t.skills.join(' · ')}
        </p>
      </section>

      <section>
        <h3>OBJECTIVES</h3>
        <ul className="objectives">
          {t.objectives.map((o) => {
            const done = game.objectiveDone(o.check, t, p);
            return (
              <li key={o.text} className={done ? 'done' : ''}>
                <span className="box">{done ? '■' : '□'}</span> {o.text}
              </li>
            );
          })}
        </ul>
      </section>

      {t.kind === 'debug' && (
        <section>
          <h3>FINDINGS</h3>
          <div className="stats">
            <div>
              <span className="stat">
                {p.proven.length}/{total}
              </span>
              <span className="muted">proven</span>
            </div>
            <div>
              <span className="stat">
                {p.fixed.length}/{total}
              </span>
              <span className="muted">fixed</span>
            </div>
            <div>
              <span className={`stat ${p.regressions.length ? 'bad' : ''}`}>{p.regressions.length}</span>
              <span className="muted">regressions</span>
            </div>
          </div>
        </section>
      )}

      {t.kind === 'debug' && (
        <section>
          <h3>LAST RUN</h3>
          <Meter label="Flux" value={p.lastRun?.flux ?? 0} max={p.lastRun?.fluxBudget ?? 2_000_000} title="Flux: computational work your code did" />
          <Meter label="Aether" value={p.lastRun?.aether ?? 0} max={p.lastRun?.aetherBudget ?? 500_000} title="Aether: memory your code allocated" />
        </section>
      )}

      <section>
        <h3>FOCUS</h3>
        <div className="focus">
          {Array.from({ length: 10 }, (_, i) => (
            <span key={i} className={i < p.focus ? 'on' : ''} />
          ))}
        </div>
        <p className="muted small">Hints cost Focus. Type `hint`.</p>
      </section>

      <SageBox text={game.sageSays} />
    </div>
  );
}

function SageBox({ text }: { text: string }) {
  if (!text) return null;
  return (
    <section className="sage">
      <h3>SAGE · pid 1</h3>
      <p>"{text}"</p>
    </section>
  );
}
