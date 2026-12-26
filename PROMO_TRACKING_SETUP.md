# Promo campaign tracking setup

The site counts three things for the promo codes in `script.js` (`PROMO_CODES`):

- **visits** — one count for each browser tab session on the home page
- **codeApplies** — when a visitor enters a valid promo code in the inquiry form.
  Both **EVERGLADE100** ($100 off, or the old code EVERGLADE25) and **FRIENDDISCOUNT50** (50% off) add to
  this same total. Each browser tab session counts one code apply.
- **inquiries** — when an inquiry is sent to Formspree (with or without the code)

The numbers are stored as one small document in your existing Firebase project
`everglade-client-portal`:

```
promoStats/everglade25
  visits:      number
  codeApplies: number
  inquiries:   number
  updatedAt:   timestamp
```

No names, emails or personal data go into these counters. Each event is sent
once per browser tab session.

---

## Step 1 — Publish the Firestore rule (needed before counting starts)

Firestore blocks the counters until you allow visitors to add to them. Only
you can read the totals.

1. Open the Firebase Console: <https://console.firebase.google.com/>.
2. Open the project **everglade-client-portal**.
3. In the left menu, open **Build** and then **Firestore Database**.
4. Open the **Rules** tab.
5. Do not delete your current rules. Add the block below just before the
   closing brace of `match /databases/{database}/documents {`.
   The helper functions also go inside that match block.

```
    // Promo campaign counters for the website (visits, code applications,
    // inquiries). Visitors can add 1 to one counter per write and cannot
    // read the totals. Only the owner can read them.
    function promoFieldsOk() {
      let data = request.resource.data;
      return data.keys().hasOnly(["visits", "codeApplies", "inquiries", "updatedAt"])
        && data.updatedAt == request.time
        && data.get("visits", 0) is int
        && data.get("codeApplies", 0) is int
        && data.get("inquiries", 0) is int
        && data.get("visits", 0) >= 0
        && data.get("codeApplies", 0) >= 0
        && data.get("inquiries", 0) >= 0;
    }

    function promoOneStep(beforeVisits, beforeCode, beforeInquiries) {
      let data = request.resource.data;
      return data.get("visits", 0) >= beforeVisits
        && data.get("visits", 0) <= beforeVisits + 1
        && data.get("codeApplies", 0) >= beforeCode
        && data.get("codeApplies", 0) <= beforeCode + 1
        && data.get("inquiries", 0) >= beforeInquiries
        && data.get("inquiries", 0) <= beforeInquiries + 1
        && (data.get("visits", 0) + data.get("codeApplies", 0) + data.get("inquiries", 0))
            == beforeVisits + beforeCode + beforeInquiries + 1;
    }

    match /promoStats/{campaignId} {
      allow read: if isOwner();
      allow create: if campaignId == "everglade25"
        && promoFieldsOk()
        && promoOneStep(0, 0, 0);
      allow update: if campaignId == "everglade25"
        && promoFieldsOk()
        && promoOneStep(
            resource.data.get("visits", 0),
            resource.data.get("codeApplies", 0),
            resource.data.get("inquiries", 0)
        );
      allow delete: if false;
    }
```

6. Check that your rules already have the owner helper
   `function isOwner()` (the Project Tracker rules use it). It must check
   `julian.kepner@icloud.com`.
7. Click **Publish**. Wait about one minute.

The complete rules file also lives in the `project-tracker` repo
(`firestore.rules`). Use it only if it matches all of your current rules.

### What the rule allows

- Anyone with the site link can add **exactly 1** to one counter per request.
- No one can lower a counter, set it to another number, delete the document
  or read the totals without signing in as the owner.
- All other collections keep their current rules.

---

## Step 2 — Open your stats page

Open this private page on the live site:

<https://juk3p.github.io/evergladewebstudio.io/promo-stats.html>

Sign in with the owner account (`julian.kepner@icloud.com`) and the same
password you use for the Project Tracker and Control Center. You will see:

- **Site visits**
- **Code applies**
- **Inquiries sent**
- **Last update** time and a **Refresh** button

The page is not linked from the public site, is marked `noindex`, and only
your account can read the numbers.

If the page says "Firestore blocked the read", the rule from Step 1 is not
published yet (or has a typo). Publish it again and click **Refresh**.

---

## Notes

- Counting starts only after the rule is published. Visits before that time
  are not saved.
- The home page sends the count; other pages (case studies, examples) do not.
- To stop counting or start a new campaign, change `PROMO_TRACKING` near the
  top of `script.js` (the `campaignId` must match the rule and the campaign
  id on the stats page).
- The totals are simple counters. Two visitors at the exact same moment are
  both counted. A "visit" is one browser tab session, not a unique person.
