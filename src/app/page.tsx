import PostList from "./ui/post/PostList";
import { getPosts } from "./actions/posts";

export default async function HomePage() {
  const postsData =await getPosts({ title: '', date: new Date() },1,10,'desc') || [];
  //console.log('Posts data:', postsData);
  return (
    <main className="min-h-screen bg-gray-50 dark:bg-gray-950 py-8 px-4">
      <h1 className="text-2xl font-bold text-center mb-8 text-gray-900 dark:text-white">
        Últimos posteos 📰
      </h1>
      <PostList postsProp={postsData} />
    </main>
  );
}

