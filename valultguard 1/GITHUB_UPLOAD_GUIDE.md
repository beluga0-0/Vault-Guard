# Uploading VaultGuard to GitHub

## 1. Prepare the project

Before pushing:

- Put `README.md` in the project root.
- Add `.gitignore` in the project root.
- Keep `node_modules/`, `.env`, local database files, and real user data out of Git.
- Add `docs/FLOWCHARTS.md`.
- Check that no passwords, API keys, session secrets, or real credentials are present in the source code or commit history.
- Update the README feature-status table and repository structure so they match the actual code.
- Run the project and its tests locally.

## 2. Create a GitHub repository

1. Sign in to GitHub.
2. Choose **New repository**.
3. Name it `VaultGuard`.
4. Add a short description, for example: `An academic full-stack password manager prototype with client-side encrypted vault storage.`
5. Choose Public or Private.
6. If you already have a local project with a README, do not initialize the remote repository with another README; create an empty repository.

## 3. Push from the project folder

Open a terminal in the root folder of your local VaultGuard project. Run:

```bash
git init
git add .
git status
```

Carefully inspect `git status`. If `.env`, a database file, `node_modules`, or private data appears, stop and fix `.gitignore` before continuing.

Then run:

```bash
git commit -m "Initial commit: VaultGuard project"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/VaultGuard.git
git push -u origin main
```

Replace `YOUR-USERNAME` with your GitHub username. If Git says that `origin` already exists, inspect it with `git remote -v` instead of adding it again.

## 4. After uploading

- Open the repository page and check that the README renders correctly.
- Open `docs/FLOWCHARTS.md` and verify that GitHub renders the Mermaid diagrams.
- Confirm that no secret files or real database records were uploaded.
- Add a license only after choosing the terms you want.
- Keep the repository updated as implementation and testing progress.
