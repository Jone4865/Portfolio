import { splitExperience } from '../content';
import type { WorkItem } from '../content';

import Icon from './Icon';
import { TextLink } from './layout.styles';
import { Detail } from './projectDetail.styles';

type ProjectDetailProps = {
  item: WorkItem;
  /** 강조할 경험 줄 — 화면 그림의 층과 짝을 맞춥니다. */
  activeExp?: number | null;
  onPickExp?: (exp: number | null) => void;
  /** 제목을 따로 보여 주는 자리(목록에서 고른 판)에서는 제목 줄을 숨깁니다. */
  hideTitle?: boolean;
  /** 제목 · 기간 · 한 줄 설명을 바깥에서 이미 보여 준 자리(접힌 프로젝트) */
  hideHead?: boolean;
};

/** 프로젝트 하나의 글 — 목적 · 팀 구성 → 한 일 → 기술 → 링크 순서. */
/** 제목 · 회사 · 기간 · 팀 구성 · 한 줄 설명 */
export function ProjectHead({ item, hideTitle = false }: { item: WorkItem; hideTitle?: boolean }) {
  const { project } = item;
  return (
    <div className="info">
      {!hideTitle && <h3>{project.title}</h3>}
      <p className="meta">
        <span>{project.key}</span>
        <span>{project.date}</span>
        <span>팀 구성: {project.people}</span>
      </p>
      <p className="purpose">{project.subTitle}</p>
      {project.soloNote && <p className="solo">{project.soloNote}</p>}
    </div>
  );
}

export default function ProjectDetail({
  item,
  activeExp = null,
  onPickExp,
  hideTitle = false,
  hideHead = false,
}: ProjectDetailProps) {
  const { project } = item;

  return (
    <Detail>
      {!hideHead && <ProjectHead item={item} hideTitle={hideTitle} />}

      {project.notes && (
        <dl className="case">
          {project.notes.map((n) => (
            <div key={n.label}>
              <dt>{n.label}</dt>
              <dd>{n.text}</dd>
            </div>
          ))}
        </dl>
      )}

      <div className="exp">
        <h4>한 일</h4>
        <ul>
          {project.experience.map((line, i) => {
            const [what, so] = splitExperience(line);
            return (
              <li
                key={line}
                data-on={activeExp === i ? 'true' : undefined}
                onPointerEnter={onPickExp ? () => onPickExp(i) : undefined}
                onPointerLeave={onPickExp ? () => onPickExp(null) : undefined}
              >
                {what}
                {so && <span className="so"> → {so}</span>}
              </li>
            );
          })}
        </ul>
      </div>

      <div className="tech">
        <ul className="stack" aria-label="기술 스택">
          {project.stack.map((s) => (
            <li key={s.name}>
              <span aria-hidden>{s.icon}</span>
              {s.name}
            </li>
          ))}
        </ul>

        {project.link && project.link.length > 0 && (
          <p className="links">
            {project.link.map((l) => (
              <TextLink
                key={l.url}
                href={l.url}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${project.title} ${l.name} (새 탭)`}
              >
                {l.name}
                <Icon name="out" size={14} />
              </TextLink>
            ))}
          </p>
        )}
      </div>
    </Detail>
  );
}
