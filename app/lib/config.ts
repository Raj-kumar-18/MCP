

export const sqlConfig = {
  server: "(localdb)\\MSSQLLocalDB", // LocalDB instance
  database: "TestDB",                // your local database name
  options: {
    encrypt: false,                  // local DB, no SSL
    trustServerCertificate: true,
  },
};
