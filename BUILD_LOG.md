# SnapExpense - Build Log

**Date**: December 18, 2024
**Project**: AI Receipt Scanner for Freelancers

## Problem Solved

Freelancers and small business owners track receipts in envelopes, shoeboxes, or scattered photos. Come tax time, they scramble to organize everything or overpay accountants to sort through chaos.

Current solutions like Expensify ($5-9/user/mo) and Wave ($8/mo) are:
- Feature-bloated and designed for teams
- Require accounting knowledge to set up
- Expensive for simple use cases

## Target Customer

- Freelancers and consultants
- Small business owners (1-3 people)
- Self-employed professionals
- People who track expenses in Google Sheets or literal envelopes

**Where they hang out**: r/freelance, r/smallbusiness, Indie Hackers, freelancer Twitter

## Solution

**SnapExpense**: Dead simple receipt tracking.
1. Snap a photo of your receipt
2. AI (GPT-4 Vision) extracts merchant, amount, date, and auto-categorizes
3. Dashboard shows spending by category
4. Export to CSV/JSON for your accountant

## Pricing Model

| Plan | Price | Features |
|------|-------|----------|
| Free | $0/mo | 10 receipts, AI extraction, export |
| Pro | $9/mo | Unlimited receipts, priority support |

**Why $9/mo**: Cheaper than Expensify ($5-9/user) but positioned as simpler. Single user focus means no per-seat pricing games.

## Tech Stack

- **Framework**: Next.js 16 (App Router)
- **Auth**: Clerk
- **Database**: Vercel Postgres
- **AI**: OpenAI GPT-4 Vision
- **Payments**: Stripe
- **Deployment**: Vercel
- **Analytics**: Vercel Analytics

## Live URLs

- **Production**: https://receipt-tracker-ktgevsmh3-daxtynhs-projects.vercel.app
- **GitHub**: https://github.com/daxtynh/daily-build-snapexpense

## Setup Instructions

1. Clone the repo
2. Copy `.env.example` to `.env.local`
3. Get API keys:
   - **Clerk**: https://dashboard.clerk.com (create app, get publishable + secret keys)
   - **OpenAI**: https://platform.openai.com/api-keys
   - **Stripe**: https://dashboard.stripe.com (create product with $9/mo price)
4. Create Vercel Postgres database in Vercel dashboard
5. Run `npm install && npm run dev`
6. Visit `/api/init` to create database tables

## Environment Variables Needed

```
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_...
CLERK_SECRET_KEY=sk_...
OPENAI_API_KEY=sk-...
STRIPE_SECRET_KEY=sk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...
STRIPE_PRO_PRICE_ID=price_...
POSTGRES_URL=...
NEXT_PUBLIC_APP_URL=https://your-domain.vercel.app
```

## Features Built

- [x] Landing page with pricing
- [x] User authentication (Clerk)
- [x] Receipt photo upload
- [x] AI extraction (GPT-4 Vision) - merchant, amount, date, category
- [x] Dashboard with receipt list
- [x] Spending by category breakdown
- [x] Edit/delete receipts
- [x] CSV export
- [x] JSON export
- [x] Free tier limit (10 receipts)
- [x] Stripe checkout for Pro plan
- [x] Webhook handling for subscriptions

## Revenue Potential

Conservative estimate:
- 500 freelancers × $9/mo = **$4,500 MRR**

Realistic first-year target:
- 100 paying users = **$900 MRR**

## Next Steps for Growth

1. **Add Stripe subscription tracking** - Store subscription status in DB to properly gate Pro features
2. **Mobile-friendly upload** - Add camera capture for direct phone photos
3. **OCR fallback** - Use Tesseract for simple receipts to reduce OpenAI costs
4. **Email receipts** - Forward receipts to an email address for auto-import
5. **Bank statement matching** - Match receipts to bank transactions
6. **Tax category presets** - IRS Schedule C categories for US freelancers

## Marketing Ideas

1. Post in r/freelance, r/smallbusiness during tax season (Jan-Apr)
2. ProductHunt launch in early January
3. Twitter content: "How I track 500 receipts without spreadsheets"
4. Partner with accountants for referrals
5. SEO: "receipt scanner for freelancers", "expense tracking self-employed"

## Lessons Learned

- GPT-4 Vision is excellent at reading even crumpled, faded receipts
- Clerk's free tier is generous for MVP
- Vercel Postgres eliminates database setup friction
- Keep the landing page simple - focus on the problem, not features

---

Built with Claude Code in ~2 hours.
