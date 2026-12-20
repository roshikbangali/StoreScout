import { DatabaseSync } from 'node:sqlite';
import { createProfileStore, blankProfile } from '../src/data/profile';

test('profile starts blank and supports a saved name, avatar and removal', async () => {
  const db = new DatabaseSync(':memory:');
  const run = async (sql, args = []) => ({
    rows: db.prepare(sql).all(...args),
  });
  try {
    const store = createProfileStore(run);
    expect(await store.load()).toEqual(blankProfile);
    const avatar = 'data:image/jpeg;base64,/9j/2Q==';
    await store.save({ name: '  Sam  ', avatar });
    const reopened = createProfileStore(run);
    expect(await reopened.load()).toEqual({ name: 'Sam', avatar });
    await reopened.save({ name: 'Sam', avatar: null });
    expect(await store.load()).toEqual({ name: 'Sam', avatar: null });
  } finally {
    db.close();
  }
});
