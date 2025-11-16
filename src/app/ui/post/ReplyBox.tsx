import React, { useState } from "react";
import Picker from "@emoji-mart/react";
import data from "@emoji-mart/data";
import GifPicker from "gif-picker-react";

const ReplyBox = ({avatar, setReplyText, replyText, setShowReplyBox, handleReply,replies,setReplies }) => {
  
  
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [showGifPicker, setShowGifPicker] = useState(false);

  const addEmoji = (emoji:any) => {
    setReplyText(replyText + emoji.native);
  };

  const addGif = (gif:any) => {
    // Puedes insertar el GIF como una URL o como un <img> tag en tu texto
    const gifTag = `<img src="${gif.url}" alt="gif" class="inline-block w-32 h-auto" />`;
    setReplyText(replyText + " " + gifTag);
    setShowGifPicker(false);
  };

  return (
    <div className="mt-1 flex gap-2 items-start relative">
      <img
        src={avatar}
        alt="Tu avatar"
        className="w-8 h-8 rounded-full object-cover"
      />
      <div className="flex-1 relative">
        <textarea
          value={replyText}
          onChange={(e) => setReplyText(e.target.value)}
          placeholder="Escribe una respuesta..."
          className="w-full text-sm p-2 rounded-md border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-800 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
          rows={2}
        />

        {/* Botones de emoji y gif */}
        <div className="flex items-center gap-2 mt-2">
          <button
            type="button"
            onClick={() => setShowEmojiPicker(!showEmojiPicker)}
            className="text-xl"
          >
            😀
          </button>
          <button
            type="button"
            onClick={() => setShowGifPicker(!showGifPicker)}
            className="text-xl"
          >
            🎬
          </button>

          <div className="flex-grow"></div>

          <button
            onClick={() => setShowReplyBox(false)}
            className="text-sm px-3 py-1 rounded-md hover:bg-gray-100 dark:hover:bg-gray-800"
          >
            Cancelar
          </button>
          <button
            onClick={(e)=> handleReply()}
            className="text-sm px-3 py-1 rounded-md bg-blue-600 text-white hover:bg-blue-700"
          >
            Responder
          </button>
        </div>

        {/* Emoji picker */}
        {showEmojiPicker && (
          <div className="absolute z-20 top-full left-0 mt-2">
            <Picker onSelect={addEmoji} theme="light" />
          </div>
        )}

        {/* GIF picker */}
       {/*  {showGifPicker && (
          <div className="absolute z-20 top-full right-0 mt-2 bg-white shadow-md rounded-md">
            <GifPicker tenorApiKey={import.meta.env.VITE_TENOR_API_KEY} onGifClick={addGif} />
          </div>
        )} */}
      </div>
    </div>
  );
};

export default ReplyBox;
