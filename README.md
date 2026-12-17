# User Authentication System
Signup and login app built with React, Express, MongoDB, JWT and bcrypt.

## Features
- Registration with bcrypt password hashing
- Login with email and password, returns a JWT
- Dashboard protected by JWT middleware, shows user information
- Logout
- Bonus: token expiry (1 hour) and role-based authorization (user / admin)

## Requirements
- Node.js 20 or newer
- MongoDB running locally, or a MongoDB Atlas connection string

## Run
Terminal 1 (backend):

    cd server
    npm install
    cp .env.example .env      (Windows CMD: copy .env.example .env)
    npm start

Edit `.env` to set `JWT_SECRET` (and `MONGO_URI` for Atlas) before `npm start`.

Terminal 2 (frontend):

    cd client
    npm install
    npm run dev

Open http://localhost:5173

## API
| Method | Route | Access |
|---|---|---|
| POST | /api/auth/register | Public |
| POST | /api/auth/login | Public |
| GET | /api/dashboard | Logged in |
| GET | /api/admin/users | Admin |

## Make a user admin
Sign up first, then run in `mongosh`:

    use auth_system
    db.users.updateOne({email: "you@example.com"}, {$set: {role: "admin"}})

Refresh the dashboard to see the list of all users.

## Notes
Logout removes the token from the browser; a copied token stays valid until it expires. The token is kept in localStorage for simplicity.

## Push to GitHub
Create an empty repository on GitHub, then from the project folder:

    git init
    git add .
    git commit -m "User authentication system"
    git branch -M main
    git remote add origin https://github.com/YOUR_USERNAME/auth-system.git
    git push -u origin main
