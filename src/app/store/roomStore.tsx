// store/userStore.ts
import { add } from "date-fns";
import { create } from "zustand";

interface RoomsState {
    messages: any[]
    message:any|null
    
    rooms:any[],
    setRooms:(r:any[]) =>void 
    getRoom:(roomId:string)=>any|null
    addRoom: (room: any) => void;
    addMessageToRoom:(roomId: string, message: any) => void;
 getRoomByUser: (userId: string) => any|null
}

export const useRoomStore = create<RoomsState>((set,get )=> ({
    messages: [],
    message:null,
    rooms:[],
    setRooms:(r:any[])=>set({rooms:r}),

    getRoom:(roomId:string):any|null=>{
      return get().rooms.find((r)=>r._id==roomId)
    },

      getRoomByUser: (userId: string) => {
    const rooms = get().rooms;

    const _room = rooms.find((room: any) => room.users.includes(userId));

    return _room || null;
  },

    addMessageToRoom: (roomId: string, message: any) =>
    set((state) => {
      const updatedRooms = state.rooms.map((room: any) => {
        if (room._id === roomId) {
          return {
            ...room,
            messages: [...room.messages, message],
          };
        }
        
        return room;
      });

      console.log(updatedRooms,state.rooms,"update rooms")
      return { rooms: updatedRooms };
    }),
   addRoom: (room: any) =>{

   // console.log(room,"agregando la room a rooms ",room)
     set((state) => ({rooms: [...state.rooms, room] }))
   },
    
    totalRooms: 1,
    page: 0,
    filter: {},
    limit: 10,
    totalPages: 0

}));
