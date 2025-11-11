

// store/userStore.ts
import { add } from "date-fns";
import { create } from "zustand";

interface PostState {
  posts:any[]
  setPosts: (posts: any[]) => void;
  addPost:(posts: any) => void;
  deletePost:(postId: string) => void;
    editPost:(postId: string,data:any) => void;

  likePost:(postId: string,liked:boolean) => void;
  deleteComment:(postId: string,commentId:string) => void;
  addComment:(postId: string,comment:any) => void;

  totalPosts:number
  
}

export const usePostsStore = create<PostState>((set) => ({
    posts:[],
    setPosts:(posts:any[])=>set({posts:posts}),
    addPost:(post:any)=>set((state)=>({posts:[post,...state.posts]}) ),
    deletePost:(postId:string) => set((state)=>{
        
        const filterPosts = state.posts.filter((p)=>p._id != postId)

        return {posts:filterPosts}
    }),
    editPost:(postId:string,data:any) => set((state)=>{
        
        const updatedPosts = state.posts.map((p)=>p._id == postId ? {
            ...p,
            ...data
        }:p)

        return {posts:updatedPosts}
    }),
    likePost:(postId:string,liked:boolean)=>set((state)=>{
        
        const updatedPosts = state.posts.map((p)=>{
            if(p._id==postId){
                
                if(!liked && p.likes ==0) return p 

                return {
                ...p,
                likes:liked ? p.likes+1 : p.like-1
                }
            }

            return p
        })

        return {posts:updatedPosts}
    }),

    addComment:(postId:string,comment:any)=>set((state)=>{
        
        const updatedPosts = state.posts.map((p)=>{
            if(p._id==postId){
                
             

                return {
                ...p,
                comments:[comment,...p.comments]
                }
            }

            return p
        })

        return {posts:updatedPosts}
    }),

    deleteComment:(postId:string,commentId:any)=>set((state)=>{
        
        const updatedPosts = state.posts.map((p)=>{
            if(p._id==postId){
                
                return {
                ...p,
                comments:p.comments.filter((comment:any)=>commentId!=comment.id)
                }
            }

            return p
        })

        return {posts:updatedPosts}
    }),
    
    totalPosts:1,
    page:0,
    filter:{},
    limit:10,
    totalPages:0
}));
