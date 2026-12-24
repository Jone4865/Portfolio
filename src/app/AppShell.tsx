import { lazy, Suspense } from 'react';
import { Route, Routes } from 'react-router-dom';

import SkipLink from 'component/ui/skipLink';
import { CustomThemeProvider } from 'contexts';
import RenewalRoot from 'renewal/RenewalRoot';
import { GlobalStyle } from 'styled/globalStyles';

// 시험 페이지(/test)와 404 의 코드(움직임 라이브러리 포함)는 첫 페이지를 여는 사람에게 내려보내지 않습니다.
const TestPage = lazy(() => import('page/TestPage'));
const NotFoundPage = lazy(() => import('page/404'));

export default function AppShell() {
  return (
    <CustomThemeProvider>
      <GlobalStyle />
      <SkipLink />
      <Suspense fallback={null}>
        <Routes>
          <Route path="/" element={<RenewalRoot />} />
          <Route path="/test" element={<TestPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </Suspense>
    </CustomThemeProvider>
  );
}
