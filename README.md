# Goodcart

A responsive shopping cart built with React and Express. The React app talks only to the Express API; the Express server fetches the full catalogue and search results from [DummyJSON](https://dummyjson.com/products). Cart data is held in server memory and is reset when the server restarts.

## Requirements

- Node.js 18 or newer (the server uses the built-in `fetch`)
- npm

## Start from scratch

1. Install the project dependencies from the repository root:

   ```sh
   npm install
   ```

2. Start the Express API and Vite development server together:

   ```sh
   npm run dev
   ```

3. Open [http://localhost:5173](http://localhost:5173) (or the machine's LAN IP on port 5173). The API listens at [http://localhost:5000](http://localhost:5000); Vite proxies the frontend's API requests so the browser uses the same origin.

To run either process by itself, use `npm run dev:server` or `npm run dev:client`. To create the production frontend bundle, run `npm run build`. For a frontend hosted separately from the API, set `VITE_API_URL` to the Express server URL and configure that server's CORS allowed origins accordingly.

## Project layout

```text
server/
  index.js                 Express API and in-memory cart
react/
  index.html
  vite.config.js
  src/
    App.jsx                Page, catalogue search, and cart state
    api.js                 Calls the Express API
    components/
      CartPanel.jsx
      ProductCard.jsx
    main.jsx
    styles.css
```

## API

All cart endpoints use the product ID as the cart item ID.

| Method | Endpoint | Purpose |
| --- | --- | --- |
| GET | `/products` | Retrieve the full DummyJSON product catalogue |
| GET | `/products/:id` | Retrieve one product |
| GET | `/products/search?q=phone` | Search products |
| POST | `/cart` | Add quantity to a cart item |
| GET | `/cart` | List cart items |
| PUT | `/cart/:id` | Set an item's quantity |
| DELETE | `/cart/:id` | Remove an item |
| DELETE | `/cart/` | Clear the cart |
| GET | `/cart/summary` | Return `totalItems` and `totalPrice` |

Add an item with JSON such as `{"productId": 1, "quantity": 1}`. Update it with `{"quantity": 2}`. Quantities must be positive integers; use the item DELETE endpoint to remove an item. The summary counts all units and sums product prices multiplied by quantities.

## How it works

1. Vite serves the React application from the `react` directory.
2. The browser requests products, search results, and cart operations from the Express API (`http://localhost:5000` by default).
3. Express requests all catalogue and search results from DummyJSON, so the browser never calls DummyJSON and the default page limit does not hide products.
4. Express keeps cart items in an in-memory map and exposes the cart and summary endpoints.
