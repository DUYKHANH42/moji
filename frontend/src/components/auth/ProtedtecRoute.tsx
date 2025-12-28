import { userAuthStore } from "@/store/useAuthStore";
import { Navigate, Outlet } from "react-router";

const ProtectedRoute=() => {
    const {accessToken,user,loading}=userAuthStore();
    if(!accessToken){
        return (
            <Navigate to="/signin" replace />  
        )
    }
    return (
        <><Outlet/> </>
    )
}
export default ProtectedRoute;  