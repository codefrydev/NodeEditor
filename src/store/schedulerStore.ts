import { create } from 'zustand';

interface SchedulerState {
  tick: number;
  isPlaying: boolean;
  play: () => void;
  pause: () => void;
  setTick: (n: number) => void;
  incrementTick: () => void;
}

export const useSchedulerStore = create<SchedulerState>((set) => ({
  tick: 0,
  isPlaying: false,
  play: () => set({ isPlaying: true }),
  pause: () => set({ isPlaying: false }),
  setTick: (n) => set({ tick: n }),
  incrementTick: () => set((s) => ({ tick: s.tick + 1 })),
}));
