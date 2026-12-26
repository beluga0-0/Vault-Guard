'use strict';

const fs = require('node:fs');
const path = require('node:path');
const Database = require('better-sqlite3');

const dataDir = path.join(__dirname, '..', 'data');
const vaultDir = path.join(dataDir, 'vaults');
fs.mkdirSync(vaultDir, { recursive: true });

const accountsDb = new Database(path.join(dataDir, 'accounts.db'));
accountsDb.exec(`
  CREATE TABLE IF NOT EXISTS accounts (
    id              INTEGER PRIMARY KEY AUTOINCREMENT,
    email           TEXT NOT NULL UNIQUE,
    password_hash   TEXT NOT NULL,
    password_salt   TEXT NOT NULL,
    master_salt     TEXT,
    master_verifier TEXT,
    created_at      TEXT NOT NULL
  );
`);

module.exports = { accountsDb, dataDir, vaultDir };
