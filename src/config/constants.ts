import {
  Swords,
  ClipboardCheck,
  Search,
  GitBranch,
  BookOpen,
  GraduationCap,
  Layers,
  AlertTriangle,
  Building2,
  Target,
  Waypoints,
  Home,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

export type NavItem = {
  id: string;
  label: string;
  path: string;
  icon: LucideIcon;
  color: string;
  children?: NavItem[];
};

export const NAV_ITEMS: NavItem[] = [
  { id: "home", label: "Home", path: "/", icon: Home, color: "#818cf8" },
  {
    id: "arena",
    label: "Model Arena",
    path: "/arena",
    icon: Swords,
    color: "#6366f1",
  },
  {
    id: "evaluation",
    label: "Evaluation Builder",
    path: "/evaluation",
    icon: ClipboardCheck,
    color: "#8b5cf6",
  },
  {
    id: "detective",
    label: "Failure Detective",
    path: "/detective",
    icon: Search,
    color: "#f87171",
  },
  {
    id: "alignment",
    label: "Alignment Explorer",
    path: "/alignment",
    icon: GitBranch,
    color: "#a855f7",
  },
  {
    id: "learn",
    label: "Learn",
    path: "/learn",
    icon: BookOpen,
    color: "#34d399",
    children: [
      {
        id: "pipeline",
        label: "RLHF Pipeline",
        path: "/learn/pipeline",
        icon: Layers,
        color: "#818cf8",
      },
      {
        id: "failures",
        label: "Failure Taxonomy",
        path: "/learn/failures",
        icon: AlertTriangle,
        color: "#f87171",
      },
      {
        id: "evaldesign",
        label: "Evaluation Design",
        path: "/learn/evaluation-design",
        icon: Target,
        color: "#34d399",
      },
      {
        id: "alignment-methods",
        label: "Alignment Methods",
        path: "/learn/alignment-methods",
        icon: Waypoints,
        color: "#a78bfa",
      },
      {
        id: "industry",
        label: "Industry Landscape",
        path: "/learn/industry",
        icon: Building2,
        color: "#fbbf24",
      },
    ],
  },
  {
    id: "quiz",
    label: "Knowledge Check",
    path: "/quiz",
    icon: GraduationCap,
    color: "#60a5fa",
  },
];
