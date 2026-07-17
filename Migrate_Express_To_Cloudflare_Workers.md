# Migrating an Express + Mongoose API to Cloudflare Workers

## Overview

Cloudflare Workers do **not** run `app.listen()` or a traditional
Express server. You should migrate to **Hono**, which has an
Express-like API and is officially supported.

## 1. Install

``` bash
npm uninstall express
npm install hono
npm install -D wrangler
```

> Keep packages like `jsonwebtoken`, `bcrypt`, `dotenv` (for local dev),
> `cors` only if needed.

## 2. Create `src/index.js`

``` js
import { Hono } from "hono";

const app = new Hono();

app.get("/", (c) => c.json({ message: "API Running" }));

export default app;
```

## 3. Remove

Delete:

``` js
app.listen(PORT);
```

Workers automatically expose your app.

## 4. Routes

Express:

``` js
router.get("/users", controller);
app.use("/api/users", router);
```

Hono:

``` js
import { Hono } from "hono";

const users = new Hono();

users.get("/", controller);

app.route("/api/users", users);
```

## 5. Controllers

Express:

``` js
res.status(200).json(data);
```

Hono:

``` js
return c.json(data, 200);
```

Request body:

``` js
const body = await c.req.json();
```

Params:

``` js
const id = c.req.param("id");
```

Query:

``` js
const page = c.req.query("page");
```

## 6. Middleware

Example JWT:

``` js
app.use("*", async (c, next) => {
  // verify token
  await next();
});
```

## 7. Environment variables

`wrangler.jsonc`

``` json
{
  "name": "my-api",
  "main": "src/index.js",
  "compatibility_date": "2026-07-16"
}
```

Secrets:

``` bash
npx wrangler secret put JWT_SECRET
npx wrangler secret put MONGO_URI
npx wrangler secret put EMAIL_PASSWORD
```

Read:

``` js
const secret = c.env.JWT_SECRET;
```

## 8. MongoDB

Mongoose is generally not recommended on Workers. Prefer the official
MongoDB Atlas Data API or another HTTP-accessible database solution. If
you keep MongoDB, review current compatibility before migrating.

## 9. Deploy

``` bash
npx wrangler login
npx wrangler deploy
```

## Common replacements

  Express                  Hono
  ------------------------ ---------------------
  req.body                 await c.req.json()
  req.params.id            c.req.param("id")
  req.query.page           c.req.query("page")
  res.json()               c.json()
  res.status(404).json()   c.json(...,404)
  app.use()                app.use()
  app.listen()             Remove

## Notes

If your project uses: - Express - Mongoose - Multer - Socket.IO

expect additional refactoring because these are not drop-in compatible
with Workers.
