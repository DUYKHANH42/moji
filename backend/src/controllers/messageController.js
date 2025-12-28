import Conversation from "../models/Converstation.js";
import Message from "../models/Message.js";
import { updateConversationAfterCreateMessage } from "../utils/messageHelper.js";
export const sendDirectMessage = async (req,res)=>{
    try {
        const {recipientId, content , conversationID} = req.body;
        const senderId = req.user._id;
        let conversation;
        if(!content){
            return res.status(400).json({message: "Thiếu nội dung"});

        }
        if(conversationID){
            conversation = await Conversation.findById(conversationID);
        }
        if(!conversation){
            conversation = await Conversation.create({
                type: "direct",
                participants:[
                    {userId: senderId, joinedAt: new Date()},
                    {userId: recipientId, joinedAt: new Date()},
                ],
                lastMessageAt: new Date(),
                unreadCount: new Map()
            })
        }
        const message = await Message.create({
            conversationId: conversation._id,
            senderId,
            content,
        });
        updateConversationAfterCreateMessage(conversation,message,senderId);
        await conversation.save();
        return res.status(201).json({message});
    } catch (error) {
        console.error("Xảy ra lỗi hệ thống", error);
        return res.status(500).json({message:"lỗi hệ thống"});

    }
};
export const sendGroupMessage = async (res,req)=>{
    
};
