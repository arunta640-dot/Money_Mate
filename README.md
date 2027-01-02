# MoneyMate 3.2

A private, offline money manager for Android, built for people who earn in one currency and save or send money in another (for example BHD and INR).

## What it does
- **Accounts** in any currency. Swipe the top card to see each real balance, and all of them together in your main currency. Each account has its own page with history, and "Correct balance" when the real amount is different
- **Income, expenses and transfers.** Transfers between currencies keep the amount that really arrived and the fee, so you see your real rate
- **Lend and borrow:** type a name and an amount, and see who owes what. Part payments, payment in another currency, return dates, and "Not coming back". Loans never count as spending or income, and each currency has its own total
- **Repeating items** every week, month, 3 months, 6 months or year, with pause and start again
- **Coming up:** what is due in the next 30 days and what you'll have after it
- **Budgets** with a clear state (OK, Almost full, Over) and how much you can spend a day
- **Goals** with the monthly amount needed to get there
- **Insights** by month or year: where money went, change from the month before, in and out, balance over time, and every transfer with the best rate marked
- **Your own categories**, one-tap filling for things you type often, and undo after every delete
- **Send money home:** a transfer can go to someone else, with the name, what arrived, the rate and the fee. It counts as Family spending
- **Reports:** a PDF for a month, a year or everything, made on the phone, or a spreadsheet (CSV)
- **Privacy:** PIN lock (with a wait after 5 wrong tries), fingerprint or phone lock code, hide amounts, block screenshots
- **Your data:** backup, restore (also on first start) and spreadsheet export
- Light, dark or automatic. No internet permission.

## Moving from an older version
Data from versions 1 and 2 is read automatically when this version is installed over the old one. If Android says the app can't be installed over the old one, make a backup in the old app first (Settings > Your data > Back up), then uninstall, install this one and choose "I have a backup file".

## Project layout
```
app/src/main/assets/
  index.html          page shell and bottom bar
  css/styles.css      colours, sizes and parts
  js/core.js          data, money and currency maths, repeating items, export (no screens)
  js/charts.js        small charts
  js/report.js        the PDF report (report-font.js is its font)
  js/app.js           screens, forms, PIN, first start
app/src/main/java/com/moneymate/app/MainActivity.kt
                      Android side: save and open files, back button, screen edges, light or dark, screen protection
```

## Build the APK with GitHub Actions
1. Push to `main`, or open **Actions > Build MoneyMate APK > Run workflow**.
2. When it finishes, open the run and download **MoneyMate-apk**.

### The permanent key (do this once)
Android only installs an update over the old app when both have the same key. Without your own key, GitHub makes a new one for every build, so each update would need an uninstall, and **uninstalling deletes your records**.
1. Keep the key file somewhere safe. Never put it in this repository.
2. On GitHub open **Settings > Secrets and variables > Actions > New repository secret**.
3. Name: `MONEYMATE_KEY`. Value: the key file as base64 text.

## Good to know
- All records are in the app's own storage on the phone. Uninstalling or clearing app data erases them, so back up often. The app reminds you after 30 days.
- You set the exchange rates yourself. They are never fetched.
- Entries dated after today are shown as "Upcoming" and count only from their day.
- The PIN hides the app from other people. It doesn't encrypt the stored data.
- Fingerprint unlock uses Android's own box (Android 9 or newer). The app only hears yes or no. Anyone who knows the phone's lock code can also open MoneyMate while it is on.
