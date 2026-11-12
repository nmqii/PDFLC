import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import { Link, useLocation, useNavigate } from "react-router-dom";
import { supabase } from "../lib/supabaseClient";
import { useAuth } from "../context/useAuth";

function Navbar() {
  const { user, role } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  // Data nama user dari profiles
  const [profile, setProfile] = useState(null);

  const [indicator, setIndicator] = useState({
    left: 0,
    width: 0,
    opacity: 0,
  });

  const navRef = useRef(null);
  const menuRefs = useRef({});
  const animationFrameRef = useRef(null);

  // Mengambil data profile user
  useEffect(() => {
    async function getProfile() {
      if (!user?.id) {
        setProfile(null);
        return;
      }

      const { data, error } = await supabase
        .from("profiles")
        .select("nama")
        .eq("id", user.id)
        .single();

      if (error) {
        console.error("Gagal mengambil nama user:", error.message);

        setProfile(null);
        return;
      }

      setProfile(data);
    }

    getProfile();
  }, [user]);

  // Konfigurasi menu navbar

  const desktopMenus = useMemo(
    () => [
      {
        key: "home",
        label: "Home",
        path: "/",
        visible: !user || role === "user",
        isActive: (pathname) => pathname === "/",
      },
      {
        key: "about",
        label: "Tentang Kami",
        path: "/about",
        visible: !user || role === "user",
        isActive: (pathname) => pathname === "/about",
      },
      {
        key: "modules",
        label: "Modul",
        path: "/modules",
        visible: !!user && role === "user",
        isActive: (pathname) => pathname.startsWith("/modules"),
      },
      {
        key: "dashboard",
        label: "Dashboard",
        path: "/dashboard",
        visible: !!user && role === "user",
        isActive: (pathname) => pathname === "/dashboard",
      },
      {
        key: "cs",
        label: "Dashboard CS",
        path: "/cs",
        visible: !!user && role === "cs",
        isActive: (pathname) => pathname === "/cs",
      },
      {
        key: "admin",
        label: "Dashboard Admin",
        path: "/admin",
        visible: !!user && role === "admin",
        isActive: (pathname) => pathname === "/admin",
      },
    ],
    [user, role],
  );

  // Menentukan menu yang sedang aktif
  const getActiveMenuKey = useCallback(() => {
    const activeMenu = desktopMenus.find(
      (menu) => menu.visible && menu.isActive(location.pathname),
    );

    return activeMenu?.key ?? null;
  }, [desktopMenus, location.pathname]);

  // Mengatur posisi indikator kuning
  const updateIndicator = useCallback(() => {
    const navElement = navRef.current;
    const activeMenuKey = getActiveMenuKey();

    if (!navElement || !activeMenuKey) {
      setIndicator((prev) => ({
        ...prev,
        opacity: 0,
      }));

      return;
    }

    const activeElement = menuRefs.current[activeMenuKey];

    if (!activeElement) {
      setIndicator((prev) => ({
        ...prev,
        opacity: 0,
      }));

      return;
    }

    const navRect = navElement.getBoundingClientRect();
    const activeRect = activeElement.getBoundingClientRect();

    setIndicator({
      left: activeRect.left - navRect.left,
      width: activeRect.width,
      opacity: 1,
    });
  }, [getActiveMenuKey]);

  // Menjadwalkan update indikator agar tidak terlalu sering
  const scheduleIndicatorUpdate = useCallback(() => {
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
    }

    animationFrameRef.current = requestAnimationFrame(() => {
      updateIndicator();
      animationFrameRef.current = null;
    });
  }, [updateIndicator]);

  // Efek navbar saat halaman di-scroll
  useEffect(() => {
    function handleScroll() {
      setIsScrolled(window.scrollY > 20);
    }

    window.addEventListener("scroll", handleScroll, {
      passive: true,
    });

    return () => {
      window.removeEventListener("scroll", handleScroll);

      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, []);

  // Update indikator saat route atau status login berubah
  useLayoutEffect(() => {
    scheduleIndicatorUpdate();
  }, [location.pathname, user, scheduleIndicatorUpdate]);

  // Update indikator saat ukuran browser berubah
  useEffect(() => {
    function handleResize() {
      scheduleIndicatorUpdate();
    }

    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("resize", handleResize);
    };
  }, [scheduleIndicatorUpdate]);

  // Mengamati perubahan ukuran navbar
  useEffect(() => {
    const navElement = navRef.current;

    if (!navElement) {
      return;
    }

    const resizeObserver = new ResizeObserver(() => {
      scheduleIndicatorUpdate();
    });

    resizeObserver.observe(navElement);

    return () => {
      resizeObserver.disconnect();
    };
  }, [scheduleIndicatorUpdate]);

  // Mengamati perubahan ukuran menu aktif
  useEffect(() => {
    const activeMenuKey = getActiveMenuKey();

    if (!activeMenuKey) {
      return;
    }

    const activeElement = menuRefs.current[activeMenuKey];

    if (!activeElement) {
      return;
    }

    const resizeObserver = new ResizeObserver(() => {
      scheduleIndicatorUpdate();
    });

    resizeObserver.observe(activeElement);

    return () => {
      resizeObserver.disconnect();
    };
  }, [getActiveMenuKey, scheduleIndicatorUpdate]);

  // Memastikan indikator dihitung setelah font selesai dimuat
  useEffect(() => {
    let cancelled = false;

    async function waitForFonts() {
      if (!document.fonts?.ready) {
        scheduleIndicatorUpdate();
        return;
      }

      try {
        await document.fonts.ready;

        if (!cancelled) {
          scheduleIndicatorUpdate();
        }
      } catch (error) {
        console.warn("Gagal menunggu font selesai dimuat:", error);

        if (!cancelled) {
          scheduleIndicatorUpdate();
        }
      }
    }

    waitForFonts();

    return () => {
      cancelled = true;
    };
  }, [scheduleIndicatorUpdate]);

  // Update indikator setelah halaman selesai dimuat
  useEffect(() => {
    function handleLoad() {
      scheduleIndicatorUpdate();
    }

    if (document.readyState === "complete") {
      scheduleIndicatorUpdate();
    }

    window.addEventListener("load", handleLoad);

    return () => {
      window.removeEventListener("load", handleLoad);
    };
  }, [scheduleIndicatorUpdate]);

  // Logout
  async function handleLogout() {
    const { error } = await supabase.auth.signOut();

    if (error) {
      console.error("Gagal logout:", error.message);

      return;
    }

    setIsMenuOpen(false);
    navigate("/login");
  }

  function closeMenu() {
    setIsMenuOpen(false);
  }

  // Nama yang akan ditampilkan
  const userName = profile?.nama || "Pengguna";

  // Inisial berdasarkan nama
  const userInitial = userName.charAt(0).toUpperCase() || "U";

  return (
    <nav
      className={`sticky top-0 z-50 border-b transition-all duration-300 ${
        isScrolled
          ? "border-white/10 bg-[#123B78] shadow-md shadow-blue-950/10 backdrop-blur-md"
          : "border-primary-dark bg-[#123B78] shadow-sm"
      }`}
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Navbar utama */}
        <div className="flex h-18 items-center justify-between">
          {/* Logo */}

          {/* Logo */}
          <Link
            to="/"
            onClick={closeMenu}
            className="group flex shrink-0 items-center gap-2 sm:gap-3"
          >
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-accent font-black text-gray-900 shadow-sm transition-all duration-300 group-hover:rotate-3 group-hover:scale-105">
              P
            </div>

            <div className="block">
              <p className="text-base font-bold leading-none tracking-tight text-white sm:text-lg">
                PDFLC
              </p>

              <p className="mt-1 text-[8px] font-medium uppercase tracking-[0.12em] text-blue-100 sm:text-[10px] sm:tracking-[0.18em]">
                Financial Learning
              </p>
            </div>
          </Link>

          {/* Menu desktop */}
          <div
            ref={navRef}
            className="relative hidden items-center gap-1 md:flex"
          >
            {/* Indikator aktif */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute bottom-0 h-0.5 rounded-full bg-accent shadow-[0_0_8px_rgba(250,204,21,0.6)] transition-[left,width,opacity] duration-300 ease-out"
              style={{
                left: `${indicator.left}px`,
                width: `${indicator.width}px`,
                opacity: indicator.opacity,
              }}
            />

            {desktopMenus
              .filter((menu) => menu.visible)
              .map((menu) => {
                const active = menu.isActive(location.pathname);

                return (
                  <Link
                    key={menu.key}
                    ref={(element) => {
                      if (element) {
                        menuRefs.current[menu.key] = element;
                      } else {
                        delete menuRefs.current[menu.key];
                      }
                    }}
                    to={menu.path}
                    className={`group relative rounded-xl px-4 py-2.5 text-sm font-medium transition-all duration-200 ${
                      active
                        ? "text-white"
                        : "text-blue-100 hover:bg-white/10 hover:text-white"
                    }`}
                  >
                    <span className="relative z-10">{menu.label}</span>

                    <span
                      aria-hidden="true"
                      className={`absolute inset-0 rounded-xl bg-white/10 transition-all duration-300 ${
                        active
                          ? "scale-100 opacity-100"
                          : "scale-95 opacity-0 group-hover:scale-100 group-hover:opacity-100"
                      }`}
                    />
                  </Link>
                );
              })}
          </div>

          {/* Bagian kanan desktop */}
          <div className="hidden items-center gap-3 md:flex">
            {!user ? (
              <>
                <Link
                  to="/login"
                  className={`relative rounded-xl px-4 py-2.5 text-sm font-semibold transition-all duration-200 ${
                    location.pathname === "/login"
                      ? "bg-white/10 text-white"
                      : "text-white hover:bg-white/10"
                  }`}
                >
                  Login
                </Link>

                <Link
                  to="/register"
                  className="rounded-xl bg-accent px-5 py-2.5 text-sm font-bold text-gray-900 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-accent-dark hover:shadow-md"
                >
                  Daftar
                </Link>
              </>
            ) : (
              <div className="flex items-center gap-3 border-l border-white/15 pl-4">
                {/* Avatar */}
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-accent font-bold text-gray-900 shadow-sm">
                  {userInitial}
                </div>

                {/* Nama user */}
                <div className="hidden lg:block">
                  <p className="max-w-37.5 truncate text-xs font-medium text-blue-100">
                    {userName}
                  </p>
                </div>

                {/* Logout */}
                <button
                  type="button"
                  onClick={handleLogout}
                  className="rounded-xl px-3 py-2 text-sm font-medium text-blue-100 transition-all duration-200 hover:bg-white/10 hover:text-white"
                >
                  Logout
                </button>
              </div>
            )}
          </div>

          {/* Tombol mobile */}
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

        {/* Menu mobile */}
        {isMenuOpen && (
          <div className="border-t border-white/10 py-4 md:hidden">
            <div className="flex flex-col gap-2">
              {desktopMenus
                .filter((menu) => menu.visible)
                .map((menu) => {
                  const active = menu.isActive(location.pathname);

                  return (
                    <Link
                      key={menu.key}
                      to={menu.path}
                      onClick={closeMenu}
                      className={`rounded-xl px-4 py-3 text-sm font-medium transition-all duration-200 ${
                        active
                          ? "bg-white/10 text-white"
                          : "text-blue-100 hover:bg-white/10 hover:text-white"
                      }`}
                    >
                      {menu.label}
                    </Link>
                  );
                })}

              {user && (
                <>
                  <div className="my-2 border-t border-white/10" />

                  {/* Profile mobile */}
                  <div className="flex items-center gap-3 px-2 py-2">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-accent font-bold text-gray-900">
                      {userInitial}
                    </div>

                    <p className="min-w-0 flex-1 truncate text-sm text-blue-100">
                      {userName}
                    </p>
                  </div>

                  {/* Logout mobile */}
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="rounded-xl px-4 py-3 text-left text-sm font-medium text-blue-100 transition-all duration-200 hover:bg-white/10 hover:text-white"
                  >
                    Logout
                  </button>
                </>
              )}

              {!user && (
                <div className="mt-2 flex gap-2 border-t border-white/10 pt-4">
                  <Link
                    to="/login"
                    onClick={closeMenu}
                    className={`flex-1 rounded-xl border px-4 py-3 text-center text-sm font-semibold transition-all duration-200 ${
                      location.pathname === "/login"
                        ? "border-white/40 bg-white/10 text-white"
                        : "border-white/20 text-white hover:bg-white/10"
                    }`}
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
