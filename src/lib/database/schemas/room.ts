import mongoose from 'mongoose';

const roomSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    
  },
  type: {
    type: String,
    //required: true,
    enum: ['group', 'private'],
    default: 'group', 
  },
  description: {
    type: String,
  },
  is_private: {
    type: Boolean,
    default: false,
  },
  lastRead: {
    type: Map,
    of: Date,
    default: {}
  },
  owner: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  users: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    
  }],
 
  totalMessages:{
    type:Number,
    default:0
  },
  messages: [{
  type: mongoose.Schema.Types.ObjectId,
  ref: "Message" // 👈 EXACTAMENTE IGUAL
}],
  is_active: {
    type: Boolean,
    default: true,
  },
}, {

  
  timestamps: {
    createdAt: 'created_at',
    updatedAt: 'updated_at'
  }
});



export const Room= mongoose.models?.Room || mongoose.model("Room", roomSchema);

export default Room; 