import { useEffect, useRef, useState } from 'react';

import { VARIANTS } from './variant';
import type { VariantId } from './variant';
import { Switch } from './variantSwitch.styles';

type VariantSwitchProps = {
  value: VariantId;
  onChange: (id: VariantId) => void;
};

/**
 * 화면 왼쪽 아래의 '디자인 판' 단추 — 같은 내용을 세 가지 구성으로 바꿔 봅니다.
 * 한 판으로 정하면 이 컴포넌트를 지웁니다.
 */
export default function VariantSwitch({ value, onChange }: VariantSwitchProps) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const current = VARIANTS.find((v) => v.id === value) ?? VARIANTS[0];

  useEffect(() => {
    if (!open) return undefined;
    const onDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      setOpen(false);
      triggerRef.current?.focus();
    };
    document.addEventListener('pointerdown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <Switch ref={rootRef}>
      {open && (
        <div className="menu" role="group" aria-label="디자인 판 고르기">
          {VARIANTS.map((v) => (
            <button
              key={v.id}
              type="button"
              aria-pressed={v.id === value}
              onClick={() => {
                setOpen(false);
                triggerRef.current?.focus();
                if (v.id !== value) onChange(v.id);
              }}
            >
              <b>{v.name}</b>
              <span>{v.note}</span>
            </button>
          ))}
        </div>
      )}
      <button
        ref={triggerRef}
        type="button"
        className="trigger"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
      >
        <svg viewBox="0 0 16 16" width="16" height="16" fill="currentColor" aria-hidden>
          <rect x="1" y="1" width="6" height="6" rx="1" />
          <rect x="9" y="1" width="6" height="6" rx="1" opacity="0.45" />
          <rect x="1" y="9" width="6" height="6" rx="1" opacity="0.45" />
          <rect x="9" y="9" width="6" height="6" rx="1" opacity="0.45" />
        </svg>
        디자인 판<span>{current.name}</span>
      </button>
    </Switch>
  );
}
