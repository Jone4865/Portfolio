import type { ReactNode } from 'react';

type PreviewLineProps = {
  /** 지금 보여 줄 글 */
  children: ReactNode;
  /**
   * 이 자리에 들어올 수 있는 다른 글들. 보이지 않게 같은 칸에 겹쳐 두어,
   * 어떤 글로 바뀌어도 줄 수(높이)가 같고 아래 이름 줄이 밀리지 않습니다.
   */
  spare: ReactNode[];
};

/**
 * 첫 화면 이름 줄 위의 한 줄 안내. 글이 바뀔 때 높이가 달라지면 이름 줄이 눌린 사이에 움직여
 * 엉뚱한 프로젝트가 열리므로, 가장 긴 글의 높이를 늘 차지합니다.
 */
export default function PreviewLine({ children, spare }: PreviewLineProps) {
  return (
    <p className="preview">
      <span className="live">{children}</span>
      {spare.map((node, i) => (
        // eslint-disable-next-line react/no-array-index-key
        <span key={i} className="spare" aria-hidden="true">
          {node}
        </span>
      ))}
    </p>
  );
}
