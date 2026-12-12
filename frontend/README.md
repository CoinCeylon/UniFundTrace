# UniFundTrace Frontend

The UniFundTrace frontend is a React 19, TypeScript, Vite, and Tailwind CSS
application for campaign discovery, cash donation collection, public tracking,
financial dashboards, and Cardano Preprod wallet interaction.

See the [top-level README](../README.md) for the complete architecture,
project setup, demo accounts, and submission instructions.

## Prerequisites

- Node.js 20 or newer
- npm
- The UniFundTrace Spring Boot backend running on port `8080`
- A Lace or Eternl Cardano wallet set to Preprod for live blockchain testing

## Install

```powershell
cd frontend
npm install
```

## Configure

Create `frontend/.env.local`:

```text
VITE_API_URL=http://localhost:8080/api
VITE_PUBLIC_URL=http://localhost:5173
```

For LAN/mobile testing, replace both localhost values with the development
machine's reachable IP address.

Restart Vite after changing environment variables.

## Run

```powershell
npm run dev
```

Open `http://localhost:5173`.

## Quality Checks

```powershell
npm run lint
npm run build
npm run preview
```

`npm run preview` serves the production build, usually at
`http://localhost:4173`.

## Routes

| Route | Purpose |
|---|---|
| `/` | Approved campaign discovery |
| `/login` | Login and role registration |
| `/collect` | Record a physical cash donation |
| `/track/:code` | Public donation tracking |
| `/dashboard` | Role dashboard |
| `/finance` | Treasury and finance operations |

## Cardano Testing

1. Install Lace or Eternl.
2. Switch the wallet to Cardano Preprod.
3. Fund it with testnet tADA from a Preprod faucet.
4. Use operations that anchor a hash.
5. Check the returned transaction hash on Cardanoscan Preprod.

Do not use mainnet, seed phrases, or real funds while running this prototype.
