import { useNotificationsStore } from "../store/notificationStore";
import { markAsRead as markAsReadAction } from "../actions/notifications";
import { formatDistanceToNow } from "date-fns"; // importa tu función del módulo

type NotificationType = 'follow' | 'like-post' | 'new-post-comment' | 'friend-request' | 'new-post';
type Notification = {
  _id: string;
  body: string;
  type: NotificationType;
  link?: string;
  read?: boolean;
  created_at: string; // nueva propiedad
};

export default function NotificationPopup({ notifications }: { notifications: Notification[] }) {


  
  return (
    <div className="absolute right-0 mt-2 w-80 bg-white dark:bg-gray-900 shadow-xl border border-gray-200 dark:border-gray-700 rounded-xl overflow-hidden z-50">
      <div className="p-4 border-b border-gray-200 dark:border-gray-700">
        <h3 className="font-semibold text-gray-800 dark:text-gray-100 text-lg">
          Notificaciones
        </h3>
      </div>

      <ul className="max-h-72 overflow-y-auto">
        {notifications.length === 0 ? (
          <li className="p-4 text-gray-500 text-sm text-center">
            No tienes notificaciones
          </li>
        ) : (
          notifications.map((n: Notification) => (
            <NotificationItem key={n._id} n={n}></NotificationItem>
          ))
        )}
      </ul>

      <div className="p-3 text-center border-t border-gray-200 dark:border-gray-700">
        <button className="px-4 py-2 bg-blue-600 text-white dark:bg-blue-500 dark:text-gray-100 rounded-lg text-sm hover:bg-blue-700 dark:hover:bg-blue-600 transition">
          Ver todas
        </button>
      </div>
    </div>
  );
}



const NotificationItem = ({n}:{n:any})=>{

    const { setNotifications, markAsRead } = useNotificationsStore();
  const notificationsLabels: Record<NotificationType, string> = {
    follow: "👤",
    "like-post": "❤️",
    "new-post-comment": "💬",
    "friend-request": "🤝",
    "new-post": "📝"
  };


  //console.log(n)
  return ( <li
              
              onMouseEnter={async () => {
                await markAsReadAction(n._id);
                markAsRead(n._id);
              }}
              className={`flex items-start gap-3 p-3 cursor-pointer transition-all duration-150 ${
                n.read ? "bg-white dark:bg-gray-900" : "bg-blue-50 dark:bg-gray-800"
              } rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700`}
            >
              {/* Icono de tipo de notificación */}
              <span className="text-xl">{notificationsLabels[n.type]}</span>

              {/* Contenido de la notificación */}
              <div className="flex-1">
                <p className="text-gray-800 dark:text-gray-100 text-sm">{n.body}</p>
                <div className="flex justify-between items-center text-xs text-gray-500 dark:text-gray-400 mt-1">
                  {n.link && (
                    <a href={n.link} className="text-blue-600 dark:text-blue-400 hover:underline">
                      Ver más
                    </a>
                  )}
                  <span>{formatDistanceToNow(new Date(n.created_at))}</span>
                </div>
              </div>

              {/* Indicador de no leída */}
              {!n.read && (
                <span className="w-2 h-2 bg-blue-500 rounded-full mt-1"></span>
              )}
            </li>)
}