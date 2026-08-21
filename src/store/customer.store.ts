import { create } from "zustand";

interface AppState {
  selectedCustomerId: string | null;

  setSelectedCustomerId: (id: string | null) => void;
}

export const useAppStore = create<AppState>()((set) => ({
  selectedCustomerId: null,

  setSelectedCustomerId: (id) => {
    set({
      selectedCustomerId: id,
    });
  },
}));