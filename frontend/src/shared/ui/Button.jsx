import React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva } from "class-variance-authority";
import { cn } from "@/shared/lib/cn.js";

/**
 * 全站统一按钮（shadcn/ui 变体范式 + 清流令牌样式）。
 * variant: primary | outline | warning | danger | ghost
 * size:    sm（表格/工具栏 28px）| md（默认 36px）| lg（登录级主操作 48px）| icon（36×36）
 * asChild: 透传 Radix Slot，子元素即按钮本体（如 <Link>），样式不变。
 * 存量裸 class（.primary/.btn-outline* 等）由 redesign.css 以同规格收敛，行为一致。
 */
const buttonVariants = cva("btn", {
  variants: {
    variant: {
      primary: "primary",
      outline: "btn-outline",
      warning: "btn-outline-warning",
      danger: "btn-outline-danger",
      ghost: "ghost",
    },
    size: {
      sm: "btn-compact",
      md: "",
      lg: "btn-lg",
      icon: "icon-btn",
    },
  },
  defaultVariants: { variant: "primary", size: "md" },
});

export function Button({
  variant = "primary",
  size = "md",
  className = "",
  type = "button",
  asChild = false,
  ...rest
}) {
  const classes = cn(buttonVariants({ variant, size }), className);
  if (asChild) return <Slot className={classes} {...rest} />;
  return <button type={type} className={classes} {...rest} />;
}
