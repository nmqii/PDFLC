import { useState } from "react";
import { Outlet } from "react-router-dom";
import AdminSidebar from "../components/admin/AdminSidebar";

function AdminLayout() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const closeSidebar = () => {
    setIsSidebarOpen(false);
  };

  return (
    <div className="min-h-screen bg-slate-50">
      {isSidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          onClick={closeSidebar}
        />
      )}

      <AdminSidebar isOpen={isSidebarOpen} onClose={closeSidebar} />

      <div className="min-w-0 lg:ml-72">
        <header className="sticky top-0 z-30 flex h-16 items-center gap-4 border-b border-gray-200 bg-white px-5 shadow-sm">
          <button
            type="button"
            onClick={() => setIsSidebarOpen(true)}
            className="rounded-lg p-2 text-xl text-gray-700 hover:bg-gray-100 lg:hidden"
            aria-label="Buka menu"
          >
            ☰
          </button>

          <div>
            <h1 className="text-lg font-semibold text-gray-800">Admin Panel</h1>
            <p className="hidden text-xs text-gray-500 sm:block">
              Prima Digital Financial Learning Center
            </p>
          </div>
        </header>

        <main className="min-h-[calc(100vh-4rem)] p-5 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export default AdminLayout;
