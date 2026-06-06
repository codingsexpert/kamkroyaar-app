# Ad Setup

The project already includes AdSense-ready placement components. Real ads render only after the AdSense client ID and ad unit slot IDs are configured.

## Current Ad Positions

- `Top banner`
  Below the header
- `Left rail`
  Left side on desktop and laptop layouts
- `Right rail`
  Right side on desktop and laptop layouts
- `Mobile inline`
  Between the content sections on mobile and tablet layouts

## Step 1: AdSense Account

In Google AdSense:

1. Sign in or create an account.
2. Add the production domain.
3. Wait for site approval.

## Step 2: Required IDs

You need these values from AdSense:

- `client id`
  Example: `ca-pub-1234567890123456`
- `top banner slot id`
- `left rail slot id`
- `right rail slot id`
- `mobile inline slot id`

## Step 3: Local Env File

Add these values to `.env.local` in the project root:

```env
NEXT_PUBLIC_ADSENSE_CLIENT=ca-pub-1234567890123456
NEXT_PUBLIC_AD_SLOT_PRIMARY=1234567890
NEXT_PUBLIC_AD_SLOT_LEFT_RAIL=2345678901
NEXT_PUBLIC_AD_SLOT_RIGHT_RAIL=3456789012
NEXT_PUBLIC_AD_SLOT_MOBILE_INLINE=4567890123
```

## Step 4: Restart App

Restart the app after changing environment variables:

```bash
npm run dev
```

Or, if using `pnpm`:

```bash
pnpm dev
```

## Step 5: How Rendering Works

- The AdSense script loads from [app/layout.tsx](/Users/MukeshSingh/Desktop/website-creation/app/layout.tsx:1)
- Page placements are wired in [app/page.tsx](/Users/MukeshSingh/Desktop/website-creation/app/page.tsx:1)
- The reusable ad renderer lives in [components/ad-slot.tsx](/Users/MukeshSingh/Desktop/website-creation/components/ad-slot.tsx:1)

## Important Notes

- Real ads may not always show on localhost.
- Ads render more reliably on an approved production domain.
- New AdSense sites can take time before ads start serving.
- If slot IDs are missing, ad placements stay hidden to keep the UI clean.

## Which ID Goes Where

- `NEXT_PUBLIC_AD_SLOT_PRIMARY`
  Top ad banner
- `NEXT_PUBLIC_AD_SLOT_LEFT_RAIL`
  Desktop left side ad
- `NEXT_PUBLIC_AD_SLOT_RIGHT_RAIL`
  Desktop right side ad
- `NEXT_PUBLIC_AD_SLOT_MOBILE_INLINE`
  Mobile/tablet inline ad

## Recommended Start

For a simple launch, start with these two placements:

- `NEXT_PUBLIC_AD_SLOT_PRIMARY`
- `NEXT_PUBLIC_AD_SLOT_MOBILE_INLINE`

Add desktop rail ads after the primary placements are working.
