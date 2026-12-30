# Crypto Stats Backend

> 📦 **Migrated from [@Tirthchoksi22](https://github.com/Tirthchoksi22/Coin-Backend-Project)**: this is my own project, moved here from my original GitHub account. I lost access to that account after losing its security credentials (2FA/recovery), so I've moved all my repositories to this new account, [@tirthchoksi72](https://github.com/tirthchoksi72). The full commit history is preserved, and you can compare it with the original repo.


A Node.js service that collects cryptocurrency market data from the [CoinGecko API](https://www.coingecko.com/en/api) every 2 hours, stores it in MongoDB, and serves it through a small REST API.

## Features

- **Scheduled collection.** Every 2 hours it fetches **Bitcoin**, **Ethereum** and **Polygon (`matic-network`)** and stores:
  - current price (USD)
  - market cap (USD)
  - 24h price change (%)
- **`/stats`** returns the latest stored data for a coin.
- **`/deviation`** returns the standard deviation of a coin's price over its last 100 stored records.

## Tech stack

- Node.js and Express
- MongoDB with Mongoose
- Axios
- dotenv

## Getting started

### Prerequisites

- Node.js 18+
- A MongoDB connection string
- A CoinGecko demo API key

### Install

```bash
git clone https://github.com/tirthchoksi72/Coin-Backend-Project.git
cd Coin-Backend-Project
npm install
```

### Configure

Create a `.env` file:

```env
DB_CONNECTION_STRING=mongodb+srv://<user>:<password>@<cluster>.mongodb.net/crypto
API_KEY=your_coingecko_demo_api_key
PORT=3000
```

### Run

```bash
node app.js
```

The first fetch runs as soon as the server starts. After that it repeats every 2 hours.

## API

### `GET /stats?coin=<id>`

```bash
curl "http://localhost:3000/stats?coin=bitcoin"
```

```json
{
  "price": 97000.12,
  "marketCap": 1920000000000,
  "24hChange": 1.85
}
```

### `GET /deviation?coin=<id>`

```bash
curl "http://localhost:3000/deviation?coin=ethereum"
```

```json
{ "standardDeviation": 42.17 }
```

Valid `coin` values are `bitcoin`, `ethereum` and `matic-network`.

### Errors

| Status | When |
|---|---|
| 400 | The `coin` query parameter is missing |
| 404 | No data has been stored for that coin yet |
| 500 | A database or server error |

## Related

- Frontend: [Coin-Frontend-Project](https://github.com/tirthchoksi72/Coin-Frontend-Project)
