import React from 'react'
import Picker from "@emoji-mart/react";
import data from "@emoji-mart/data";

export default function EmojiesButton({setShowEmojiPicker,showEmojiPicker,setMessage}:
    {
    setShowEmojiPicker: React.Dispatch<React.SetStateAction<boolean>>,showEmojiPicker:boolean,setMessage:React.Dispatch<React.SetStateAction<string>>
}) {
  return (
      <div className="relative">
               <button
                 aria-label="Emoji Picker"
                 className="p-2 rounded-full hover:bg-gray-100 active:bg-gray-200 transition"
                 title="Emoji Picker"
                 onClick={() => setShowEmojiPicker(!showEmojiPicker)}
               >
                 😊
               </button>
   
               {showEmojiPicker && (
                 <div className="absolute bottom-12 right-0 z-50">
                   <Picker data={data} onEmojiSelect={(emoji: any) => setMessage((m) => m + emoji.native)} />
                 </div>
               )}
             </div>
          )
}
