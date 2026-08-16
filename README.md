# SST Campus Bus — Complete Website

Live bus tracking for SST campus. Students sign in with their registered name; drivers share GPS from their phone.

## Quick start

```bash
cd sstbusprojectfinal
npm install
npm start
```

Open **http://localhost:3000**

## Pages

| Page | URL | Who |
|------|-----|-----|
| **Home** | `/` | Everyone — landing page |
| **Student login** | `/login.html` | Students — name must be in `studentslist.js` |
| **Tracker** | `/mainpage.html` | Logged-in students only — live map |
| **Driver portal** | `/driver.html` | Bus drivers — share GPS from phone |

## How login works

1. Student enters their **full name** on the login page.
2. Name is checked against `studentslist.js` (case-insensitive).
3. If found → redirected to the tracker.
4. If not found → error shown, access denied.
5. Main page is protected — visiting it directly sends you back to login.

## Site flow

```
Home (index.html)
 ├── Student login → Tracker (mainpage.html) → Log out
 └── Driver portal (driver.html) → shares GPS → visible on tracker map
```

All pages share the same top navigation bar.

## Phone testing (same Wi‑Fi)

Replace `localhost` with your computer's IP, e.g. `http://192.168.1.5:3000/driver.html`

## Files

| File | Purpose |
|------|---------|
| `index.html` | Home / landing page |
| `login.html`, `login.js` | Student name login |
| `mainpage.html`, `mainpage.js` | Live tracker (protected) |
| `driver.html`, `driver.js` | Driver GPS sharing |
| `studentslist.js` | Registered student names |
| `auth.js` | Login validation & session |
| `bus-config.js` | Bus routes & map settings |
| `server.js` | Backend API + file server |

## Adding students

Edit `studentslist.js` and add names to the list. Names must match exactly (spacing/capitalization flexible).
