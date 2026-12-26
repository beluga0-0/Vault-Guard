'use strict';

const express = require('express');
const { getAccountByEmail, createAccount, verifyPassword } = require('../services/accounts');
const { openVault } = require('../services/vault');
const { validEmail, validPassword } = require('../services/validation');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

function regenerate(req) {
  return new Promise((resolve, reject) => {
    req.session.regenerate((err) => (err ? reject(err) : resolve()));
  });
}

function renderAuth(res, error, email = '') {
  res.render('auth', { title: 'Sign in or sign up', error: error || null, email });
}

const handleGet = (req, res) => {
  res.redirect(req.session?.accountId ? '/dashboard' : '/auth');
}

router.get('/', handleGet);

router.get('/auth', (req, res) => {
  if (req.session?.accountId) return res.redirect('/dashboard');
  renderAuth(res, null);
});

router.post('/auth/signup', async (req, res) => {
  const email = typeof req.body.email === 'string' ? req.body.email.trim().toLowerCase() : '';
  const password = typeof req.body.password === 'string' ? req.body.password : '';

  if (!validEmail(email) || !validPassword(password)) {
    return renderAuth(res, 'Enter a valid email and a password of at least 8 characters.', email);
  }
  if (getAccountByEmail(email)) {
    return renderAuth(res, 'An account with that email already exists. Please sign in.', email);
  }

  let account;
  try {
    account = createAccount(email, password);
    openVault(account.id); // create data/vaults/<id>.db immediately
  } catch (err) {
    if (String(err.code).startsWith('SQLITE_CONSTRAINT')) {
      return renderAuth(res, 'An account with that email already exists. Please sign in.', email);
    }
    throw err;
  }

  await regenerate(req);
  req.session.accountId = account.id;
  res.redirect('/master/setup');
});

router.post('/auth/login', async (req, res) => {
  const email = typeof req.body.email === 'string' ? req.body.email.trim().toLowerCase() : '';
  const password = typeof req.body.password === 'string' ? req.body.password : '';

  if (!validEmail(email) || !validPassword(password)) {
    return renderAuth(res, 'Enter a valid email and password.', email);
  }

  const account = getAccountByEmail(email);
  if (!account || !verifyPassword(password, account.password_salt, account.password_hash)) {
    return renderAuth(res, 'Invalid email or password.', email);
  }

  await regenerate(req);
  req.session.accountId = account.id;
  delete req.session.key;
  res.redirect(account.master_verifier ? '/master/unlock' : '/master/setup');
});

router.post('/logout', requireAuth, (req, res) => {
  req.session.destroy(() => res.redirect('/auth'));
});

module.exports = router;
