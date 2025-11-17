import mongoose from "mongoose";

const messageSchema = new mongoose.Schema(
  {
    type: {
      type: String,
      required: true,
    },

    body: {
      type: String,
      required: true,
    },

    file: {
      data: Buffer,
      contentType: String,
    },

    to: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },

    from: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },

    createdAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
   /*  toJSON: {
      transform(doc, ret) {
        // NO convertir Buffer a base64
        if (ret.file?.data instanceof Buffer) {
          ret.file.data = ret.file.data.toJSON(); // → { type: 'Buffer', data: [...] }
        }
        return ret;
      },
    }, */

   /*  toObject: {
      transform(doc, ret) {
        // NO convertir Buffer a base64
        if (ret.file?.data instanceof Buffer) {
          ret.file.data.data = ret.file.data.toJSON();
        }
        return ret;
      },
    }, */
      
  }
);

export const Message =
  mongoose.models.Message || mongoose.model("Message", messageSchema);

export default Message;
