import Friend from '../models/Friend.js';
import User from '../models/User.js';
import FriendRequest from '../models/FriendRequest.js';

export const sendFriendRequest = async (req, res) => {
    try {
        const { to, message } = req.body;
        const from = req.user._id;
        if (from.toString() === to) {
            return  res.status(400).json({ message: "Không thể gửi lời mời kết bạn cho chính mình" });
        }
        const userExists = await User.findById(to);
        if (!userExists) {
            return res.status(404).json({ message: "Người dùng không tồn tại" });
        }
        let userA = from.toString();
        let userB = to.toString();
        if (userA > userB) {
            [userA, userB] = [userB, userA];
        }
        const [alreadyFriends, existingRequest] = await Promise.all([
            Friend.findOne({ userA, userB }),
            FriendRequest.findOne({
                $or: [
                    { from, to },
                    { from: to, to: from }
                ]
                })
        ]);
            if (alreadyFriends) {
                return res.status(400).json({ message: "Đã là bạn bè" });
            }
            if (existingRequest) {
                return res.status(400).json({ message: "Đã gửi lời mời kết bạn" });
            }
            const request = await FriendRequest.create({ from, to, message });
            res.status(200).json({ message: "Đã gửi lời mời kết bạn", request });
        
    } catch (error) {
        console.error("Error in sendFriendRequest:", error);
        res.status(500).json({ message: "Lỗi hệ thống" });
    }
};
export const acceptFriendRequest = async (req, res) => {
    try {
        const { requestId } = req.params;
        const userId = req.user._id;
        const request = await FriendRequest.findById(requestId);
        if (!request) {
            return res.status(404).json({ message: "Yêu cầu kết bạn không tồn tại" });
        }
        if (request.to.toString() !== userId.toString()) {
            return res.status(403).json({ message: "Không có quyền chấp nhận yêu cầu này" });
        }
        const friend = await Friend.create({
            userA: request.from,
            userB: request.to
        });
        await FriendRequest.findByIdAndDelete(requestId);
        const from = await User.findById(request.from).select('_id displayName avatar').lean();
        res.status(200).json({ message: "Đã chấp nhận lời mời kết bạn", newFriend:{
            _id: from?._id,
            displayName: from?.displayName,
            avatar: from?.avatar
        }});

    } catch (error) {
        console.error("Error in acceptFriendRequest:", error);
        res.status(500).json({ message: "Lỗi hệ thống" });
    }
};
export const declineFriendRequest = async (req, res) => {
    try {
        const { requestId } = req.params;
        const userId = req.user._id;
        const request = await FriendRequest.findById(requestId);
        if (!request) {
            return res.status(404).json({ message: "Yêu cầu kết bạn không tồn tại" });
        }
        if (request.to.toString() !== userId.toString()) {
            return res.status(403).json({ message: "Không có quyền từ chối yêu cầu này" });
        }
        await FriendRequest.findByIdAndDelete(requestId);
        res.status(204).json({ message: "Đã từ chối lời mời kết bạn" });

        
    } catch (error) {
        console.error("Error in declineFriendRequest:", error);
        res.status(500).json({ message: "Lỗi hệ thống" });
    }
};
export const getAllFriend = async (req, res) => {
    try {
        const userId = req.user._id;
        const friendships = await Friend.find({
            $or: [
                { userA: userId },
                { userB: userId }
            ]
        }).populate("userA", "_id displayname avatarUrl").populate("userB", "_id displayname avatarUrl").lean();
        if(!friendships.length){
            return res.status(200).json({ friends: [] });
        }
        const friends = friendships.map(fship => {
            const friend = fship.userA._id.toString() === userId.toString() ? fship.userB : fship.userA;
            return {
                _id: friend._id,
                displayname: friend.displayname,
                avatarUrl: friend.avatarUrl
            };
        });
        res.status(200).json({ friends });
    } catch (error) {
        console.error("Error in getAllFriend:", error);
        res.status(500).json({ message: "Lỗi hệ thống" });
    }
};
export const getFriendRequests = async (req, res) => {
    try {
        const userId = req.user._id;
        const populateField = '_id username displayName avatarUrl';
        const [sent, received] = await Promise.all([
            FriendRequest.find({from: userId}).populate("to", populateField),
            FriendRequest.find({to: userId}).populate("from", populateField)
        ]);
        res.status(200).json({sent,received});        
    } catch (error) {
        console.error("Error in getFriendRequests:", error);
        res.status(500).json({ message: "Lỗi hệ thống" });
    }
};