import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';

import AppShell from 'app/AppShell';
import { projects } from 'data/projects';
import { profile } from 'data/profile';
import { VARIANT_STORAGE_KEY } from 'renewal/variant';

function renderApp(initialEntry = '/') {
  return render(
    <MemoryRouter initialEntries={[initialEntry]}>
      <AppShell />
    </MemoryRouter>,
  );
}

// 판마다 청크를 따로 받으므로(lazy) 첫 화면을 기다렸다가 봅니다.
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

  it.each(['a', 'ab', 'c'])('renders every active project in variant %s', async (v) => {
    renderApp(`/?v=${v}`);
    await findTitle();

    projects.forEach((project) => {
      expect(screen.getAllByText(project.title).length).toBeGreaterThan(0);
    });
    expect(window.localStorage.getItem(VARIANT_STORAGE_KEY)).toBe(v);
  });

  it('opens the playground by default for new visitors', async () => {
    renderApp('/');
    await findTitle();
    expect(await screen.findByRole('list', { name: '프로젝트 열기' })).toBeInTheDocument();
    expect(document.querySelector('main')?.getAttribute('data-variant')).toBe('c');
  });

  it('switches the design variant and remembers it', async () => {
    renderApp('/');
    await findTitle();

    fireEvent.click(screen.getByRole('button', { name: /디자인 판/ }));
    const menu = screen.getByRole('group', { name: '디자인 판 고르기' });
    fireEvent.click(within(menu).getByRole('button', { name: /제품 화면/ }));

    await waitFor(() => expect(window.localStorage.getItem(VARIANT_STORAGE_KEY)).toBe('a'));
    expect(document.querySelector('main')?.getAttribute('data-variant')).toBe('a');
  });
});
