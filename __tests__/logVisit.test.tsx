import { act, fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import * as ImagePicker from 'expo-image-picker';
import { Linking } from 'react-native';

import { resetDbConnectionForTests } from '@/data/db';
import { createVisit, listTodayVisits } from '@/data/visitRepo';
import LogVisitScreen from '@/app/log';
import TodayScreen from '@/app/index';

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
