import { useState } from 'react';

import { screenNote, SECTION, workItems } from '../content';
import type { WorkItem } from '../content';

import { Field, Frame, Head, Lead } from './layout.styles';
import Icon from './Icon';
import ProjectDetail, { ProjectHead } from './ProjectDetail';
import { Detail } from './projectDetail.styles';
import ProjectScreen from './ProjectScreen';
import { delay } from './useReveal';
import { useRevealAnchors } from './revealAnchor';
import { Rows } from './workList.styles';

function Row({ item }: { item: WorkItem }) {
  const [exp, setExp] = useState<number | null>(null);
  return (
    <li id={item.anchor}>
      <div className="pic">
        <ProjectScreen item={item} assemble open={exp !== null} activeExp={exp} />
      </div>
      <div data-reveal style={delay(1)}>
        <ProjectDetail item={item} activeExp={exp} onPickExp={setExp} />
      </div>
    </li>
  );
}

/** 접어 둔 프로젝트 — 제목과 한 줄 설명은 보이고, 화면 그림과 한 일은 펼쳐서 봅니다. */
function FoldedRow({ item }: { item: WorkItem }) {
  const [exp, setExp] = useState<number | null>(null);
  return (
    <li id={item.anchor} className="folded">
      <Detail as="div">
        <ProjectHead item={item} />
      </Detail>
      <details>
        <summary>
          자세히 보기<span className="sr">: {item.project.title}</span>
          <Icon name="down" />
        </summary>
        <div className="open">
          <div className="pic">
            <ProjectScreen item={item} assemble open={exp !== null} activeExp={exp} />
          </div>
          <ProjectDetail item={item} activeExp={exp} onPickExp={setExp} hideHead />
        </div>
      </details>
    </li>
  );
}

/** 처음부터 펼쳐 보여 주는 대표 프로젝트 수 */
const LEAD_COUNT = 3;

/** 프로젝트를 차례로 놓은 목록 — 3D 장면을 건너뛰고 바로 읽는 자리입니다. */
export default function WorkList() {
  useRevealAnchors();
  const rest = workItems.length - LEAD_COUNT;
  return (
    <Field data-tone="paper" id={SECTION.work} aria-labelledby="work-title">
      <Frame>
        <Head id="work-title" data-reveal>
          프로젝트
        </Head>
        <Lead data-reveal style={{ ...delay(1), marginTop: 24 }}>
          대표 프로젝트 {LEAD_COUNT}건을 먼저 보여 드립니다. 나머지 {rest}건은 아래에서 펼쳐 볼 수
          있습니다. 화면 속 단추와 입력 칸은 직접 눌러 볼 수 있습니다. {screenNote}
        </Lead>
        <Rows>
          {workItems.map((w, i) =>
            i < LEAD_COUNT ? <Row key={w.id} item={w} /> : <FoldedRow key={w.id} item={w} />,
          )}
        </Rows>
      </Frame>
    </Field>
  );
}
