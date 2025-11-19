import React from 'react'
import CallButton from './call/CallButton'

export default function ChatHeader({friend,setCallPopupOpen,handleCloseChat}:
  {friend:any,setCallPopupOpen:React.Dispatch<React.SetStateAction<boolean>>,handleCloseChat:(id:string)=>void}
) {
  return (
      <div className="flex items-center justify-between bg-blue-600 text-white px-4 py-3 rounded-xl">
            <div className="flex items-center gap-3">
              <img
                src={friend.avatar}
                alt="User Avatar"
                className="w-10 h-10 rounded-full"
              />
              <div className="flex flex-col leading-tight">
                <span className="font-semibold text-sm">{friend.username} </span>
                <span className="text-[11px] text-blue-200">
                  {friend.isConnected ? "online" : "offline"}{" "}
                </span>
              </div>
            </div>
    
            <div className="flex gap-2">
              {/* Call button */}
              <CallButton friend={friend}  ></CallButton>
    
              {/* Close chat button */}
              <button
                onClick={() => handleCloseChat(friend._id)}
                aria-label="Close Chat"
                className=" rounded-md text-sm flex items-center gap-1"
              >
                x
              </button>
            </div>
          </div>
    
  )
}
