export type Pile = 'copies' | 'recordings' | 'videos' | 'screenshots' | 'moments' | 'photos' | 'files';
export type Item = {
  id: string; uri: any; kind: 'image' | 'video' | 'file'; w: number; h: number; seconds: number; time: number | null; bytes: number;
  /** false: the size is a careful guess, because the file itself lives in iCloud. */
  sure: boolean; label: string;
  /** Exact copies of this one. This one stays; these can go. */
  extras?: Item[];
  /** Set on an extra: the photo that stays in its place. */
  keep?: string;
  /** One of several shots taken in the same few seconds. */
  moment?: { n: number; mates: { id: string; uri: any }[] };
};
export type Access = 'all' | 'some' | 'no' | 'ask';
export type Scan = Record<'recordings' | 'videos' | 'screenshots' | 'moments' | 'photos', Item[]>;
export type Library = {
  pretend: boolean;
  access(): Promise<Access>; ask(): Promise<Access>;
  load(): Promise<Scan>;
  copies(onStep: (done: number, of: number) => void, stopped: () => boolean): Promise<{ sets: Item[]; cloud: number }>;
  /** Lets the person choose a folder in the Files app. null when they change their mind. */
  folder(): Promise<{ name: string; items: Item[] } | null>;
  play(item: Item): Promise<any>;
  /** Gives back the ids that are really gone. Files have no bin on a phone, so they need their own yes first. */
  remove(items: Item[], sureAboutFiles: (n: number) => Promise<boolean>): Promise<string[]>;
};
