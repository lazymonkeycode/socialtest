import mongoose from 'mongoose';

const messageSchema = new mongoose.Schema({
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
        ref: 'User',
        //required: true,
    },
    from: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        //required: true,
    },
   

    createdAt: {
        type: Date,
        default: Date.now,
    },
},{
    
});

export const Message = mongoose.models.Message || mongoose.model("Message", messageSchema);
export default Message;