// store/userStore.ts
import { add } from "date-fns";
import { create } from "zustand";

interface UserState {
  currentUser: any | null;
  followers: string[];
  following: string[];
  setUser: (user: any) => void;
  logout: () => void;
  followUser: (id: string) => void;
  unfollowUser: (id: string) => void;
  getUserFriendRoom: (userId: string) => any | null;
  addRoom: (room: any) => void;
  addMessageToRoom:(roomId: string, message: any) => void;
  setRooms:(rooms:any) => void;
  rooms: any[];
  friendRequests:any[],
   setFriendRequests: (friendReqS: any[]) => void;
   addFriendRequest: (fr: any) => void;
}

export const useUserStore = create<UserState>((set, get) => ({
  currentUser: null,
  followers: [],
  following: [],
  friendRequests:[],
  setFriendRequests: (friendReqS: any[]) =>set({friendRequests:friendReqS}),
  addFriendRequest:(fr: any) => set((state) => ({ friendRequests: [...state.friendRequests, fr] })),
  setUser: (user) => set({ currentUser: user }), 
  logout: () => set({ currentUser: null, followers: [], following: [] }),
  followUser: (id) => set((state) => ({ following: [...state.following, id] })),
  unfollowUser: (id) =>
    set((state) => ({
      following: state.following.filter((f) => f !== id),
    })),
  getUserFriendRoom: (userId: string) => {
    const rooms = get().rooms;

    const _room = rooms.find((room: any) => room.users.includes(userId));

    return _room || null;
  },

  rooms: [],
  setRooms: (rooms: any[]) => set({ rooms: rooms }),
  addRoom: (room: any) => set((state) => ({ rooms: [...state.rooms, room] })),
  addMessageToRoom: (roomId: string, message: any) =>
    set((state) => {
      const updatedRooms = state.rooms.map((room: any) => {
        if (room.id === roomId) {
          return {
            ...room,
            messages: [...room.messages, message],
          };
        }
        return room;
      });
      return { rooms: updatedRooms };
    }),
}));
