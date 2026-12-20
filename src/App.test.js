import { act, fireEvent, render, screen } from '@testing-library/react';
import App from './App';

const openFirstGame = () => {
  fireEvent.click(
    screen.getByRole('button', { name: 'פתיחת משחק 1, האות ה' })
  );
};

test('renders the interactive festival title with ten game buttons', () => {
  render(<App />);

  expect(
    screen.getByRole('heading', { name: 'החג של החגים' })
  ).toBeInTheDocument();
  expect(
    screen.getByText('עשרה משחקים מסתתרים באותיות ✨')
  ).toBeInTheDocument();
  expect(screen.getAllByRole('button')).toHaveLength(10);
});

test('removes the animated title hint after a few seconds', () => {
  jest.useFakeTimers();
  render(<App />);

  expect(
    screen.getByText('עשרה משחקים מסתתרים באותיות ✨')
  ).toBeInTheDocument();

  act(() => {
    jest.advanceTimersByTime(7200);
  });

  expect(
    screen.queryByText('עשרה משחקים מסתתרים באותיות ✨')
  ).not.toBeInTheDocument();
  jest.useRealTimers();
});

test('opens a temporary game page and returns to the home screen', () => {
  render(<App />);
  openFirstGame();

  expect(
    screen.getByRole('heading', { name: 'עמוד משחק' })
  ).toBeInTheDocument();
  expect(screen.getByLabelText('אזור המשחק')).toHaveAttribute(
    'data-game-id',
    '1'
  );
  expect(
    screen.getByRole('heading', { name: 'תלמידים יקרים,' })
  ).toBeInTheDocument();
  expect(
    screen.getByText(/כל הקוד חייב להופיע בקובץ יחיד בשם index\.html/)
  ).toBeInTheDocument();

  fireEvent.click(
    screen.getByRole('button', { name: 'חזרה למסך הראשי' })
  );

  expect(
    screen.getByRole('heading', { name: 'החג של החגים' })
  ).toBeInTheDocument();
});

test('hides the game placeholder after fifteen seconds without leaving the page', () => {
  jest.useFakeTimers();
  render(<App />);
  openFirstGame();

  expect(screen.getByRole('status')).toBeInTheDocument();

  act(() => {
    jest.advanceTimersByTime(15000);
  });

  expect(screen.queryByRole('status')).not.toBeInTheDocument();
  expect(
    screen.getByRole('button', { name: 'חזרה למסך הראשי' })
  ).toBeInTheDocument();
  jest.useRealTimers();
});

test('hides the game placeholder when it is clicked', () => {
  render(<App />);
  openFirstGame();

  fireEvent.click(
    screen.getByRole('button', { name: /לחיצה לסגירה/ })
  );

  expect(screen.queryByRole('status')).not.toBeInTheDocument();
});

test('copies the complete student prompt with one click', async () => {
  const writeText = jest.fn().mockResolvedValue(undefined);
  Object.defineProperty(navigator, 'clipboard', {
    configurable: true,
    value: { writeText },
  });

  render(<App />);
  openFirstGame();

  await act(async () => {
    fireEvent.click(
      screen.getByRole('button', { name: 'העתקת הפרומפט ללוח ההעתקה' })
    );
  });

  expect(writeText).toHaveBeenCalledWith(
    expect.stringContaining('כל הקוד חייב להופיע בקובץ יחיד בשם index.html')
  );
  expect(screen.getByText('הועתק!')).toBeInTheDocument();
});

test('replaces all temporary instructions with a connected student game', () => {
  const StudentGame = () => <div>משחק התלמיד נטען</div>;

  render(<App gameComponents={{ 1: StudentGame }} />);
  openFirstGame();

  expect(screen.getByText('משחק התלמיד נטען')).toBeInTheDocument();
  expect(
    screen.getByRole('button', { name: 'חזרה למסך הראשי' })
  ).toBeInTheDocument();
  expect(screen.queryByText('תלמידים יקרים,')).not.toBeInTheDocument();
  expect(
    screen.queryByRole('button', { name: 'העתקת הפרומפט ללוח ההעתקה' })
  ).not.toBeInTheDocument();
  expect(screen.queryByRole('status')).not.toBeInTheDocument();
  expect(screen.queryByLabelText('אזור המשחק')).not.toBeInTheDocument();
});
