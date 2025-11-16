// store/userStore.ts
import { add } from "date-fns";
import { create } from "zustand";

interface NotificatonState {
    notifications: any[]
    setNotifications: (notifications: any[]) => void;
    deleteNotification: (notificationId: string) => void;
    addNotification: (data: any) => void;
    markAsRead: (notificationId: string) => void;
    markAllAsRead: () => void;
    
}

export const useNotificationsStore = create<NotificatonState>((set) => ({
    notifications: [],
    setNotifications: (notifications: any[]) => set({ notifications: notifications }),
    addNotification: (notification: any) => set((state) => ({ notifications: [notification, ...state.notifications] })),

    deleteNotification: (notificationId: string) => set((state) => {

        const filterPosts = state.notifications.filter((p) => p._id != notificationId)

        return { notifications: filterPosts }
    }),
    editPost: (notificationId: string, data: any) => set((state) => {

        const updatedPosts = state.notifications.map((p) => p._id == notificationId ? {
            ...p,
            ...data
        } : p)

        return { notifications: updatedPosts }
    }),
    markAllAsRead: () => set((state) => {

        const updatedPosts = state.notifications.map(p => {
            return {
                ...p,
                read: true
            }
        })

        return { notifications: updatedPosts }
    }),
    markAsRead: (notificationId: string) => set((state) => {

        const updatedPosts = state.notifications.map(p => p._id == notificationId ? {
            ...p,
            read: true
        } : p)

        return { notifications: updatedPosts }
    }),
    totalPosts: 1,
    page: 0,
    filter: {},
    limit: 10,
    totalPages: 0

}));
