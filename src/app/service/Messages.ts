import { th } from "zod/locales";
import Post from "../../lib/database/schemas/post";
import { Post as PostDef } from "../types/post";
import Room from "@/lib/database/schemas/room";
import Message from "@/lib/database/schemas/message";
import Notification from "@/lib/database/schemas/notification";
import User from "@/lib/database/schemas/user";
type MessageConstructor = {
  _id?: string;
  content?: string;
  from?: string;
  to?: string;
  createdAt?: Date;
  author?: string;
  body?: string;
  type?: String;
  buffer?: File | Blob;
  file?: File | Blob;
};

class MessagesService {
  _id: string | undefined;
  content: string | undefined;
  from: string | undefined;
  to: string | undefined;
  author: string | undefined;
  body: String | undefined;
  type: String | undefined;
  buffer: File | Blob | undefined;
  file?: File | Blob;
  constructor(message: MessageConstructor) {
    this._id = message._id || "";
    this.content = message.content;
    this.from = message.from || "";
    this.to = message.to || "";
    this.body = message.body || "";
    this.type = message.type || "";
    this.buffer = message.buffer;
    this.file = message.file 
  }

  async getRoomMessages(roomId: string) {
    const messages = await Room.findById(roomId).populate("messages");

    console.log(messages);
    return JSON.parse(JSON.stringify(messages));
  }
  async getByFilter(filter: { title?: string; author?: string } | null) {
    const posts = await Post.find({
      ...filter,
    })
      .sort("-createdAt")
      .populate("author")
      .lean();

    return JSON.parse(JSON.stringify(posts));
  }

  async like(userId: string, like?: boolean) {
    const addOrRemove = like ? "$addToSet" : "$pull";

    const post = await Post.findByIdAndUpdate(this._id, {
      $inc: { likes: like ? 1 : -1 },
      [addOrRemove]: { likedUsers: userId },
    });

    return JSON.parse(JSON.stringify(post));
  }

  async create(roomId: string) {
    // Lógica de registro de usuario

    const room = await Room.findById(roomId);
    const userSender = await User.findById(this.from);
    const userReceiver = await User.findById(this.to);

    if (!room) throw new Error("no existe el room");

    if (!userReceiver || !userReceiver)
      throw new Error("no existen los usuarios ");

    const message: {
      content?: string;
      from?: string;
      to?: string;
      createdAt?: Date;
      author?: string;
      body?: String;
      type?: String;
      buffer?: File | Blob;
      file?: {
        data:File | Blob | Buffer<ArrayBuffer>
        contentType:string
      };
    } = {
      body:String( this.body),
      from: this.from,
      to: this.to,
      type: this.type,
    };

     let fileBuffer = null;
  let fileType = null;

    if ((this.type == "audio" || this.type == "video" ) && this.file) {
       fileBuffer = Buffer.from(await this?.file.arrayBuffer());
      fileType = this.file.type;
      
     if(fileBuffer){

       message.file = {
        data:fileBuffer,
        contentType:fileType
      }
     }

     if(!this.body) {
      
      message.body = this.type
     }
    }
     
    const newMessage = new Message(message);
    await newMessage.save();

    //create notification
    const notification = new Notification({
      title: "someone has sent you a message ",
      body: `Tienes mensajes nuevos de ${userSender.username}`,
      type: "new-user-message",
    });

    await notification.save();
    // Si lo vas a pasar a un Client Component de Next.js:

    userReceiver.notifications.push(notification._id);

    await userReceiver.save();

    room.messages.push(newMessage._id);

    await room.save();

    // ⭐ Popular antes de retornar ⭐
    const populatedMessage = await Message.findById(newMessage._id)
      .populate("from")
      .populate("to");

    return JSON.parse(JSON.stringify(populatedMessage));
  }
}

export default MessagesService;
