---
titulo: Track your expenses automatically with your bank's notifications
descripcion: How to make your expenses add themselves on Android and iPhone without giving your bank passwords to anyone.
categoria: Automatic tracking
fecha: 2026-11-26
es: apuntar-gastos-automaticamente
respuesta: You can track your expenses automatically without connecting any app to your bank. On Android, PalomApp reads, on your phone, the notifications from the bank apps you choose and turns each payment into a transaction. On iPhone it's done with the Shortcuts app: Apple Pay payments on iOS 26 and, from iOS 27, your bank's notifications too. The notification text never leaves your phone; only the transaction is saved.
---

The big problem with keeping accounts is consistency: you log things one week and forget the next. That's why the best way to track your spending is not to have to. There are two ways to get there.

## Option 1: connect an app to your bank

Some apps ask for access to your bank (through an aggregation service) and download your transactions. It works, but it has tolls: you give an outside company access, the connection expires and has to be renewed, and not every bank works equally well.

## Option 2: use the notifications your bank already sends

Every time you pay by card, your bank sends a notification to your phone with the amount and the merchant. That information is already on your phone. If an app reads it **on the phone itself**, it can log the expense without connecting to your bank. That's what PalomApp does.

## On Android

1. In PalomApp, go to You → Notifications.
2. Give permission to read notifications (Android asks once).
3. Choose your banks: only notifications from those apps are read.

From then on, every payment or income your bank notifies you about shows up in Transactions already logged, with an "Undo" button in case something doesn't add up. PalomApp never reads messages, WhatsApp or verification codes.

## On iPhone

Apple doesn't let an app read another app's notifications, so you use Apple's **Shortcuts** app:

- **Apple Pay (iOS 26 or later):** a Shortcuts automation sends PalomApp each payment you make with Apple Pay.
- **Bank notifications (iOS 27):** iOS 27 lets an automation fire from a specific app's notification, such as your bank's.

The app itself guides you step by step and has a "Check now" button to see whether it's set up correctly.

## Is it safe?

PalomApp doesn't connect to your bank or ask for its passwords. The notification text is read and discarded on your phone; only the amount, merchant, date and account reach your account. You can switch it off whenever you like. More detail on the [Security](/seguridad/) page.

Anything that doesn't come in a notification (a cash payment, for example) you log in three seconds with the app's keypad, or from a photo of the receipt.
