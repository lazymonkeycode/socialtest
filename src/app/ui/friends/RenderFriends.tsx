
import React from "react";
import { formatDistanceToNowStrict } from "date-fns";

  const RenderFriend = ({friend, disabled = false,handleOpenChat}:
    {friend:any,disabled:boolean,handleOpenChat:(friend:any)=>void}) => {
      console.log(friend,"asdasdjasdasd")
    const timeAgo = friend.isConnected
      ? "En línea"
      : "Offline"/* `Última vez hace ${formatDistanceToNowStrict(new Date())}` */;

    const initials = friend.username
      .split(" ")
      .map((n:any) => n[0])
      .join("")
      .toUpperCase();

    return (
      <li
        key={friend._id}
        onClick={() => /* !disabled && onSelectFriend(friend) */ {
          handleOpenChat(friend);
        }}
        className={`cursor-pointer hover:bg-blue-50 flex items-center gap-3 px-3 py-2 transition rounded ${
          !friend.isConnected ? "opacity-50 cursor-not-allowed" : ""
        }`}
      >
        <div className="relative">
          {friend.avatar ? (
            <img
              src={friend.avatar}
              alt={`${friend.username} avatar`}
              className="w-10 h-10 rounded-full object-cover"
            />
          ) : (
            <div className="w-10 h-10 rounded-full bg-blue-300 flex items-center justify-center text-white font-semibold">
              {initials}
            </div>
          )}
          {friend.isConnected && (
            <span className="absolute bottom-0 right-0 block w-3 h-3 rounded-full ring-2 ring-white bg-green-400 animate-pulse"></span>
          )}
        </div>
        <div className="flex flex-col leading-tight overflow-hidden">
          <span
            className={`font-medium truncate ${
              friend.isConnected? "text-gray-400" : "text-gray-900"
            }`}
          >
            {friend.username}
          </span>
          <span
            className={`text-xs ${
              disabled ? "text-gray-400" : "text-gray-500"
            }`}
          >
            {timeAgo}
          </span>
        </div>
      </li>
    );
  };


  export default RenderFriend