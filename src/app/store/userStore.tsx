// store/userStore.ts
import { add } from "date-fns";
import { create } from "zustand";
import { User } from "../types/users";
/**
 * interface
 */
interface UserState {
  currentUser: User | null;
  setUser: (user: User) => void;
  logout: () => void;
  token: string | null;
  setToken: (token: string) => void;
  followers: User[];
  following: User[];
}

/**
 * store
 */
export const useUserStore = create<UserState>((set, get) => ({
  currentUser: null,
  token: null,
  followers: [],
  following: [],
  setToken: (token) => set({ token }),
  setUser: (user) => set({ currentUser: user }),
  logout: () => set({ currentUser: null }),
}));
