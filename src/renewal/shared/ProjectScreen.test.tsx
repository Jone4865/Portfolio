import { act, fireEvent, render, screen } from '@testing-library/react';

import { workItems } from '../content';

import ProjectScreen from './ProjectScreen';

const show = (id: string) => {
  const item = workItems.find((w) => w.id === id);
  if (!item) throw new Error(id);
  return render(<ProjectScreen item={item} />);
};
const press = (name: string) => fireEvent.click(screen.getByRole('button', { name }));

describe('project screens', () => {
  it('approves the document and can take it back', () => {
    show('hr-system');
    press('대표로 승인');
    expect(screen.getByText('결재 완료')).toBeInTheDocument();
    press('승인 취소');
    expect(screen.queryByText('결재 완료')).not.toBeInTheDocument();
  });

  it('filters the settlement list', () => {
    show('saleser');
    expect(screen.getAllByRole('row')).toHaveLength(4);
    press('지연');
    expect(screen.getAllByRole('row')).toHaveLength(2);
    press('영업');
    expect(screen.getByText('조건에 맞는 계약이 없습니다.')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'CSV 다운로드' })).toBeDisabled();
  });

  it('validates the email in the chosen language', () => {
    show('step');
    expect(screen.getByRole('button', { name: '로그인' })).toBeDisabled();
    press('영어로 보기');
    expect(screen.getByText('Check the email format')).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'a@b.co' } });
    expect(screen.getByRole('button', { name: 'Sign in' })).toBeEnabled();
  });

  it('answers a chat message', () => {
    jest.useFakeTimers();
    show('bangbaesa');
    fireEvent.change(screen.getByLabelText('답장'), { target: { value: '내일 보냅니다' } });
    press('보내기');
    expect(screen.getByText('내일 보냅니다')).toBeInTheDocument();
    act(() => {
      jest.advanceTimersByTime(1000);
    });
    fireEvent.change(screen.getByLabelText('답장'), { target: { value: '한 장 더 보냅니다' } });
    press('보내기');
    act(() => {
      jest.advanceTimersByTime(1000);
    });
    expect(screen.getByRole('log')).toHaveTextContent(
      /내일 보냅니다확인했습니다. 감사합니다.한 장 더 보냅니다확인했습니다. 감사합니다.$/,
    );
    jest.useRealTimers();
  });

  it('writes the product name and stock back to the table', () => {
    show('bangbaesa-cms');
    expect(screen.getByText('품절')).toBeInTheDocument();
    press('상품권 5만 원 재고 늘리기');
    expect(screen.queryByText('품절')).not.toBeInTheDocument();
    fireEvent.change(screen.getByLabelText('상품명'), { target: { value: '상품권 7만 원' } });
    press('저장');
    expect(screen.getByRole('button', { name: '상품권 7만 원 고치기' })).toBeInTheDocument();
  });
});
