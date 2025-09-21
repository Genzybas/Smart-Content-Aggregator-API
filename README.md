
# Smart Content Aggregator API

Simple RESTful API built with TypeScript, Express and MongoDB (Mongoose). 
Includes a basic rule-based recommendation endpoint.
This project was built as part of the Backend Associate Developer Assessment.

## Features
- `POST /articles` - create article
- `GET /articles` - paginated list
- `GET /articles/:id` - get article by id
- `POST /users` - create a user profile
- `POST /interactions` - record user interactions (view, like)
- `GET /recommendations/:user_id` - recommend articles for user (rule-based)

---

## Stretch Goal Implemented
**Option 3.1 - Basic Recommendation Logic**

- Endpoint: `GET /recommendations/:userId?limit=N`
- Returns a list of recommended articles for a given user.

###  Logic
1. Fetch user’s **interests** (tags).
2. Get the list of articles the user has already interacted with.
3. Recommend **unseen articles** that match the user’s interests (sorted by newest first).
4. If fewer than `limit` results:
   - Fill with **globally popular articles** (most interactions among all users).
   - Still exclude articles the user has already seen.
5. If still fewer than `limit`, fill with the **newest unseen articles**.

Logic:
1. Prefer unseen articles that match the user's interests (tags).
2. If not enough matches, fill with most popular articles across all users (ranked by interaction count).
3. Exclude articles the user already interacted with.

 Example:  
- User `alice` has interests `["tech", "web3"]`.  
- She will first get articles with tags `tech` or `web3` she hasn’t read yet.  
- If that’s not enough, the API will add articles that are popular globally (most likes/views).  

---


## Tech stack
- Node.js + Express + TypeScript
- MongoDB + Mongoose
- Zod for request validation (small)
- dotenv for configuration

## Setup

1. Clone the repo.
2. `cp .env.example .env` and edit the values (set `MONGO_URI`).
3. Install dependencies:
   ```bash 
   npm install

4. Start dev server:
```bash
   npm run dev

Or build + run:
```bash
npm run build
npm start

The server will run on http://localhost:4000 (or PORT from .env).

## Database

This project expects a running MongoDB instance. Use local MongoDB, Docker, or a cloud MongoDB URI in MONGO_URI.


## Notes & small guidance

1. I used Mongoose for NoSQL MongoDB operations.

2. Article tags array is used to match user interests.

3. Interaction records let us compute popularity via aggregation.

4. Basic input validation uses zod in controllers.

## What I would do next (if given more time)

- Add authentication / authorization

- Add unit/integration tests

- Add robust error handling + validation middleware

- Add indexing in DB for performance (tags, interactions)

- Add Docker Compose to run MongoDB easily

- If building ML: collect more interaction metrics and build a collaborative filtering or hybrid model, evaluate offline, serve as microservice

)
