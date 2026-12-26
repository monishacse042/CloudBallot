# CloudBallot – College Election Management Platform

**Your Choice. Your Voice. Your Vote.**

CloudBallot is a cloud-based college election management and demonstration platform developed to demonstrate digital election administration using modern web technologies.

> **Academic Demonstration Only:** No real votes are cast, stored or counted. All displayed election results are illustrative sample data.

## Features

### Student
- Student registration and login
- Student dashboard
- View elections and candidates
- View candidate details and manifestos
- Manage student profile
- View illustrative election results

### Administrator
- Admin authentication and dashboard
- Manage elections (Create, Read, Update, Delete)
- Manage candidates
- View and manage student accounts
- Activate or deactivate student accounts
- View administrative activity logs
- View illustrative results

## Technology Stack

| Component | Technology |
|---|---|
| Frontend | HTML, CSS, JavaScript |
| Backend | Python Flask |
| Database | Supabase PostgreSQL |
| Authentication | Supabase Auth |
| API | REST API |
| Containerization | Docker, Docker Compose |

## Project Structure

```text
CloudBallot/
├── backend/
│   ├── config/
│   ├── middleware/
│   ├── routes/
│   ├── utils/
│   ├── server.py
│   └── requirements.txt
├── database/
│   ├── schema.sql
│   ├── indexes.sql
│   ├── policies.sql
│   └── seed.sql
├── docs/
│   └── api-documentation.md
├── frontend/
│   ├── css/
│   ├── js/
│   └── HTML pages
├── .env.example
├── .gitignore
├── docker-compose.yml
└── README.md
```

## Setup Instructions

### 1. Configure Supabase

1. Create a Supabase project.
2. Open the SQL Editor.
3. Execute these files in order:
   - `database/schema.sql`
   - `database/indexes.sql`
   - `database/policies.sql`
   - `database/seed.sql`
4. For development demonstrations, configure email confirmation as required by your testing setup.

### 2. Configure Environment Variables

Copy the example file into the project root:

```powershell
Copy-Item .env.example .env
```

Add your Supabase project URL and anon key to `.env`.

Never use or publish your Supabase service-role key.

### 3. Run Without Docker

From the project root, open PowerShell:

```powershell
py -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r backend\requirements.txt
python backend\server.py
```

Open a second terminal:

```powershell
py -m http.server 5500 -d frontend
```

Open:

`http://localhost:5500`

### 4. Run With Docker

Make sure Docker Desktop is running and the root `.env` file is configured.

```powershell
docker compose up --build
```

Open:

`http://localhost:8080`

Stop the containers:

```powershell
docker compose down
```

## API Health Check

After starting the backend, visit:

`http://localhost:5000/api/health`

Expected response indicates whether the backend and Supabase configuration are available.

## Demo Testing

- Register a student account.
- Log in and explore the student dashboard.
- View sample elections and candidates.
- Log in with an administrator account.
- Test election and candidate management.
- Test student account management.
- View administrative activity and illustrative results.

## Known Limitations

- This is an academic demonstration, not a production election system.
- Results are illustrative and are not calculated from real votes.
- No real voting or ballot counting is performed.
- Password recovery is not currently implemented.
- Administrator-created student login functionality is not currently implemented.
- The application has not undergone production security certification.

## Future Enhancements

- Password recovery
- Improved reporting and analytics
- Enhanced user interface and accessibility
- Production deployment configuration

## Author

**Monisha U.**

CloudBallot – Design and Development of a Cloud-Based College Election Management and Demonstration Platform.
