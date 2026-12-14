import React, { useState } from "react";

/**
 * 横向分段单选。带 name 时可直接进 FormData；受控时传 value + onChange。
 * options: [{ value, label, hint?, disabled? }]
 */
export function SegmentedControl({
  name,
  options,
  defaultValue,
  value,
  onChange,
  prefix = null,
  "aria-label": ariaLabel,
  className = "",
}) {
  const controlled = value !== undefined;
  const [internal, setInternal] = useState(
    defaultValue ?? options[0]?.value ?? "",
  );
  const current = controlled ? value : internal;

  return (
    <div
      className={`ql-segment${prefix ? " has-prefix" : ""}${className ? ` ${className}` : ""}`}
      role="radiogroup"
      aria-label={ariaLabel}
    >
      {prefix ? <span className="ql-segment-prefix">{prefix}</span> : null}
      {options.map((option) => {
        const active = current === option.value;
        return (
          <label
            key={option.value}
            className={`ql-segment-item${active ? " is-active" : ""}${option.disabled ? " is-disabled" : ""}`}
            title={option.hint || undefined}
          >
            <input
              className="ql-segment-input"
              type="radio"
              name={name}
              value={option.value}
              checked={active}
              disabled={option.disabled}
              onChange={() => {
                if (!controlled) setInternal(option.value);
                onChange?.(option.value);
              }}
            />
            <span className="ql-segment-label">{option.label}</span>
          </label>
        );
      })}
    </div>
  );
}
