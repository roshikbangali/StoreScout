import { validate } from './visit';

export function createVisitRepository(run) {
  let initialization;
  function init() {
    initialization ??= prepare().catch(error => {
      initialization = undefined;
      throw error;
    });
    return initialization;
  }
  async function prepare() {
    await run(
      `CREATE TABLE IF NOT EXISTS visits (
          id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
          shop TEXT NOT NULL,
          outcome TEXT NOT NULL,
          note TEXT NOT NULL,
          created INTEGER NOT NULL,
          synced INTEGER NOT NULL DEFAULT 0
        )`,
    );
    await run('CREATE INDEX IF NOT EXISTS visit_time ON visits(created)');
    await run(
      'CREATE INDEX IF NOT EXISTS queue ON visits(created) WHERE synced=0',
    );
    const columns = (await run('PRAGMA table_info(visits)')).rows;

    if (!columns.some(column => column.name === 'photo'))
      await run('ALTER TABLE visits ADD COLUMN photo TEXT');
  }
  async function between(start, end) {
    await init();
    return (
      await run(
        'SELECT id,shop,outcome,note,created,synced FROM visits WHERE created>=? AND created<? ORDER BY created DESC',
        [start, end],
      )
    ).rows;
  }
  return {
    between,
    async save(draft) {
      if (Object.keys(validate(draft)).length) {
        throw Error('Invalid visit');
      }
      await init();
      await run(
        'INSERT INTO visits(shop,outcome,note,created,photo) VALUES(?,?,?,?,?)',
        [
          draft.shop.trim(),
          draft.outcome,
          draft.note.trim(),
          Date.now(),
          draft.photo,
        ],
      );
    },

    async photo(id) {
      await init();
      const [row] = (await run('SELECT photo FROM visits WHERE id=?', [id]))
        .rows;
      return row?.photo;
    },
    async today(now = new Date()) {
      const start = now.setHours(0, 0, 0, 0);
      const end = now.setDate(now.getDate() + 1);
      const rows = await between(start, end);
      // Older visits stay in the queue after the local day changes.
      const [count] = (
        await run('SELECT count(*) AS pending FROM visits WHERE synced=0')
      ).rows;
      return { rows, pending: count.pending };
    },

    async sync(send, online) {
      await init();
      while (online()) {
        // Load one photo at a time to bound memory during long offline queues.
        const [visit] = (
          await run(
            'SELECT * FROM visits WHERE synced=0 ORDER BY created LIMIT 1',
          )
        ).rows;
        if (!visit || !online()) return;
        // A failed delivery must leave the visit pending.
        await send(visit);
        await run('UPDATE visits SET synced=1 WHERE id=?', [visit.id]);
      }
    },
  };
}
