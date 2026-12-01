import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { expect, it, vi } from 'vitest';

it('retires old offline pages and unregisters without deleting other application caches', async () => {
  const handlers = new Map<string, (event: unknown) => void>();
  const remove = vi.fn(async () => true);
  const unregister = vi.fn(async () => true);
  const navigate = vi.fn(async () => {});
  const skipWaiting = vi.fn();
  vm.runInNewContext(readFileSync('public/sw.js', 'utf8'), {
    self: {
      addEventListener: (name: string, handler: (event: unknown) => void) =>
        handlers.set(name, handler),
      skipWaiting,
      registration: { unregister },
      clients: { matchAll: async () => [{ url: 'https://remove.example/', navigate }] },
    },
    caches: {
      keys: async () => ['unmeta-static-old', 'other-application'],
      delete: remove,
    },
  });
  handlers.get('install')!({});
  expect(skipWaiting).toHaveBeenCalledOnce();
  let pending: Promise<unknown> | undefined;
  handlers.get('activate')!({ waitUntil: (task: Promise<unknown>) => (pending = task) });
  await pending;
  expect(remove.mock.calls).toEqual([['unmeta-static-old']]);
  expect(unregister).toHaveBeenCalledOnce();
  expect(navigate).toHaveBeenCalledWith('https://remove.example/');
  expect(handlers.has('fetch')).toBe(false);
});
