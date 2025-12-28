import jwt from 'jsonwebtoken';
import User from '../models/User.js';

export const protectedRoute = (req, res, next) => {
    try {
        // lấy token từ header
        const authHeader = req.headers['authorization'];
        const token = authHeader && authHeader.split(' ')[1];
        if (!token) {
            return res.status(401).json({ message: "Không tìm thấy token" });
        }

        // xác nhận token
        jwt.verify(token, process.env.ACCESS_TOKEN_SECRET, async (err, decodedUser) => {
            if (err) {
                return res.status(403).json({ message: "Token không hợp lệ" });
            }
            // tìm user
            const user = await User.findById(decodedUser.userID).select('-hashedPassword');
            if (!user) {
                return res.status(404).json({ message: "Không tìm thấy người dùng" });
            }
            // trả user về trong req
            req.user = user;
            next();
        });

    } catch (error) {
        console.error(`Lỗi xác minh JWT trong authMiddleware ${error}`);
        res.status(500).json({ message: "Lỗi hệ thống" });
    }
}