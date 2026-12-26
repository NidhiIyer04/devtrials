import { describe, expect, test } from 'vitest';
import { activityGrid, computeStreak } from './state';

const day = (s: string) => new Date(`${s}T12:00:00`);

describe('streak', () => {
  test('counts consecutive days up to today', () => {
    const s = computeStreak({ '2026-12-24': 1, '2026-12-25': 2, '2026-12-26': 1 }, day('2026-12-26'));
    expect(s).toEqual({ current: 3, longest: 3, total: 3, activeToday: true });
  });
  test('is not broken until the day ends', () => {
    expect(computeStreak({ '2026-12-24': 1, '2026-12-25': 1 }, day('2026-12-26')).current).toBe(2);
  });
  test('a missed day resets the current streak but keeps the longest', () => {
    const s = computeStreak({ '2026-12-20': 1, '2026-12-21': 1, '2026-12-22': 1, '2026-12-25': 1 }, day('2026-12-26'));
    expect(s.current).toBe(1);
    expect(s.longest).toBe(3);
  });
  test('crosses month and year boundaries', () => {
    expect(computeStreak({ '2026-12-31': 1, '2027-01-01': 1 }, day('2027-01-01')).current).toBe(2);
  });
  test('grid ends on the current week, Sunday first', () => {
    const g = activityGrid({}, 4, day('2026-12-26'));
    expect(g).toHaveLength(4);
    expect(g[3][0].key).toBe('2026-12-20');
    expect(g[3][6].key).toBe('2026-12-26');
  });
});
