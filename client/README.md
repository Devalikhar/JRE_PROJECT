# Jaanta Raja Enterprises – React frontend

## Requirements
- Node.js (LTS)
- npm

## Run locally
1. Extract this ZIP.
2. Open the project folder in VS Code.
3. Open the terminal in the project folder.
4. Run:

```bash
npm install
npm run dev
```

5. Open the local URL shown by Vite, usually http://localhost:5173.

## Main folders
- `src/components` – Navbar, Footer, ProductCard
- `src/data/products.js` – sample categories and product data
- `src/pages` – Home, Products, Product Details, About, Contact, Admin
- `src/styles.css` – responsive styling

## Important customisation
1. Edit `src/data/products.js` and replace sample products with verified JRE catalogue entries, descriptions, prices and image URLs.
2. Replace phone and email placeholders in `src/components/Footer.jsx` and `src/pages/Contact.jsx`.
3. In `src/pages/Contact.jsx`, replace `YOUR_EMAIL@example.com` with the official JRE email.
4. The `/admin` page is only a frontend demo. It does not authenticate users or save changes permanently.
5. The contact form opens the visitor's email app. A real backend/API is needed to store and process enquiries.
6. Product prices/images in this starter are sample content; verify them before publishing.

## Routes
- `/` Home
- `/products` Product listing, search and category filter
- `/products/1` Product detail example
- `/about` About
- `/contact` Contact
- `/admin` Demo product manager
