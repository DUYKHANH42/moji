import Logout from "@/components/auth/logout";
import { userAuthStore } from "@/store/useAuthStore";

const ChatAppPage = () => {
    const user = userAuthStore((state) => state.user);
    console.log("User in ChatAppPage:", user);

    return (
        <div>
            <h1>Welcome to the Chat App, {user?.username}!</h1>
           <Logout />
        </div>
    )
}
export default ChatAppPage ;