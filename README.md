# YK Eggs Receipt PWA

A lightweight, mobile-friendly receipt generator designed for GitHub Pages.

## Features
- Create receipts with multiple line items, quantity and unit price
- Automatic subtotal, discount, total and balance calculations
- Cash, Mobile Money, bank transfer and credit payment types
- Save, search, print and delete receipt history
- Share receipts as PDF attachments through the iPhone/Android share sheet (including WhatsApp where supported)
- Fallback downloads the PDF and opens WhatsApp with receipt details ready to send
- Print dialog can be used to print a paper copy
- Offline app shell after the first successful load
- Local device storage; no server, PHP, Node.js or database required

## Publish on GitHub Pages
1. Extract this ZIP.
2. Open your `yk-eggs` GitHub repository.
3. Upload the contents of this folder (not the ZIP itself) into the repository root.
4. Commit the changes.
5. In **Settings → Pages**, choose **Deploy from a branch**, select `main` and `/ (root)`, then Save.
6. Open your GitHub Pages URL over HTTPS.

## Install
- **iPhone:** Open the published URL in Safari → Share → Add to Home Screen.
- **Android:** Open the URL in Chrome → Install app (or menu → Add to Home screen).

## Important data note
Receipts are stored in the browser's local storage on the device that created them. They do not automatically sync to another phone or browser. Clearing browser website data can erase receipts. Periodically use the browser's print-to-PDF option to keep a separate copy of important receipts.

## Customization
Business details are currently set to:
- YK Eggs
- Entebbe, Abaita Ababiri
- +256 709 415 329

Edit the print template in `app.js` and the footer in `index.html` if these details change.
