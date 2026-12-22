import { useCallback, useEffect, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';

/**
 * 디자인 판 — 같은 내용을 세 가지 구성으로 보여 줍니다.
 * 한 판으로 정하면: 이 파일과 VariantSwitch 를 지우고, RenewalRoot 에서 고른 판의 Page 만 남기면 됩니다.
 */
export type VariantId = 'a' | 'ab' | 'c';

export const VARIANTS: { id: VariantId; name: string; note: string }[] = [
  { id: 'ab', name: '스크롤 장면', note: '업무 화면 + 스크롤로 넘기는 프로젝트' },
  { id: 'a', name: '제품 화면', note: '업무 화면 + 목록에서 골라 보기' },
  { id: 'c', name: '플레이그라운드', note: '3D 블록 장면 + 고정 정보' },
];

/** 처음 오는 방문자의 기본 판 (2026-12-22 확정: 플레이그라운드). 이미 고른 판은 그대로 둡니다. */
export const DEFAULT_VARIANT: VariantId = 'c';
export const VARIANT_PARAM = 'v';
export const VARIANT_STORAGE_KEY = 'portfolio-variant';

export function parseVariant(value: string | null | undefined): VariantId | null {
  const v = (value ?? '').toLowerCase();
  return v === 'a' || v === 'ab' || v === 'c' ? v : null;
}

function readStoredVariant(): VariantId | null {
  try {
    return parseVariant(window.localStorage.getItem(VARIANT_STORAGE_KEY));
  } catch {
    return null; // 사생활 보호 모드
  }
}

function writeStoredVariant(id: VariantId) {
  try {
    window.localStorage.setItem(VARIANT_STORAGE_KEY, id);
  } catch {
    /* 사생활 보호 모드 */
  }
}

/** 주소(?v=) → 마지막 선택 → 기본 판 순서로 정합니다. */
export function useVariant(): [VariantId, (id: VariantId) => void] {
  const [params, setParams] = useSearchParams();
  const fromUrl = parseVariant(params.get(VARIANT_PARAM));
  const variant = useMemo(() => fromUrl ?? readStoredVariant() ?? DEFAULT_VARIANT, [fromUrl]);

  // 주소로 들어온 판도 '마지막 선택'으로 기억합니다.
  useEffect(() => {
    if (fromUrl) writeStoredVariant(fromUrl);
  }, [fromUrl]);

  const setVariant = useCallback(
    (id: VariantId) => {
      writeStoredVariant(id);
      const next = new URLSearchParams(params);
      next.set(VARIANT_PARAM, id);
      setParams(next, { replace: true });
      // 판마다 길이가 달라 같은 스크롤 위치가 다른 내용을 가리킵니다 — 처음부터 보여 줍니다.
      window.scrollTo(0, 0);
    },
    [params, setParams],
  );

  return [variant, setVariant];
}
