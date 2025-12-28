import bcrypt from 'bcrypt';
import User from '../models/User.js';
import Session from '../models/Session.js';
import jwt from 'jsonwebtoken'
import crypto from 'crypto'
const accessTokenTTL = "30m";
const refreshTokenTTL = 14 * 24 * 60 * 60 * 1000; // có giá trị 14 ngày
export const signUp = async (req, res) => {
    try {
        const { username, password, email, firstName, lastName } = req.body;
        if (!username || !password || !firstName || !lastName || !email) {
            return res.status(400).json({ message: "Không thể thiếu username, password, email, firstName, lastName" })
        }
        // Kiểm tra username tồn tại chưa
        const duplicate = await User.findOne({ username })
        if (duplicate) {
            return res.status(409).json({ message: "username đã tồn tại" })
        }

        // mã hóa password
        const hashedPassword = await bcrypt.hash(password, 10);

        // tạo user mới
        await User.create({
            username,
            hashedPassword,
            email,
            displayname: `${firstName} ${lastName}`,
        });
        // return
        return res.sendStatus(204);
    } catch (error) {
        console.error(`Lỗi khi gọi signup ${error}`);
        res.status(500).json({ message: "Lỗi hệ thống" });
    }
};
export const signIn = async (req, res) => {
    try {
        // lấy inputs
        const { username, password } = req.body;
        if (!username || !password) {
            return res.status(400).json({ message: "Không thể thiếu username hoặc password" })
        }
        // lấy hashedPassword trong db để so sánh với password input
        const user = await User.findOne({ username });
        if (!user) {
            return res.status(401).json({ message: "username hoặc password không chính xác" })
        }
        // kiểm tra password
        const passwordCorrect = await bcrypt.compare(password, user.hashedPassword);
        if (!passwordCorrect) {
            return res.status(401).json({ message: "username hoặc password không chính xác" })
        }
        // nếu khớp, tạo accessToken với JWT
        const accessToken = jwt.sign(
            { userID: user._id },
            process.env.ACCESS_TOKEN_SECRET,
            { expiresIn: accessTokenTTL })
        // tạo refresh token
        const refreshToken = crypto.randomBytes(64).toString('hex');
        // tạo session mới để lưu refesh token
        await Session.create({
            userID: user._id,
            refreshToken,
            expiresAt: new Date(Date.now() + refreshTokenTTL),
        });

        // trả refesh token về cookie
        res.cookie('refreshToken', refreshToken, {
            httpOnly: true,
            secure: true,
            sameSite: 'none', //backend ,frontend deloy riêng
            maxAge: refreshTokenTTL
        })
        // trả access token về trong res
        return res.status(200).json({ message: `User ${user.displayname} đã logged in `, accessToken });

    } catch (error) {
        console.error(`Lỗi khi gọi signin ${error}`);
        res.status(500).json({ message: "Lỗi hệ thống" });
    }
};
export const signOut = async (req, res) => {
    try {
        // lấy refreshToken từ cookie
        const token = req.cookies?.refreshToken;
        if (!token) {
            // xóa refreshToken trong session   
            await Session.deleteOne({ refreshToken: token });

            // xóa cookie
            res.clearCookie('refreshToken', {
                httpOnly: true,
                secure: true,
                sameSite: 'none'
            });
              return res.status(200).json({ message: "Logged out" });
        }
         return res.status(200).json({ message: "No token but logged out" });
    } catch (error) {
        console.error(`Lỗi khi gọi signout ${error}`);
        res.status(500).json({ message: "Lỗi hệ thống" });
    }
}