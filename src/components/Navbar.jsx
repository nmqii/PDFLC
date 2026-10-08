import { NavLink } from "react-router-dom";

function Navbar() {
  const navLinkClass = ({ isActive }) =>
    `transition-colors duration-200 ${
      isActive
        ? "text-green-600 font-semibold"
        : "text-gray-600 hover:text-green-600"
    }`;

  return (
    <nav className="border-b border-gray-200 bg-blue-500">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
        {/* Logo */}
        <NavLink to="/" className="text-2xl font-bold text-green-600">
          PDFLC
        </NavLink>

        {/* Menu */}
        <div className="flex items-center gap-8">
          <NavLink to="/" className={navLinkClass}>
            Home
          </NavLink>

          <NavLink to="/about" className={navLinkClass}>
            Tentang Kami
          </NavLink>

          <NavLink
            to="/login"
            className="rounded-lg bg-green-600 px-5 py-2.5 font-semibold text-white transition-colors duration-200 hover:bg-green-700"
          >
            Login
          </NavLink>

          <NavLink
            to="/register"
            className="rounded-lg bg-green-600 px-5 py-2.5 font-semibold text-white transition-colors duration-200 hover:bg-green-700"
          >
            Daftar
          </NavLink>
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
