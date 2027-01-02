import { Component, useState, type ReactNode } from 'react';
import { clearSavedState, rawSave } from '../game/state';
import { Patch, SageScene } from './art';
import { download } from './download';

interface Props {
  fallback: (error: unknown) => ReactNode;
  children: ReactNode;
}

/** Catches errors thrown while rendering, so one broken part never blanks the page. */
export class ErrorBoundary extends Component<Props, { failed: boolean; error: unknown }> {
  state = { failed: false, error: undefined as unknown };

  static getDerivedStateFromError(error: unknown) {
    return { failed: true, error };
  }

  render() {
    return this.state.failed ? this.props.fallback(this.state.error) : this.props.children;
  }
}

/**
 * A file the page needed wouldn't download. Usually the player is offline, or a
 * new version was deployed while they had the old one open and its files are gone.
 */
export function isLoadError(error: unknown): boolean {
  const message = error instanceof Error ? error.message : String(error);
  return /dynamically imported module|importing a module script|unable to preload/i.test(message);
}

/** Shown in the code pane when the editor can't load. The rest of the trial keeps working. */
export function EditorFailed({ error }: { error: unknown }) {
  return (
    <div className="code-empty editor-failed" role="alert">
      <p>
        {isLoadError(error)
          ? 'The code editor couldn’t load. You may be offline, or DevTrials was updated while you had it open.'
          : 'The code editor hit an error and closed.'}
      </p>
      <p>Your saved progress is safe.</p>
      <button className="btn red" onClick={() => location.reload()}>
        Reload DevTrials
      </button>
    </div>
  );
}

/** Last resort: replaces a blank page when the whole app fails to render. */
export function CrashScreen({ error }: { error: unknown }) {
  const [confirming, setConfirming] = useState(false);
  const save = rawSave();
  return (
    <main className="crash-screen" role="alert">
      {/* If the art itself is what broke, carry on without it. */}
      <ErrorBoundary fallback={() => null}>
        <SageScene mood="gentle" />
        <Patch size={200} />
      </ErrorBoundary>
      <div className="crash-text">
      <h1>A bug got out</h1>
      <p className="crash-line">This one is ours, not yours. DevTrials hit an error and had to stop.</p>
      <div className="crash-actions">
        <button className="btn red big" onClick={() => location.reload()}>
          Reload DevTrials
        </button>
        {save && (
          <button className="btn line big" onClick={() => download('devtrials-save.json', save)}>
            Download my save
          </button>
        )}
      </div>
      {save && (
        <p className="crash-note">
          If reloading doesn’t help, your save may be damaged.{' '}
          {confirming ? (
            <>
              This erases all progress in this browser.{' '}
              <button
                className="link-btn"
                onClick={() => {
                  clearSavedState();
                  location.reload();
                }}
              >
                Yes, erase it
              </button>{' '}
              <button className="link-btn" onClick={() => setConfirming(false)}>
                Keep my save
              </button>
            </>
          ) : (
            <button className="link-btn" onClick={() => setConfirming(true)}>
              Start fresh
            </button>
          )}
        </p>
      )}
      <details>
        <summary>Error details</summary>
        <code>{error instanceof Error ? `${error.name}: ${error.message}` : String(error)}</code>
      </details>
      <a className="link-btn" href="https://github.com/NidhiIyer04/devtrials/issues" target="_blank" rel="noreferrer">
        Report it on GitHub
      </a>
      </div>
    </main>
  );
}
