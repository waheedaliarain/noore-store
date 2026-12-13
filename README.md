# Nooré — skincare e-commerce store (BDM251 Assignment 2)

A static demo store for Nooré, a natural skincare brand made in Pakistan.
Built with plain HTML, CSS and JavaScript. No build step and no server needed.

**This is a demo store for a university project. Checkout runs in test mode: no payment is taken and no order is delivered.**

## Pages
| Page | File |
|---|---|
| Homepage | `index.html` |
| Product page (10 products) | `product.html?id=P1` … `product.html?id=P10` |
| Bag | `cart.html` |
| Checkout and order confirmation | `checkout.html` |
| Order tracking | `track.html` |
| Shipping, returns, privacy, contact | `shipping.html`, `returns.html`, `privacy.html`, `contact.html` |

## How it works
- `js/dc.js` renders each page from its template and keeps buttons interactive.
- `js/cart.js` saves the bag in the browser (localStorage), so items added on a product page appear in the bag and checkout.
- Checkout checks every field is filled before showing the order confirmation.

## Run it on your computer
Open the folder in VS Code and use the **Live Server** extension, or run:

```
npx serve .
```

Then open the address it shows (for example http://localhost:3000).

## Put it online (GitHub + Vercel, free)
1. Create a new repository on GitHub, for example `noore-store`.
2. In this folder run:
   ```
   git init
   git add .
   git commit -m "Nooré store"
   git branch -M main
   git remote add origin https://github.com/YOUR-USERNAME/noore-store.git
   git push -u origin main
   ```
3. Go to vercel.com, sign in with GitHub, click **Add New → Project**, pick `noore-store` and click **Deploy**.
   Leave the framework as **Other**; there is no build command.
4. Vercel gives you a link like `https://noore-store.vercel.app`. That is your store URL.

Every time you push a change to GitHub, Vercel updates the site on its own.
