

export default function NotificationPopup({ notifications }) {
  return (
    <div className="absolute right-0 mt-2 w-72 bg-white dark:bg-gray-900 shadow-lg border border-gray-200 dark:border-gray-700 rounded-lg overflow-hidden z-50">
      <div className="p-3 border-b border-gray-200 dark:border-gray-700">
        <h3 className="font-semibold text-gray-800 dark:text-gray-100">
          Notificaciones
        </h3>
      </div>

      <ul className="max-h-60 overflow-y-auto">
        {notifications.length === 0 ? (
          <li className="p-4 text-gray-500 text-sm text-center">
            No tienes notificaciones
          </li>
        ) : (
          notifications.map((n) => (
            <li
              key={n.id}
              className="p-3 text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800 cursor-pointer transition"
            >
              {n.text}
            </li>
          ))
        )}
      </ul>

      <div className="p-2 text-center border-t border-gray-200 dark:border-gray-700">
        <button className="text-sm text-blue-600 dark:text-blue-400 hover:underline">
          Ver todas
        </button>
      </div>
    </div>
  );
}
