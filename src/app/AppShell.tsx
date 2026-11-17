import { MotionConfig } from 'motion/react';
import { useLocation, Route, Routes } from 'react-router-dom';

import SkipLink from 'component/ui/skipLink';
import Sider from 'component/sider/sider';
import { CustomThemeProvider } from 'contexts';
import NotFoundPage from 'page/404';
import PageIndex from 'page';
import PageCommonComponent from 'page/pageCommonComponent';
import { GlobalStyle } from 'styled/globalStyles';

export default function AppShell() {
  const location = useLocation();
  const is404Page = location.pathname !== '/' && location.pathname !== '/test';

  return (
    <CustomThemeProvider>
      {/* 움직임 줄이기 설정이면 Motion 의 transform 움직임(누름 · 올림 반응)을 끕니다. */}
      <MotionConfig reducedMotion="user">
        <GlobalStyle />
        <SkipLink />
        {!is404Page && <Sider />}
        <Routes>
          <Route path="/" element={<PageIndex />} />
          <Route path="/test" element={<PageCommonComponent />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </MotionConfig>
    </CustomThemeProvider>
  );
}
