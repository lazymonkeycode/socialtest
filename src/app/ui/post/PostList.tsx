"use client";
import PostCard from "./PostCard";
import CreatePostModal from "./CreatePostModal";
import { useUser } from "@/app/context/UserContext";
import { useEffect } from "react";
import { usePostsStore } from "@/app/store/postStore";
export default function PostList({postsProp}: {postsProp?:any[]}) {

  const {posts,setPosts} = usePostsStore()
  
 // const {posts,setPosts} = useUser()||{posts:[]}
  useEffect(() => {
    
      setPosts(postsProp || []) // Aquí iría la lógica para obtener los posts desde el servidor
    

  }, [])  

  const postsToRender = postsProp || posts;
 /*  const posts = [
    {
      id: 1,
      user: "Juan Pérez",
      avatar: "https://i.pravatar.cc/100?img=1",
      time: "Hace 2 horas",
      content: "Hoy fue un gran día para trabajar en mi proyecto 🚀",
      image: "https://source.unsplash.com/random/800x400?tech",
    },
    {
      id: 2,
      user: "María Gómez",
      avatar: "https://i.pravatar.cc/100?img=2",
      time: "Hace 4 horas",
      content: "Disfrutando de un café ☕ mientras leo sobre Next.js.",
      image: "https://source.unsplash.com/random/800x400?coffee",
    },
    {
      id: 3,
      user: "Pedro López",
      avatar: "https://i.pravatar.cc/100?img=3",
      time: "Hace 1 día",
      content: "¡Feliz viernes a todos! 😎",
    },
  ]; */

  return (
    <div className="max-w-2xl mx-auto mt-10">
      <div>
        <CreatePostModal></CreatePostModal>
      </div>
      {posts.map((post) => (
        <PostCard key={post._id} post={post} />
      ))}
    </div>
  );
}
