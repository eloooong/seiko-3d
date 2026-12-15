// Heights guide movement seating. Hidden profiles use family-level proxies.
export const calibers = {
  '4R36': { height: 5.32, reserve: 41, beats: 6 },
  '4R34': { height: 5.32, reserve: 41, beats: 6 },
  '6R35': { height: 5.25, reserve: 70, beats: 6 },
  '4R38': { height: 5.32, reserve: 41, beats: 6 },
} as const
export type Caliber = keyof typeof calibers
