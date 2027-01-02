import type { Visiting } from '../game/game';
import { packProfile, unpackProfile, type Profile } from '../game/profile';

const home = () => `${location.origin}${import.meta.env.BASE_URL}`;

/** The part after # never leaves the browser, so nobody's server sees the name in a shared link. */
export const profileLink = (p: Profile) => `${home()}#p=${packProfile(p)}`;

export function readAddress(hash: string): Visiting | null {
  const shared = hash.match(/^#p=(.*)$/);
  if (shared) return { kind: 'link', profile: unpackProfile(shared[1]) };
  const player = hash.match(/^#u=([\w-]{1,60})$/);
  return player ? { kind: 'player', login: player[1] } : null;
}
