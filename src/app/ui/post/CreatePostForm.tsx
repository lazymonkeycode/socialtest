"use client";
import React, { useState, useRef } from "react";
import dynamic from "next/dynamic";
import { FaSmile, FaBold, FaHeading, FaImage, FaVideo } from "react-icons/fa";
import EmojiPicker, { EmojiClickData } from "emoji-picker-react";

export default function PostEditor({text,setText}:{text:string,setText:(text:string)=>void}) {
  const [showPicker, setShowPicker] = useState<boolean>(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const insertAtCursor = (insertText: string) => {
    const textarea = textareaRef.current;
    if (!textarea) return;
    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const newText =
      text.substring(0, start) + insertText + text.substring(end);
    setText(newText);

    requestAnimationFrame(() => {
      textarea.focus();
      textarea.selectionStart = textarea.selectionEnd =
        start + insertText.length;
    });
  };

  const handleEmojiSelect = (emojiData: EmojiClickData) => {
    insertAtCursor(emojiData.emoji);
    setShowPicker(false);
  };

  const handleAddImage = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) insertAtCursor(`[img]${file.name}[/img]`);
  };

  const handleAddVideo = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) insertAtCursor(`[video]${file.name}[/video]`);
  };

  return (
    <div className="max-w-lg mx-auto bg-white  rounded-lg  space-y-3">
      <div className="flex items-center gap-2 flex-wrap">
        <button
          onClick={() => insertAtCursor("[h1][/h1]")}
          className="p-2 rounded hover:bg-gray-100"
          title="Agregar título (H1)"
        >
          <FaHeading />
        </button>

        <button
          onClick={() => insertAtCursor("[b][/b]")}
          className="p-2 rounded hover:bg-gray-100"
          title="Negrita"
        >
          <FaBold />
        </button>

        {/* Picker de emojis */}
        <div className="relative">
          <span
            onClick={() => setShowPicker(!showPicker)}
            className="p-2 rounded hover:bg-gray-100"
            title="Emoji"
          >
            <FaSmile />
          </span>
          {showPicker && (
            <div className="absolute z-10 top-10">
              <EmojiPicker onEmojiClick={handleEmojiSelect} />
            </div>
          )}
        </div>

        {/* Botones de archivos */}
        <label
          htmlFor="imageUpload"
          className="p-2 rounded hover:bg-gray-100 cursor-pointer"
          title="Agregar imagen"
        >
          <FaImage />
        </label>
        <input
          id="imageUpload"
          type="file"
          accept="image/*"
          className="hidden"
          onChange={handleAddImage}
        />

        <label
          htmlFor="videoUpload"
          className="p-2 rounded hover:bg-gray-100 cursor-pointer"
          title="Agregar video"
        >
          <FaVideo />
        </label>
        <input
          id="videoUpload"
          type="file"
          accept="video/*"
          className="hidden"
          onChange={handleAddVideo}
        />
      </div>

      {/* Área de texto */}
      <textarea
        ref={textareaRef}
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Escribe tu publicación con BBCode..."
        className="w-full border border-gray-300 rounded-md p-2 min-h-[150px] focus:ring focus:ring-blue-200 focus:outline-none"
      />

      {/* Botón publicar */}
      
    </div>
  );
}
