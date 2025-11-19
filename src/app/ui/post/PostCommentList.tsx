"use client";

import { useState } from "react";
import { useUser } from "@/app/context/UserContext";
import { useSocket } from "@/app/context/SocketContext";
import { addCommentToPost } from "@/app/actions/posts";
import { usePostsStore } from "@/app/store/postStore";
import CommentItem from "./CommentItem";
import { useUserStore } from "@/app/store/userStore";

const INITIAL_LIMIT = 3;  
const LOAD_MORE = 3;

/**
 * components
 */
const CommentsList = ({ c, showComments, post }:{c:any,showComments:boolean,post:any}) => {
  const [commentText, setCommentText] = useState("");
  const [limit, setLimit] = useState(INITIAL_LIMIT);

  const { addComment } = usePostsStore();
  const userContext = useUserStore();
  const socketContext = useSocket();

  if (!userContext) return null;
  const { currentUser } = userContext;
  if (!currentUser) return null;

  const postId = post._id;
  const postAuthor = post.author;

  const handleAddComment = async () => {
    if (!commentText.trim()) return;

    const comment = await addCommentToPost(postId, {
      user: currentUser._id,
      body: commentText,
    });

    if (!comment) return;

    setCommentText("");
    addComment(postId, comment);

    if (currentUser._id !== postAuthor) {
      socketContext?.socket?.current?.emit("new-post-comment", {
        postId,
        userId: currentUser._id,
        commentId: comment._id,
      });
    }
  };

  const visibleComments = c.slice(0, limit);

  return (
    <>
      {showComments && (
        <div className="mt-4 border-t border-gray-200 dark:border-gray-700 pt-3">
          {/* Caja para escribir comentario */}
          <div className="flex items-start gap-2">
            <img
              src={String(currentUser.avatar ?? "")}
              alt="Tu avatar"
              className="w-8 h-8 rounded-full"
            />
            <div className="flex-1 relative">
              <textarea
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                placeholder="Escribe un comentario... 😊"
                className="w-full resize-none p-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-400 focus:outline-none dark:bg-gray-800 dark:text-white"
                rows={1}
              />
            </div>
            <button
              onClick={handleAddComment}
              className="px-3 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition"
            >
              Enviar
            </button>
          </div>

          {/* Lista de comentarios */}
          <div className="mt-3 space-y-2">
            {visibleComments.map((comment:any) => (
              <CommentItem post={post} key={comment._id} c={comment} />
            ))}
          </div>

          {/* Botón Cargar más */}
          {limit < c.length && (
            <div className="mt-3 text-center">
              <button
                onClick={() => setLimit((prev) => prev + LOAD_MORE)}
                className="px-3 py-1 text-blue-600 dark:text-blue-300 hover:underline"
              >
                Cargar más comentarios ({c.length - limit} restantes)
              </button>
            </div>
          )}
        </div>
      )}
    </>
  );
};

export default CommentsList;
