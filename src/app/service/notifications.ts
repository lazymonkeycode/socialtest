

import { User as UserDef } from '../types/users'
import bcrypt from 'bcrypt'
import { UserServiceInterface } from '../types/users'
import Notification from '@/lib/database/schemas/notification'
import FriendRequest from '@/lib/database/schemas/friendRequest'

import User from '../../lib/database/schemas/user'

type Notification = {
    _id?: string | undefined;
    type?: string | undefined;
    link?: string | undefined;
    createdAt?: Date | undefined;
    title?: string | undefined;
    body?: string | undefined;
    read?: boolean | undefined;
}

class NotificationService /* implements UserServiceInterface */ {
    _id: string | undefined;
    type: string | undefined;
    link: string | undefined;
    createdAt: Date | undefined;
    title: string | undefined;
    body: string | undefined;
    read: boolean | undefined;

    constructor({ _id, type, link, createdAt, title, body, read }: Notification) {
        this._id = _id;
        this.type = type;
        this.link = link;
        this.createdAt = createdAt;
        this.title = title;
        this.body = body;
        this.read = read;
    }

    async getNotifications(page: number | undefined): Promise<any[]> {
        // Lógica de registro de usuario

        const existingUser = await User.findById(this._id)
            .populate({
                path: "notifications",
                options: { sort: { createdAt: -1 }, limit: 5, offset: page ? (page - 1) * 5 : 0 },
            })

        // console.log(existingUser,"existing user in get notifications")
        if (!existingUser) {
            throw new Error('User ' + this._id + ' doesnt exists ');
        }
        console.log(existingUser.notifications, "existingUser.notifications")

        if (!existingUser.notifications) return []

        const notifications = existingUser.notifications
        //const notifications = await Notification.find({ to :this._id}).sort({ createdAt: -1 });
        console.log(notifications, "notifications found")

        return JSON.parse(JSON.stringify(notifications));


    }

    async markAsRead(): Promise<UserDef> {
        // Lógica de registro de usuario

        const notification = await Notification.findByIdAndUpdate({ _id: this._id }, { read: true }, { new: true });

        if (!notification) {
            throw new Error('User ' + this._id + ' doesnt exists ');
        }

        return JSON.parse(JSON.stringify(notification));


    }


}

export default NotificationService