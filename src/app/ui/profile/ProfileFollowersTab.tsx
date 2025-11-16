// Updated ProfileFollowersTab with follow button

import { useState } from "react";
import { UserList } from './ProfileFriendsTab'

export default function ProfileFollowersTab() {
  const [friendsList, setFriendsList] = useState([
    { _id: "1", username: "carlos", avatar: "https://i.pravatar.cc/150?img=1" },
    { _id: "2", username: "maria", avatar: "https://i.pravatar.cc/150?img=2" },
    { _id: "3", username: "lucas", avatar: "https://i.pravatar.cc/150?img=3" },
  ]);

  const [followersList, setFollowersList] = useState([
    { _id: "4", username: "andrea", avatar: "https://i.pravatar.cc/150?img=4", isFollowing: false },
    { _id: "5", username: "tomas", avatar: "https://i.pravatar.cc/150?img=5", isFollowing: true },
  ]);

  const [selectedUser, setSelectedUser] = useState(null);
  const [showPopup, setShowPopup] = useState(false);

  const toggleFollow = (id) => {
    setFollowersList((prev) =>
      prev.map((u) => (u._id === id ? { ...u, isFollowing: !u.isFollowing } : u))
    );
  };

  const openOptions = (user) => {
    setSelectedUser(user);
    setShowPopup(true);
  };

  const closePopup = () => {
    setShowPopup(false);
    setSelectedUser(null);
  };

  return (
    <div className="p-6 text-gray-900 dark:text-gray-200">
      <FollowersList list={followersList} openOptions={openOptions} toggleFollow={toggleFollow} />

      {showPopup && selectedUser && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white dark:bg-gray-800 rounded-xl p-6 w-72 shadow-lg">
            <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
              Opciones para @{selectedUser.username}
            </h3>

            <ul className="space-y-3 text-sm">
              <OptionButton label="👤 Ver perfil" />
              <OptionButton label="💬 Enviar mensaje" />
              <OptionButton label="🔕 Silenciar" />
              <OptionButton label="🚫 Bloquear" />
              <OptionButton label="❌ Eliminar amigo" />
              <OptionButton label="⚠️ Denunciar usuario" />
            </ul>

            <button
              onClick={closePopup}
              className="mt-5 w-full py-2 bg-gray-200 dark:bg-gray-700 rounded-md hover:bg-gray-300 dark:hover:bg-gray-600"
            >
              Cerrar
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function FollowersList({ list, openOptions, toggleFollow }) {
  return (
    <div className="bg-white dark:bg-gray-800 p-5 rounded-lg shadow">
      <h2 className="text-lg font-semibold mb-4">Followers</h2>

      {list.length === 0 ? (
        <p className="text-sm text-gray-500">Sin datos.</p>
      ) : (
        <ul className="space-y-4">
          {list.map((user) => (
            <li
              key={user._id}
              className="flex items-center gap-3 p-2 rounded-md hover:bg-gray-100 dark:hover:bg-gray-700"
            >
              <img src={user.avatar} className="w-10 h-10 rounded-full border shadow" />

              <div className="flex-1">
                <p className="font-medium">{user.username}</p>
                <p className="text-xs text-gray-500">@{user.username}</p>
              </div>

              <button
                onClick={() => toggleFollow(user._id)}
                className={`px-3 py-1 rounded-md text-sm mr-2 ${
                  user.isFollowing
                    ? "bg-blue-600 text-white hover:bg-blue-700"
                    : "bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600"
                }`}
              >
                {user.isFollowing ? "Siguiendo" : "Seguir"}
              </button>

              <button
                onClick={() => openOptions(user)}
                className="px-3 py-1 rounded-md bg-gray-300 dark:bg-gray-700 hover:bg-gray-400 dark:hover:bg-gray-600 text-sm"
              >
                ⋮
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function OptionButton({ label }) {
  return (
    <li>
      <button className="w-full text-left px-3 py-2 rounded-md hover:bg-gray-100 dark:hover:bg-gray-700">
        {label}
      </button>
    </li>
  );
}