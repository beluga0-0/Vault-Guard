'use strict';

const crypto = require('node:crypto');
const { accountsDb } = require('../db/init');
const { deriveKey, SALT_BYTES } = require('./crypto');

// Account login password hashing uses scrypt defaults (N = 2^14, r = 8, p = 1).
const PASSWORD_SCRYPT = { N: 16384, r: 8, p: 1, keylen: 64 };

function hashPassword(password) {
  const salt = crypto.randomBytes(SALT_BYTES);
  const hash = deriveKey(password, salt, PASSWORD_SCRYPT);
  return { salt: salt.toString('hex'), hash: hash.toString('hex') };
}

function verifyPassword(password, saltHex, hashHex) {
  const expected = Buffer.from(String(hashHex || ''), 'hex');
  const actual = deriveKey(password, Buffer.from(String(saltHex || ''), 'hex'), PASSWORD_SCRYPT);
  return expected.length === actual.length && crypto.timingSafeEqual(actual, expected);
}

function getAccountById(id) {
  return accountsDb.prepare('SELECT * FROM accounts WHERE id = ?').get(id);
}

function getAccountByEmail(email) {
  return accountsDb.prepare('SELECT * FROM accounts WHERE email = ?').get(email);
}

function createAccount(email, password) {
  const { salt, hash } = hashPassword(password);
  const info = accountsDb
    .prepare('INSERT INTO accounts (email, password_hash, password_salt, created_at) VALUES (?, ?, ?, ?)')
    .run(email, hash, salt, new Date().toISOString());
  return getAccountById(Number(info.lastInsertRowid));
}

function setMaster(accountId, saltHex, verifierHex) {
  accountsDb
    .prepare('UPDATE accounts SET master_salt = ?, master_verifier = ? WHERE id = ?')
    .run(saltHex, verifierHex, accountId);
}

module.exports = {
  hashPassword,
  verifyPassword,
  getAccountById,
  getAccountByEmail,
  createAccount,
  setMaster,
};
