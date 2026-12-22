import { useEffect, useRef, useState } from 'react';

import { workItems } from '../content';
import Icon from '../shared/Icon';
import ProjectDetail from '../shared/ProjectDetail';
import ProjectScreen from '../shared/ProjectScreen';

import { Drawer } from './pageC.styles';

type ProjectDrawerProps = {
  /** 보여 줄 프로젝트 — null 이면 닫혀 있습니다. */
  index: number | null;
  onChange: (index: number | null) => void;
};

/** 블록이나 이름을 누르면 옆에서 나오는 프로젝트 서랍. 포커스 가두기 · Esc · 되돌리기는 <dialog> 가 맡습니다. */
export default function ProjectDrawer({ index, onChange }: ProjectDrawerProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const [exp, setExp] = useState<number | null>(null);
  const open = index !== null;
  const last = workItems.length - 1;

  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    if (!open) {
      if (el.open) el.close();
      return undefined;
    }
    if (!el.open) el.showModal();
    const { style } = document.documentElement;
    const before = style.overflow;
    style.overflow = 'hidden';
    return () => {
      style.overflow = before;
    };
  }, [open]);

  useEffect(() => {
    setExp(null);
    ref.current?.scrollTo?.(0, 0);
  }, [index]);

  // 명령 팔레트(⌘K)는 dialog 아래에 깔리므로 서랍을 먼저 닫습니다.
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.code === 'KeyK') onChange(null);
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [open, onChange]);

  const item = index === null ? null : workItems[index];

  return (
    <Drawer
      ref={ref}
      data-tone="paper"
      aria-labelledby="drawer-title"
      onClose={() => onChange(null)}
      onClick={(e) => {
        if (e.target === ref.current) onChange(null);
      }}
    >
      {item && index !== null && (
        <div className="body">
          <div className="top">
            <h2 id="drawer-title">{item.project.title}</h2>
            <button type="button" aria-label="닫기" onClick={() => onChange(null)}>
              <Icon name="close" />
            </button>
          </div>
          <ProjectScreen item={item} open activeExp={exp} onPickExp={setExp} />
          <ProjectDetail item={item} activeExp={exp} onPickExp={setExp} hideTitle />
          <div className="step">
            <button type="button" onClick={() => onChange(index === 0 ? last : index - 1)}>
              이전 프로젝트
            </button>
            <button type="button" onClick={() => onChange(index === last ? 0 : index + 1)}>
              다음 프로젝트
            </button>
          </div>
        </div>
      )}
    </Drawer>
  );
}
