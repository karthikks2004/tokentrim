# Unit economics

TokenTrim itself earns nothing. It is worth building only if the leads it finds turn into Meterline customers at a cost below what they bring in. Every number below is an **assumption**, marked as one, so it can be swapped for real data after launch.

## What it costs to run

| Item | Monthly cost | Note |
| --- | ---: | --- |
| Hosting (Vercel Hobby, then Pro) | $0 → $20 | The engine runs in the browser, so server load is tiny. |
| Database (Supabase free tier) | $0 | 500 MB is years of lead rows. |
| Email (Resend free tier) | $0 | 3,000 emails/month free. |
| Plain-English intake (Gemini 3.1 Flash-Lite) | ≤ $150 | Hard cap of $5/day in code. A typical call is ~1,500 input + 400 output tokens ≈ **$0.001**. |
| **Total** | **≈ $20–170** | Before any paid marketing. |

Cost per calculation is effectively $0 (it runs on the user's device). Cost per intake call is about a tenth of a cent.

## What a customer is worth (assumptions)

- A team that qualifies for the Meterline pitch saves **over $1,000/month**; assume the typical one has a **$5,000/month** bill left after their own changes.
- Meterline's committed capacity gives them 20% off. **Assume Meterline keeps a 5% margin** on the capacity it resells: 5% × $5,000 = **$250/month gross profit per customer**.
- **Assume 18 months** average lifetime → **≈ $4,500 lifetime gross profit (LTV)**.

## What a customer costs to get (assumptions)

Using the funnel targets in GTM.md:

| Step | Rate | Out of 10,000 visitors |
| --- | ---: | ---: |
| Run the calculator | 40% | 4,000 |
| Leave an email | 10% | 400 |
| Qualify (saving > $1,000/mo) | 15% | 60 |
| Book a call | 20% | 12 |
| Become a customer | 25% | 3 |

With organic channels only, the cost is mostly people's time. If the same 10,000 visitors were bought with ads at **$1.50 per visit** ($15,000), CAC would be **$5,000 per customer**, which is above the $4,500 LTV. So:

- **Paid ads do not work at these rates.** Growth has to come from organic channels and share links until the funnel is measured.
- **The lever that matters most is qualification rate**, not traffic. Targeting teams with bigger bills (higher-intent channels, model-pair pages for flagship models) moves CAC more than more visitors do.
- **Break-even at $1.50/visit** needs about 4 customers per 10,000 visitors instead of 3, for example a 20% qualification rate instead of 15%.

## What would change these numbers

The real Meterline margin and customer lifetime. Both are unknowns from outside the company and are the first thing to replace with real figures.
