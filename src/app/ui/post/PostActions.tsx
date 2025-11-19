"use client";

import React from "react";

export const PostActions = ({
  handleLike,
  liked,
  setShowComments,
  totalComments,
  likes,
  animateLike,
}: {
  handleLike: React.MouseEventHandler<HTMLButtonElement>;
  liked: boolean;
  setShowComments: React.Dispatch<React.SetStateAction<boolean>>;
  totalComments: number;
  likes: number;
  animateLike: boolean;
}) => {
  return (
    <div className="flex justify-between text-gray-500 mt-4 text-sm">
      <button
        onClick={handleLike}
        className={`flex items-center gap-1 transition transform ${
          animateLike ? "scale-125" : "scale-100"
        } ${liked ? "text-red-500" : "hover:text-blue-500"}`}
      >
        {liked ? "❤️" : "👍"} {liked ? "Te gusta" : "Me gusta"}
      </button>
      {likes} likes
      <button
        onClick={() => setShowComments((prev: any) => !prev)}
        className="hover:text-blue-500 transition"
      >
        💬 Comentarios ({totalComments})
      </button>
      <button className="hover:text-blue-500 transition">↗️ Compartir</button>
    </div>
  );
};
