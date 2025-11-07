'use client';
import React, { useState } from 'react';
import dynamic from 'next/dynamic';
import '@uiw/react-md-editor/markdown-editor.css';
import '@uiw/react-markdown-preview/markdown.css';

// Evita problemas de SSR en Next.js
const MDEditor = dynamic(() => import('@uiw/react-md-editor'), { ssr: false });

export default function MarkdownEditor({setContent}:{setContent:(content:String)=>void}) {
  const [value, setValue] = useState<string>("");

  const insertText = (text: string) => {
    setValue((prev) => (prev ? `${prev}\n${text}` : text));
  };

  return (
    <div className="w-full max-w-3xl mx-auto bg-white dark:bg-gray-900 p-4 rounded-lg shadow-md border border-gray-200 dark:border-gray-700">
      {/* Toolbar */}
      <div className="flex items-center gap-2 mb-4 border-b border-gray-200 dark:border-gray-700 pb-2">
        <button
          onClick={() => insertText('![](https://via.placeholder.com/150)')}
          className="px-3 py-1 text-sm rounded-md bg-blue-500 hover:bg-blue-600 text-white transition"
        >
          🖼️ Imagen
        </button>
        <button
          onClick={() => insertText('[![Video](https://img.youtube.com/vi/VIDEO_ID/0.jpg)](https://youtube.com/watch?v=VIDEO_ID)')}
          className="px-3 py-1 text-sm rounded-md bg-purple-500 hover:bg-purple-600 text-white transition"
        >
          🎥 Video
        </button>
      </div>

      {/* Editor */}
      <div data-color-mode="light">
        <MDEditor
          value={value}
          onChange={(val) => setValue(val || "")}
          
          height={400}
        />
      </div>
    </div>
  );
}
