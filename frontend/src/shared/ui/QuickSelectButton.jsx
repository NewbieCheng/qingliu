import React from "react";
import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import { ChevronDownIcon } from "@/shared/ui/icons.jsx";

/**
 * 快捷选择公共按钮：触发钮 + 二级菜单（全选 / 反选 / 取消选择）。
 * 按当前选中数置灰不可用项；动作由调用方以 onSelectAll/onInvert/onClear 注入。
 */
export function QuickSelectButton({
  selectedCount = 0,
  totalCount = 0,
  disabled = false,
  triggerLabel = "快捷选择",
  allLabel = "全选",
  invertLabel = "反选",
  clearLabel = "取消选择",
  onSelectAll,
  onInvert,
  onClear,
}) {
  const noneSelected = selectedCount === 0;
  const allSelected = totalCount > 0 && selectedCount === totalCount;

  return (
    <span className="pr-action-wrap">
      <DropdownMenu.Root>
        <DropdownMenu.Trigger
          className="btn btn-outline btn-compact pr-action-trigger"
          disabled={disabled}
          aria-label={triggerLabel}
        >
          {triggerLabel}
          <ChevronDownIcon size={12} />
        </DropdownMenu.Trigger>
        {/* 不用 Portal：菜单在触发器布局坐标内定位，任意全局缩放下都贴合不偏移 */}
        <DropdownMenu.Content className="pr-action-menu" sideOffset={6} align="end">
          <DropdownMenu.Item
            className="pr-action-menu-item"
            disabled={disabled || allSelected}
            onSelect={onSelectAll}
          >
            {allLabel}
          </DropdownMenu.Item>
          <DropdownMenu.Item
            className="pr-action-menu-item"
            disabled={disabled || noneSelected}
            onSelect={onInvert}
          >
            {invertLabel}
          </DropdownMenu.Item>
          <DropdownMenu.Item
            className="pr-action-menu-item"
            disabled={disabled || noneSelected}
            onSelect={onClear}
          >
            {clearLabel}
          </DropdownMenu.Item>
        </DropdownMenu.Content>
      </DropdownMenu.Root>
    </span>
  );
}
