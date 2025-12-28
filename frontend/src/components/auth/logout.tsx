  import { userAuthStore } from '@/store/useAuthStore';
import { Button } from '../ui/button';
import { useNavigate } from 'react-router';
  const Logout =  () => {

    const {signOut} = userAuthStore();
    
    const navigate = useNavigate();
    const handleLogout = async () => {
        // console.log("Đang gọi hàm đăng xuất");
       try {
        await signOut(); 
        navigate('/signin');
        // console.log("Đã đăng xuất thành công");
       } catch (error) {
        console.error("Lỗi khi đăng xuất:", error);
       }
    }
    return (
     <Button onClick={handleLogout}>Đăng xuất</Button>
    )  
 }
 export default Logout;