# Production Checklist — Web Starter (Razorpay)

Estimated time: 30 minutes.

---

## Step 1: GitHub Repository

1. Go to https://github.com/new — create a new repository named `your-app-name`
2. In your local terminal, run:

```bash
git init
git add .
git commit -m "Initial commit: web-starter template"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/your-app.git
git push -u origin main
```

---

## Step 2: Supabase (Database)

1. Go to https://supabase.com — create a new project
2. Wait for the project to provision (2-3 minutes)
3. In project settings → API:
   - Copy **Project URL** → add to `.env.local` as `NEXT_PUBLIC_SUPABASE_URL`
   - Copy **anon public key** → add to `.env.local` as `NEXT_PUBLIC_SUPABASE_ANON_KEY`
4. In project settings → Database:
   - Copy **Connection string** (URI) → add to `.env.local` as `DATABASE_URL`
   - Format: `postgres://postgres:[YOUR-PASSWORD]@db.[PROJECT-REF].supabase.co:5432/postgres`

---

## Step 3: Database Setup

```bash
npm install
npm run db:generate
npm run db:push
npm run db:seed
```

---

## Step 4: Razorpay (Payments)

1. Go to https://razorpay.com — sign up (works in India, no PAN needed for basic accounts)
2. Go to **Settings → API Keys** → Generate key pair
   - Copy **Key ID** → `.env.local` as `NEXT_PUBLIC_RAZORPAY_KEY_ID`
   - Copy **Key Secret** → `.env.local` as `RAZORPAY_KEY_SECRET`

3. **Create Subscription Plans:**
   - Go to **Subscriptions → Plans → Create Plan**
   - **Pro Plan**: ₹499/month → Copy **Plan ID** → `RAZORPAY_PRO_PLAN_ID`
   - **Team Plan**: ₹1,499/month → Copy **Plan ID** → `RAZORPAY_TEAM_PLAN_ID`
   - Plan IDs look like `plan_xxxxxxxxxxxxx`

4. **Webhooks (after deploy):**
   - Go to **Settings → Webhooks → Add Webhook**
   - **URL**: `https://your-app.vercel.app/api/webhooks/razorpay`
   - **Events**: Select:
     - `subscription.activated`
     - `subscription.charged`
     - `subscription.cancelled`
     - `subscription.completed`
     - `payment.failed`
   - Copy **Secret** → add to Vercel as `RAZORPAY_WEBHOOK_SECRET`

---

## Step 5: Resend (Email)

1. Go to https://resend.com — create account
2. **API Keys** → Copy your API key
3. Add to `.env.local`:
   ```
   RESEND_API_KEY=re_xxx
   EMAIL_FROM=onboarding@yourdomain.com
   ```
4. Verify your domain in Resend (Settings → Domains) for production emails

---

## Step 6: Vercel (Hosting)

1. Go to https://vercel.com — import your GitHub repository
2. In project settings → Environment Variables — add ALL variables from `.env.local`
3. Deploy

---

## Step 7: Razorpay Webhooks

1. Go to Razorpay **Settings → Webhooks**
2. **Add endpoint:**
   - URL: `https://your-app.vercel.app/api/webhooks/razorpay`
   - Events: `subscription.activated`, `subscription.charged`, `subscription.cancelled`, `subscription.completed`, `payment.failed`
3. Copy **Secret** → add to Vercel as `RAZORPAY_WEBHOOK_SECRET`
4. Redeploy

---

## Step 8: Verify Everything Works

1. Visit your deployed URL
2. Sign up with a new account
3. Visit `/dashboard` — should work
4. Go to Pricing → click "Subscribe" on Pro plan
5. Razorpay Checkout popup opens — use test card: `4111 1111 1111 1111`, any future expiry, any CVV
6. After payment, verify:
   - User plan updated to "pro" in database
   - Welcome email received
   - Dashboard shows "pro" plan
7. Go to Settings → Cancel Subscription → verify plan reverts to "free"

---

## Step 9: Go Live (When Ready)

1. Complete Razorpay account verification (KYC)
2. Update `NEXT_PUBLIC_APP_URL` to your production domain
3. Redeploy

---

## Troubleshooting

| Issue | Solution |
|-------|----------|
| "Invalid login credentials" | Check Supabase Auth settings → Providers → Email is enabled |
| "Plan not configured" | Set `RAZORPAY_PRO_PLAN_ID` and `RAZORPAY_TEAM_PLAN_ID` in env vars |
| "Razorpay not loaded" | Check internet connection, ad-blockers may block checkout.razorpay.com |
| "Webhook signature verification failed" | Ensure `RAZORPAY_WEBHOOK_SECRET` matches the secret in Razorpay dashboard |
| "User not found" after signup | Check `/api/auth/signup` is creating user in database |
| Build failed | Check all env vars are set in Vercel |
| Email not sending | Verify domain in Resend, check API key is correct |

---

## Quick Commands Reference

```bash
npm run dev          # Local development
npm run db:generate  # Generate Drizzle types
npm run db:push     # Push schema to DB
npm run db:seed     # Seed demo data
npm run db:studio   # Open DB GUI
```
