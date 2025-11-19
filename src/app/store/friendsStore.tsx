// store/friendsStore.ts
import { create } from "zustand";

import { User } from "../types/users";

export type FriendRequest = {
  _id?: string;
  from?: string | User;
  to?: string | User;
  status?: "pending" | "acepted" | "rejected";
  createdAt?: Date;
};

interface FriendsState {
  friends: User[];
  onlineFriends:User[]
  offlineFriends:User[]
  friendRequests: FriendRequest[];

  setFriendRequests: (fr: FriendRequest[]) => void;
  setFriends: (list: User[]) => void;
  addFriend: (friend: User) => void;
  addFriendRequest: (fr: FriendRequest) => void;
  getFriendById:(friendId:string) =>User | null

  removeFriend: (id: string) => void;
  removeFriendRequest: (id: string) => void;

  getOnlineFriends: () => User[];
  getOfflineFriends: () => User[];
  /* 
  setFollowers: (list:User[]) => void
  setFollowing: (list:User[]) => void */
  editFriend:(requestId:string,data:User)=>void
  editFriendRequest:(requestId:string,data:FriendRequest)=>void

   getIncommingFriendRequests: (toId:string) =>FriendRequest[]
  getOutgoinFriendRequests: (fromId:string) => FriendRequest[]

  isFriendOnline:(friend:string)=>boolean

}

export const useFriendsStore = create<FriendsState>((set, get) => ({
  friends: [],
  followers: [],
  following: [],
  friendRequests: [],
  onlineFriends:[],
  offlineFriends:[],
  /**
   * friendsss fncs
   */
  
    getFriendById:(friendId:string) =>{
      const friend = get().friends.find((f)=>f._id==friendId ? f :false)
      return friend || null
    },

  isFriendOnline:(friendId)=>{
    const friend =  get().friends.find((f)=>f._id==friendId ? f :false)
    return friend ?  friend?.isConnected ?? false :false
  },
  setFriends: (list) => set({ friends: list }),
  addFriend: (friend) => set({ friends: [...get().friends, friend] }),

  editFriend: (requestId: string, data: User) => {
    (state: FriendsState) =>
      set({
        friendRequests: state.friends.map((friend: User) =>
          friend._id == requestId ? { ...friend, ...data } : friend
        ),
      });
  },

  getOnlineFriends: () => {
    return get().friends.filter((friend: any) => friend.isConnected == true);
  },
  getOfflineFriends: () => {
    
    console.log(get().friends)
    return get().friends.filter((friend: any) => friend.isConnected == false);
  },

  removeFriend: (id) =>
    set({ friends: get().friends.filter((f: any) => f._id !== id) }),

  /**
   * friendsss  reuqests fncs
   */


  getIncommingFriendRequests: (toId) => {
    return get().friendRequests.filter((fr: any) => fr.to._id == toId);
  },
  getOutgoinFriendRequests: (fromId) => {
    return get().friendRequests.filter((fr: any) => fr.from._id == fromId);
  },

    addFriendRequest: (fr) => set({ friendRequests: [...get().friendRequests,fr] }),

  editFriendRequest: (requestId: string, data: FriendRequest) => {
    (state: FriendsState) =>
      set({
        friendRequests: state.friendRequests.map((fr: FriendRequest) =>
          fr._id == requestId ? { ...fr, ...data } : fr
        ),
      });
  },

  removeFriendRequest: (id) =>
    set({
      friendRequests: get().friendRequests.filter((f: any) => f._id !== id),
    }),


  setFriendRequests: (fr) => set({ friendRequests: fr }),



    /*  setFollowers: (list) => set({ followers: list }),
  setFollowing: (list) => set({ following: list }),
 */
}));
