import { getPostById } from "@/app/actions/posts";

export default async function PostPage({ params }: { params: { id: string } }) {
  const post = await getPostById(params.id);

  if (!post) return <div>Post no encontrado 😢</div>;

  return (
    <div className="max-w-2xl mx-auto mt-8 p-4 bg-white dark:bg-gray-900 rounded-lg shadow">
      <h1 className="text-2xl font-bold mb-2 text-gray-900 dark:text-white">
        {post.author.username}
      </h1>
      <p className="text-gray-700 dark:text-gray-300 mb-4">{post.content}</p>
      {post.image && (
        <img src={post.image} alt="Post image" className="rounded-lg w-full" />
      )}
      <p className="text-sm text-gray-500 mt-2">
        Likes: {post.likes} | Comentarios: {post.comments.length}
      </p>
    </div>
  );
}
