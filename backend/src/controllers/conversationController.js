
import Conversation from "../models/Converstation.js";
import Message from "../models/Message.js";
export const createConversation = async (req, res) => {
    try {
        const { type, name, memberIds } = req.body;
        const userId = req.user._id;
        if (!type || (type === 'group' && !name) || !memberIds || !Array.isArray(memberIds) || memberIds.length == 0) {
            res.status(400).json({ message: "Tên nhóm và danh sách thành viên là bắt buộc" });
        }
        let conversation;
        if (type === "direct") {
            const participantId = memberIds[0];
            conversation = await Conversation.findOne({
                type: "direct",
                "participants._id": { $all: [userId, participantId], }
            });
            if (!conversation) {
                conversation = new Conversation({
                    type: "direct",
                    participants: [{ userId }, { userId: participantId }],
                    lastMessageAt: new Date(),
                });
                await conversation.save();
            }
        }
        if (type === "group") {
            const uniqueMemberIds = [
                ...new Set(
                    memberIds
                        .map(id => id.toString())
                        .filter(id => id !== userId.toString())
                )
            ];

            if (uniqueMemberIds.length === 0) {
                return res.status(400).json({
                    message: "Group phải có ít nhất 2 thành viên"
                });
            }

            conversation = await Conversation.create({
                type: "group",
                participants: [
                    { userId },
                    ...uniqueMemberIds.map(id => ({ userId: id }))
                ],
                group: {
                    name,
                    createdBy: userId
                },
                lastMessageAt: new Date()
            });
            await conversation.save();
        }
        if (!conversation) {
            return res.status(400).json({ message: "Conversation không hợp lệ" });
        }
        await conversation.populate([
            { path: "participants.userId", select: "displayname avatarUrl" },
            { path: "seenBy", select: "displayname avatarUrl" },
            { path: "lastMessage.senderBy", select: "displayname avatarUrl" },
        ]);
        return res.status(200).json({ conversation });
    } catch (error) {
        console.error("lỗi tạo conversation", error);
        return res.status(500).json({ message: "Lỗi hệ thống" });
    }
};
export const getConversation = async (req, res) => {
    try {
        const userId = req.user._id;
        const conversation = await Conversation.find({
            'participants.userId': userId,
        }).sort({ lastMessageAt: -1, updatedAt: -1 })
            .populate({
                path: "participants.userId",
                select: "displayname avatarUrl"
            })
            .populate({
                path: "seenBy",
                select: "displayname avatarUrl"
            })
            .populate({
                path: "lastMessage.senderBy",
                select: "displayname avatarUrl"
            });
        const formated = conversation.map((convo) => {
            const participant = (convo.participants || []).filter(p => p && p.userId) .map((p) => ({
                _id: p.userId?._id,
                displayname: p.userId?.displayname,
                avatarUrl: p.userId?.avatarUrl ?? null,
                joinAt: p.joinedAt
            }));
            return {
                ...convo.toObject(),
                unreadCount: convo.unreadCount || {},
                participant,
            }
        });
        return res.status(200).json({ conversation: formated });
    } catch (error) {
        console.error("lỗi Getconversation", error);
        return res.status(500).json({ message: "Lỗi hệ thống" });
    }
};
export const getMessages = async (req, res) => { };