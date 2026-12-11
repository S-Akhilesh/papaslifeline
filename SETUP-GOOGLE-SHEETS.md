# Connect the appointment form to Google Sheets

This takes about 5 minutes and is free. After it's done, every booking from the website
lands as a new row in your sheet, and you also get an email for each one.

## 1. Create the sheet
1. Open https://sheets.new (signed in with the Google account the clinic uses).
2. Name it something like **Papa's Lifeline – Appointments**.

You don't need to add any columns. The script creates the headers on the first booking.

## 2. Add the script
1. In the sheet, open **Extensions → Apps Script**.
2. Delete everything in the editor, then paste in the full contents of
   [`google-apps-script/Code.gs`](google-apps-script/Code.gs).
3. Optional: at the top, `NOTIFY_EMAIL` is set to `papaslifeline.in@gmail.com`.
   Change it to another address, or set it to `""` to turn booking emails off.
4. Click the **Save** icon (💾).

## 3. Deploy it as a web app
1. Click **Deploy → New deployment**.
2. Click the gear icon next to "Select type" and choose **Web app**.
3. Set these options:
   - **Execute as:** Me
   - **Who has access:** Anyone
4. Click **Deploy**, then **Authorize access**. Pick your account.
   Google will say the app "isn't verified". That's normal for your own script:
   click **Advanced → Go to (project name) → Allow**.
5. Copy the **Web app URL**. It looks like
   `https://script.google.com/macros/s/AKfy.../exec`

"Anyone" only means the website can send bookings in. Nobody can read your sheet through this link.

## 4. Paste the URL into the website
Open `index.html`, find this line:

```html
<form class="appt__form" id="apptForm" data-endpoint="" novalidate>
```

Put your URL between the quotes:

```html
<form class="appt__form" id="apptForm" data-endpoint="https://script.google.com/macros/s/AKfy.../exec" novalidate>
```

Save the file and upload the site.

## 5. Test it
Submit one booking on the website. Within a few seconds you should see:
- a new row in the **Appointments** tab of your sheet,
- an email (if `NOTIFY_EMAIL` is set).

## Using the sheet
- The **Status** column has a dropdown: New → Called → Confirmed → Completed / Cancelled.
- Times are in India time (IST).
- You can share the sheet with front-desk staff from the **Share** button.

## If you change the script later
Click **Deploy → Manage deployments → ✏️ Edit → Version: New version → Deploy**.
The URL stays the same, so the website doesn't need updating.

## How the form behaves
- **Request appointment** saves the booking to the sheet and shows a "Request received" message,
  with an option to also message on WhatsApp.
- **Send on WhatsApp** opens WhatsApp with the same details filled in, for people who prefer chatting.
- If saving ever fails (no internet, Google down), the visitor sees a message pointing them to
  WhatsApp or the phone number, and what they typed stays filled in.
- Until a URL is pasted in, **Request appointment** falls back to opening WhatsApp,
  so no booking is lost before setup.
