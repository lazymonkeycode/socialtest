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
  rooms:any[];

}

export const useUserStore = create<UserState>((set) => ({
  currentUser: null,
  followers: [],
  following: [],
  setUser: (user) => set({ currentUser: user }),
  logout: () => set({ currentUser: null, followers: [], following: [] }),
  followUser: (id) =>
    set((state) => ({ following: [...state.following, id] })),
  unfollowUser: (id) =>
    set((state) => ({
      following: state.following.filter((f) => f !== id),
    })),
    rooms:[],
    setRooms:(rooms:any[])=> set({rooms:rooms}),
    addRoom:(room:any)=> set((state)=>({rooms:[...state.rooms,room]}) ),
    addMessageToRoom:(roomId:string,message:any)=>set((state)=> {    
        const updatedRooms = state.rooms.map((room:any) => {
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
