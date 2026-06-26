use rusqlite::Connection;
use std::fs;
use std::path::PathBuf;

const MIGRATIONS: &[(&str, &str)] = &[
    ("001_init.sql", include_str!("../../migrations/001_init.sql")),
    ("002_seed_demo.sql", include_str!("../../migrations/002_seed_demo.sql")),
    ("004_manufacturer_codes.sql", include_str!("../../migrations/004_manufacturer_codes.sql")),
    ("005_company_settings.sql", include_str!("../../migrations/005_company_settings.sql")),
];

pub struct DbState {
    pub conn: std::sync::Mutex<Connection>,
}

fn data_dir() -> PathBuf {
    let base = dirs::data_local_dir()
        .unwrap_or_else(|| PathBuf::from("."))
        .join("MargReplica");
    fs::create_dir_all(&base).ok();
    base
}

pub fn open_database() -> Connection {
    let path = data_dir().join("data.db");
    let conn = Connection::open(&path).expect("failed to open database");

    conn.execute_batch("PRAGMA journal_mode=WAL; PRAGMA foreign_keys=ON; PRAGMA busy_timeout=5000;")
        .expect("failed to set pragmas");

    run_migrations(&conn);
    conn
}

fn run_migrations(conn: &Connection) {
    conn.execute_batch(
        "CREATE TABLE IF NOT EXISTS _migrations (
            id         INTEGER PRIMARY KEY AUTOINCREMENT,
            filename   TEXT NOT NULL UNIQUE,
            applied_at TEXT NOT NULL DEFAULT (datetime('now'))
        );"
    ).expect("failed to create _migrations table");

    let applied: Vec<String> = {
        let mut stmt = conn.prepare("SELECT filename FROM _migrations").unwrap();
        stmt.query_map([], |row| row.get(0))
            .unwrap()
            .filter_map(|r| r.ok())
            .collect()
    };

    for (filename, sql) in MIGRATIONS {
        if applied.contains(&filename.to_string()) {
            continue;
        }
        conn.execute_batch(sql)
            .unwrap_or_else(|e| panic!("migration {} failed: {}", filename, e));
        conn.execute(
            "INSERT OR IGNORE INTO _migrations (filename) VALUES (?1)",
            [filename],
        ).unwrap();
        log::info!("applied migration: {}", filename);
    }
}
