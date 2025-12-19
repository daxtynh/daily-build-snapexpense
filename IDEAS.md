# Ideas for December 18, 2024

## Problem Research

### What are people paying for that's overpriced?
- **CMA Software for Real Estate**: Cloud CMA is $49-99/month per agent. ToolkitCMA is $16-20/month. Many agents still use Excel because tools are "overcomplicated"
- **Receipt/Expense Tracking**: Expensify $5-9/user/month, Zoho Expense $15-70/month, QuickBooks expensive and complex
- **Airbnb Management Software**: 20%+ of revenue goes to management fees

### What are people doing manually?
- Real estate agents: Manual Excel CMAs taking 20-30 mins each, envelope-based receipt tracking
- Small business owners: Tracking receipts in envelopes, manual data entry
- Freelancers: Juggling multiple productivity tools ($800+/year) that don't integrate

### What do specific communities complain about?
- **r/realtors, X/Twitter**: "Realtors are up in arms over how bad their tools are" - MLS tools outdated, manual comps
- **Small business owners on X**: "Tool fatigue" - paying for tools that don't work together
- **Course creators**: Broken funnels, manual student management, $3k+ to devs for 60% solutions

### What would I pay for?
- Simple receipt scanning that just works without complex accounting knowledge
- Quick expense categorization for tax time

## Candidates

### 1. SnapExpense - AI Receipt Scanner for Freelancers
- **The problem**: Freelancers and small business owners track receipts in envelopes or scattered photos, then scramble at tax time
- **The customer**: Freelancers, consultants, small business owners who aren't accountants. Found on r/freelance, r/smallbusiness, Indie Hackers
- **Current solutions**:
  - Expensify ($5-9/user/mo) - feature bloated, designed for teams
  - Wave ($8/mo) - limited, requires accounting knowledge
  - QuickBooks - expensive, steep learning curve
  - SparkReceipt - free tier limited, AI scanning costs credits
- **My angle**: Dead simple. Snap photo → AI extracts data → Categorizes → Export for taxes. No accounting degree needed.
- **Pricing**: $9/month - cheaper than competitors, unlimited scans
- **Revenue potential**: 1000 freelancers × $9 = $9k MRR realistic
- **Buildability**: Medium - needs AI/OCR, database, auth
- **Requires**: Database (receipts), Auth (user accounts), AI (GPT-4 Vision for OCR), Stripe

### 2. QuickCMA - Instant Real Estate Comparables
- **The problem**: Agents spend 20-30 mins per CMA in Excel, or pay $49+/month for Cloud CMA
- **The customer**: Independent real estate agents, small brokerages. Found on r/realtors, real estate Twitter
- **Current solutions**: Cloud CMA ($49-99/mo), ToolkitCMA ($16/mo), RPR (free but clunky)
- **My angle**: AI-powered instant CMA from address input. $19/month instead of $49.
- **Pricing**: $19/month or $5/report
- **Revenue potential**: 500 agents × $19 = $9.5k MRR
- **Buildability**: Hard - needs MLS data access (APIs expensive/restricted)
- **Requires**: Real estate data API (Zillow/Realtor - expensive), complex UI

### 3. TurnoverTrack - Airbnb Host Operations Dashboard
- **The problem**: Hosts pay 20%+ to management companies, manually coordinate cleaners
- **The customer**: Airbnb hosts with 2-10 properties. Found on r/airbnb_hosts, BiggerPockets
- **Current solutions**: Property management companies (20%+ revenue), scattered tools
- **My angle**: Simple dashboard: see bookings, auto-notify cleaners, track expenses
- **Pricing**: $29/month per property
- **Revenue potential**: 200 hosts × 3 properties × $29 = $17k MRR
- **Buildability**: Hard - needs Airbnb API integration (restricted)
- **Requires**: Airbnb API (waitlist/restricted), cleaning service integrations

### 4. InvoiceSnap - Receipt to Invoice Converter
- **The problem**: Service businesses photograph receipts for expenses but manually create invoices
- **The customer**: Contractors, consultants who bill clients and track expenses
- **Current solutions**: Separate invoice + expense apps
- **My angle**: Snap receipt → Categorize expense OR convert to invoice line item
- **Pricing**: $12/month
- **Revenue potential**: 800 users × $12 = $9.6k MRR
- **Buildability**: Medium
- **Requires**: Database, Auth, AI/OCR, PDF generation

## Decision

**Building**: SnapExpense - AI Receipt Scanner for Freelancers

**Target customer**: Freelancers and consultants who:
- Have a shoebox/envelope of receipts
- Don't want to learn QuickBooks
- Need organized expenses for tax time
- Would pay $9/month to not deal with receipt chaos

**Day 1 price**: $9/month (unlimited scans) or $4.99 one-time for export

**Why this one**:
1. **Clear pain**: Receipt tracking is universally hated, especially at tax time
2. **Specific audience**: Freelancers are easy to reach (r/freelance, Twitter, Indie Hackers)
3. **Buildable today**: GPT-4 Vision for OCR, Vercel Postgres for storage, Stripe for payments
4. **Undercut competitors**: Expensify/Wave are $8+/month with complexity - we're simpler AND cheaper
5. **No API gatekeeping**: Unlike real estate (MLS) or Airbnb (restricted API), this is self-contained
6. **Tax season timing**: Building now means ready for Q1 tax prep rush

**MVP Features**:
- Photo upload → AI extracts merchant, amount, date, category
- Dashboard showing all receipts by category/date
- Export to CSV/PDF for accountant
- $9/month unlimited OR $4.99 one-time export

**Not in MVP**:
- Bank connections
- Team features
- Mileage tracking
- Invoice generation
