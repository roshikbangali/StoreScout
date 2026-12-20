// The stub acknowledges repeat deliveries by the same visit ID.
export function createLocalReceiver(run) {
  return async visit => {
    await run(
      'CREATE TABLE IF NOT EXISTS received(id TEXT PRIMARY KEY,payload TEXT NOT NULL)',
    );
    await run('INSERT OR IGNORE INTO received VALUES(?,?)', [
      visit.id,
      JSON.stringify(visit),
    ]);
  };
}
