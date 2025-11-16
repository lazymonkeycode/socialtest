import { useState } from "react";

export default function ProfileTabs({outgoin,incoming,setOutgoinFriendRequests,setIncomingFriendRequests}) {
  const [activeTab, setActiveTab] = useState("amigos"); // amigos | peticiones
  const [requestsTab, setRequestsTab] = useState("entrantes"); // entrantes | salientes

  const [search, setSearch] = useState("");

  // Datos de prueba
  const [friendsList, setFriendsList] = useState([
    { _id: "1", username: "carlos", avatar: "https://i.pravatar.cc/150?img=1" },
    { _id: "2", username: "maria", avatar: "https://i.pravatar.cc/150?img=2" },
    { _id: "3", username: "lucas", avatar: "https://i.pravatar.cc/150?img=3" },
  ]);

  const [incomingRequests, setIncomingRequests] = useState([
    { _id: "22", username: "ana", avatar: "https://i.pravatar.cc/150?img=8" },
    { _id: "23", username: "sofia", avatar: "https://i.pravatar.cc/150?img=9" },
  ]);

  const [outgoingRequests, setOutgoingRequests] = useState([
    { _id: "31", username: "martin", avatar: "https://i.pravatar.cc/150?img=10" },
  ]);

  // ---- FILTRADO ----
  const filterList = (list) => {
    return list.filter((u) =>
      u.username.toLowerCase().includes(search.toLowerCase())
    );
  };

  // ---- HANDLERS ACCIONES ----
  const acceptRequest = (id) => {
    setIncomingRequests((prev) => prev.filter((u) => u._id !== id));
  };

  const rejectRequest = (id) => {
    setIncomingRequests((prev) => prev.filter((u) => u._id !== id));
  };

  const cancelOutgoing = (id) => {
    setOutgoingRequests((prev) => prev.filter((u) => u._id !== id));
  };

  const loadMore = () => {
    alert("Cargar más usuarios (conexión real a backend aquí)");
  };

  return (
    <div className="p-6 text-gray-900 dark:text-gray-200">

      {/* ---- TABS ---- */}
      <div className="flex gap-4 mb-6 border-b dark:border-gray-700">
        <button
          onClick={() => setActiveTab("amigos")}
          className={`pb-2 ${
            activeTab === "amigos"
              ? "border-b-2 border-blue-500 font-semibold"
              : "text-gray-500"
          }`}
        >
          Amigos
        </button>

        <button
          onClick={() => setActiveTab("peticiones")}
          className={`pb-2 ${
            activeTab === "peticiones"
              ? "border-b-2 border-blue-500 font-semibold"
              : "text-gray-500"
          }`}
        >
          Peticiones
        </button>
      </div>

      {/* ---- BUSCADOR ---- */}
      <input
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        type="text"
        placeholder="Buscar usuario..."
        className="w-full mb-4 p-2 rounded-md bg-gray-200 dark:bg-gray-700"
      />

      {/* ---- CONTENIDO ---- */}
      {activeTab === "amigos" && (
        <UserList
          list={filterList(friendsList)}
          title="Amigos"
          loadMore={loadMore}
        />
      )}

      {activeTab === "peticiones" && (
        <div>
          {/* ---- SUBTABS ---- */}
          <div className="flex gap-4 mb-4">
            <button
              onClick={() => setRequestsTab("entrantes")}
              className={`px-3 py-1 rounded-md ${
                requestsTab === "entrantes"
                  ? "bg-blue-500 text-white"
                  : "bg-gray-200 dark:bg-gray-700"
              }`}
            >
              Entrantes
            </button>

            <button
              onClick={() => setRequestsTab("salientes")}
              className={`px-3 py-1 rounded-md ${
                requestsTab === "salientes"
                  ? "bg-blue-500 text-white"
                  : "bg-gray-200 dark:bg-gray-700"
              }`}
            >
              Salientes
            </button>
          </div>

          {/* ---- LISTAS SEGÚN SUBTAB ---- */}
          {requestsTab === "entrantes" && (
            <RequestsIncoming
              list={filterList(incomingRequests)}
              accept={acceptRequest}
              reject={rejectRequest}
              loadMore={loadMore}
            />
          )}

          {requestsTab === "salientes" && (
            <RequestsOutgoing
              list={filterList(outgoingRequests)}
              cancel={cancelOutgoing}
              loadMore={loadMore}
            />
          )}
        </div>
      )}
    </div>
  );
}

/* -------------------------------------------------- */
/* ------------------- COMPONENTES ------------------- */
/* -------------------------------------------------- */

function UserList({ list, title, loadMore }) {
  return (
    <div className="bg-white dark:bg-gray-800 p-5 rounded-lg shadow">

      <h2 className="text-lg font-semibold mb-4">{title}</h2>

      {list.length === 0 ? (
        <p className="text-sm text-gray-500">Sin resultados.</p>
      ) : (
        <ul className="space-y-4">
          {list.map((user) => (
            <li
              key={user._id}
              className="flex items-center gap-3 p-2 rounded-md hover:bg-gray-100 dark:hover:bg-gray-700"
            >
              <img src={user.avatar} className="w-10 h-10 rounded-full border" />

              <div className="flex-1">
                <p className="font-medium">{user.username}</p>
                <p className="text-xs text-gray-500">@{user.username}</p>
              </div>
            </li>
          ))}
        </ul>
      )}

      {/* CARGAR MÁS */}
      <button
        onClick={loadMore}
        className="mt-4 w-full py-2 bg-gray-200 dark:bg-gray-700 rounded-md hover:bg-gray-300 dark:hover:bg-gray-600"
      >
        Cargar más
      </button>
    </div>
  );
}

function RequestsIncoming({ list, accept, reject, loadMore }) {
  return (
    <div className="bg-white dark:bg-gray-800 p-5 rounded-lg shadow">

      <h2 className="text-lg font-semibold mb-4">Peticiones entrantes</h2>

      {list.length === 0 ? (
        <p className="text-sm text-gray-500">No tienes peticiones.</p>
      ) : (
        <ul className="space-y-4">
          {list.map((user) => (
            <li
              key={user._id}
              className="flex items-center gap-3 p-2 rounded-md hover:bg-gray-100 dark:hover:bg-gray-700"
            >
              <img src={user.avatar} className="w-10 h-10 rounded-full" />

              <div className="flex-1">
                <p className="font-medium">{user.username}</p>
                <p className="text-xs text-gray-500">@{user.username}</p>
              </div>

              <div className="flex gap-2">
                <button
                  onClick={() => accept(user._id)}
                  className="px-3 py-1 bg-green-500 text-white rounded-md text-sm hover:bg-green-600"
                >
                  Aceptar
                </button>
                <button
                  onClick={() => reject(user._id)}
                  className="px-3 py-1 bg-red-500 text-white rounded-md text-sm hover:bg-red-600"
                >
                  Rechazar
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <button
        onClick={loadMore}
        className="mt-4 w-full py-2 bg-gray-200 dark:bg-gray-700 rounded-md hover:bg-gray-300 dark:hover:bg-gray-600"
      >
        Cargar más
      </button>
    </div>
  );
}

function RequestsOutgoing({ list, cancel, loadMore }) {
  return (
    <div className="bg-white dark:bg-gray-800 p-5 rounded-lg shadow">

      <h2 className="text-lg font-semibold mb-4">Peticiones enviadas</h2>

      {list.length === 0 ? (
        <p className="text-sm text-gray-500">No has enviado solicitudes.</p>
      ) : (
        <ul className="space-y-4">
          {list.map((user) => (
            <li
              key={user._id}
              className="flex items-center gap-3 p-2 rounded-md hover:bg-gray-100 dark:hover:bg-gray-700"
            >
              <img src={user.avatar} className="w-10 h-10 rounded-full" />

              <div className="flex-1">
                <p className="font-medium">{user.username}</p>
                <p className="text-xs text-gray-500">@{user.username}</p>
              </div>

              <button
                onClick={() => cancel(user._id)}
                className="px-3 py-1 bg-red-500 text-white rounded-md text-sm hover:bg-red-600"
              >
                Cancelar
              </button>
            </li>
          ))}
        </ul>
      )}

      <button
        onClick={loadMore}
        className="mt-4 w-full py-2 bg-gray-200 dark:bg-gray-700 rounded-md hover:bg-gray-300 dark:hover:bg-gray-600"
      >
        Cargar más
      </button>
    </div>
  );
}
