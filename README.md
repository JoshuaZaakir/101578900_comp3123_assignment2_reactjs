# Employee Manager — COMP 3123 Assignment 2

**Student:** Joshua Zaakir · **Student number:** 101578900

A simple MERN application for managing employees. Each account can add, view,
edit, delete and search only its own employees, with optional profile pictures.

## Start the application

Install Docker Desktop and start it. In the project folder:

```powershell
docker compose up --build -d
```

The local working copy already has a private `.env`. For a fresh clone, first run
the command below to create one with random secrets, then run Compose:

```powershell
git clone https://github.com/JoshuaZaakir/101578900_comp3123_assignment2_reactjs.git
cd 101578900_comp3123_assignment2_reactjs
node -e "const fs=require('fs'),c=require('crypto');fs.writeFileSync('.env','JWT_SECRET='+c.randomBytes(32).toString('hex')+'\nMONGO_VIEWER_USER=marker\nMONGO_VIEWER_PASSWORD='+c.randomBytes(16).toString('hex')+'\n')"
docker compose up --build -d
```

Node.js 24 is needed for the secret-generation command and for local development.
Alternatively, copy `.env.example` to `.env` and fill in the three values yourself.
Use at least 32 bytes for `JWT_SECRET`.

| Service | Address |
| --- | --- |
| React app | http://localhost:5173 |
| Backend health | http://localhost:3000/health |
| MongoDB viewer | http://localhost:8081 |

The MongoDB viewer uses `MONGO_VIEWER_USER` and `MONGO_VIEWER_PASSWORD` from your
private root `.env`. MongoDB itself is reachable only inside the Docker network;
its port is not published. All other ports are bound to this computer only.

Stop with `docker compose down`. Database records, pictures and logs remain in
named volumes. `docker compose ps` shows the four containers and health status.

## Simple demonstration

The current local database contains two **fictional, non-sensitive test accounts**:

| Username | Email | Test password | Employee |
| --- | --- | --- | --- |
| demo_joshua | demo_joshua@example.com | DemoPass123 | Avery Morgan |
| demo_taylor | demo_taylor@example.com | DemoPass123 | Riley Chen |

On a fresh database, use **Create an account** to register an account first. The
test accounts and records above are local demonstration data, not production users
or seed data bundled in Git.

1. Sign up, then log in with either a username or an email.
2. Add an employee and choose `postman/profile.png` to demonstrate a picture.
3. View the record, edit its salary or position, and save.
4. Search by department, position, or both; clear the search.
5. Delete a record, showing the confirmation step first.
6. Log out and log in as the other account. Its employee list is separate.
7. Try the first account's employee URL: the server returns a permission error.

## How the project works

```text
Browser / React (5173)
        | Axios HTTP request + Bearer JWT
        v
Express API (3000) ---> uploads volume (image files)
        | Mongoose
        v
MongoDB: comp3123_assignment2

Mongo Express (8081) ---> MongoDB (viewer for demonstration)
```

Only backend code connects to MongoDB. React sends HTTP requests to Express.
Compose service names connect containers: the backend uses `mongo:27017`, while
the browser uses `localhost:3000` because it runs outside the Docker network.

```text
backend/
  app.js, server.js       middleware setup and server startup
  src/routes/            endpoint definitions
  src/controllers/       request handling and database operations
  src/models/            User and Employee schemas
  src/middleware/        authentication, validation, upload and error handling
  src/validators/        field and query rules
  src/services/          JWT and image file helpers
  src/config/            database connection and logging
  src/utils/             shared error and async helpers
  tests/api.test.js      security and API checks
frontend/src/
  App.jsx                navigation, protected routes and session state
  api.js                 shared Axios instance and error messages
  pages/Auth.jsx         shared signup/login screen
  pages/EmployeeList.jsx employee table, search and delete confirmation
  pages/EmployeeForm.jsx shared add/edit form and image preview
  pages/EmployeeDetails.jsx employee details
  components/            reusable form field and profile picture
  validation.js          client-side field checks
postman/                 runnable collection and upload fixture
docker-compose.yml       MongoDB, viewer, backend and frontend
```

The frontend uses React function components, `useState` for form and screen state,
`useEffect` for loading data, React Router for navigation, and Bootstrap with a
small custom stylesheet. Vite builds the frontend; Nginx serves it in Docker.
There is no Redux or additional state-management library.

## Frontend routes

| Route | Screen |
| --- | --- |
| `/signup` | Create an account |
| `/login` | Login |
| `/employees` | List, search and delete employees |
| `/employees/add` | Add employee |
| `/employees/:id` | View employee |
| `/employees/:id/edit` | Edit employee |
| Any unknown route | Page not found |

Employee screens require a token. Logged-out users go to `/login`; authenticated
users visiting signup/login go to `/employees`.

## API

| Method | Endpoint | Success |
| --- | --- | --- |
| GET | `/health` | 200 when MongoDB is connected; 503 otherwise |
| POST | `/api/v1/user/signup` | 201 |
| POST | `/api/v1/user/login` | 200 |
| GET | `/api/v1/emp/employees` | 200 |
| POST | `/api/v1/emp/employees` | 201 |
| GET | `/api/v1/emp/employees/search?department=Engineering&position=Developer` | 200 |
| GET | `/api/v1/emp/employees/:eid` | 200 |
| PUT | `/api/v1/emp/employees/:eid` | 200 |
| DELETE | `/api/v1/emp/employees?eid=...` | 204, empty body |

Signup takes `username`, `email`, `password`. Login takes **either** `username`
or `email`, plus `password`. Login returns the token at `data.token`.

Employees have `first_name`, `last_name`, `email`, `position`, `department`,
`salary`, `date_of_joining`, a server-controlled `user`, and `profile_picture`.
POST requires all seven ordinary employee fields. PUT accepts one or more fields,
or a replacement picture. Responses use `data.employee` or `data.employees`.

POST and PUT accept JSON without pictures or `multipart/form-data` with optional
file field `profile_picture`. React sends `FormData`; Axios supplies its multipart
boundary. Images must be JPEG, PNG or WebP, maximum 2 MB. The backend checks the
MIME type and file signature, generates a UUID filename and stores only its path
in MongoDB. Old files are removed on replacement or employee deletion. Files are
served from `/uploads` and persist in a Docker volume.

Search accepts department, position, or both, up to 100 characters each. It uses
case-insensitive partial matching and AND when both filters are supplied. Regex
characters are escaped. Empty results return 200 with an empty employee array.
The search route is declared before the route with `:eid`.

Errors use `{ success: false, error: { code, message, details? } }`. Relevant
codes are 400 validation, 401 authentication, 403 ownership, 404 missing record,
409 duplicate, 413 oversized upload, 429 rate limit and 500 unexpected failure.
React displays these messages; network failures show a connection message.

## Authentication and security

- Signup hashes passwords with bcrypt before storing them. Passwords are hidden
  in API responses. Rules: 8-72 characters, at most 72 UTF-8 bytes, and uppercase,
  lowercase and a number. Usernames use 3-30 letters, numbers or underscores.
- Login signs a JWT with the user's ID as `sub`. Tokens expire after one hour.
- React stores the token in `localStorage` so refresh works. The Axios request
  interceptor adds `Authorization: Bearer <token>` to requests. A protected API
  401 removes it and redirects to login; logout also clears it.
- The server verifies the JWT and obtains ownership from the authenticated user,
  never a user ID supplied by the browser. List/search include that user filter;
  view/update/delete check ownership and return 403 for another user's record.
- Express validators and Mongoose validate inputs. Unknown fields are rejected.
  Employee email is unique within each owner's records.
- Helmet sets security headers. Its cross-origin image policy allows the React
  origin to display uploaded images. CORS permits only the configured frontend
  origin and the required methods/headers, including Authorization.
- Signup/login share a limit of 20 requests per 15 minutes per IP. The API also
  limits requests to 100 per 15 minutes per IP. React displays the server's 429
  message without crashing. Limits are in memory and reset on backend restart.
- `.env` and uploaded files are ignored by Git. Secrets are never placed in React.

**Token storage trade-off:** localStorage is simple and allowed by the assignment,
but JavaScript can read it, so an XSS vulnerability could expose a token. A
production application should consider Secure, HttpOnly, SameSite cookies and
appropriate CSRF protection. This version uses the assignment's Bearer flow.

## Logs and health

`GET /health` reports application/database status. Docker uses it to wait for a
healthy backend before starting the frontend. Winston writes `logs/combined.log`
and `logs/error.log` inside the backend container, persisted in the `logs` volume.
Morgan logs method, path, status and duration. Events include login, validation,
ownership rejection and CRUD. Request bodies, passwords and full tokens are not
logged. To inspect:

```powershell
docker compose exec backend cat logs/combined.log
```

## Environment variables

| Location | Variables and purpose |
| --- | --- |
| Root `.env` | `JWT_SECRET`: random signing secret; `MONGO_VIEWER_USER`, `MONGO_VIEWER_PASSWORD`: viewer login |
| Backend | `NODE_ENV`: environment; `PORT`: API port (3000); `MONGODB_URI`: MongoDB connection; `MONGODB_DB_NAME`: `comp3123_assignment2` |
| Backend | `JWT_SECRET`: signing secret; `JWT_EXPIRES_IN`: lifetime (1h); `CORS_ORIGIN`: exact frontend origin |
| Backend | `LOG_DIR`: log directory; `LOG_LEVEL`: minimum level (info) |
| Backend | `RATE_LIMIT_WINDOW_MS`: window (900000); `AUTH_RATE_LIMIT_MAX`: auth requests (20); `API_RATE_LIMIT_MAX`: API requests (100) |
| Frontend | `VITE_API_URL`: public API base URL; Docker build argument, default `http://localhost:3000/api/v1` |

Compose sets backend connection/origin values and takes secrets from root `.env`.
For local development copy `backend/.env.example` to `backend/.env`, set its secret
and MongoDB URI, then run `npm ci` and `npm run dev` inside `backend`. In another
terminal copy `frontend/.env.example` to `frontend/.env`, run `npm ci` and
`npm run dev` inside `frontend`. Start your own MongoDB service for this option.

## Testing

```powershell
cd backend
npm ci
npm test
cd ..
postman collection run postman/Assignment2.postman_collection.json --env-var demoPassword=DemoPass123 --working-dir . --no-report-events
```

The backend tests use a separate temporary MongoDB and may download its binary
on the first run. They do not change the demonstration database. The Postman
collection targets the running Docker API and creates two fresh fictional users
per run. It deletes their employees at the end. Its generated QA user accounts
remain because the required API has no user-delete endpoint.

For Postman Desktop import the JSON, set collection variable `demoPassword` to
a non-sensitive test password, and select the project root as the working
directory so `postman/profile.png` and `backend/package.json` resolve. Run the
whole collection in order. Token and ID variables are populated by test scripts;
the exported collection contains no saved tokens or real credentials.

Verified: 57 backend tests; 28 live Postman requests / 44 assertions; frontend
production build; 25 React browser checks including CRUD, search, both users'
ownership checks, invalid JWT redirect, real 429 feedback, invalid uploads and
mobile layout. Production dependencies passed `npm audit --omit=dev`.

## Interview explanation

Start with: **"React handles the screens. Axios sends requests to Express.
Express checks the token and ownership, then Mongoose reads or changes MongoDB."**

- **State vs props:** state holds changing form values and loaded records; props
  pass values/callbacks into reusable fields and pictures.
- **Why two validation layers?** React gives quick feedback; backend validation
  still protects the database when someone bypasses the screen.
- **Why a service module?** `api.js` keeps URL, token attachment and 401 handling
  in one place instead of repeating them on each screen.
- **Authentication vs authorization:** authentication identifies the user from
  the token; authorization checks whether that user owns the employee.
- **Why is a protected React route insufficient?** A caller can bypass React,
  so Express must verify every employee request too.
- **Picture journey:** file input → preview → FormData → Multer → type/size
  checks → uploads volume → path in MongoDB → image in list/details.
- **Search journey:** form → query parameters → server validates and escapes
  text → owner filter plus department/position conditions → results table.
- **Why CORS?** The browser sees ports 5173 and 3000 as different origins. The
  API allows the frontend origin; CORS does not replace authentication.
- **What does Compose do?** It builds/starts all four services, connects them by
  service name and persists MongoDB, pictures and logs in volumes.

## Submission and limitations

Use the repository's `backend/` and `frontend/` links for the two applications.
The Docker option uses one repository as the detailed specification requests.
The submission folder contains separate backend/frontend ZIPs, a complete project
ZIP for Compose, the Postman collection, README and only required screenshots.
ZIPs exclude `node_modules`, private `.env`, logs, generated builds and Git data.

This is a local Docker deployment. There are no public cloud URLs. Uploaded
pictures are publicly accessible by their randomly generated URL; employee
records remain protected. There is no password-reset or account-delete feature
because neither is required. Browser screenshots document synthetic local data. The single MongoDB image
shows actual `mongosh` query output for both collections, including the bcrypt
hashes, matching ownership IDs and picture path. The logging image shows actual
backend log output.

## References and AI usage

- [Assignment specification](https://priteshs-organization.gitbook.io/comp-3123-assignment-ii-frontend-12/assignment)
- [Starting backend: my Assignment 1](https://github.com/JoshuaZaakir/101578900_COMP3123_Assignment1)
- Express, React, React Router, Axios, Bootstrap, Multer, Mongoose and Docker
  official documentation were used as implementation references.
- OpenAI Codex assisted with code updates, debugging, testing and documentation
  in December 2026. Joshua Zaakir is the submitting student and is responsible
  for reviewing and understanding the work. Submit the AI Usage Declaration
  form provided on D2L as required by the assignment.
