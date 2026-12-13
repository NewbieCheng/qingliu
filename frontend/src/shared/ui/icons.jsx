import React from "react";
import {
  ArrowLeft,
  ArrowRight,
  Ban,
  Building2,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronUp,
  CircleAlert,
  CirclePlay,
  Copy,
  Download,
  Eye,
  EyeOff,
  FileText,
  Filter,
  Folder,
  Info,
  Lock,
  PanelLeftClose,
  PanelLeftOpen,
  Plus,
  RefreshCw,
  Search,
  ShieldCheck,
  Sparkles,
  Table,
  Trash2,
  Upload,
  User,
  UserPlus,
  Wallet,
  X,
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
export const UserIcon = makeIcon(User);
export const BuildingIcon = makeIcon(Building2);
export const CheckIcon = makeIcon(Check, { strokeWidth: 2.2 });
export const XIcon = makeIcon(X, { strokeWidth: 2 });
export const SearchIcon = makeIcon(Search);
/** 圆圈感叹号，用于口径/说明悬停提示。 */
export const AlertIcon = makeIcon(CircleAlert);
export const TrashIcon = makeIcon(Trash2, { strokeWidth: 2 });
export const RefreshIcon = makeIcon(RefreshCw, { strokeWidth: 2 });
export const UserPlusIcon = makeIcon(UserPlus);
export const BanIcon = makeIcon(Ban);
export const PlayIcon = makeIcon(CirclePlay);
export const DownloadIcon = makeIcon(Download);
export const ArrowRightIcon = makeIcon(ArrowRight, { strokeWidth: 2 });
export const ArrowLeftIcon = makeIcon(ArrowLeft, { strokeWidth: 2 });
export const ChevronLeftIcon = makeIcon(ChevronLeft, { strokeWidth: 2 });
export const ChevronDownIcon = makeIcon(ChevronDown, { strokeWidth: 2 });
export const ShieldIcon = makeIcon(ShieldCheck, { strokeWidth: 1.8 });
export const UploadIcon = makeIcon(Upload, { strokeWidth: 1.8 });
export const CopyIcon = makeIcon(Copy);
export const FileTextIcon = makeIcon(FileText);
export const TableIcon = makeIcon(Table);
export const SparkIcon = makeIcon(Sparkles);
export const PlusIcon = makeIcon(Plus, { strokeWidth: 2 });
export const InfoIcon = makeIcon(Info);
export const WalletIcon = makeIcon(Wallet);
/** 筛选漏斗：筛选入口的通用符号，比文字「筛选」更快被认出来。 */
export const FunnelIcon = makeIcon(Filter, { strokeWidth: 1.9 });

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
