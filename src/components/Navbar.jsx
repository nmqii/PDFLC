import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { supabase } from "../lib/supabaseClient";
import { useAuth } from "../context/useAuth";

function Navbar() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  // Posisi indikator aktif
  const [indicator, setIndicator] = useState({
    left: 0,
    width: 0,
    opacity: 0,
  });

  // Ref untuk container menu desktop
  const navRef = useRef(null);

  // Ref untuk setiap menu
  const homeRef = useRef(null);
  const aboutRef = useRef(null);
  const modulesRef = useRef(null);
  const dashboardRef = useRef(null);
  const loginRef = useRef(null);

  // ================================
  // DETEKSI SCROLL
  // ================================

  useEffect(() => {
    function handleScroll() {
      setIsScrolled(window.scrollY > 20);
    }

    window.addEventListener("scroll", handleScroll);

    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  // ================================
  // CEK MENU AKTIF
  // ================================

  function getActiveRef() {
    if (location.pathname === "/") {
      return homeRef;
    }

    if (location.pathname === "/about") {
      return aboutRef;
    }

    if (location.pathname.startsWith("/modules")) {
      return modulesRef;
    }

    if (location.pathname === "/dashboard") {
      return dashboardRef;
    }

    if (!user && location.pathname === "/login") {
      return loginRef;
    }

    return null;
  }

  // ================================
  // UPDATE POSISI INDIKATOR
  // ================================

  function updateIndicator() {
    const activeRef = getActiveRef();

    if (!activeRef?.current || !navRef.current) {
      setIndicator((prev) => ({
        ...prev,
        opacity: 0,
      }));

      return;
    }

    const activeElement = activeRef.current;
    const navElement = navRef.current;

    const navRect = navElement.getBoundingClientRect();
    const activeRect = activeElement.getBoundingClientRect();

    setIndicator({
      left: activeRect.left - navRect.left,
      width: activeRect.width,
      opacity: 1,
    });
  }

  // Update ketika halaman berubah
  useEffect(() => {
    // Beri sedikit waktu agar layout selesai dirender
    const timeout = setTimeout(() => {
      updateIndicator();
    }, 50);

    return () => clearTimeout(timeout);
  }, [location.pathname, user]);

  // Update ketika ukuran browser berubah
  useEffect(() => {
    function handleResize() {
      updateIndicator();
    }

    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("resize", handleResize);
    };
  }, [location.pathname, user]);

  // ================================
  // LOGOUT
  // ================================

  async function handleLogout() {
    const { error } = await supabase.auth.signOut();

    if (error) {
      console.error("Gagal logout:", error.message);
      return;
    }

    setIsMenuOpen(false);
    navigate("/login");
  }

  // ================================
  // TUTUP MENU MOBILE
  // ================================

  function closeMenu() {
    setIsMenuOpen(false);
  }

  // ================================
  // CEK HALAMAN AKTIF
  // ================================

  function isActive(path) {
    return location.pathname === path;
  }

  function isModuleActive() {
    return location.pathname.startsWith("/modules");
  }

  // ================================
  // INISIAL USER
  // ================================

  const userInitial = user?.email?.charAt(0).toUpperCase() || "U";

  return (
    <nav
      className={`sticky top-0 z-50 border-b transition-all duration-300 ${
        isScrolled
          ? "border-white/10 bg-primary/90 shadow-md shadow-blue-950/10 backdrop-blur-md"
          : "border-primary-dark bg-primary shadow-sm"
      }`}
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* ================================= */}
        {/* NAVBAR UTAMA */}
        {/* ================================= */}

        <div className="flex h-[72px] items-center justify-between">
          {/* ================================= */}
          {/* LOGO */}
          {/* ================================= */}

          <Link
            to="/"
            onClick={closeMenu}
            className="group flex items-center gap-3"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent font-black text-gray-900 shadow-sm transition-all duration-300 group-hover:rotate-3 group-hover:scale-105">
              P
            </div>

            <div className="hidden sm:block">
              <p className="text-lg font-bold leading-none tracking-tight text-white">
                PD FLC
              </p>

              <p className="mt-1 text-[10px] font-medium uppercase tracking-[0.18em] text-blue-100">
                Financial Learning
              </p>
            </div>
          </Link>

          {/* ================================= */}
          {/* DESKTOP NAVIGATION */}
          {/* ================================= */}

          <div
            ref={navRef}
            className="relative hidden items-center gap-1 md:flex"
          >
            {/* ================================= */}
            {/* INDIKATOR KUNING TUNGGAL */}
            {/* ================================= */}

            <span
              className="pointer-events-none absolute bottom-0 h-0.5 rounded-full bg-accent shadow-[0_0_8px_rgba(250,204,21,0.6)] transition-all duration-300 ease-out"
              style={{
                left: `${indicator.left}px`,
                width: `${indicator.width}px`,
                opacity: indicator.opacity,
              }}
            />

            {/* ================================= */}
            {/* HOME */}
            {/* ================================= */}

            <Link
              ref={homeRef}
              to="/"
              className={`group relative rounded-xl px-4 py-2.5 text-sm font-medium transition-all duration-200 ${
                isActive("/")
                  ? "text-white"
                  : "text-blue-100 hover:bg-white/10 hover:text-white"
              }`}
            >
              <span className="relative z-10">Home</span>

              <span
                className={`absolute inset-0 rounded-xl bg-white/10 transition-all duration-300 ${
                  isActive("/")
                    ? "scale-100 opacity-100"
                    : "scale-95 opacity-0 group-hover:scale-100 group-hover:opacity-100"
                }`}
              />
            </Link>

            {/* ================================= */}
            {/* TENTANG KAMI */}
            {/* ================================= */}

            <Link
              ref={aboutRef}
              to="/about"
              className={`group relative rounded-xl px-4 py-2.5 text-sm font-medium transition-all duration-200 ${
                isActive("/about")
                  ? "text-white"
                  : "text-blue-100 hover:bg-white/10 hover:text-white"
              }`}
            >
              <span className="relative z-10">Tentang Kami</span>

              <span
                className={`absolute inset-0 rounded-xl bg-white/10 transition-all duration-300 ${
                  isActive("/about")
                    ? "scale-100 opacity-100"
                    : "scale-95 opacity-0 group-hover:scale-100 group-hover:opacity-100"
                }`}
              />
            </Link>

            {/* ================================= */}
            {/* MENU USER */}
            {/* ================================= */}

            {user && (
              <>
                {/* MODUL */}
                <Link
                  ref={modulesRef}
                  to="/modules"
                  className={`group relative rounded-xl px-4 py-2.5 text-sm font-medium transition-all duration-200 ${
                    isModuleActive()
                      ? "text-white"
                      : "text-blue-100 hover:bg-white/10 hover:text-white"
                  }`}
                >
                  <span className="relative z-10">Modul</span>

                  <span
                    className={`absolute inset-0 rounded-xl bg-white/10 transition-all duration-300 ${
                      isModuleActive()
                        ? "scale-100 opacity-100"
                        : "scale-95 opacity-0 group-hover:scale-100 group-hover:opacity-100"
                    }`}
                  />
                </Link>

                {/* DASHBOARD */}
                <Link
                  ref={dashboardRef}
                  to="/dashboard"
                  className={`group relative rounded-xl px-4 py-2.5 text-sm font-medium transition-all duration-200 ${
                    isActive("/dashboard")
                      ? "text-white"
                      : "text-blue-100 hover:bg-white/10 hover:text-white"
                  }`}
                >
                  <span className="relative z-10">Dashboard</span>

                  <span
                    className={`absolute inset-0 rounded-xl bg-white/10 transition-all duration-300 ${
                      isActive("/dashboard")
                        ? "scale-100 opacity-100"
                        : "scale-95 opacity-0 group-hover:scale-100 group-hover:opacity-100"
                    }`}
                  />
                </Link>
              </>
            )}
          </div>

          {/* ================================= */}
          {/* RIGHT SIDE DESKTOP */}
          {/* ================================= */}

          <div className="hidden items-center gap-3 md:flex">
            {!user ? (
              <>
                {/* LOGIN */}
                <Link
                  ref={loginRef}
                  to="/login"
                  className={`relative rounded-xl px-4 py-2.5 text-sm font-semibold transition-all duration-200 ${
                    isActive("/login")
                      ? "bg-white/10 text-white"
                      : "text-white hover:bg-white/10"
                  }`}
                >
                  Login
                </Link>

                {/* DAFTAR */}
                <Link
                  to="/register"
                  className="rounded-xl bg-accent px-5 py-2.5 text-sm font-bold text-gray-900 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-accent-dark hover:shadow-md"
                >
                  Daftar
                </Link>
              </>
            ) : (
              <>
                {/* USER PROFILE */}
                <div className="flex items-center gap-3 border-l border-white/15 pl-4">
                  {/* AVATAR */}
                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-accent font-bold text-gray-900 shadow-sm">
                    {userInitial}
                  </div>

                  {/* EMAIL */}
                  <div className="hidden lg:block">
                    <p className="max-w-[150px] truncate text-xs font-medium text-blue-100">
                      {user?.email}
                    </p>
                  </div>

                  {/* LOGOUT */}
                  <button
                    onClick={handleLogout}
                    className="rounded-xl px-3 py-2 text-sm font-medium text-blue-100 transition-all duration-200 hover:bg-white/10 hover:text-white"
                  >
                    Logout
                  </button>
                </div>
              </>
            )}
          </div>

          {/* ================================= */}
          {/* MOBILE BUTTON */}
          {/* ================================= */}

          <button
            type="button"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className="rounded-xl p-2 text-white transition-all duration-200 hover:bg-white/10 md:hidden"
            aria-label="Buka menu"
            aria-expanded={isMenuOpen}
          >
            {isMenuOpen ? (
              <span className="text-2xl">✕</span>
            ) : (
              <span className="text-2xl">☰</span>
            )}
          </button>
        </div>

        {/* ================================= */}
        {/* MOBILE MENU */}
        {/* ================================= */}

        {isMenuOpen && (
          <div className="border-t border-white/10 py-4 md:hidden">
            <div className="flex flex-col gap-2">
              {/* HOME */}
              <Link
                to="/"
                onClick={closeMenu}
                className={`rounded-xl px-4 py-3 text-sm font-medium transition-all duration-200 ${
                  isActive("/")
                    ? "bg-white/10 text-white"
                    : "text-blue-100 hover:bg-white/10 hover:text-white"
                }`}
              >
                Home
              </Link>

              {/* TENTANG KAMI */}
              <Link
                to="/about"
                onClick={closeMenu}
                className={`rounded-xl px-4 py-3 text-sm font-medium transition-all duration-200 ${
                  isActive("/about")
                    ? "bg-white/10 text-white"
                    : "text-blue-100 hover:bg-white/10 hover:text-white"
                }`}
              >
                Tentang Kami
              </Link>

              {/* MENU USER */}
              {user && (
                <>
                  {/* MODUL */}
                  <Link
                    to="/modules"
                    onClick={closeMenu}
                    className={`rounded-xl px-4 py-3 text-sm font-medium transition-all duration-200 ${
                      isModuleActive()
                        ? "bg-white/10 text-white"
                        : "text-blue-100 hover:bg-white/10 hover:text-white"
                    }`}
                  >
                    Modul
                  </Link>

                  {/* DASHBOARD */}
                  <Link
                    to="/dashboard"
                    onClick={closeMenu}
                    className={`rounded-xl px-4 py-3 text-sm font-medium transition-all duration-200 ${
                      isActive("/dashboard")
                        ? "bg-white/10 text-white"
                        : "text-blue-100 hover:bg-white/10 hover:text-white"
                    }`}
                  >
                    Dashboard
                  </Link>

                  {/* GARIS */}
                  <div className="my-2 border-t border-white/10" />

                  {/* USER */}
                  <div className="flex items-center gap-3 px-2 py-2">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-accent font-bold text-gray-900">
                      {userInitial}
                    </div>

                    <p className="min-w-0 flex-1 truncate text-sm text-blue-100">
                      {user?.email}
                    </p>
                  </div>

                  {/* LOGOUT */}
                  <button
                    onClick={handleLogout}
                    className="rounded-xl px-4 py-3 text-left text-sm font-medium text-blue-100 transition-all duration-200 hover:bg-white/10 hover:text-white"
                  >
                    Logout
                  </button>
                </>
              )}

              {/* BELUM LOGIN */}
              {!user && (
                <div className="mt-2 flex gap-2 border-t border-white/10 pt-4">
                  <Link
                    to="/login"
                    onClick={closeMenu}
                    className="flex-1 rounded-xl border border-white/20 px-4 py-3 text-center text-sm font-semibold text-white transition-all duration-200 hover:bg-white/10"
                  >
                    Login
                  </Link>

                  <Link
                    to="/register"
                    onClick={closeMenu}
                    className="flex-1 rounded-xl bg-accent px-4 py-3 text-center text-sm font-bold text-gray-900 transition-all duration-200 hover:bg-accent-dark"
                  >
                    Daftar
                  </Link>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </nav>
  );
}

export default Navbar;
