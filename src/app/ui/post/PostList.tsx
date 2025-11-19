"use client";
import PostCard from "./PostCard";
import CreatePostModal from "./CreatePostModal";
import { useUser } from "@/app/context/UserContext";
import { useEffect } from "react";
import { usePostsStore } from "@/app/store/postStore";

export default function PostList({postsProp}: {postsProp?:any[]}) {

  const {posts,setPosts} = usePostsStore()
  
 
  useEffect(() => {
    
      setPosts(postsProp || []) // Aquí iría la lógica para obtener los posts desde el servidor

  }, [])  

  const postsToRender = postsProp || posts;

  return (
    <div className="max-w-2xl mx-auto mt-10">
      <div>
        {/* <CreatePostModal></CreatePostModal> */}
      </div>
      {posts.map((post) => (
        <PostCard key={post._id} post={post} />
      ))}
    </div>
  );
}
