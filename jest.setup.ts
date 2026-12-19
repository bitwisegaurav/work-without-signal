/* eslint-disable @typescript-eslint/no-require-imports */
/* Native module mocks for the data layer. */

// --- expo-sqlite: tiny async wrapper over node:sqlite (in-memory). The store is keyed by
// database name and outlives any one handle, so "reopening" the db (resetDbConnectionForTests)
// still sees the saved rows, like a real file. It is wiped before every test.
type DbLike = {
  exec(sql: string): void;
  prepare(sql: string): { run(...p: never[]): unknown; all(...p: never[]): unknown[]; get(...p: never[]): unknown };
};
const mockStores = new Map<string, { close(): void }>();

jest.mock('expo-sqlite', () => {
  const store = (name: string) => {
    if (!mockStores.has(name)) mockStores.set(name, new (require('node:sqlite').DatabaseSync)(':memory:'));
    return mockStores.get(name) as unknown as DbLike;
  };
  return {
    openDatabaseAsync: async (name: string) => ({
      execAsync: async (sql: string) => store(name).exec(sql),
      runAsync: async (sql: string, params: unknown[] = []) =>
        store(name).prepare(sql).run(...(params as never[])),
      getAllAsync: async (sql: string, params: unknown[] = []) =>
        store(name).prepare(sql).all(...(params as never[])),
      getFirstAsync: async (sql: string, params: unknown[] = []) =>
        store(name).prepare(sql).get(...(params as never[])) ?? null,
      closeAsync: async () => {},
    }),
  };
});

beforeEach(() => {
  mockStores.forEach((db) => db.close());
  mockStores.clear();
  mockNetwork.isConnected = true;
});

// --- expo-network: tests flip `mockNetwork.isConnected`.
const mockNetwork = { isConnected: true };
(globalThis as { mockNetwork?: typeof mockNetwork }).mockNetwork = mockNetwork;
jest.mock('expo-network', () => ({
  getNetworkStateAsync: async () => ({
    isConnected: (globalThis as any).mockNetwork.isConnected,
    isInternetReachable: (globalThis as any).mockNetwork.isConnected,
  }),
  addNetworkStateListener: () => ({ remove: () => {} }),
}));

// --- expo-crypto
jest.mock('expo-crypto', () => ({ randomUUID: () => require('node:crypto').randomUUID() }));

// --- expo-file-system (new API): just enough for persistPhoto.
jest.mock('expo-file-system', () => {
  class Directory {
    uri: string;
    constructor(...p: unknown[]) {
      this.uri = p.map((x) => (typeof x === 'string' ? x : (x as { uri: string }).uri)).join('/');
    }
    create() {}
  }
  class File extends Directory {
    exists = true;
    copy() {}
    delete() {
      (globalThis as any).mockDeletedFiles.push(this.uri);
    }
  }
  (globalThis as any).mockDeletedFiles = [];
  return { Directory, File, Paths: { document: new Directory('file:///docs') } };
});
