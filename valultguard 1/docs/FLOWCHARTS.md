# VaultGuard — Flowcharts

These diagrams describe the intended design in the technical specifications. They are design documentation, not proof that every feature is implemented.

## 1. System architecture

```mermaid
flowchart TB
    subgraph Client["Client — Browser"]
        UI[HTML / CSS interface]
        JS[Browser JavaScript]
        KDF[scrypt key derivation]
        AEAD[ChaCha20-Poly1305]
        UI --> JS
        JS --> KDF
        JS --> AEAD
    end

    subgraph Server["Application Server — Node.js / Express"]
        ROUTES[Express routes]
        AUTH[Authentication and sessions]
        ACCESS[Authorization and validation]
        LOGIC[Application services]
        ROUTES --> AUTH
        AUTH --> ACCESS
        ACCESS --> LOGIC
    end

    subgraph Storage["Persistent Storage — SQLite"]
        USERS[(Account records)]
        VAULT[(Encrypted vault records)]
        LOGIC --> USERS
        LOGIC --> VAULT
    end

    JS <-->|HTTPS requests and responses| ROUTES
    AEAD -. "Plaintext and key remain client-side" .- UI
```

## 2. Registration and account sign-in

```mermaid
flowchart TD
    A([Start]) --> B[Open registration or sign-in page]
    B --> C{New or existing account?}
    C -- New --> D[Submit email and account password]
    D --> E[Validate input and check duplicate email]
    E --> F{Input valid and email available?}
    F -- No --> G[Show validation error]
    G --> D
    F -- Yes --> H[Hash account password]
    H --> I[Create account record]
    I --> J([Account created])

    C -- Existing --> K[Submit account credentials]
    K --> L[Verify password against stored hash]
    L --> M{Password valid?}
    M -- No --> G
    M -- Yes --> N{TOTP enabled?}
    N -- Yes --> O[Request and verify TOTP code]
    O --> P{TOTP valid?}
    P -- No --> G
    P -- Yes --> Q[Create protected session]
    N -- No --> Q
    Q --> R([Signed in])
```

## 3. Master Password and vault unlock

```mermaid
flowchart TD
    A([User opens locked vault]) --> B[Browser obtains encrypted vault record]
    B --> C[Read KDF salt and versioned parameters]
    C --> D[User enters Master Password]
    D --> E[Run scrypt in the browser]
    E --> F[Derive vault encryption key]
    F --> G[Authenticate and decrypt with ChaCha20-Poly1305]
    G --> H{Authentication successful?}
    H -- No --> I[Reject data and keep vault locked]
    H -- Yes --> J[Show decrypted entries in browser]
    J --> K[Keep derived key in browser memory only as needed]
```

## 4. Saving a vault update

```mermaid
flowchart TD
    A([User adds, edits, or deletes an entry]) --> B[Update vault data in browser]
    B --> C[Generate a fresh secure nonce]
    C --> D[Encrypt and authenticate with ChaCha20-Poly1305]
    D --> E[Send ciphertext and required metadata]
    E --> F[Express checks session and user ownership]
    F --> G{Request authorized and valid?}
    G -- No --> H[Reject request]
    G -- Yes --> I[Store encrypted record in SQLite]
    I --> J([Update saved])
```

## 5. Admin account management boundary

```mermaid
flowchart TD
    A([Administrator signs in]) --> B[Server verifies admin role]
    B --> C{Authorized administrator?}
    C -- No --> D[Reject access]
    C -- Yes --> E[Display permitted account metadata]
    E --> F[Admin selects account action]
    F --> G[Server checks role and validates action]
    G --> H[Update account status]
    H --> I([Show updated account list])

    E -. "Not permitted" .-> J[No access to Master Passwords, derived keys, or decrypted vault contents]
```

## 6. Trust boundaries and data handling

```mermaid
flowchart LR
    subgraph Browser["Browser trust boundary"]
        MP[Master Password input]
        SALT[KDF salt and parameters]
        KEY[Derived vault key]
        PLAIN[Decrypted vault data]
        CIPHER[Encrypted vault payload]
        MP --> KEY
        SALT --> KEY
        KEY --> PLAIN
        PLAIN --> CIPHER
    end

    subgraph Backend["Server trust boundary"]
        SESSION[Account session and authorization]
        STORE[(SQLite)]
        SESSION --> STORE
    end

    CIPHER -->|Encrypted payload over HTTPS| STORE
    STORE -->|Encrypted payload over HTTPS| CIPHER
    KEY -. "Must not be sent to server" .- SESSION
    PLAIN -. "Must not be sent to server" .- SESSION
```

## Important implementation notes

- The account password authenticates the user to the web service; the Master Password derives the vault encryption key. They serve different purposes.
- scrypt derives a key; it does not encrypt the vault.
- ChaCha20-Poly1305 is authenticated encryption. Reject data if authentication fails.
- Never reuse a nonce with the same ChaCha20-Poly1305 key.
- The backend must enforce session checks and per-user ownership checks on every private vault operation.
- The diagrams should be revised if the implementation differs from this proposed design.
