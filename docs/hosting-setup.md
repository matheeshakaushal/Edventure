# Putting the admin online: setup steps

The owner decided (v1.19) that only they sign in for now, with their GitHub account. These steps put the site and its admin on **Cloudflare Pages**, the host suggested in `docs/backend-prompt.md`. They take about 30 minutes and are done once.

No accounts, apps or deployments have been created for you. Each step below is yours to do, and nothing here costs money.

**How it works, in short:**

- **The live site.** The `main` branch of the repository is the live site, and Cloudflare publishes it.
- **Signing in.** At `https://<your site>/admin/` you sign in with GitHub. A small GitHub App, installed only on this repository, lets the admin change this repository and nothing else. Only your GitHub account is let in.
- **Drafts.** Every save is a draft on a branch called `content-drafts`. Cloudflare shows that branch at its own preview address.
- **Publishing** puts the drafts on `main`, and Cloudflare updates the live site a minute or two later.
- **Your GitHub token stays on the server.** It is kept in an encrypted cookie that page scripts cannot read.

## Step 1: put this work on `main`

The live site is published from `main`, which still has v1.4. All the work since then, including the admin, is on the branch `claude/upbeat-curie-q0rkvn`.

Tell Claude "merge the work into main". Nothing is merged without you saying so.

## Step 2: create the GitHub App

1. On GitHub, open **Settings › Developer settings › GitHub Apps › New GitHub App**.
2. Fill in:

   | Setting | Value |
   |---|---|
   | GitHub App name | `edventure admin`, or add a word if that name is taken |
   | Homepage URL | your site's address. Use `https://<project>.pages.dev` until you have a domain; you choose `<project>` in step 3, so you can come back to this. |
   | Callback URL | the same address followed by `/api/auth/callback`, for example `https://<project>.pages.dev/api/auth/callback` |
   | Expire user authorization tokens | leave ticked |
   | Request user authorization (OAuth) during installation | leave unticked |
   | Enable Device Flow | leave unticked |
   | Webhook › Active | untick it |
   | Repository permissions › Contents | **Read and write**. Leave everything else as "No access"; Metadata stays read-only by itself. |
   | Where can this GitHub App be installed? | **Only on this account** |

3. Press **Create GitHub App**.
4. On the app's page, copy the **Client ID**. Then press **Generate a new client secret** and copy it. Keep the secret private; you need both in step 3.
5. Open **Install App**, install it on your account, and choose **Only select repositories › Edventure**.

## Step 3: create the Cloudflare Pages project

1. In Cloudflare, open **Workers & Pages › Create › Pages › Connect to Git**, and choose the Edventure repository.
2. Build settings:

   | Setting | Value |
   |---|---|
   | Production branch | `main` |
   | Framework preset | None |
   | Build command | `node tools/dist.js` |
   | Build output directory | `dist` |

3. Under **Environment variables**, add these. Mark the two secrets as encrypted (Cloudflare calls them "secrets").

   | Name | Value |
   |---|---|
   | `NODE_VERSION` | `20` |
   | `GITHUB_CLIENT_ID` | the Client ID from step 2 |
   | `GITHUB_CLIENT_SECRET` (secret) | the client secret from step 2 |
   | `GITHUB_REPO` | `matheeshakaushal/Edventure` |
   | `ADMIN_GITHUB_LOGIN` | your GitHub username, the only account allowed to sign in |
   | `SESSION_SECRET` (secret) | at least 32 random characters. A password manager can make them, or the command below. |
   | `PREVIEW_URL` | `https://content-drafts.<project>.pages.dev` |

   To make a session secret on a computer:

   ```bash
   openssl rand -base64 32
   ```

4. Press **Save and deploy**. Cloudflare builds the site and gives it an address: `https://<project>.pages.dev`.
5. In the project's **Settings › Builds › Branch control**, set preview branches to **Custom** and include only `content-drafts`. Then only your drafts get a preview, and nothing else does.
6. If the address differs from the one you put in the GitHub App, go back to the app and update its Homepage URL and Callback URL.

## Step 4: sign in

1. Open `https://<project>.pages.dev/admin/` and press **Sign in with GitHub**.
2. GitHub asks you to authorize the app the first time. Accept, and you are back in the admin.
3. The first sign-in creates the `content-drafts` branch.

A sign-in lasts 8 hours. If it runs out while you are editing, sign in again: your unsaved changes on that page are kept.

**If the admin says something is missing:**

- **"The admin is not set up yet"** lists the missing settings. Add them in Cloudflare (step 3), then deploy again: **Deployments › Retry deployment**.
- **"Only the site owner's GitHub account can sign in here."** `ADMIN_GITHUB_LOGIN` does not match the account you signed in with.
- **"This GitHub account cannot change the site's repository."** The GitHub App is not installed on the Edventure repository (step 2.5).

## Step 5: your own domain (when you have one)

1. In the Pages project, open **Custom domains** and add the domain. Cloudflare explains the DNS step.
2. In the GitHub App, change the Homepage URL to the domain, and add a second Callback URL: `https://<your domain>/api/auth/callback`.
3. In the admin, open **Settings › Web address** and enter the domain (without `https://`). This turns on the sitemap for search engines.

## Good to know

- **Who can see drafts.** The drafts preview address works for anyone who has it. To keep drafts private, turn on the **access policy for preview deployments** in the Pages project's settings (Cloudflare Access, sign-in with an email code). The admin's Preview frame may then ask you to open the preview in its own tab.
- **What the admin can reach.** Only the website's own repository. The GitHub App's permission is limited to that repository's files, and the admin's server refuses any other request.
- **Changing host later.** Everything except the files in `functions/` and `edge/` runs in the browser and on GitHub. Moving to another host means rewriting only those few small files.
- **Working on a computer.** The admin still runs on a computer with `node tools/admin-server.js` (see `docs/admin-guide.md`). It edits that computer's copy; push it to GitHub to publish.
