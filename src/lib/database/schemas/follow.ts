

import mongoose from 'mongoose';


const followSchema = new mongoose.Schema({
  follower: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  following: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  createdAt: { type: Date, default: Date.now }
},{
    timestamps:true
});


export const Follow = mongoose.models?.Follow || mongoose.model("Follow", followSchema);

export default Follow