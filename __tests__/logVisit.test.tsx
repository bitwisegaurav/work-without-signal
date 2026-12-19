import { act, fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import * as ImagePicker from 'expo-image-picker';
import { Linking } from 'react-native';

import { resetDbConnectionForTests } from '@/data/db';
import { createVisit, getVisit, listTodayVisits } from '@/data/visitRepo';
import LogVisitScreen from '@/features/log/LogVisitScreen';
import TodayScreen from '@/features/today/TodayScreen';

const mockBack = jest.fn();
jest.mock('expo-router', () => {
  const React = require('react');
  return {
    useRouter: () => ({ push: jest.fn(), back: mockBack, replace: jest.fn(), canGoBack: () => true }),
    useFocusEffect: (cb: () => void) => React.useEffect(cb, [cb]),
  };
});
jest.mock('react-native-safe-area-context', () => require('react-native-safe-area-context/jest/mock').default);
jest.mock('expo-image-picker', () => ({
  requestCameraPermissionsAsync: jest.fn(),
  launchCameraAsync: jest.fn(),
}));

const picker = ImagePicker as jest.Mocked<typeof ImagePicker>;

async function fillForm(shop = 'Sharma General Store') {
  await fireEvent.changeText(screen.getByLabelText('Shop name'), shop);
  await fireEvent.press(screen.getByRole('radio', { name: 'Sale' }));
}

beforeEach(async () => {
  jest.clearAllMocks();
  await resetDbConnectionForTests(); // jest.setup wipes the fake db; drop the cached handle
});

test('saving shows "Saved on this phone" and the visit appears in Today list', async () => {
  await render(<LogVisitScreen />);
  await fillForm();
  await fireEvent.changeText(screen.getByLabelText('Note'), 'Wants more stock');
  await fireEvent.press(screen.getByRole('button', { name: 'Save visit' }));

  expect(await screen.findByText('Saved on this phone')).toBeOnTheScreen();
  expect((await listTodayVisits()).map((v) => v.shopName)).toEqual(['Sharma General Store']);
  // Success never claims "Synced" at save time.
  expect(screen.queryByText('Synced')).toBeNull();

  await render(<TodayScreen />);
  expect(await screen.findByText('Sharma General Store')).toBeOnTheScreen();
  expect(screen.getByText('Sale')).toBeOnTheScreen();
  await act(async () => {}); // let the background sync settle
});

test('empty shop name shows a validation error and keeps other inputs', async () => {
  await render(<LogVisitScreen />);
  await fireEvent.press(screen.getByRole('radio', { name: 'Sale' }));
  await fireEvent.changeText(screen.getByLabelText('Note'), 'keep me');
  await fireEvent.press(screen.getByRole('button', { name: 'Save visit' }));

  // specific message next to the field, plus a short summary above Save
  expect(await screen.findByText('Shop name must be at least 2 characters.')).toBeOnTheScreen();
  expect(screen.getByText('Fix 1 field above to save')).toBeOnTheScreen();
  expect(screen.getByLabelText('Note').props.value).toBe('keep me');
  expect(screen.queryByText('Saved on this phone')).toBeNull();
  expect(await listTodayVisits()).toHaveLength(0);
});

test('camera permission denied shows friendly message and visit still saves', async () => {
  picker.requestCameraPermissionsAsync.mockResolvedValue({ granted: false } as never);
  const openSettings = jest.spyOn(Linking, 'openSettings').mockResolvedValue();
  await render(<LogVisitScreen />);
  await fireEvent.press(screen.getByRole('button', { name: 'Add shop photo' }));

  expect(await screen.findByText(/Camera access is off/)).toBeOnTheScreen();
  expect(screen.getByText(/photo is optional/)).toBeOnTheScreen();
  expect(picker.launchCameraAsync).not.toHaveBeenCalled();
  await fireEvent.press(screen.getByRole('button', { name: 'Open settings' }));
  expect(openSettings).toHaveBeenCalled();

  await fillForm('Patel Mart');
  await fireEvent.press(screen.getByRole('button', { name: 'Save visit' }));
  expect(await screen.findByText('Saved on this phone')).toBeOnTheScreen();
  const [v] = await listTodayVisits();
  expect(v.shopName).toBe('Patel Mart');
  expect(v.photoUri).toBeNull();
  await act(async () => {});
});

test('taken photo is persisted and saved with the visit; cancel is silent', async () => {
  picker.requestCameraPermissionsAsync.mockResolvedValue({ granted: true } as never);
  picker.launchCameraAsync.mockResolvedValueOnce({ canceled: true, assets: null } as never);
  await render(<LogVisitScreen />);
  await fireEvent.press(screen.getByRole('button', { name: 'Add shop photo' }));
  await waitFor(() => expect(picker.launchCameraAsync).toHaveBeenCalled());
  expect(screen.getByRole('button', { name: 'Add shop photo' })).toBeOnTheScreen();

  picker.launchCameraAsync.mockResolvedValueOnce({ canceled: false, assets: [{ uri: 'file:///cache/p.jpg' }] } as never);
  await fireEvent.press(screen.getByRole('button', { name: 'Add shop photo' }));
  expect(await screen.findByRole('button', { name: 'Retake' })).toBeOnTheScreen();

  await fillForm();
  await fireEvent.press(screen.getByRole('button', { name: 'Save visit' }));
  await screen.findByText('Saved on this phone');
  const [v] = await listTodayVisits();
  expect(v.photoUri).toMatch(/photos\/.*\.jpg$/);
  await act(async () => {});
});

test('a saved visit shows its note and photo when opened from the list', async () => {
  await createVisit({ shopName: 'Gupta Chemist', outcome: 'follow_up', note: 'Call back Friday', photoUri: 'file:///photos/a.jpg' });
  await render(<TodayScreen />);
  expect(await screen.findByText('Gupta Chemist')).toBeOnTheScreen();
  expect(screen.queryByText('Call back Friday')).toBeNull();

  await fireEvent.press(screen.getByRole('button', { name: 'View details' }));
  expect(await screen.findByText('Call back Friday')).toBeOnTheScreen();
  expect(screen.getByLabelText('Photo of Gupta Chemist')).toBeOnTheScreen();
  await act(async () => {});
});

test('the note-length error clears as soon as the note is short enough', async () => {
  await render(<LogVisitScreen />);
  await fillForm();
  await fireEvent.changeText(screen.getByLabelText('Note'), 'x'.repeat(501));
  await fireEvent.press(screen.getByRole('button', { name: 'Save visit' }));
  expect(await screen.findByText(/500 characters or fewer/)).toBeOnTheScreen();

  await fireEvent.changeText(screen.getByLabelText('Note'), 'short');
  expect(screen.queryByText(/500 characters or fewer/)).toBeNull();
});

describe('list tools', () => {
  const seed = (shopName: string, outcome: 'sale' | 'closed' = 'sale') => createVisit({ shopName, outcome, note: '', photoUri: null });

  test('filtering by type narrows the list, and the chip shows the choice', async () => {
    await seed('Sale Shop', 'sale');
    await seed('Closed Shop', 'closed');
    await render(<TodayScreen />);
    expect(await screen.findByText('Sale Shop')).toBeOnTheScreen();
    expect(screen.getByText('Closed Shop')).toBeOnTheScreen();

    await fireEvent.press(screen.getByRole('button', { name: 'Type filter: all types' }));
    await fireEvent.press(await screen.findByRole('radio', { name: 'Shop closed' }));
    await fireEvent.press(screen.getByRole('button', { name: 'Done' }));

    await waitFor(() => expect(screen.queryByText('Sale Shop')).toBeNull());
    expect(screen.getByText('Closed Shop')).toBeOnTheScreen();
    expect(screen.getByRole('button', { name: 'Type filter: Shop closed' })).toBeOnTheScreen();
  });

  test('a filter with no matches offers to clear it', async () => {
    await seed('Sale Shop', 'sale');
    await render(<TodayScreen />);
    await screen.findByText('Sale Shop');
    await fireEvent.press(screen.getByRole('button', { name: 'Type filter: all types' }));
    await fireEvent.press(await screen.findByRole('radio', { name: 'Shop closed' }));
    await fireEvent.press(screen.getByRole('button', { name: 'Done' }));
    expect(await screen.findByText('No visits match these filters')).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('button', { name: 'Clear filters' }));
    expect(await screen.findByText('Sale Shop')).toBeOnTheScreen();
  });

  test('long press selects, a confirm popup guards the delete, and cancel keeps everything', async () => {
    const a = await seed('First Shop');
    const b = await seed('Second Shop');
    await render(<TodayScreen />);
    await screen.findByText('First Shop');

    await fireEvent(screen.getByLabelText(/^First Shop,/), 'longPress');
    expect(await screen.findByText('1 selected')).toBeOnTheScreen();
    await fireEvent.press(screen.getByLabelText(/^Second Shop,/));
    expect(await screen.findByText('2 selected')).toBeOnTheScreen();

    await fireEvent.press(screen.getByRole('button', { name: 'Delete (2)' }));
    expect(await screen.findByText('Delete 2 visits?')).toBeOnTheScreen();
    expect(screen.getByText(/2 have not synced yet/)).toBeOnTheScreen();

    await fireEvent.press(screen.getByRole('button', { name: 'Cancel' }));
    await waitFor(() => expect(screen.queryByText('Delete 2 visits?')).toBeNull());
    expect(await getVisit(a.id)).not.toBeNull();
    expect(await getVisit(b.id)).not.toBeNull();
  });

  test('confirming deletes only the selected visits and leaves selection mode', async () => {
    const a = await seed('First Shop');
    const b = await seed('Second Shop');
    await render(<TodayScreen />);
    await screen.findByText('First Shop');

    await fireEvent(screen.getByLabelText(/^First Shop,/), 'longPress');
    await fireEvent.press(await screen.findByRole('button', { name: 'Delete (1)' }));
    await fireEvent.press(await screen.findByRole('button', { name: 'Delete' }));

    await waitFor(() => expect(screen.queryByText('First Shop')).toBeNull());
    expect(screen.getByText('Second Shop')).toBeOnTheScreen();
    expect(screen.queryByText(/selected/)).toBeNull();
    expect(await getVisit(a.id)).toBeNull();
    expect(await getVisit(b.id)).not.toBeNull();
    expect(screen.getByRole('button', { name: 'Log visit' })).toBeOnTheScreen();
  });

  test('loads the next page when the list is scrolled to the end', async () => {
    for (let i = 1; i <= 25; i++) await seed(`Bulk ${i}`);
    await render(<TodayScreen />);
    expect(await screen.findByText('Bulk 25')).toBeOnTheScreen(); // newest first
    expect(screen.queryByText("You've reached the end")).toBeNull(); // 5 more still waiting

    await fireEvent(screen.getByTestId('visit-list'), 'endReached');
    expect(await screen.findByText("You've reached the end")).toBeOnTheScreen();
  });
});
