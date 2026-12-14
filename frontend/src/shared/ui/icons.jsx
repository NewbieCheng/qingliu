import React from "react";
import {
  ArrowLeft,
  ArrowRight,
  Ban,
  Building2,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Circle,
  CircleAlert,
  CirclePlay,
  Copy,
  DoorOpen,
  Download,
  Eye,
  EyeOff,
  FileText,
  Filter,
  Folder,
  FolderOpen,
  Globe,
  Hash,
  Info,
  Layers,
  LayoutGrid,
  List,
  ListChecks,
  Lock,
  LogOut,
  Mail,
  Minus,
  Moon,
  PanelLeftClose,
  PanelLeftOpen,
  Plus,
  RefreshCw,
  Search,
  ShieldCheck,
  Sparkles,
  Sun,
  Table,
  Trash2,
  Upload,
  User,
  UserPlus,
  Users,
  Wallet,
  X,
  Zap,
} from "lucide-react";

/**
 * 全站图标出口（2026 起内部由 lucide-react 提供，原手写 SVG 退役）。
 * 对外契约不变：所有导出名与 { size } props 保持原样，调用点零改动；
 * 新增图标直接引 lucide-react，品牌图标仍走 public SVG。
 */
function makeIcon(Lucide, { strokeWidth = 1.9, filled = false } = {}) {
  return function Icon({ size = 16, ...rest }) {
    return (
      <Lucide
        size={size}
        strokeWidth={strokeWidth}
        fill={filled ? "currentColor" : "none"}
        aria-hidden="true"
        {...rest}
      />
    );
  };
}

export const LockIcon = makeIcon(Lock);
export const LogOutIcon = makeIcon(LogOut, { strokeWidth: 2 });
export const UserIcon = makeIcon(User);
export const BuildingIcon = makeIcon(Building2);
export const CheckIcon = makeIcon(Check, { strokeWidth: 2.2 });
export const XIcon = makeIcon(X, { strokeWidth: 2 });
export const SearchIcon = makeIcon(Search);
/** 圆圈感叹号，用于口径/说明悬停提示。 */
export const AlertIcon = makeIcon(CircleAlert);
export const CircleIcon = makeIcon(Circle, { strokeWidth: 2 });
export const FolderOpenIcon = makeIcon(FolderOpen, { strokeWidth: 2 });
export const TrashIcon = makeIcon(Trash2, { strokeWidth: 2 });
export const RefreshIcon = makeIcon(RefreshCw, { strokeWidth: 2 });
export const UserPlusIcon = makeIcon(UserPlus);
export const BanIcon = makeIcon(Ban);
export const PlayIcon = makeIcon(CirclePlay);
export const DownloadIcon = makeIcon(Download);
export const ArrowRightIcon = makeIcon(ArrowRight, { strokeWidth: 2 });
export const ArrowLeftIcon = makeIcon(ArrowLeft, { strokeWidth: 2 });
/** 开门出去：返回/离开类动作图标。 */
export const DoorOpenIcon = makeIcon(DoorOpen, { strokeWidth: 2 });
export const ChevronLeftIcon = makeIcon(ChevronLeft, { strokeWidth: 2 });
export const ChevronRightIcon = makeIcon(ChevronRight, { strokeWidth: 2 });
export const ChevronDownIcon = makeIcon(ChevronDown, { strokeWidth: 2 });
export const ShieldIcon = makeIcon(ShieldCheck, { strokeWidth: 1.8 });
export const UploadIcon = makeIcon(Upload, { strokeWidth: 1.8 });
export const CopyIcon = makeIcon(Copy);
export const FileTextIcon = makeIcon(FileText);
export const TableIcon = makeIcon(Table);
export const SparkIcon = makeIcon(Sparkles);
export const PlusIcon = makeIcon(Plus, { strokeWidth: 2 });
export const MinusIcon = makeIcon(Minus, { strokeWidth: 2 });
export const InfoIcon = makeIcon(Info);
export const WalletIcon = makeIcon(Wallet);
export const MoonIcon = makeIcon(Moon);
export const SunIcon = makeIcon(Sun);
/** 筛选漏斗：筛选入口的通用符号，比文字「筛选」更快被认出来。 */
export const FunnelIcon = makeIcon(Filter, { strokeWidth: 1.9 });
export const MailIcon = makeIcon(Mail);
export const GlobeIcon = makeIcon(Globe);
export const ZapIcon = makeIcon(Zap, { filled: true });
export const LayersIcon = makeIcon(Layers);
export const HashIcon = makeIcon(Hash);
/** 视图切换：卡片网格 / 列表整行 */
export const LayoutGridIcon = makeIcon(LayoutGrid, { strokeWidth: 1.9 });
export const ListIcon = makeIcon(List, { strokeWidth: 1.9 });
export const ListChecksIcon = makeIcon(ListChecks, { strokeWidth: 1.9 });
export const UsersIcon = makeIcon(Users, { strokeWidth: 1.9 });

export function EyeIcon({ size = 17, off = false }) {
  const Lucide = off ? EyeOff : Eye;
  return <Lucide size={size} strokeWidth={1.9} aria-hidden="true" />;
}

export function RailToggleIcon({ collapsed, size = 17 }) {
  const Lucide = collapsed ? PanelLeftOpen : PanelLeftClose;
  return <Lucide size={size} strokeWidth={1.9} aria-hidden="true" />;
}

export function TopbarToggleIcon({ collapsed, size = 16 }) {
  const Lucide = collapsed ? ChevronDown : ChevronUp;
  return <Lucide size={size} strokeWidth={2} aria-hidden="true" />;
}

const NAV_ICONS = {
  clients: Folder,
  wallet: Wallet,
  user: User,
  admin: ShieldCheck,
};

export function NavIcon({ kind, size = 17 }) {
  const Lucide = NAV_ICONS[kind] || Folder;
  return <Lucide className="rail-link-icon" size={size} strokeWidth={1.8} aria-hidden="true" />;
}
