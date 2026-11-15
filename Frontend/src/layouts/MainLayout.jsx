import { Outlet, useLocation } from "react-router-dom";

import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import FloatingChatbot from "../components/FloatingChatbot";

function MainLayout() {
  const location = useLocation();

  const isAuthPage = ["/login", "/register"].includes(location.pathname);

  return (
    <div className="flex min-h-screen flex-col bg-gray-50">
      {!isAuthPage && <Navbar />}

      <main className="flex-1">
        <Outlet />
      </main>

      {!isAuthPage && <Footer />}

      {!isAuthPage && <FloatingChatbot />}
    </div>
  );
}

export default MainLayout;
