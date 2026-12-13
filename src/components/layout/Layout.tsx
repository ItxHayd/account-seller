"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { Link, NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { Bell, Menu, X, ShieldCheck, LogOut, LayoutDashboard, Store, ChevronDown } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { getBrandName } from "../../lib/brand";
import { useAuth } from "../../context/auth-context";
import { api } from "../../utils/api";
import { formatRelativeTime } from "../../utils/format";
import Badge from "../ui/Badge";
import { gsap } from "gsap";
import { useLenis } from "../../lib/lenis";

const NAV = [
  { to: "/marketplace", label: "Browse assets" },
  { to: "/how-it-works", label: "How it works" },
  { to: "/trust", label: "Trust & protection" },
  { to: "/about", label: "About" },
  { to: "/contact", label: "Contact" },
];

const USER_MENU = [
  { to: "/buyer", label: "Dashboard", icon: LayoutDashboard },
  { to: "/seller", label: "Seller centre", icon: Store, roles: ["seller", "admin"] },
  { to: "/admin", label: "Admin", icon: LayoutDashboard, roles: ["admin"] },
];

export default function Layout({ children }: { children?: ReactNode }) {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const { lenis } = useLenis();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const userMenuRef = useRef<HTMLDivElement>(null);
  const headerRef = useRef<HTMLElement>(null);

  // Close the mobile drawer whenever the route changes.
  useEffect(() => {
    setMobileOpen(false);
    setNotificationsOpen(false);
    setUserMenuOpen(false);
    // Scroll to top on route change. Prefer Lenis; fall back to native scroll
    // (e.g. when reduced motion is on and Lenis never initialises).
    lenis?.scrollTo(0, { immediate: true });
    window.scrollTo({ top: 0, left: 0, behavior: "instant" as ScrollBehavior });
  }, [location.pathname, lenis]);

  // Header scroll effect
  useEffect(() => {
    if (!lenis) return;
    
    const onScroll = () => {
      setScrolled(lenis.scroll > 20);
    };
    
    lenis.on("scroll", onScroll);
    return () => lenis.off("scroll", onScroll);
  }, [lenis]);

  useEffect(() => {
    if (!isAuthenticated) return;
    const onClick = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setNotificationsOpen(false);
      }
      if (userMenuRef.current && !userMenuRef.current.contains(event.target as Node)) {
        setUserMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, [isAuthenticated]);

  const { data: notificationData } = useQuery({
    queryKey: ["notifications"],
    queryFn: () => api.getNotifications(),
    enabled: isAuthenticated,
  });
  const unread = notificationData?.notifications.filter((n) => !n.read) ?? [];

  const handleLogout = async () => {
    await logout();
    navigate("/");
  };

  // Header scroll animation
  useEffect(() => {
    if (!headerRef.current || prefersReducedMotion()) return;
    
    gsap.fromTo(
      headerRef.current,
      { y: -100, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.6, ease: "power3.out" }
    );
  }, []);

  // Reduced motion check
  function prefersReducedMotion(): boolean {
    if (typeof window === "undefined") return false;
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }

  return (
    <div className="min-h-screen flex flex-col bg-neutral-50">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded focus:bg-white focus:px-3 focus:py-2"
      >
        Skip to content
      </a>

      <header
        ref={headerRef}
        className={`bg-white/80 backdrop-blur-xl border-b border-neutral-200 sticky top-0 z-40 transition-all duration-300 ${
          scrolled ? "shadow-sm bg-white/95" : "shadow-none"
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 lg:h-18 gap-4">
            <div className="flex items-center gap-8 lg:gap-10 min-w-0">
              <Link to="/" className="flex items-center gap-2.5 shrink-0" aria-label={`${getBrandName()} home`}>
                <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-primary-600 to-primary-800 text-white shadow-lg shadow-primary-500/25">
                  <ShieldCheck className="h-5 w-5" aria-hidden />
                </span>
                <span className="text-xl lg:text-2xl font-display font-bold text-ink tracking-tight">{getBrandName()}</span>
              </Link>

              <nav aria-label="Primary" className="hidden lg:flex items-center gap-0.5">
                {NAV.map((item) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    className={({ isActive }) =>
                      `relative rounded-lg px-3 py-2.5 text-sm font-medium transition-all duration-200 ${
                        isActive
                          ? "text-primary-700 bg-primary-50"
                          : "text-neutral-900 hover:text-primary-700 hover:bg-neutral-100"
                      }`
                    }
                  >
                    {({ isActive }) => (
                      <>
                        {item.label}
                        {isActive && (
                          <span className="absolute bottom-0 left-1/2 -translate-x-1/2 w-1.5 h-1.5 rounded-full bg-primary-500" aria-hidden />
                        )}
                      </>
                    )}
                  </NavLink>
                ))}
              </nav>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {!isAuthenticated ? (
                <>
                  <a
                    href="/auth/login"
                    onClick={(e) => { e.preventDefault(); navigate("/auth/login"); }}
                    style={{ color: "#151c27" }}
                    className="hidden sm:inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium hover:text-primary-700 hover:bg-neutral-100 transition-all"
                  >
                    Sign in
                  </a>
                  <a
                    href="/auth/register"
                    onClick={(e) => { e.preventDefault(); navigate("/auth/register"); }}
                    style={{ color: "#ffffff" }}
                    className="hidden sm:inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium bg-primary hover:bg-primary-700 transition-all"
                  >
                    Create account
                  </a>
                </>
              ) : (
                <>
                  {user?.role === "admin" && (
                    <Link
                      to="/admin"
                      style={{ color: "#151c27" }}
                      className="hidden sm:inline-flex items-center gap-1.5 rounded-lg px-4 py-2.5 text-sm font-medium hover:bg-primary-50 transition-all"
                    >
                      <LayoutDashboard className="h-4 w-4" aria-hidden />
                      Admin
                    </Link>
                  )}

                  {/* Notifications */}
                  <div className="relative" ref={menuRef}>
                    <button
                      type="button"
                      onClick={() => setNotificationsOpen((open) => !open)}
                      aria-expanded={notificationsOpen}
                      aria-haspopup="true"
                      aria-label={`Notifications${unread.length ? `, ${unread.length} unread` : ""}`}
                      className="relative grid h-10 w-10 place-items-center rounded-lg text-neutral-600 hover:bg-neutral-100 hover:text-ink transition-all"
                    >
                      <Bell className="h-5 w-5" aria-hidden />
                      {unread.length > 0 && (
                        <span className="absolute right-1 top-1 h-2.5 w-2.5 rounded-full bg-danger ring-2 ring-white animate-pulse" />
                      )}
                    </button>

                    {notificationsOpen && (
                      <div className="absolute right-0 mt-2 w-80 overflow-hidden rounded-xl border border-neutral-200 bg-white shadow-xl animate-in fade-in-20 zoom-in-95 duration-200">
                        <div className="flex items-center justify-between border-b border-neutral-200 px-4 py-3">
                          <h2 className="text-sm font-semibold text-ink">Notifications</h2>
                          {unread.length > 0 && <Badge tone="danger">{unread.length} new</Badge>}
                        </div>
                        <ul className="max-h-80 overflow-y-auto divide-y divide-neutral-200 overscroll-contain">
                          {(notificationData?.notifications ?? []).slice(0, 6).map((item) => (
                            <li key={item.id}>
                              <Link
                                to={item.actionUrl ?? "/buyer"}
                                className={`block px-4 py-3 hover:bg-neutral-50 transition-colors ${item.read ? "opacity-70" : ""}`}
                              >
                                <p className="text-sm font-medium text-ink">{item.title}</p>
                                <p className="mt-0.5 text-xs text-neutral-500 line-clamp-2">{item.message}</p>
                                <p className="mt-1 text-xs text-neutral-400">{formatRelativeTime(item.createdAt)}</p>
                              </Link>
                            </li>
                          ))}
                          {(notificationData?.notifications.length ?? 0) === 0 && (
                            <li className="px-4 py-6 text-sm text-neutral-500 text-center">You are all caught up.</li>
                          )}
                        </ul>
                      </div>
                    )}
                  </div>

                  {/* User Menu */}
                  <div className="relative" ref={userMenuRef}>
                    <button
                      type="button"
                      onClick={() => setUserMenuOpen((open) => !open)}
                      aria-expanded={userMenuOpen}
                      aria-label="User menu"
                      className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-neutral-600 hover:bg-neutral-100 hover:text-ink transition-all"
                    >
                      <div className="h-8 w-8 rounded-full bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center text-white font-medium text-sm">
                        {user?.email?.charAt(0).toUpperCase() ?? "U"}
                      </div>
                      <span className="hidden sm:block">
                        {user?.userProfile?.firstName
                          ? `${user.userProfile.firstName} ${user.userProfile.lastName ?? ""}`.trim()
                          : user?.email}
                      </span>
                      <ChevronDown className={`h-4 w-4 transition-transform ${userMenuOpen ? "rotate-180" : ""}`} aria-hidden />
                    </button>

                    {userMenuOpen && (
                      <div className="absolute right-0 mt-2 w-48 overflow-hidden rounded-xl border border-neutral-200 bg-white shadow-xl animate-in fade-in-20 zoom-in-95 duration-200">
                        <div className="px-4 py-3 border-b border-neutral-200">
                          <p className="text-sm font-medium text-ink">
                            {user?.userProfile?.firstName
                              ? `${user.userProfile.firstName} ${user.userProfile.lastName ?? ""}`.trim()
                              : user?.email}
                          </p>
                          <p className="text-xs text-neutral-500 truncate">{user?.email}</p>
                        </div>
                        <ul className="py-1">
                          {USER_MENU.map((item) => {
                            if (item.roles && user?.role && !item.roles.includes(user.role)) return null;
                            const Icon = item.icon;
                            return (
                              <li key={item.to}>
                                <Link
                                  to={item.to}
                                  className="flex items-center gap-3 px-4 py-2.5 text-sm font-medium text-neutral-600 hover:bg-neutral-50 hover:text-ink transition-colors"
                                >
                                  <Icon className="h-4 w-4" aria-hidden />
                                  {item.label}
                                </Link>
                              </li>
                            );
                          })}
                          <li>
                            <button
                              type="button"
                              onClick={handleLogout}
                              className="w-full flex items-center gap-3 px-4 py-2.5 text-left text-sm font-medium text-danger hover:bg-neutral-50 transition-colors"
                            >
                              <LogOut className="h-4 w-4" aria-hidden />
                              Sign out
                            </button>
                          </li>
                        </ul>
                      </div>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => setMobileOpen((open) => !open)}
                    aria-expanded={mobileOpen}
                    aria-label="Toggle navigation"
                    className="grid h-10 w-10 place-items-center rounded-lg text-neutral-600 hover:bg-neutral-100 hover:text-ink transition-all lg:hidden"
                  >
                    {mobileOpen ? <X className="h-5 w-5" aria-hidden /> : <Menu className="h-5 w-5" aria-hidden />}
                  </button>
                </>
              )}
            </div>
          </div>
        </div>

        {mobileOpen && (
          <nav aria-label="Mobile" className="border-t border-neutral-200 bg-white lg:hidden animate-in slide-in-from-top-2 fade-in duration-300">
            <div className="space-y-1 px-4 py-4">
              {NAV.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    `block rounded-lg px-4 py-3 text-sm font-medium ${
                      isActive ? "bg-primary-50 text-primary-700" : "text-neutral-600 hover:bg-neutral-100"
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              ))}
              {isAuthenticated && (
                <>
                  <Link
                    to="/buyer"
                    onClick={() => setMobileOpen(false)}
                    className="block rounded-lg px-4 py-3 text-sm font-medium text-neutral-600 hover:bg-neutral-100"
                  >
                    Dashboard
                  </Link>
                  {(user?.role === "seller" || user?.role === "admin") && (
                    <Link
                      to="/seller"
                      onClick={() => setMobileOpen(false)}
                      className="block rounded-lg px-4 py-3 text-sm font-medium text-neutral-600 hover:bg-neutral-100"
                    >
                      Seller centre
                    </Link>
                  )}
                  {user?.role === "admin" && (
                    <Link
                      to="/admin"
                      onClick={() => setMobileOpen(false)}
                      className="block rounded-lg px-4 py-3 text-sm font-medium text-primary-700 hover:bg-primary-50"
                    >
                      Admin
                    </Link>
                  )}
                  <button
                    type="button"
                    onClick={() => { handleLogout(); setMobileOpen(false); }}
                    className="w-full flex items-center gap-3 rounded-lg px-4 py-3 text-left text-sm font-medium text-danger hover:bg-neutral-50"
                  >
                    <LogOut className="h-4 w-4" aria-hidden />
                    Sign out
                  </button>
                </>
              )}
            </div>
          </nav>
        )}
      </header>

      <main id="main" className="flex-1 w-full">
        {children ?? <Outlet />}
      </main>

      <footer className="bg-neutral-900 border-t border-neutral-800 text-neutral-300 mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-10 lg:gap-12">
            <div className="lg:col-span-2">
              <Link to="/" className="flex items-center gap-2.5 mb-6" aria-label={`${getBrandName()} home`}>
                <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-primary-500 to-primary-700 text-white">
                  <ShieldCheck className="h-5 w-5" aria-hidden />
                </span>
                <span className="text-xl font-display font-bold text-white tracking-tight">{getBrandName()}</span>
              </Link>
              <p className="text-neutral-400 max-w-xs leading-relaxed">
                The international marketplace for legitimate, transferable digital assets — with verification at every step.
              </p>
              <div className="mt-8 flex flex-wrap gap-4">
                <a href="https://twitter.com/assetora" target="_blank" rel="noopener noreferrer" className="text-neutral-400 hover:text-white transition-colors" aria-label="Twitter">
                  <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24" aria-hidden><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.915L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>
                </a>
                <a href="https://linkedin.com/company/assetora" target="_blank" rel="noopener noreferrer" className="text-neutral-400 hover:text-white transition-colors" aria-label="LinkedIn">
                  <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24" aria-hidden><path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/></svg>
                </a>
                <a href="https://github.com/assetora" target="_blank" rel="noopener noreferrer" className="text-neutral-400 hover:text-white transition-colors" aria-label="GitHub">
                  <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24" aria-hidden><path d="M12 0C5.374 0 0 5.373 0 12c0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23A11.509 11.509 0 0112 5.803c1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576C20.566 21.797 24 17.3 24 12c0-6.627-5.373-12-12-12z"/></svg>
                </a>
              </div>
            </div>
            <div>
              <h3 className="font-semibold text-white text-sm mb-4 tracking-wide uppercase">Marketplace</h3>
              <ul className="space-y-3 text-sm">
                <li><Link to="/marketplace" className="text-neutral-400 hover:text-white transition-colors">Browse assets</Link></li>
                <li><Link to="/auth/register?role=seller" className="text-neutral-400 hover:text-white transition-colors">Sell an asset</Link></li>
                <li><Link to="/how-it-works" className="text-neutral-400 hover:text-white transition-colors">How it works</Link></li>
                <li><Link to="/trust" className="text-neutral-400 hover:text-white transition-colors">Trust &amp; protection</Link></li>
              </ul>
            </div>
            <div>
              <h3 className="font-semibold text-white text-sm mb-4 tracking-wide uppercase">Company</h3>
              <ul className="space-y-3 text-sm">
                <li><Link to="/about" className="text-neutral-400 hover:text-white transition-colors">About us</Link></li>
                <li><Link to="/contact" className="text-neutral-400 hover:text-white transition-colors">Contact</Link></li>
              </ul>
            </div>
            <div>
              <h3 className="font-semibold text-white text-sm mb-4 tracking-wide uppercase">Legal</h3>
              <ul className="space-y-3 text-sm">
                <li><Link to="/legal/terms" className="text-neutral-400 hover:text-white transition-colors">Terms of service</Link></li>
                <li><Link to="/legal/privacy" className="text-neutral-400 hover:text-white transition-colors">Privacy policy</Link></li>
                <li><Link to="/legal/refunds" className="text-neutral-400 hover:text-white transition-colors">Refund policy</Link></li>
                <li><Link to="/legal/disputes" className="text-neutral-400 hover:text-white transition-colors">Dispute resolution</Link></li>
              </ul>
            </div>
          </div>
          <div className="border-t border-neutral-800 mt-12 pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm">
            <p className="text-neutral-400">© {new Date().getFullYear()} {getBrandName()}. All rights reserved.</p>
            <p className="text-neutral-400">Legal content is a working draft pending professional review before launch.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}