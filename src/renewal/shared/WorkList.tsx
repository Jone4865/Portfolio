import { useState } from 'react';

import { screenNote, SECTION, workItems } from '../content';
import type { WorkItem } from '../content';

import { Field, Frame, Head, Lead } from './layout.styles';
import ProjectDetail from './ProjectDetail';
import ProjectScreen from './ProjectScreen';
import { delay } from './useReveal';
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

/** 프로젝트 여섯을 차례로 놓은 목록 — 3D 장면을 건너뛰고 바로 읽는 자리입니다. */
export default function WorkList() {
  return (
    <Field data-tone="paper" id={SECTION.work} aria-labelledby="work-title">
      <Frame>
        <Head id="work-title" data-reveal>
          프로젝트
        </Head>
        <Lead data-reveal style={{ ...delay(1), marginTop: 24 }}>
          주요 프로젝트 {workItems.length}건입니다. 화면 속 단추와 입력 칸은 직접 눌러 볼 수
          있습니다. {screenNote}
        </Lead>
        <Rows>
          {workItems.map((w) => (
            <Row key={w.id} item={w} />
          ))}
        </Rows>
      </Frame>
    </Field>
  );
}
