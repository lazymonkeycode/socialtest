import PostList from "./ui/post/PostList";


export default function HomePage() {
  return (
    <main className="min-h-screen bg-gray-50 dark:bg-gray-950 py-8 px-4">
      <h1 className="text-2xl font-bold text-center mb-8 text-gray-900 dark:text-white">
        Últimos posteos 📰
      </h1>
      <PostList />
    </main>
  );
}

