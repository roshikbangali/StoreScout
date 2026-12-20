import { createVisitRepository } from '../src/data/visitRepository';
import { createLocalReceiver } from '../src/data/receiver';
import { validate } from '../src/data/visit';
import { DatabaseSync } from 'node:sqlite';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
const draft = {
  shop: "  Jo's café ",
  outcome: 'No order',
  note: '',
  photo: 'data:image/jpeg;base64,/9j/2Q==',
};

test('validates fields', () => {
  expect(validate({ ...draft, photo: '' })).toEqual({});
  expect(validate(draft)).toEqual({});
  expect(
    Object.keys(
      validate({
        photo: 'bad',
        shop: ' ',
        outcome: 'bad',
        note: ' '.repeat(501),
      }),
    ),
  ).toHaveLength(4);
});

test('offline restart, lost acknowledgement, retry and day rollover', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'scout-'));
  const path = join(dir, 'test.sqlite');
  let db = new DatabaseSync(path);
  const run = async (sql, args = []) => ({
    rows: db.prepare(sql).all(...args),
  });
  const receive = createLocalReceiver(run);

  try {
    let store = createVisitRepository(run);
    await store.save(draft);
    await store.sync(receive, () => false);
    db.close();
    db = new DatabaseSync(path);
    store = createVisitRepository(run);
    expect(await store.today()).toMatchObject({
      pending: 1,
      rows: [{ shop: "Jo's café", synced: 0 }],
    });
    const [savedVisit] = (await store.today()).rows;
    expect(await store.photo(savedVisit.id)).toBe(draft.photo);
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    expect(await store.today(tomorrow)).toEqual({ pending: 1, rows: [] });
    await expect(
      store.sync(
        async visit => {
          await receive(visit);
          throw Error('lost');
        },
        () => true,
      ),
    ).rejects.toThrow('lost');
    expect((await store.today()).pending).toBe(1);
    await store.sync(receive, () => true);
    expect(await store.today()).toMatchObject({
      pending: 0,
      rows: [{ synced: 1 }],
    });
    const received = (await run('select * from received')).rows;
    expect(received).toHaveLength(1);
    expect(JSON.parse(String(received[0].payload)).photo).toBe(draft.photo);
  } finally {
    db.close();
    rmSync(dir, { recursive: true });
  }
});

test('accepts the field limits and rejects longer input', () => {
  const atLimit = { ...draft, shop: 'a'.repeat(100), note: 'b'.repeat(500) };
  expect(validate(atLimit)).toEqual({});
  expect(validate({ ...atLimit, shop: atLimit.shop + 'a' }).shop).toBeDefined();
  expect(validate({ ...atLimit, note: atLimit.note + 'b' }).note).toBeDefined();
});

test('upgrades visits without photos and keeps them eligible for delivery', async () => {
  const db = new DatabaseSync(':memory:');
  try {
    const run = async (sql, args = []) => ({
      rows: db.prepare(sql).all(...args),
    });
    await run(
      'CREATE TABLE visits(id TEXT PRIMARY KEY, shop TEXT, outcome TEXT, note TEXT, created INTEGER, synced INTEGER)',
    );
    await run('INSERT INTO visits VALUES(?,?,?,?,?,?)', [
      'old',
      'Corner shop',
      'No order',
      '',
      Date.now(),
      0,
    ]);
    const store = createVisitRepository(run);
    expect(await store.photo('old')).toBeNull();
    const receive = jest.fn(async () => {});
    await store.sync(receive, () => true);
    expect(receive).toHaveBeenCalledWith(
      expect.objectContaining({ id: 'old', photo: null }),
    );
    expect((await store.today()).pending).toBe(0);
  } finally {
    db.close();
  }
});
