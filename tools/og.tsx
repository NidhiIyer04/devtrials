import { createRoot } from 'react-dom/client';
import { Valley } from '../src/ui/art';
import { sceneCard } from '../src/ui/cards';
import { REALM } from '../src/ui/realm';
import '@fontsource/grenze-gotisch/latin-800.css';
import '@fontsource/alegreya-sans/latin-700.css';
import '@fontsource/alegreya-sans/latin-800.css';
import '../src/styles.css';
import './og.css';

const at = (id: string) => REALM.find((n) => n.id === id)!;
const cards = [
  sceneCard(at('library'), 'sealed', false, 742, 662, 46, false),
  sceneCard(at('market'), 'open', true, 552, 674, 78, false),
  sceneCard(at('gate'), 'open', false, 352, 700, 88, false),
].join('');

createRoot(document.getElementById('root')!).render(
  <div className="og">
    <Valley cards={cards} walkerX={690} walkerY={800} />
    <div className="og-text">
      <h1 className="wordmark">
        Dev
        <br />
        Trials
      </h1>
      <p>
        Broken code. Hidden bugs.
        <br />
        Prove every one.
      </p>
    </div>
  </div>,
);
