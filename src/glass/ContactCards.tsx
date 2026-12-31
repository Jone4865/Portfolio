import { useEffect, useRef, useState } from 'react';

import lake from 'assets/image/glass/lake.webp';
import { contactLine, profile } from 'renewal/content';
import Icon from 'renewal/shared/Icon';
import type { IconName } from 'renewal/shared/Icon';

import { Contact } from './contactCards.styles';

type Way = {
  id: string;
  label: string;
  value: string;
  href: string;
  action: string;
  icon: IconName;
  /** 복사할 값 — 보이는 값과 다를 때만 */
  full?: string;
  blank?: boolean;
};

const WAYS: Way[] = [
  {
    id: 'mail',
    label: '메일',
    value: profile.email,
    href: `mailto:${profile.email}`,
    action: '메일 쓰기',
    icon: 'mail',
  },
  {
    id: 'phone',
    label: '전화',
    value: profile.phone,
    href: profile.phoneTel,
    action: '전화 걸기',
    icon: 'phone',
  },
  {
    id: 'github',
    label: 'GitHub',
    value: profile.github.replace('https://', ''),
    full: profile.github,
    href: profile.github,
    action: '열기',
    icon: 'out',
    blank: true,
  },
];

const DONE_MS = 2000;

/** 연락처 — 풍경 앞에 놓인 유리 카드 세 장. 카드마다 바로 연락하거나 값을 복사합니다. */
export default function ContactCards() {
  const [result, setResult] = useState<{ id: string; ok: boolean } | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>();
  const values = useRef<Record<string, HTMLElement | null>>({});
  useEffect(() => () => clearTimeout(timer.current), []);

  const copy = async (way: Way) => {
    let ok = true;
    try {
      await navigator.clipboard.writeText(way.full ?? way.value);
    } catch {
      // 복사가 막힌 브라우저에서는 값을 골라 두어 바로 복사할 수 있게 합니다.
      ok = false;
      const el = values.current[way.id];
      if (el) window.getSelection()?.selectAllChildren(el);
    }
    setResult({ id: way.id, ok });
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setResult(null), DONE_MS);
  };

  const said = (way: Way) => {
    if (result?.id !== way.id) return '복사';
    return result.ok ? '복사했습니다' : '골라 뒀습니다';
  };
  const done = WAYS.find((w) => w.id === result?.id);

  return (
    <Contact>
      <img src={lake} alt="" loading="lazy" draggable={false} />
      <h3>{contactLine}</h3>
      <ul>
        {WAYS.map((way) => {
          const copied = result?.id === way.id && result.ok;
          return (
            <li key={way.id}>
              <p className="label">{way.label}</p>
              <p className="value" ref={(el) => (values.current[way.id] = el)}>
                {way.value}
              </p>
              <div className="keys">
                <a
                  href={way.href}
                  {...(way.blank && {
                    target: '_blank',
                    rel: 'noopener noreferrer',
                    'aria-label': `${way.label} 열기 (새 탭)`,
                  })}
                >
                  <Icon name={way.icon} />
                  {way.action}
                </a>
                <button
                  type="button"
                  data-done={copied || undefined}
                  aria-label={`${way.label} ${way.id === 'phone' ? '번호' : '주소'} 복사`}
                  onClick={() => copy(way)}
                >
                  <Icon name={copied ? 'check' : 'copy'} />
                  {said(way)}
                </button>
              </div>
            </li>
          );
        })}
      </ul>
      <p className="status" role="status">
        {done && `${done.label} ${said(done)}`}
      </p>
    </Contact>
  );
}
