# Ad Setup

Is project me ads ke liye scaffold already ready hai. Real ads tab dikhenge jab tum AdSense ki IDs add karoge.

## Current Ad Positions

- `Top banner`
  Header ke niche
- `Left rail`
  Desktop/laptop par left side
- `Right rail`
  Desktop/laptop par right side
- `Mobile inline`
  Mobile/tablet par `How It Works` ke baad aur `FAQ` se pehle

## Step 1: AdSense Account

Google AdSense me:

1. account login/create karo
2. apni website/domain add karo
3. site approval ka wait karo

## Step 2: Required IDs

Tumhe AdSense se ye values chahiye hongi:

- `client id`
  Example: `ca-pub-1234567890123456`
- `top banner slot id`
- `left rail slot id`
- `right rail slot id`
- `mobile inline slot id`

## Step 3: Local Env File

Project root me `.env.local` file banao aur ye values daalo:

```env
NEXT_PUBLIC_ADSENSE_CLIENT=ca-pub-1234567890123456
NEXT_PUBLIC_AD_SLOT_PRIMARY=1234567890
NEXT_PUBLIC_AD_SLOT_LEFT_RAIL=2345678901
NEXT_PUBLIC_AD_SLOT_RIGHT_RAIL=3456789012
NEXT_PUBLIC_AD_SLOT_MOBILE_INLINE=4567890123
```

## Step 4: Restart App

Env change ke baad dev server restart karo:

```bash
npm run dev
```

Ya agar `pnpm` use kar rahe ho:

```bash
pnpm dev
```

## Step 5: How Rendering Works

- AdSense script load hoti hai from [app/layout.tsx](/Users/MukeshSingh/Desktop/website-creation/app/layout.tsx:1)
- Ad placements page par wired hain in [app/page.tsx](/Users/MukeshSingh/Desktop/website-creation/app/page.tsx:1)
- Reusable ad renderer component hai [components/ad-slot.tsx](/Users/MukeshSingh/Desktop/website-creation/components/ad-slot.tsx:1)

## Important Notes

- Localhost par real ads hamesha show nahi hoti
- Approved live domain par ads zyada reliably render hoti hain
- New AdSense account ya new site par ads ko live hone me thoda time lag sakta hai
- Agar env IDs missing hongi, to placeholder box dikhega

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

Agar start simple rakhna ho to pehle sirf ye 2 use karo:

- `NEXT_PUBLIC_AD_SLOT_PRIMARY`
- `NEXT_PUBLIC_AD_SLOT_MOBILE_INLINE`

Uske baad desktop rails add kar dena.
