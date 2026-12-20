import { DatabaseSync } from 'node:sqlite';
import { visitRanges } from '../src/data/periods';
import { createVisitRepository } from '../src/data/visitRepository';

test('Monday to Sunday week crosses the year boundary', () => {
  const { Week } = visitRanges(new Date(2027, 0, 3));
  expect(Week.start).toBe(new Date(2026, 11, 28).getTime());
  expect(Week.end).toBe(new Date(2027, 0, 4).getTime());
});

test('SQLite counts include synced and pending visits and exclude the next midnight', async () => {
  const db = new DatabaseSync(':memory:');
  try {
    const store = createVisitRepository(async (sql, args = []) => ({
      rows: db.prepare(sql).all(...args),
    }));
    const { Day, Week, Month } = visitRanges(new Date(2024, 1, 29));
    await store.between(Day.start, Day.end);
    const add = db.prepare(
      "INSERT INTO visits(shop,outcome,note,created,synced) VALUES('Test','No order','',?,?)",
    );
    add.run(Month.start, 1);
    add.run(Day.start, 0);
    add.run(Day.end - 1, 1);
    add.run(Day.end, 0);
    add.run(Week.end, 0);
    expect(await store.between(Day.start, Day.end)).toMatchObject([
      { synced: 1 },
      { synced: 0 },
    ]);
    expect(await store.between(Week.start, Week.end)).toHaveLength(3);
    expect(await store.between(Month.start, Month.end)).toHaveLength(3);
  } finally {
    db.close();
  }
});
