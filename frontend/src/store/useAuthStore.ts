import {create} from "zustand";
import {toast} from "sonner";
import { authServices } from "@/services/authServices";
import type { AuthState } from "@/types/store";
export const userAuthStore = create<AuthState>((set, get) => ({    
    accessToken: null,
    user: null,
    loading: false,
    signUp: async (username,password,email,firstName,lastName) => {
        try {
            set({loading: true});   
            // Gọi API đăng ký
            await authServices.signUp(username,password,email,firstName,lastName);
            toast.success("Đăng ký thành công! bạn sẽ được chuyển đến trang đăng nhập.", {duration: 4000});
            
        } catch (error) {

            console.error("Lỗi đăng ký:", error);
            toast.error("Đăng ký thất bại. Vui lòng thử lại.");
        } finally {
            set({loading: false});
        }
    },
    signIn: async (username,password) => {
        try {
            set({loading: true});   
            // Gọi API đăng nhập
           const{accessToken} = await authServices.signIn(username,password);
            set({accessToken: accessToken});
            await get().fetchMe();
            toast.success("Đăng nhập thành công!", {duration: 4000});
            
        } catch (error) {
            console.error("Lỗi đăng nhập:", error);
            toast.error("Đăng nhập thất bại. Vui lòng thử lại.");
        } finally {
            set({loading: false});
        }
    },
    clearState: () => set({ accessToken: null, user: null}),
    signOut: async () => {
        try {
            set({loading: true});   
            // Gọi API đăng xuất
            await authServices.signOut();
            get().clearState();
            toast.success("Đăng xuất thành công!", {duration: 4000});
        } catch (error) {
            console.error("Lỗi đăng xuất:", error);
            toast.error("Đăng xuất thất bại. Vui lòng thử lại.");
        } finally {
            set({loading: false});
        }
    },
    
    fetchMe: async () => {
      try {
         ({loading: true});
        const user = await authServices.fetchMe();
        set({user});
      } catch (error) {
        console.error("Lỗi khi lấy thông tin người dùng:", error);
        set({user: null, accessToken: null});
        toast.error("Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.");
      }  
    }  
}));  