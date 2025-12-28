
import { BrowserRouter, Routes, Route } from 'react-router';
import SignInPage from "./pages/SignInPage";
import SignUpPage from "./pages/SignUpPage";
import ChatAppPage from "./pages/ChatApp";
import ProtectedRoute from './components/auth/ProtedtecRoute';
function App() {

  return (
    <BrowserRouter>
      <Routes>
        // public routes
        <Route path="/signin" element={<SignInPage />} />
        <Route path="/signup" element={<SignUpPage />} />
        // protected routes
        <Route path='/' element={<ProtectedRoute />}> 
          <Route path="/" element={<ChatAppPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}

export default App
