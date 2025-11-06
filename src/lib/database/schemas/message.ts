import mongoose from 'mongoose';

const messageSchema = new mongoose.Schema({
    type: {
        type: String,
        required: true,
    },
    content: {
        type: String,
        required: true,
    },
    file: {
        data: Buffer,
        contentType: String,
    },

    room: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Room',
        required: true,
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

const Message = mongoose.model('Message', messageSchema);

export default Message;