export const blankProfile = { name: '', avatar: null };

export function createProfileStore(run) {
  async function prepare() {
    await run(
      'CREATE TABLE IF NOT EXISTS profile (id INTEGER PRIMARY KEY, name TEXT NOT NULL, avatar TEXT)',
    );
  }
  return {
    async load() {
      await prepare();
      const result = await run('SELECT name,avatar FROM profile WHERE id=1');
      return result.rows[0] ?? blankProfile;
    },
    async save({ name, avatar }) {
      await prepare();
      await run(
        "INSERT OR REPLACE INTO profile(id,name,avatar) VALUES(1,?,NULLIF(?,''))",
        [name.trim(), avatar ?? ''],
      );
    },
  };
}
