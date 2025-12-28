import Conversation from "../models/Converstation.js";
import Friend from "../models/Friend.js";
const pair =(a, b) => {
    return a < b ? [a, b] : [b, a];
};
export const checkFriendship = async (req, res, next) => {
    try {
        const me = req.user._id.toString();
        const recipientId = req.body?.recipientId ?? null;
        if (!recipientId) {
            return res.status(400).json({ message: "cần cung cấp thông tin đầy đủ" });
        }
        if (recipientId) {
            const [userA, userB] = pair(me, recipientId);
            const isFriend = await Friend.findOne({ userA, userB });
            if (!isFriend) {
                return res.status(403).json({ message: "Chưa kết bạn với người dùng này" });
            }
            return next;
        }

    } catch (error) {
        console.error("Lỗi xảy ra khi kiểm tra FriendShip " , error);
                return res.status(400).json({ message: "Lỗi hệ thống" });

    }
}