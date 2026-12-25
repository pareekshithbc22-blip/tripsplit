# TripSplit

An offline Android app for tracking group trip money. No account, no ads, no internet permission: every trip stays on the phone.

## Two ways to handle trip money

**One person pays.** Everyone gives money to one person before the trip. That person notes each expense, and the app shows what was collected, what is spent and what is left after every payment.

**Everyone pays.** People pay as things come up: breakfast, fuel, tickets, a room. The app splits each expense between the people who shared it. Tick each person who has paid the money back, and everyone’s cost updates to what is really out of their pocket.

## Features

- One-tap expenses such as Breakfast, Fuel, Tickets and Room, with place, date and time
- Budget per person or for the whole group, with a colour-coded progress bar
- Several trips, with archive and delete
- WhatsApp summary, PDF copy, and a trip code friends can import
- Works fully offline and keeps data after the phone restarts

## Built with

React Native 0.88, Expo SDK 58, TypeScript, AsyncStorage

## Run it

Needs [Node.js](https://nodejs.org) 22.13 or newer.

```bash
npm install
npm run web
```

In Windows PowerShell, use `npm.cmd` if `npm` is blocked.

## Install on Android

Download **TripSplit.apk** from the [latest release](https://github.com/pareekshithbc22-blip/tripsplit/releases/latest) and open it on your phone. Android asks you to allow installs from outside the Play Store. Installing a newer version over an older one keeps your trips.

## Build the APK

Every push to `main` builds and signs an APK on GitHub Actions and publishes it under Releases. See `.github/workflows/build-apk.yml`. It needs two repository secrets, `KEYSTORE_BASE64` and `KEYSTORE_PASSWORD`, for a PKCS12 key with the alias `tripsplit`.

## Permissions

The Android app asks for vibration only. Internet, storage and overlay permissions are blocked in `app.json`.

## Folder structure

```
TripSplit/
├── app.json                 App name, icon, Android package ID
├── eas.json                 APK and Play Store build settings
├── assets/images/           Icon, adaptive icon, splash, favicon
├── src/
│   ├── app/
│   │   ├── _layout.tsx      Loads saved trips, storage errors
│   │   └── index.tsx        The dashboard
│   ├── components/
│   │   ├── ModeTabs         The two tabs
│   │   ├── BudgetStone      Money left at a glance
│   │   ├── ExpenseForm      Add or edit an expense
│   │   ├── PayBackSection   Who paid back, per expense (Everyone pays)
│   │   ├── PeopleSection    Each person’s cost (Everyone pays)
│   │   ├── HistorySection   All expenses, by day and time
│   │   ├── ShareSection     WhatsApp summary, PDF and trip code
│   │   ├── TripForm         New trip and edit trip
│   │   ├── TripsScreen      Switch, archive, delete trips
│   │   ├── ImportScreen     Import a trip code
│   │   └── …                Buttons, chips, fields, sheets
│   ├── context/             Trip data store
│   ├── lib/                 Splitting, money, codes, storage, explanations
│   ├── theme.ts             All colours and spacing
│   └── types.ts
└── tests/logic.test.ts
```

## Checks

```bash
npm test
npm run typecheck
```
