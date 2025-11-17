import React from 'react'

export default function MessageInput({message,setMessage}:
    {message:string,setMessage:React.Dispatch<React.SetStateAction<string>>}) {
  return (
     
          <input
            type="text"
            placeholder="Send a message..."
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            className="flex-1 text-sm px-3 py-2 rounded-full border border-gray-300 outline-none focus:border-blue-400"
          />
  )
}
