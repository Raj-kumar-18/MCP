import * as sql from "mssql";
import { sqlConfig } from "./config"; // your config for local SQL Server or LocalDB

let sqlPool: sql.ConnectionPool | null = null;

/* =========================
   SQL SERVER CONNECTION
========================= */
export async function getSqlConnection(): Promise<sql.ConnectionPool> {
    if (!sqlPool) {
        sqlPool = await new sql.ConnectionPool(sqlConfig).connect();
        console.log("SQL Server connected ✅");
    }
    return sqlPool;
}

/* =========================
   EXECUTE SQL QUERY
========================= */
export async function executeSqlQuery(query: string, params?: Record<string, any>) {
    const pool = await getSqlConnection();
    const request = pool.request();

    if (params) {
        for (const key in params) {
            request.input(key, params[key]);
        }
    }

    const result = await request.query(query);
    return {
        recordsets: result.recordsets, // all tables if multiple SELECTs
        recordset: result.recordset,   // first table
        rowsAffected: result.rowsAffected,
    };
}

/* =========================
   EXECUTE STORED PROCEDURE
========================= */
export async function executeSqlProcedure(procedureName: string, params?: Record<string, any>) {
    const pool = await getSqlConnection();
    const request = pool.request();

    if (params) {
        for (const key in params) {
            request.input(key, params[key]);
        }
    }

    const result = await request.execute(procedureName);
    return {
        recordsets: result.recordsets,     // all tables
        recordset: result.recordset,       // first table
    };
}
