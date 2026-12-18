// Keep the application's small prepared-statement interface while using a
// networked Postgres database on hosts without persistent local files.
export function createPostgresAdapter(pool) {
  let activeClient = null;
  const query = (sql, args) => (activeClient || pool).query(sql, args);
  return {
    useClient(client) { activeClient = client; },
    async exec(sql) {
      const converted = sql
        .replace(/^\s*PRAGMA [^;]+;/gim, '')
        .replace(/INTEGER PRIMARY KEY AUTOINCREMENT/gi, 'SERIAL PRIMARY KEY')
        .replace(/DEFAULT CURRENT_TIMESTAMP/gi, 'DEFAULT (CURRENT_TIMESTAMP::timestamp::text)');
      return query(converted);
    },
    prepare(sql) {
      let converted = sql.trim().replace(/;\s*$/, '');
      const ignoreConflicts = /^INSERT\s+OR\s+IGNORE\s+INTO\b/i.test(converted);
      converted = converted.replace(/^INSERT\s+OR\s+IGNORE\s+INTO\b/i, 'INSERT INTO');
      if (ignoreConflicts) converted += ' ON CONFLICT DO NOTHING';
      converted = converted.replace(/substr\(p\.code,\s*-1\)/gi, 'right(p.code, 1)');
      let index = 0;
      converted = converted.replace(/\?/g, () => `$${++index}`);
      const returnsId = /^INSERT\s+INTO\s+(users|submissions)\b/i.test(converted);
      return {
        async all(...args) {
          return (await query(converted, args)).rows;
        },
        async get(...args) {
          return (await query(converted, args)).rows[0];
        },
        async run(...args) {
          const result = await query(returnsId ? `${converted} RETURNING id` : converted, args);
          return { changes: result.rowCount, lastInsertRowid: result.rows[0]?.id };
        },
      };
    },
  };
}
