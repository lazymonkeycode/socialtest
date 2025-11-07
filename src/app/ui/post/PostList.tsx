import PostCard from "./PostCard";
import CreatePostModal from "./CreatePostModal";
export default function PostList() {
  const posts = [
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
  ];

  return (
    <div className="max-w-2xl mx-auto mt-10">
      <div>
        <CreatePostModal></CreatePostModal>
      </div>
      {posts.map((post) => (
        <PostCard key={post.id} post={post} />
      ))}
    </div>
  );
}
