import { MotionConfig } from 'motion/react';
import { useLocation, Route, Routes } from 'react-router-dom';

import SkipLink from 'component/ui/skipLink';
import Sider from 'component/sider/sider';
import { CustomThemeProvider } from 'contexts';
import NotFoundPage from 'page/404';
import PageCommonComponent from 'page/pageCommonComponent';
import RenewalRoot from 'renewal/RenewalRoot';
import { GlobalStyle } from 'styled/globalStyles';

export default function AppShell() {
  const location = useLocation();
  // 사이드바는 예전 구성 요소 시험 페이지(/test)에만 남깁니다. 첫 페이지는 리뉴얼 판이 화면 전체를 씁니다.
  const hasSider = location.pathname === '/test';

  return (
    <CustomThemeProvider>
      {/* 움직임 줄이기 설정이면 Motion 의 transform 움직임(누름 · 올림 반응)을 끕니다. */}
      <MotionConfig reducedMotion="user">
        <GlobalStyle />
        <SkipLink />
        {hasSider && <Sider />}
        <Routes>
          <Route path="/" element={<RenewalRoot />} />
          <Route path="/test" element={<PageCommonComponent />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </MotionConfig>
    </CustomThemeProvider>
  );
}
