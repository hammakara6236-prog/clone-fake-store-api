# Fake Store API clone (Express + MongoDB)

A clone of https://fakestoreapi.com. Products have one extra field: **`status`**, which is either `active` or `inactive` (it defaults to `active`).

## Setup
```bash
npm install
cp .env.example .env   # then set MONGO_URL
npm run seed           # copies products/carts/users from fakestoreapi.com into MongoDB
npm run dev            # http://localhost:4000
```

## Endpoints

### Products
| Method | Path | Notes |
|---|---|---|
| GET | `/products` | `?limit=5&sort=desc&status=active` |
| GET | `/products/:id` | |
| GET | `/products/categories` | `?status=active` (optional) |
| GET | `/products/category/:category` | `?limit&sort&status` |
| POST | `/products` | `{ title, price, description, category, image, status }` |
| PUT | `/products/:id` | full replace |
| PATCH | `/products/:id` | partial update (can include `status`) |
| PATCH | `/products/:id/status` | `{ "status": "active" \| "inactive" }` |
| DELETE | `/products/:id` | |

### Carts
`GET /carts` (`?limit&sort&startdate&enddate`), `GET /carts/:id`, `GET /carts/user/:userId`, `POST /carts`, `PUT/PATCH /carts/:id`, `DELETE /carts/:id`

### Users
`GET /users` (`?limit&sort`), `GET /users/:id`, `POST /users`, `PUT/PATCH /users/:id`, `DELETE /users/:id`

### Auth
`POST /auth/login` with `{ "username": "mor_2314", "password": "83r5^_" }` returns `{ token }` (a JWT)

> Unlike the real fakestoreapi.com, writes here are actually saved in MongoDB.
