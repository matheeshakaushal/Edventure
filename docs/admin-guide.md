# edventure admin: owner's guide

The admin is where you switch study destinations on and off, add new ones, and change the site's text, stories, FAQs and photos, without touching code. It looks and works like the website: the same colours, type, route lines and light and dark modes.

Everything you change is a **draft** until you **publish** it. The preview always shows your drafts, so you can check before visitors see anything.

**Help is on every screen.** A panel at the top of each screen explains it step by step. Close it with **Hide help** once you know the screen; it stays closed in that browser, and **Show help** opens it again.

**Getting around**

- **The menu** is in groups, in the order the work usually goes: **Overview** and **Inquiries** first, then **Website content** (with Photos after Destinations), **Setup** and **Go live**. A number beside a screen says how many things wait there: new inquiries, problems on Overview, photos to add on Photos, changes not yet published on Publish.
- **Find anything:** type in the box at the top of the menu, or press **/**. It finds destinations (by name or city), screens, home page sections and FAQ questions. Press **Enter** to open the first result.
- **Where you are:** inside a destination, the line above the title shows the way back, for example *Destinations › Japan › Photos*.
- **Save:** **Ctrl+S** (**⌘S** on a Mac) saves the screen you are on, like the **Save draft** button.
- **Undo:** after a switch on the Destinations list, the message at the bottom has an **Undo** button for a few seconds.

## Trying it first: the demo

A working copy of the admin, with the website's real content, that keeps everything in your browser. Nothing you do reaches GitHub or the website. Try every switch, add a destination, upload photos, publish and put versions back as often as you like. **Preview** shows the website with your changes. **Start the demo again** (under the menu) clears it.

`node tools/demo.js` builds it into `demo/`.

## Online: signing in

Once the site is on Cloudflare (setup steps: `docs/hosting-setup.md`), open `https://<your site>/admin/` and press **Sign in with GitHub**. Only your GitHub account is let in.

- **Saving** makes a draft on GitHub, on a branch of its own called `content-drafts`. The **Preview** shows the drafts, updated a minute or two after each save.
- **Publish** makes the drafts the live site. Cloudflare updates it a minute or two later.
- **How long a sign-in lasts:** 8 hours. If it runs out while you edit, sign in again and your unsaved changes on that page come back.
- **Sign out** is under the menu on the left.
- **Photos** are checked and resized in your browser. Use Chrome, Edge or Firefox to upload them.

## On your computer

The admin also runs on your computer, without signing in. There, publishing saves a version in your copy of the project, and you push it to GitHub yourself.

1. **What your computer needs:**
   - the project folder
   - Node.js 20 or later
   - git
   - Python 3 with Pillow, which checks and resizes photos
2. **Start it.** In the project folder, run:

   ```bash
   node tools/admin-server.js
   ```

3. **Open it.** Go to **http://localhost:8790/admin/**. The site preview is at http://localhost:8790/.

The admin only answers on your own computer.

![The overview screen](admin-guide/overview.jpg)

## The screens

- **Overview:** a "What would you like to do?" list, new inquiries, what is live, how many changes are waiting, problems to fix, and the "Before the site goes public" list.
- **Inquiries:** the consultation requests from the website's booking form, where each one is sent (your email, a Google Sheet, your CRM), and the booking form's settings. See below.
- **Destinations:** every destination, its switches and its order, with filters (Live, Drafts, Paused, To check; outside Europe or Europe) and a search. Europe's countries fold under Europe; **Show its countries** opens them. Open a destination to see its checklist and edit it.
- **Home page:** section headings and text, the Starting point tabs, How it works, the questions for parents, and the hero order.
- **Student stories:** real stories (with the date each student agreed) and the sample stories switch.
- **FAQ**, **Planning tools**, **Settings:** the rest of the site's words and settings.
- **Photos:** every destination's photos in rows, with the empty slots marked. Add many photos at once, or drop one on its slot (see below). **See where they go** shows each destination's page, home hero and menu card with its photos in place.
- **Preview:** the site with your drafts, at laptop, tablet or phone size, in light or dark.
- **Publish and history:** what changed, the Publish button, and every earlier version.

## Switching on a new destination

Twenty-six destinations were researched for you in v1.20, and you switched them all on: the United States, Malaysia, Singapore, the United Arab Emirates, Japan, South Korea, China and India, and eighteen European countries under Europe.

**Before the site goes public, check them.** On **Destinations**, press **To check**. For each one, open its checklist and do steps 3 and 4 below. The **Overview** counts how many are left. Until then they don't block publishing.

For a destination you add yourself:

![A destination's checklist](admin-guide/checklist.jpg)

1. **Find it.** On **Destinations**, press **Drafts**, or type its name in the search box.
2. **Open its checklist.** Click its name. The **Checklist** shows what it needs before visitors can see it:
   - **Needed** items must be done first.
   - **Optional** items, such as photos, make its pages look better and can come later.
3. **Check the official links.** On **Official sources**, open each link, make sure it is the current government page, and press **Checked today**.
4. **Check the facts.** On **Facts**, compare the typical course lengths and intakes with two or three providers, correct anything that differs, and press **Checked today**.
5. **Read the words once more** on **Basics** and **Page text**, and read the **Student guide** (below).
6. **Switch it live.** Back on the **Checklist**, press **Switch live**. Then **Publish**.

Each researched destination has a note under **Your notes** saying the same. Only you see notes.

**Without photos** its page still works: the header shows a route line from Sri Lanka, drawn in the brand colours. Add photos whenever you have them; the ChatGPT prompts are in `docs/image-prompts-chatgpt.md`. A destination outside Europe needs a landscape and a student cut-out for its own scene in the home hero.

## Marketing and SEO

Open **Marketing and SEO** (under Setup).

1. **Set your web address first** (Settings › Search engines). Tracking runs only there, never in previews, the demo or on your computer, so your own test visits don't count.
2. **Paste the IDs** of the tools you use. Leave the others empty:
   - Google Tag Manager (GTM-…), Google Analytics 4 (G-…) and Google Ads (AW-… and the lead conversion label);
   - Meta Pixel, TikTok Pixel, LinkedIn Insight Tag and Microsoft Clarity.

   The admin checks each one's format.
3. **Verify your site** with Google Search Console, Bing, Meta and Pinterest: paste only the code inside `content="…"`.
4. **Keep "Ask before tracking" on.** Visitors see a small banner (Allow or No, thanks) and can change their mind under "Cookie settings" in the footer. Check with an adviser before switching it off. The privacy notice lists each tool as soon as you set its ID.
5. **Save, then Publish.** Then test on your site with Google Tag Assistant and the Meta Pixel Helper.

The tools never receive names, phone numbers or emails. A lead counts only when a booking request is actually sent. Each destination's **Search** tab sets its title, description and page address (`/study-in-<name>/`).

## The privacy notice

The page linked from the footer, the booking form and the cookie banner. It describes what the site actually does, so it changes by itself: what the booking form asks for, where requests go (only the places you switched on), how long you keep them, and the tracking tools whose IDs you set.

1. **Settings › Privacy notice:** add the **email** people write to about their details (if empty, the booking form's email is used). Phone and postal address are optional.
2. **Months kept:** how long you keep a request after the last contact, unless the person becomes your client. 24 is a common choice; check it with an adviser.
3. **Last updated:** change it whenever you change how you use people's details.
4. **Anything to add:** shown under "Also", for example who else helps you with applications.
5. **Open it** to read the page, then **Save** and **Publish**.

Ask an adviser to read it once, with Sri Lanka's Personal Data Protection Act in mind. The page makes no promises the site doesn't keep.

## Photos for destination pages

Each destination page has two optional photo places, in the home page's style. Each needs a daytime photo and its evening twin:
- **Student guide background:** a still life with no people.
- **For parents:** a family planning together. The admin asks you to measure the people.

Prompts for ChatGPT: `docs/image-prompts-destination-sections.md`. Add them on the destination's Photos tab, or many at once on Photos with files named `life-jp-light.png`, `family-jp-dark.png` and so on.

## The Destinations menu photo

When the Destinations menu points at a destination, it shows that destination's own photo: a student from there at its best-known landmark, by day in light mode and at night in dark mode. Every destination has one. To replace one, use **Destinations menu photo** on its Photos tab, or drop files named `menu-jp.png` (day) and `menu-jp-night.png` (night) on Photos. Portrait 2:3, 1024 × 1536 px; prompts in `docs/image-prompts-menu.md`. Without them the menu shows the lead campus photo.

## The student guide on each page

Every destination page has a student guide (v1.21), researched for all 31 destinations. Edit it on the destination's **Student guide** tab:

- **Topics for students:** eight short topics after the route, from *Applying on time* to *Everyday life*. *Applying on time* gives deadlines, entrance tests and the letter the visa needs, never where or through which portal students apply (the checks stop names such as UCAS and words such as "apply directly"). Leave a box empty to leave that topic out. Under each box it says which official pages show beside it.
- **For parents and guardians:** whether the university is genuine, students under 18, the emergency number, the city and time zone for "When can we call?" (the page works out the time difference, summer time included), and paying fees.
- **Questions:** up to eight. Write a link as `[text](https://address)`.

Keep to typical patterns and point to official pages. *Work while you study* and *After you graduate* need an official page of their kind under **Official sources** (*Work rules*, *After graduation*, or *Work and after-study rules*), because those rules change often; the checks stop a publish without one. Never name fees or promise a visa, a job or a scholarship.

**Before the site goes public,** read each guide against the official pages it links to and press **Checked today**. Each guide starts as *To check*, on its checklist and under **To check** on Destinations. Recheck the work rules at least once a year.

## Switching destinations on and off

![Destinations and their switches](admin-guide/destinations.jpg)

Each destination has a **Live** switch and one switch for each place it can appear:

| Switch | What it controls |
|---|---|
| **Home hero** | Its own scene at the top of the home page. |
| **Menu** | The Destinations menu, the phone menu and the footer. |
| **Compare** | A stop on the Compare route. |
| **Tools** | The destination choice in the planning tools. |
| **Booking form** | The destination choice in the consultation form. |
| **Page** | Its own destination page. |

- **Drafts straight away.** Switches on this screen save as a draft as soon as you click them.
- **What the switches mean.** Open **What each switch does** above the list for the same table with icons.
- **Ready or not.** Under each name it says **Ready to go live**, or how many things are left. Switching on one that isn't ready explains what is missing first, and offers its checklist.
- **Switches that can't be on yet.** A switch that cannot be turned on says why underneath, for example "Needs its page" or "Needs a currency code".
- **Live off means Paused.** The destination is hidden everywhere and all its content is kept. Anyone who follows an old link sees a polite note and the destinations you cover today.
- **Order.** Use the arrows, or drag a row. The order is the same everywhere: hero, menu, Compare, tools and booking form. Clear the filters first: the order can't change while some destinations are hidden from the list.

On a phone each destination becomes a card with its switches in a list.

![Destinations on a phone, dark mode](admin-guide/phone-destinations.jpg)

## Europe and European countries

- **The Europe scene stays as it is.** Its hero photos are locked and can't be replaced from the admin.
- **European countries sit under Europe.** For example Ireland or Germany: switch **Part of Europe** on when you add one. They:
  - appear under Europe in the menu and on the Europe page;
  - follow Europe in every list;
  - link back to Europe from their own page;
  - never get a hero scene of their own; they are shown through the Europe scene.
- **Every other destination gets its own hero scene** once its landscape and student cut-out are in, with its own **Home hero** switch.
- **The hero shows up to 16 scenes.** Today it shows 13: every destination outside Europe (your decision in December 2026).

## Adding a destination

![Adding a destination](admin-guide/add-destination.jpg)

**Destinations › Add a destination** walks you through five steps:

1. **Name and region:** the name, its web address name (for example `ie`), and whether it is part of Europe.
2. **Typical facts:** course lengths and intakes, from a source you have checked.
3. **Page text:** the menu question, introduction, cities, currency, visa text and the official source.
4. **Photos:** which photos it can have. They are optional, and you add them after creating it.
5. **Check and create:** what is still needed before it can go live.

It is created as a **draft** and opens on its checklist. Visitors see nothing until you switch it **Live** and publish.

**Distance and weather.** The top of each destination's page shows the distance from Colombo to one of its cities, and the weather at both ends. Set that city, with its latitude and longitude, on its **Page text** tab (**City for distance and weather**). After changing the city, ask Claude Code to fetch its typical weather again: its checklist reminds you until it is done. Once the site is online, the weather shown is the weather now, checked every 30 minutes.

## Inquiries: the booking form's requests

![The Inquiries inbox](admin-guide/inquiries.jpg)

When a visitor presses **Request my consultation**, the request arrives in **Inquiries**, marked **New**, and goes on to the places you chose.

**Switch it on (once)**

1. Open **Inquiries › Booking form** and switch on **Collect inquiries here**. Save, then publish.
2. Online, the host needs one extra step first: `docs/hosting-setup.md`, step 3b. The Inquiries screen says so until it is done.
3. Until collection is on, the form gives the visitor a summary and says plainly that nothing was sent. If sending ever fails, the form uses the WhatsApp number or email address on the same tab, if you added one.

**Working through them**

- **Inbox:** newest first, with the counts of new requests and of this week's. The filters show each stage; the search finds a name, phone number or destination. New requests appear by themselves, so there's no need to reload.
- **Open one** to **Call**, **WhatsApp** or **Email** the person (one press each), copy the request as text, and write notes only you see.
- **Where it's up to:** move it along: **New › Contacted › Consultation booked › Applying › Closed**.
- **Download as a spreadsheet** saves every request as a CSV file for Excel or Google Sheets.
- **Delete** removes a person's details for good, for example when they ask you to. It does not remove a copy already sent to your email or CRM.

**Sending them on: Where they go**

![Where inquiries go](admin-guide/inquiries-where.jpg)

Each place has a card. Open **How to set it up**: it lists the few steps in that service, usually copying one key or address. Paste it, switch the place on, press **Save connections**, then **Send a test lead**. A test person called "Test Lead edventure" should appear there; delete it afterwards.

| Place | What you get | What you paste |
|---|---|---|
| **Email** | An email for each request | A Resend API key (free plan) and your address |
| **Google Sheets** | A new row for each request | The address of a small script (copy it from the card) |
| **HubSpot** | A contact marked as a lead, with the request as a note | A private app's access token |
| **Zoho CRM** | A lead, through Zoho Flow | A Zoho Flow webhook address |
| **Salesforce** | A lead, through Web-to-Lead | Your Organization ID |
| **Pipedrive** | A person and a lead, with a note | Your personal API token |
| **Bitrix24** | A lead | An inbound webhook address |
| **Any other tool** | Zapier, Make or n8n connect it to thousands of CRMs and apps | A webhook address |

Switch on as many as you like. Each request then shows where it was sent and whether it worked; **Send it again** retries one place. Keys and tokens are kept encrypted on the host and never shown again (only their last four characters). These settings take effect at once: they are not part of publishing.

On your computer, the Inquiries screen shows requests sent from that computer's preview of the site, and keeps them in the project's `data/` folder, which is never published. Real visitors' requests arrive in the online admin. In the demo, a request sent from Preview arrives in the demo's inbox, and each place shows what it would send, without sending anything.

## Adding many photos at once

![The Photos screen](admin-guide/photos.jpg)

1. **Name the files after their slots.** The name is under each slot on the **Photos** screen, for example `lf-us-1.png` (campus life 1 for the United States) or `dest-de-light.png` (Germany's daytime At a glance photo). The names the ChatGPT prompts write above each photo are the same.
2. **Drop them all** on **Drop photos here**, or press **Choose photos** and select them all.
3. **Measure the people.** For each photo with people, the measuring window opens and says which photo it is, for example *3 of 12 · lf-us-1*. Drag the lines if they need it, then press **Use this measurement**.
4. **Each destination is saved as a draft** as soon as its photos are in. The campus photos get a starting description: check it on the destination's **Photos** tab.
5. **Photos with other names** wait under **Waiting for a slot**. Choose each one's slot and press **Add**.

**Where each photo goes.** Each slot says where it shows, for example *Campus life (large) and the menu*. Press **See where they go** on a destination's row to see a small copy of its page, its home hero scene and its menu card with its photos in place; point at a slot and its place lights up. A destination's own **Photos** and **Hero scene** tabs show the same, with a small map beside every slot. Places still without a photo show the route lines the website shows instead.

**Good to know**

- **One photo:** drop it straight onto its slot, or press **Add** under the slot.
- **Replacing:** a photo dropped on a filled slot asks first. Hero images (landscape and cut-out) are replaced only on the destination's **Hero scene** tab, where you type its name to confirm.
- **Too small:** a photo too small for its slot is refused, with the size it needs.
- **What's left:** **Missing photos** shows only the destinations still waiting for photos.

## Photos and people size

![A hero scene with its preview](admin-guide/hero-scene.jpg)

The prompt that makes a new destination's whole photo set is in `docs/image-prompts.md` §6c. Upload photos on the destination's **Hero scene** and **Photos** tabs.

- **The admin checks every photo** for size and shape. It keeps your JPEG files exactly as supplied and makes the smaller copies itself.
- **Measuring people.** When a photo has people in it, a measuring window opens. Drag the two lines to the top of the hair and the chin of the person whose head looks largest. This keeps people on the site no larger than in the home hero, as you decided in v1.6.
- **Hero cut-outs** need a transparent background and the 3:2 shape.
- **Replacing a destination's existing hero photos** asks you to type its name first. The old photos stay in the version history.
- **Section background photos** on the home page are not replaceable in the admin yet. Ask Claude Code to install them.

## Checks that keep the site honest

Some problems block publishing until they are fixed. Each one links to its field.

- **The brand name.** "edventure" is always lowercase. The legal name belongs only in the footer.
- **No promises.** No unverified claims about admissions, scholarships, partners, results or fees: "guaranteed visa", "100%", "the best", "success rate" and the like. Advice such as "ask whether places are guaranteed" is fine.
- **Images.** Nothing may say or suggest an image is AI-generated.
- **Official links.** Visa and study permit links must go to an official government or EU website on the list in **Settings › Official domains**. Add a domain there only after checking it.
- **Stories.** Real stories need the date the student agreed to share them. Sample stories stay labelled and can't be edited to look real.

Other things are only "worth a look" and don't block publishing. For example: a source not checked for a year, or sample stories still showing.

**Drafts don't block publishing.** What a draft or paused destination still needs is listed as "before it goes live". It blocks publishing only once you switch that destination live.

## Previewing and publishing

![Publish and history](admin-guide/publish.jpg)

1. **Preview.** Open **Preview** to see the site with your drafts at laptop, tablet or phone size, in light or dark mode.
2. **Publish.** On **Publish and history**, read the list of changes, edit the one-line summary if you like, and press **Publish**. Publish only works when nothing blocks it.
3. **History.** Every published version is listed. **Put this version back** makes a draft with that version's content; publish it to make it live.
4. **Throw away unpublished drafts** returns everything to the last published version.

Online, publishing updates the live site. On your computer, publishing saves a version in your copy of the project.

## Before the site goes public

The Overview lists these:

1. **Connect the booking form** (Inquiries › Booking form). Until then it tells visitors nothing was sent.
2. **Switch the sample stories off** (Student stories), or add real ones.
3. **Set the web address** (Settings), once hosting is chosen.
4. **Add the privacy notice's email** (Settings › Privacy notice).
5. **Check every official source** in the last year, and every **student guide**.
6. **Fix anything that blocks publishing.**

## Business details (decision 51)

**Setup › Business details** holds your phone numbers (up to two), email, address (with an optional map link), opening hours and holidays.

- Each shows on the website only once you fill it in: in **Book a consultation** (phones, email, address) and in the footer's **Contact** column (also the hours, the next holidays three weeks ahead, and your social pages from **Marketing and SEO**).
- **Use Monday's hours for Tuesday to Friday** copies a weekday's hours in one press. Leave both times empty on a day you are closed.
- **Google Business Profile** (on the admin online, after the host's step 3c): connect your Google account once, choose your location, then press **Send to Google** after you publish. **Bring in from Google** fills the screen from your profile; check it, then save.

