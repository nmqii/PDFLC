import { NavLink } from "react-router-dom";

const menuItems = [
  {
    label: "Dashboard",
    path: "/admin",
    icon: "▦",
    end: true,
  },
  {
    label: "Manajemen Modul",
    path: "/admin/modules",
    icon: "▤",
  },
  {
    label: "Manajemen FAQ",
    path: "/admin/faq",
    icon: "◉",
  },
  {
    label: "Manajemen Pengguna",
    path: "/admin/users",
    icon: "♙",
  },
  {
    label: "Manajemen Tim",
    path: "/admin/team",
    icon: "♧",
  },
  {
    label: "Live Support",
    path: "/admin/support",
    icon: "◷",
  },
  {
    label: "Pengaturan",
    path: "/admin/settings",
    icon: "⚙",
  },
];

function AdminSidebar({ isOpen, onClose }) {
  return (
    <aside
      className={`
        fixed inset-y-0 left-0 z-50 flex h-screen w-72 flex-col
        overflow-hidden bg-[#102A56] text-white
        shadow-xl transition-transform duration-300
        ${isOpen ? "translate-x-0" : "-translate-x-full"}
        lg:translate-x-0
      `}
    >
      <div className="flex h-24 shrink-0 items-center justify-between border-b border-white/10 px-6">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#FACC15] text-xl font-extrabold text-[#102A56] shadow-md">
            P
          </div>

          <div>
            <h2 className="text-xl font-bold tracking-wide">PDFLC</h2>
            <p className="mt-1 text-xs text-blue-200/70">Admin Dashboard</p>
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="rounded-lg p-2 text-xl text-white/70 transition hover:bg-white/10 hover:text-white lg:hidden"
          aria-label="Tutup sidebar"
        >
          ×
        </button>
      </div>

      <div className="shrink-0 px-6 pb-3 pt-8">
        <p className="text-[11px] font-bold uppercase tracking-[2px] text-blue-200/50">
          Menu Utama
        </p>
      </div>

      <nav className="min-h-0 flex-1 space-y-2 overflow-y-auto px-4 pb-4">
        {menuItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            end={item.end}
            onClick={onClose}
            className={({ isActive }) =>
              `group flex items-center gap-3 rounded-xl px-4 py-3.5 transition-all duration-200 ${
                isActive
                  ? "bg-[#FACC15] font-semibold text-[#102A56] shadow-lg shadow-black/10"
                  : "text-blue-100/80 hover:bg-white/10 hover:text-white"
              }`
            }
          >
            {({ isActive }) => (
              <>
                <span
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-lg transition ${
                    isActive
                      ? "bg-[#102A56]/10"
                      : "bg-white/5 group-hover:bg-white/10"
                  }`}
                  aria-hidden="true"
                >
                  {item.icon}
                </span>

                <span className="text-sm">{item.label}</span>
              </>
            )}
          </NavLink>
        ))}
      </nav>

      <div className="shrink-0 border-t border-white/10 p-5">
        <div className="flex items-center gap-3 rounded-xl bg-white/5 p-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-400/20 text-lg text-blue-200">
            ♙
          </div>

          <div>
            <p className="text-sm font-semibold text-white">Administrator</p>
            <p className="mt-1 text-xs text-blue-200/60">PDFLC Management</p>
          </div>
        </div>
      </div>
    </aside>
  );
}

export default AdminSidebar;
