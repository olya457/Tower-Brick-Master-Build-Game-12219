import React, {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { academy } from '../data/academy';
import {
  dailyRewards,
  Metric,
  missions,
  ModeId,
  modes,
  worlds,
} from '../data/catalog';

export type Round = {
  id: string;
  mode: ModeId;
  bet: number;
  floor: number;
  perfects: number;
  combo: number;
  reward: number;
  date: string;
  success: boolean;
};
type State = {
  savedArticles: string[];
  readArticles: string[];
  onboarded: boolean;
  name: string;
  balance: number;
  xp: number;
  owned: string[];
  equipped: string;
  claimed: number[];
  daily: { last: string; streak: number };
  rounds: Round[];
  active: Round | null;
};
const initial: State = {
  savedArticles: [],
  readArticles: [],
  onboarded: false,
  name: 'Tower Builder',
  balance: 5000,
  xp: 0,
  owned: ['classic'],
  equipped: 'classic',
  claimed: [],
  daily: { last: '', streak: 0 },
  rounds: [],
  active: null,
};
const KEY = '@tower-brick/v1';
export const dayKey = (date = new Date()) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(
    2,
    '0',
  )}-${String(date.getDate()).padStart(2, '0')}`;
export function dailyStatus(state: State) {
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  const claimedToday = state.daily.last === dayKey();
  const consecutive = state.daily.last === dayKey(yesterday) || claimedToday;
  const streak = consecutive ? state.daily.streak : 0;
  return {
    claimedToday,
    streak,
    index: claimedToday ? (streak - 1) % 7 : streak % 7,
  };
}
export function metrics(state: State): Record<Metric, number> {
  return {
    rounds: state.rounds.length,
    highest: Math.max(0, ...state.rounds.map(r => r.floor)),
    blocks: state.rounds.reduce((a, r) => a + r.floor, 0),
    perfects: state.rounds.reduce((a, r) => a + r.perfects, 0),
    modes: new Set(state.rounds.map(r => r.mode)).size,
    earned: state.rounds.reduce((a, r) => a + r.reward, 0),
    cashouts: state.rounds.filter(r => r.success).length,
    purchases: state.owned.length - 1,
    combo: Math.max(0, ...state.rounds.map(r => r.combo)),
  };
}
type Context = {
  state: State;
  ready: boolean;
  error: string;
  dismissError: () => void;
  onboard: () => void;
  toggleArticle: (id: string) => void;
  markArticleRead: (id: string) => void;
  rename: (name: string) => void;
  claimDaily: () => number;
  claimMission: (id: number) => boolean;
  purchase: (id: string) => boolean;
  equip: (id: string) => void;
  start: (mode: ModeId, bet: number) => Round | null;
  progress: (floor: number, perfects: number, combo: number) => void;
  finish: (reward: number, success: boolean) => void;
};
const Store = createContext<Context | null>(null);
export function GameProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState(initial);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState('');
  const current = useRef(initial);
  const queue = useRef(Promise.resolve());
  const commit = (next: State) => {
    current.current = next;
    setState(next);
    queue.current = queue.current
      .then(() => AsyncStorage.setItem(KEY, JSON.stringify(next)))
      .catch(() =>
        setError(
          'Your progress could not be saved. Please free up device storage and try again.',
        ),
      );
  };
  useEffect(() => {
    let alive = true;
    AsyncStorage.getItem(KEY)
      .then(raw => {
        if (!alive) return;
        let next = initial;
        if (raw) {
          const parsed = JSON.parse(raw);
          if (
            !Number.isFinite(parsed.balance) ||
            !Array.isArray(parsed.rounds) ||
            !Array.isArray(parsed.owned)
          )
            throw new Error('Invalid save');
          next = { ...initial, ...parsed };
          if (next.active) {
            next = {
              ...next,
              xp: next.xp + next.active.floor * 5,
              rounds: [
                { ...next.active, reward: 0, success: false },
                ...next.rounds,
              ],
              active: null,
            };
          }
        }
        commit(next);
        setReady(true);
      })
      .catch(() => {
        if (alive)
          setError(
            'Unable to load saved progress. Restart the app to retry; your stored data has not been overwritten.',
          );
      });
    return () => {
      alive = false;
    };
  }, []);
  const value: Context = {
    state,
    ready,
    error,
    dismissError: () => setError(''),
    toggleArticle: id => {
      const state = current.current;
      if (!academy.some(item => item.id === id)) return;
      commit({
        ...state,
        savedArticles: state.savedArticles.includes(id)
          ? state.savedArticles.filter(value => value !== id)
          : [...state.savedArticles, id],
      });
    },
    markArticleRead: id => {
      const state = current.current;
      if (
        !academy.some(item => item.id === id) ||
        state.readArticles.includes(id)
      )
        return;
      commit({ ...state, readArticles: [...state.readArticles, id] });
    },
    onboard: () => commit({ ...current.current, onboarded: true }),
    rename: name => {
      const clean = name.trim();
      if (clean.length >= 3 && clean.length <= 20)
        commit({ ...current.current, name: clean });
    },
    claimDaily: () => {
      const s = current.current;
      const d = dailyStatus(s);
      if (d.claimedToday) return 0;
      const reward = dailyRewards[d.index];
      commit({
        ...s,
        balance: s.balance + reward,
        daily: { last: dayKey(), streak: d.streak + 1 },
      });
      return reward;
    },
    claimMission: id => {
      const s = current.current;
      const m = missions.find(item => item.id === id);
      if (!m || s.claimed.includes(id) || metrics(s)[m.metric] < m.target)
        return false;
      commit({
        ...s,
        balance: s.balance + m.bricks,
        xp: s.xp + m.xp,
        claimed: [...s.claimed, id],
      });
      return true;
    },
    purchase: id => {
      const s = current.current;
      const world = worlds.find(w => w.id === id);
      if (!world || s.owned.includes(id) || s.balance < world.price)
        return false;
      commit({
        ...s,
        balance: s.balance - world.price,
        owned: [...s.owned, id],
      });
      return true;
    },
    equip: id => {
      if (current.current.owned.includes(id))
        commit({ ...current.current, equipped: id });
    },
    start: (mode, bet) => {
      const s = current.current;
      const config = modes.find(m => m.id === mode);
      if (
        s.active ||
        !config ||
        !Number.isInteger(bet) ||
        bet < config.min ||
        bet > s.balance
      )
        return null;
      const round: Round = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
        mode,
        bet,
        floor: 0,
        perfects: 0,
        combo: 0,
        reward: 0,
        date: new Date().toISOString(),
        success: false,
      };
      commit({ ...s, balance: s.balance - bet, active: round });
      return round;
    },
    progress: (floor, perfects, combo) => {
      const s = current.current;
      if (s.active)
        commit({ ...s, active: { ...s.active, floor, perfects, combo } });
    },
    finish: (reward, success) => {
      const s = current.current;
      if (!s.active) return;
      const amount = success ? Math.max(0, Math.floor(reward)) : 0;
      commit({
        ...s,
        balance: s.balance + amount,
        xp: s.xp + s.active.floor * 5,
        rounds: [
          {
            ...s.active,
            reward: amount,
            success,
            date: new Date().toISOString(),
          },
          ...s.rounds,
        ],
        active: null,
      });
    },
  };
  return <Store.Provider value={value}>{children}</Store.Provider>;
}
export function useGame() {
  const value = useContext(Store);
  if (!value) throw new Error('GameProvider required');
  return value;
}
