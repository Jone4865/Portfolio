import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';

import AppShell from 'app/AppShell';
import { projects } from 'data/projects';
import { profile } from 'data/profile';

function renderApp(initialEntry = '/') {
  return render(
    <MemoryRouter initialEntries={[initialEntry]}>
      <AppShell />
    </MemoryRouter>,
  );
}

const findTitle = () => screen.findByRole('heading', { level: 1 }, { timeout: 8000 });

describe('AppShell smoke tests', () => {
  beforeEach(() => {
    window.localStorage.clear();
    window.scrollTo = jest.fn();
  });

  it('renders the home page with profile and contact', async () => {
    renderApp('/');

    expect(await findTitle()).toHaveTextContent(profile.name);
    expect(screen.getByRole('link', { name: '본문 바로가기' })).toHaveAttribute(
      'href',
      '#main-content',
    );
    expect(screen.getByRole('main')).toBeInTheDocument();
    expect(screen.getAllByRole('link', { name: profile.email })[0]).toHaveAttribute(
      'href',
      `mailto:${profile.email}`,
    );
  });

  it('renders the 404 page for unknown routes', async () => {
    renderApp('/missing-page');

    expect(await screen.findByText('404', {}, { timeout: 8000 })).toBeInTheDocument();
    expect(screen.getByText('페이지를 찾을 수 없습니다')).toBeInTheDocument();
  });

  it('links the two versions to each other', async () => {
    const { unmount } = renderApp('/');
    await findTitle();
    expect(screen.getByRole('link', { name: '다른 버전 보기' })).toHaveAttribute('href', '/v2/');
    unmount();

    renderApp('/v2/');
    expect(await findTitle()).toHaveTextContent(profile.name);
    expect(screen.getByRole('link', { name: '기본 버전 보기' })).toHaveAttribute('href', '/');
  });

  // 김(WebGL)을 못 쓰는 곳에서도 프로젝트와 경력, 연락처에 닿아야 합니다.
  it('renders the glass version without WebGL', async () => {
    renderApp('/v2/');
    await findTitle();
    projects.forEach((project) => {
      expect(screen.getAllByText(project.title).length).toBeGreaterThan(0);
    });
    expect(screen.getByRole('slider', { name: '경력 시점' })).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: '연락처' })).toBeInTheDocument();
  });

  it('renders every active project with its opener', async () => {
    renderApp('/');
    await findTitle();
    expect(screen.getByRole('list', { name: '프로젝트 열기' })).toBeInTheDocument();
    projects.forEach((project) => {
      expect(screen.getAllByText(project.title).length).toBeGreaterThan(0);
    });
  });

  // 디자인 판을 고르던 예전 주소(?v=a)로 들어와도 같은 화면이 나와야 합니다.
  it('ignores the retired design variant query', async () => {
    renderApp('/?v=a');
    await findTitle();
    expect(screen.getByRole('list', { name: '프로젝트 열기' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /디자인 판/ })).not.toBeInTheDocument();
  });
});
