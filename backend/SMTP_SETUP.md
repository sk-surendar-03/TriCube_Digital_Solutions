# TriCube Email Integration – SMTP & Inbound Setup

## Current Status

| Feature | Status |
|---------|--------|
| Customer acknowledgment email | ✅ Implemented — requires SMTP config |
| Admin notification on new enquiry | ✅ Implemented — requires SMTP config |
| Admin reply to customer | ✅ Implemented — requires SMTP config |
| Inbound webhook endpoint | ✅ Implemented at `POST /api/contact/inbound-webhook` |
| SMTP credentials | ⏳ Pending — add to `.env` |
| Inbound MX / routing setup | ⏳ Pending — provider-side DNS setup required |

---

## Step 1: SMTP Configuration

Add these variables to `backend/.env`:

```env
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=contact@tricubedigitalsolutions.com
SMTP_PASS=your-app-password
EMAIL_FROM=contact@tricubedigitalsolutions.com
EMAIL_TO=contact@tricubedigitalsolutions.com
EMAIL_REPLY_TO=contact@tricubedigitalsolutions.com
```

### Option A: Google Workspace / Gmail

1. Log in to Google Admin or the Gmail account for `contact@tricubedigitalsolutions.com`
2. Enable 2-Step Verification on the account
3. Go to **Security → App passwords** → create a new app password for "Mail"
4. Use the generated 16-character password as `SMTP_PASS`
5. `SMTP_HOST=smtp.gmail.com`, `SMTP_PORT=587`, `SMTP_SECURE=false`

### Option B: Zoho Mail (free custom domain)

1. Create / use `contact@tricubedigitalsolutions.com` mailbox in Zoho Mail
2. Enable SMTP in Zoho Mail settings
3. `SMTP_HOST=smtp.zoho.in`, `SMTP_PORT=587`, `SMTP_SECURE=false`

### Option C: Brevo (Sendinblue) — recommended for inbound

1. Sign up at brevo.com
2. Add and verify domain `tricubedigitalsolutions.com`
3. Go to **SMTP & API → SMTP** and get credentials
4. `SMTP_HOST=smtp-relay.brevo.com`, `SMTP_PORT=587`
5. Use Brevo SMTP login and password
6. Brevo also supports inbound email parsing (see Step 2B)

---

## Step 2: Inbound Email — Customer Replies

When an admin sends a reply to a customer, the customer can reply back. Those replies
must route to the backend webhook at `POST /api/contact/inbound-webhook`.

### Webhook URL

```
https://your-production-domain.com/api/contact/inbound-webhook?secret=INBOUND_WEBHOOK_SECRET
```

Set `INBOUND_WEBHOOK_SECRET` in `.env` to a strong random string (e.g. `openssl rand -hex 32`).

### Option A: Brevo Inbound Parsing

1. In Brevo dashboard → **Inbound parsing** → enable
2. Add an inbound domain: `mail.tricubedigitalsolutions.com` (or use your main domain)
3. Set the destination webhook URL (see above)
4. Add a DNS MX record pointing `mail.tricubedigitalsolutions.com` to Brevo's inbound servers:
   ```
   mail.tricubedigitalsolutions.com.  MX  10  inbound.brevo.com.
   ```
5. Set `EMAIL_REPLY_TO=contact@mail.tricubedigitalsolutions.com` in `.env`
6. Customer replies to that address → Brevo parses and POSTs to webhook

### Option B: Mailgun Inbound Routes

1. Sign up at mailgun.com and add domain `tricubedigitalsolutions.com`
2. Go to **Receiving → Routes** → create a route for `contact@tricubedigitalsolutions.com`
3. Action: **Forward** → webhook URL (see above)
4. Add Mailgun MX records to your DNS:
   ```
   tricubedigitalsolutions.com.  MX  10  mxa.mailgun.org.
   tricubedigitalsolutions.com.  MX  10  mxb.mailgun.org.
   ```

### Option C: Google Workspace (Gmail) with Pub/Sub — advanced

Requires Google Cloud project + Gmail API + Pub/Sub subscription. Not recommended
unless Google Workspace is already in use.

---

## Step 3: Testing After Configuration

1. Submit a contact form → check that the customer's email receives an acknowledgment
2. Check that `contact@tricubedigitalsolutions.com` receives the admin notification
3. In Admin → open the enquiry → send a reply → verify it arrives in the customer's inbox
4. Customer replies to that email → verify it appears in the Admin enquiry conversation

---

## Security Notes

- Never commit `.env` to Git — it is in `.gitignore`
- `INBOUND_WEBHOOK_SECRET` must match in both `.env` and the provider's webhook URL
- The inbound webhook uses `timingSafeEqual` to prevent timing attacks on the secret
- Duplicate inbound messages are rejected by unique `messageId` constraint in MariaDB
