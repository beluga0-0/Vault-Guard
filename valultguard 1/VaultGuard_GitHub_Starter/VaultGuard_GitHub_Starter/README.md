# VaultGuard

**A full-stack web-based password manager built as an academic project.**

VaultGuard is designed to let registered users keep website and application credentials in a private digital vault. The intended security model encrypts vault contents in the browser before they are sent to the server. The backend stores the encrypted vault payload and manages accounts, sessions, authorization, and account administration.

> **Project status:** Academic project / development prototype. Update this status and the feature checklist below to reflect what is actually implemented and tested in your repository.
>
> **Security notice:** Do not use this project to store real or sensitive passwords. It is not an independently audited production password manager.

## Table of contents

- [Objectives](#objectives)
- [Features and scope](#features-and-scope)
- [Technology stack](#technology-stack)
- [How it works](#how-it-works)
- [Architecture](#architecture)
- [Repository structure](#repository-structure)
- [Getting started](#getting-started)
- [Configuration](#configuration)
- [Security design](#security-design)
- [Testing](#testing)
- [Limitations](#limitations)
- [Contributors](#contributors)
- [License](#license)

## Objectives

- Build a full-stack password-manager web application.
- Demonstrate frontend/backend communication using Node.js and Express.js.
- Store account information and encrypted vault records in SQLite.
- Keep the Master Password and derived vault key on the client side.
- Demonstrate authentication, session management, authorization, and role-based administration.
- Apply authenticated encryption so modified vault data is rejected during decryption.

## Features and scope

The following is the **intended project scope**. Mark an item as complete only after implementing and testing it.

| Feature | Description | Status |
|---|---|---|
| Account registration | Register with an email and account password | Planned / update |
| Sign-in and logout | Authenticate users and manage sessions | Planned / update |
| Master Password | Locally derive the vault encryption key | Planned / update |
| Encrypted vault | Add, view, edit, search, and delete saved entries | Planned / update |
| Account settings | Manage available account/security settings | Planned / update |
| TOTP | Optional second factor for account sign-in | Planned / update |
| Admin dashboard | View basic account metadata and manage account status | Planned / update |
| User isolation | Prevent users from accessing another user's vault | Planned / update |

The administrator is not intended to have access to Master Passwords, derived vault keys, or decrypted vault contents.

## Technology stack

| Technology | Purpose |
|---|---|
| HTML5 | Page structure and forms |
| CSS3 | Layout and responsive styling |
| JavaScript | Browser interactions and client-side vault operations |
| Node.js | Server-side JavaScript runtime |
| Express.js | Routing, middleware, sessions, and API handling |
| SQLite | Persistent account and encrypted-vault storage |
| scrypt | Derive a vault encryption key from the Master Password |
| ChaCha20-Poly1305 | Authenticated encryption of vault data |
| TOTP (optional) | Second factor for account authentication |

## How it works

VaultGuard separates **account authentication** from **vault encryption**:

1. The user signs in with their account credentials.
2. The server verifies the account password hash and, if enabled, the TOTP code.
3. The browser requests the user's encrypted vault record.
4. The user enters the Master Password in the browser.
5. The browser uses scrypt, the stored salt, and the recorded KDF parameters to derive the vault key.
6. The browser uses ChaCha20-Poly1305 to authenticate and decrypt the vault locally.
7. When the vault changes, the browser encrypts the updated data with a fresh nonce and sends the encrypted result to the server.
8. The server checks authorization and stores the encrypted payload. It should not decrypt the vault.

### High-level data flow

```mermaid
flowchart TD
    A([User opens VaultGuard]) --> B[Sign in]
    B --> C{Account credentials valid?}
    C -- No --> D[Show sign-in error]
    D --> B
    C -- Yes --> E[Verify TOTP if enabled]
    E --> F{Second factor valid?}
    F -- No --> D
    F -- Yes --> G[Create authenticated session]
    G --> H[Browser requests encrypted vault]
    H --> I[Server checks session and ownership]
    I --> J[Return encrypted vault record]
    J --> K[User enters Master Password]
    K --> L[Browser derives key using scrypt]
    L --> M[Browser verifies and decrypts using ChaCha20-Poly1305]
    M --> N{Authentication tag valid?}
    N -- No --> O[Reject vault data]
    N -- Yes --> P[Display unlocked vault]
    P --> Q[User edits vault entries]
    Q --> R[Browser encrypts updated vault with a fresh nonce]
    R --> S[Server checks authorization]
    S --> T[Store encrypted payload in SQLite]
```

See [docs/FLOWCHARTS.md](docs/FLOWCHARTS.md) for additional diagrams.

## Architecture

VaultGuard follows a client-server architecture:

- **Frontend / browser:** Displays pages, handles forms, and performs vault key derivation, encryption, and decryption.
- **Backend / Express:** Handles account authentication, sessions, request validation, authorization, and database operations.
- **Database / SQLite:** Stores account records and encrypted vault records, including the metadata required for key derivation and decryption.

The Master Password and derived vault key should remain in browser memory as needed. They should not be sent to or stored by the backend.

## Repository structure

Your actual folders may differ. Keep this section synchronized with the project you upload.

```text
VaultGuard/
├── public/
│   ├── css/
│   └── js/
├── views/
│   └── partials/
├── src/
│   ├── routes/
│   ├── controllers/
│   ├── middleware/
│   ├── services/
│   └── database/
├── docs/
│   └── FLOWCHARTS.md
├── test/
├── .env.example
├── .gitignore
├── package.json
├── package-lock.json
├── README.md
└── server.js
```

## Getting started

### Prerequisites

- Node.js (use a currently supported LTS release).
- npm (normally included with Node.js).
- Git.

### Installation

1. Clone the repository:

   ```bash
   git clone https://github.com/YOUR-USERNAME/VaultGuard.git
   cd VaultGuard
   ```

2. Install the dependencies:

   ```bash
   npm install
   ```

3. Create your local environment file using the variables documented in `.env.example` (if your application uses environment variables).

4. Initialize the SQLite database using the database initialization command or startup process implemented by your project.

5. Start the application using the start script defined in `package.json`. For example, if your project defines a `start` script:

   ```bash
   npm start
   ```

6. Open the local URL printed by your server in the terminal.

> **Before publishing:** Replace or remove any setup step that does not match your actual implementation. Do not invent npm scripts; check `package.json` first.

## Configuration

Keep secrets and machine-specific configuration out of Git. Document required variable names and safe example values in `.env.example`, but never put real secrets in that file.

Typical configuration may include a session secret, database location, and application port. The exact names depend on your implementation.

## Security design

### Vault encryption

- **scrypt** derives a fixed-length key from the Master Password, a unique salt, and documented parameters.
- **ChaCha20-Poly1305** provides authenticated encryption: it protects confidentiality and detects unauthorized modification.
- A fresh, cryptographically secure nonce must be generated for each encryption under the same key. Never reuse a nonce with the same key.
- Decryption must fail if authentication verification fails. Do not display partially decrypted data.
- Use a maintained cryptographic library; do not implement cryptographic primitives yourself.

### Account security

- Store account passwords using a suitable password-hashing function, not reversible encryption.
- Keep the account password separate from the Master Password.
- Use protected sessions, server-side validation, authorization checks, and rate limiting.
- Use parameterized SQL queries.
- Use HTTPS and secure cookie settings in deployment.
- Never log passwords, Master Passwords, derived keys, TOTP codes, or decrypted vault contents.

### Administrator boundary

Administrators may manage permitted account metadata and account status. They must not be able to read users' saved credentials, Master Passwords, derived keys, or decrypted vault contents.

## Testing

Tests should verify the behavior of the implemented application, including:

- Valid and invalid registration and sign-in.
- Logout and session expiry.
- Successful vault unlock with the correct Master Password.
- Rejection of an incorrect Master Password.
- Rejection of modified ciphertext or an invalid authentication tag.
- Fresh nonce generation for each encryption under a given key.
- User-to-user vault isolation.
- Admin authorization boundaries.
- Database inspection to confirm saved credentials are not stored as plaintext.

Only claim tests pass if you have actually run them.

## Limitations

- A weak Master Password can still be guessed; scrypt increases the cost of guessing but does not make a weak password strong.
- Malware or a compromised device can access data while the vault is unlocked.
- A server that can deliver modified frontend JavaScript may undermine browser-side encryption.
- Some metadata, such as email addresses, record counts, or timestamps, may remain visible.
- Without a separately designed recovery-key mechanism, a forgotten Master Password can make the encrypted vault unrecoverable.
- This is an educational prototype, not an independently audited commercial password manager.

## Contributors

Add the names and contributions of the actual project team here.

## License

No license has been selected in this starter pack. Choose a license before presenting the repository as open source. If you do not want to grant reuse rights yet, leave the repository without a license file.
