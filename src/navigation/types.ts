import { ModeId } from '../data/catalog';
export type RootParams = {
  Main: undefined;
  Game: { mode: ModeId };
  Academy: undefined;
  Article: { id: string };
};
export type TabParams = {
  Home: undefined;
  Towers: undefined;
  Shop: undefined;
  Stats: undefined;
  Profile: undefined;
};
