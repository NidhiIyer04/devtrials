import { createRoot } from 'react-dom/client';
import { Patch, Sage } from '../src/ui/art';
import { CircleCard } from '../src/ui/cards';
import { REALM } from '../src/ui/realm';
import '@fontsource/im-fell-english-sc/latin-400.css';
import '@fontsource/im-fell-english/latin-400.css';
import '../src/styles.css';
import './og.css';

const card = (id: string) => <CircleCard node={REALM.find((n) => n.id === id)!} />;

createRoot(document.getElementById('root')!).render(
  <div className="og">
    <div className="og-card left">{card('gate')}</div>
    <div className="og-card right">{card('market')}</div>
    <div className="og-text">
      <h1 className="wordmark">
        Dev<span>Trials</span>
      </h1>
      <p>
        Broken code. Hidden bugs.
        <br />
        Prove every one.
      </p>
      <div className="og-sage">
        <Sage pose="cast" size={200} />
        <Patch size={70} mood="found" />
      </div>
    </div>
  </div>,
);
