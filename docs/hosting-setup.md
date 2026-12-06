# Putting the admin online: setup steps

The owner decided (v1.19) that only they sign in for now, with their GitHub account. These steps put the site and its admin on **Cloudflare Pages**, the host suggested in `docs/backend-prompt.md`. They take about 30 minutes and are done once.

No accounts, apps or deployments have been created for you. Each step below is yours to do, and nothing here costs money.

**How it works, in short:**

- **The live site.** The `main` branch of the repository is the live site, and Cloudflare publishes it.
- **Signing in.** At `https://<your site>/admin/` you sign in with GitHub. A small GitHub App, installed only on this repository, lets the admin change this repository and nothing else. Only your GitHub account is let in.
- **Drafts.** Every save is a draft on a branch called `content-drafts`. Cloudflare shows that branch at its own preview address.
- **Publishing** puts the drafts on `main`, and Cloudflare updates the live site a minute or two later.
- **Your GitHub token stays on the server.** It is kept in an encrypted cookie that page scripts cannot read.

## Step 1: put this work on `main` (done)

The live site is published from `main`. It got all the work up to v1.19 on 30 November 2026, when the owner asked for the merge. Later changes reach `main` the same way: only when the owner says so.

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

## Step 3b: a place to keep inquiries (v1.20)

The admin's **Inquiries** screen keeps the requests from the website's booking form. Online, they are kept in Cloudflare's key-value storage (KV), never in the repository, so people's details stay out of git. Until this step is done, the Inquiries screen says "One more step on the host", and the booking form falls back to WhatsApp, email or a plain summary.

1. In Cloudflare, open **Storage & Databases › KV** (older dashboards: **Workers & Pages › KV**) and press **Create**. Name it `edventure-inquiries`.
2. In the Pages project, open **Settings › Bindings** (older dashboards: **Settings › Functions › KV namespace bindings**) and press **Add › KV namespace**.
   - **Variable name:** `INQUIRIES` (exactly this).
   - **KV namespace:** `edventure-inquiries`.
   - Add it for **Production** only. The drafts preview then has no inbox, so test bookings there never mix with real ones.
3. Deploy again: **Deployments › Retry deployment**.
4. In the admin, open **Inquiries**. The "One more step" note is gone. Then open **Inquiries › Booking form**, switch on **Collect inquiries here**, and publish.
5. Optional: open **Inquiries › Where they go** to have each request emailed to you, added to a Google Sheet, or added to your CRM as a lead. Each place has its own short steps there, and a **Send a test lead** button.

Keys and tokens you paste for those places are saved in the same storage, encrypted with `SESSION_SECRET`. The admin shows only that one is saved and its last four characters. If you ever change `SESSION_SECRET`, paste them again.

## Step 3c: Google Business Profile (optional, decision 51)

The admin's **Business details** screen can send your phone numbers, opening hours, holidays and web address to your Google Business Profile, and bring them in from it. Google lets an app do this only after you ask for access, which can take a few days. It needs step 3b's storage.

1. Open the Google Cloud console (console.cloud.google.com) with the Google account that manages your Business Profile, and create a project, for example `edventure-admin`.
2. In **APIs & Services › Library**, enable **My Business Account Management API** and **My Business Business Information API**.
3. Ask Google for access to the Business Profile APIs: search "Business Profile API access request" and send the form with this project's number. Wait for Google's email saying access is approved (until then, Google answers with an error and the admin shows it).
4. In **APIs & Services › OAuth consent screen**, choose **External**, name it `edventure admin`, add your email, and add yourself as a test user (or publish it).
5. In **APIs & Services › Credentials**, press **Create credentials › OAuth client ID**:
   - **Application type:** Web application.
   - **Authorised redirect URI:** `https://<your site address>/api/google/callback` (for example `https://edventure.pages.dev/api/google/callback`; add your own domain's too once you have one).
6. In the Pages project, **Settings › Variables and Secrets**, add for **Production**:
   - `GOOGLE_CLIENT_ID`: the client ID.
   - `GOOGLE_CLIENT_SECRET`: the client secret, as a **Secret**.
7. Deploy again. In the admin, open **Business details › Google Business Profile**, press **Connect your Google account**, allow access, then **Find my locations** and choose your business.
8. After you publish new hours or holidays, press **Send to Google**. Changes can take a few minutes to show on Search and Maps.

Only the owner can do this (the same GitHub sign-in as the rest of the admin). The Google sign-in is kept encrypted in step 3b's storage, never in the browser or the repository. **Disconnect** forgets it.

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
- **Inquiries and people's details.** Requests are kept in the `INQUIRIES` storage until you delete them in the admin (deleting there does not remove a copy already sent to your email or CRM). The booking form accepts at most eight requests in ten minutes from one address, ignores requests from other sites, and quietly drops spam that fills in a hidden field or is sent faster than a person can type. Each request uses about three storage writes; Cloudflare's KV pricing page lists the free plan's daily limits.
- **Working on a computer.** The admin still runs on a computer with `node tools/admin-server.js` (see `docs/admin-guide.md`). It edits that computer's copy; push it to GitHub to publish.
