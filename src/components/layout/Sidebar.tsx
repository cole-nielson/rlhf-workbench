import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown, Beaker } from "lucide-react";
import { NAV_ITEMS } from "@/config/constants";
import type { NavItem } from "@/config/constants";

interface SidebarProps {
  onNavigate?: () => void;
}

function Sidebar({ onNavigate }: SidebarProps) {
  const location = useLocation();
  const [learnOpen, setLearnOpen] = useState(
    location.pathname.startsWith("/learn"),
  );

  function isActive(path: string) {
    if (path === "/") return location.pathname === "/";
    return location.pathname.startsWith(path);
  }

  return (
    <nav className="flex flex-col h-full bg-surface-raised border-r border-border-subtle">
      {/* Logo */}
      <div className="flex items-center gap-3 px-5 py-5 border-b border-border-subtle">
        <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-accent-muted">
          <Beaker size={18} className="text-accent-light" />
        </div>
        <span className="text-base font-semibold text-gray-100 tracking-tight">
          RLHF Workbench
        </span>
      </div>

      {/* Navigation */}
      <div className="flex-1 overflow-y-auto py-3 px-3">
        <ul className="space-y-0.5">
          {NAV_ITEMS.map((item) =>
            item.children ? (
              <li key={item.id}>
                <button
                  onClick={() => setLearnOpen((prev) => !prev)}
                  className={`flex items-center justify-between w-full gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors duration-200 ${
                    isActive(item.path)
                      ? "text-gray-100 bg-white/5"
                      : "text-gray-400 hover:text-gray-200 hover:bg-white/[0.03]"
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <item.icon size={18} style={{ color: item.color }} />
                    {item.label}
                  </span>
                  <motion.span
                    animate={{ rotate: learnOpen ? 180 : 0 }}
                    transition={{ duration: 0.2 }}
                  >
                    <ChevronDown size={14} className="text-gray-500" />
                  </motion.span>
                </button>
                <AnimatePresence initial={false}>
                  {learnOpen && (
                    <motion.ul
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.2 }}
                      className="overflow-hidden ml-4 mt-0.5 border-l border-border-subtle"
                    >
                      {item.children.map((child) => (
                        <NavLink
                          key={child.id}
                          item={child}
                          active={isActive(child.path)}
                          onNavigate={onNavigate}
                          nested
                        />
                      ))}
                    </motion.ul>
                  )}
                </AnimatePresence>
              </li>
            ) : (
              <li key={item.id}>
                <NavLink
                  item={item}
                  active={isActive(item.path)}
                  onNavigate={onNavigate}
                />
              </li>
            ),
          )}
        </ul>
      </div>
    </nav>
  );
}

interface NavLinkProps {
  item: NavItem;
  active: boolean;
  nested?: boolean;
  onNavigate?: () => void;
}

function NavLink({ item, active, nested, onNavigate }: NavLinkProps) {
  return (
    <Link
      to={item.path}
      onClick={onNavigate}
      className={`relative flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors duration-200 ${
        nested ? "ml-2 text-[13px]" : ""
      } ${
        active
          ? "text-gray-100 bg-accent-muted"
          : "text-gray-400 hover:text-gray-200 hover:bg-white/[0.03]"
      }`}
    >
      {active && (
        <motion.div
          layoutId="nav-indicator"
          className="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-5 rounded-r-full bg-accent-light"
          transition={{ type: "spring", stiffness: 500, damping: 30 }}
        />
      )}
      <item.icon size={nested ? 16 : 18} style={{ color: item.color }} />
      {item.label}
    </Link>
  );
}

export { Sidebar };
