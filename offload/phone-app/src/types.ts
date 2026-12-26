export type Pile = 'screenshots' | 'videos' | 'copies';
export type Item = {
  id: string; uri: any; kind: 'image' | 'video'; w: number; h: number; seconds: number; time: number | null; bytes: number;
  /** false: the size is a careful guess, because the file itself lives in iCloud. */
  sure: boolean; label: string;
  /** Exact copies of this one. This one stays; these can go. */
  extras?: Item[];
  /** Set on an extra: the photo that stays in its place. */
  keep?: string;
};
export type Access = 'all' | 'some' | 'no' | 'ask';
export type Library = {
  pretend: boolean;
  access(): Promise<Access>; ask(): Promise<Access>;
  load(): Promise<{ screenshots: Item[]; videos: Item[]; total: number }>;
  copies(onStep: (done: number, of: number) => void, stopped: () => boolean): Promise<{ sets: Item[]; cloud: number }>;
  play(item: Item): Promise<any>;
  /** Resolves true when they are gone, false when the person said no on the system's own question. */
  remove(items: Item[]): Promise<boolean>;
};
