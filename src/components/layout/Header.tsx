import { useLocation } from "react-router-dom";
import { Menu, ChevronRight } from "lucide-react";
import { NAV_ITEMS } from "@/config/constants";

interface HeaderProps {
  onMenuToggle: () => void;
}

function Header({ onMenuToggle }: HeaderProps) {
  const location = useLocation();
  const { title, breadcrumbs } = getPageInfo(location.pathname);

  return (
    <header className="sticky top-0 z-30 flex items-center gap-3 px-4 lg:px-6 h-14 bg-surface/80 backdrop-blur-sm border-b border-border-subtle">
      {/* Mobile menu button */}
      <button
        onClick={onMenuToggle}
        className="lg:hidden flex items-center justify-center w-9 h-9 rounded-lg text-gray-400 hover:text-gray-200 hover:bg-white/5 transition-colors duration-200"
        aria-label="Toggle navigation menu"
      >
        <Menu size={20} />
      </button>

      {/* Page title and breadcrumbs */}
      <div className="flex items-center gap-2 text-sm">
        {breadcrumbs.length > 0 ? (
          <>
            {breadcrumbs.map((crumb, i) => (
              <span key={i} className="flex items-center gap-2">
                {i > 0 && <ChevronRight size={14} className="text-gray-600" />}
                <span
                  className={
                    i === breadcrumbs.length - 1
                      ? "text-gray-200 font-medium"
                      : "text-gray-500"
                  }
                >
                  {crumb}
                </span>
              </span>
            ))}
          </>
        ) : (
          <h1 className="text-gray-200 font-medium">{title}</h1>
        )}
      </div>
    </header>
  );
}

function getPageInfo(pathname: string): {
  title: string;
  breadcrumbs: string[];
} {
  // Check top-level items
  for (const item of NAV_ITEMS) {
    if (item.path === pathname && !item.children) {
      return { title: item.label, breadcrumbs: [] };
    }

    // Check children (learn section)
    if (item.children) {
      for (const child of item.children) {
        if (child.path === pathname) {
          return {
            title: child.label,
            breadcrumbs: [item.label, child.label],
          };
        }
      }
    }
  }

  return { title: "RLHF Workbench", breadcrumbs: [] };
}

export { Header };
