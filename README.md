# Vet Clinic Management System

![Logo](docs/logos/vendor.svg)

[![Deploy to GitHub Pages](https://github.com/rmcclell/VetClinic/actions/workflows/deploy.yml/badge.svg)](https://github.com/rmcclell/VetClinic/actions/workflows/deploy.yml)
[![Live Demo](https://img.shields.io/badge/Live-Demo-brightgreen)](https://rmcclell.github.io/VetClinic/)

**Vet Clinic Management System** is a passion-driven side project built from over 18 years of professional software development experience. What started as a personal challenge is evolving into a robust, comprehensive management platform for veterinary clinics.
Developing this as a side project allows me to prioritize quality and user experience. My goal is to create a powerful, self-hosted solution that will always be 100% free for anyone to deploy and manage themselves. While I may eventually offer a managed hosting service for those who prefer a turnkey experience, the core software will remain free and open to the community.
_Note: This project is currently a work in progress. It will take time to reach the full level of maturity I envision, but development is steady and ongoing._

This is a web-based application to manage a mobile veterinary clinic, built with Angular, NestJS, and Prisma.

## Prerequisites

### Docker (Recommended)

- **Docker**: Install [Docker Desktop](https://www.docker.com/products/docker-desktop/) (includes Docker Compose)

That's it! Docker handles everything else — Node.js, PostgreSQL, dependencies, builds.

### Without Docker

- **Node.js**: v24 or later
- **PostgreSQL**: v16 or later (running locally or remotely)
- **NX**: This project uses [Nx](https://nx.dev) for monorepo management

## Getting Started

### Option 1: Docker (Recommended) 🐳

The entire application (PostgreSQL database, NestJS backend API, and Angular frontend) is packaged as a self-contained Docker Compose stack.

#### Prerequisites

- [Docker Desktop](https://www.docker.com/products/docker-desktop/) installed and running.

#### 1. Start the Stack

**First Run (with database migrations & seed data):**

- **macOS / Linux / Git Bash:**
  ```bash
  SEED_DB=true docker compose up -d --build
  ```
- **Windows PowerShell:**
  ```powershell
  $env:SEED_DB="true"; docker compose up -d --build
  ```
- **Windows Command Prompt (cmd.exe):**
  ```cmd
  set SEED_DB=true && docker compose up -d --build
  ```

**Subsequent Runs (data preserved in Docker volume):**

```bash
docker compose up -d
# or using npm:
npm run docker:up
```

#### 2. Verify Startup & Access the Application

Check the status and logs to ensure the database migrations and server initialization succeeded:

```bash
# Check container status
docker compose ps

# View application logs (press Ctrl+C to exit)
docker compose logs -f app
```

Once running, navigate to:

- **Web Application**: [http://localhost:3000](http://localhost:3000)
- **API Swagger Documentation**: [http://localhost:3000/api-docs](http://localhost:3000/api-docs)
- **PostgreSQL Database**: Accessible on `localhost:5432` (`user: vetclinic`, `password: vetclinic`, `database: vetclinic`)

#### 3. Common Docker Operations

| Task                                           | Command                                                  | npm Shortcut           |
| :--------------------------------------------- | :------------------------------------------------------- | :--------------------- |
| **Start stack**                                | `docker compose up -d`                                   | `npm run docker:up`    |
| **Stop stack** (preserves data)                | `docker compose stop` or `docker compose down`           | `npm run docker:down`  |
| **View logs**                                  | `docker compose logs -f app`                             | —                      |
| **Rebuild after code changes**                 | `docker compose up -d --build`                           | `npm run docker:build` |
| **Reset everything** (wipe database & re-seed) | `docker compose down -v && docker compose up -d --build` | `npm run docker:reset` |

### Option 2: Local Development (Without Docker)

#### 1. Install Dependencies

```bash
npm install
```

#### 2. Database Setup

The project uses PostgreSQL. Ensure you have a PostgreSQL instance running.

```bash
# Copy the example environment file and configure your database connection
cp .env.example .env
# Edit .env with your PostgreSQL connection string

# Generate Prisma Client
npm run db:generate

# Run migrations
npm run db:migrate

# (Optional) Seed the database with sample data
npm run db:seed
```

#### 3. Running the Application

You can start both the backend and frontend simultaneously, or individually.

##### Simultaneous Start

```bash
npm start
```

##### Individual Start

```bash
# Start the Backend (API) - Default: http://localhost:3000
npm run start:api

# Start the Frontend (Web) - Default: http://localhost:4200
npm run start:web
```

## Screenshots

Desktop captures use `1280x800` (`_desktop_1280x800_light.png` / `_desktop_1280x800_dark.png`).

| View                  | Light Mode                                                          | Dark Mode                                                         |
| --------------------- | ------------------------------------------------------------------- | ----------------------------------------------------------------- | --------- |
| **Dashboard**         | ![Light](docs/screenshots/dashboard_desktop_1280x800_light.png)     | ![Dark](docs/screenshots/dashboard_desktop_1280x800_dark.png)     |
| **Patient Directory** | ![Light](docs/screenshots/patients_desktop_1280x800_light.png)      | ![Dark](docs/screenshots/patients_desktop_1280x800_dark.png)      |
| **Clinic Settings**   | ![Light](docs/screenshots/settings_desktop_1280x800_light.png)      | ![Dark](docs/screenshots/settings_desktop_1280x800_dark.png)      |
| **Tasks & Reminders** | ![Light](docs/screenshots/tasks_desktop_1280x800_light.png)         | ![Dark](docs/screenshots/tasks_desktop_1280x800_dark.png)         |
| **Messages**          | ![Light](docs/screenshots/messages_desktop_1280x800_light.png)      | ![Dark](docs/screenshots/messages_desktop_1280x800_dark.png)      |
| **Invoices**          | ![Light](docs/screenshots/invoices_desktop_1280x800_light.png)      | ![Dark](docs/screenshots/invoices_desktop_1280x800_dark.png)      |
| **Appointments**      | ![Light](docs/screenshots/appointments_desktop_1280x800_light.png)  | ![Dark](docs/screenshots/appointments_desktop_1280x800_dark.png)  |
| **Clients**           | ![Light](docs/screenshots/clients_desktop_1280x800_light.png)       | ![Dark](docs/screenshots/clients_desktop_1280x800_dark.png)       |
| **User Settings**     | ![Light](docs/screenshots/user_settings_desktop_1280x800_light.png) | ![Dark](docs/screenshots/user_settings_desktop_1280x800_dark.png) | [cite: 1] |

### Patient Details

The patient details view features a route-based tab navigation system for comprehensive records.

| Tab                 | Light Mode                                                                  | Dark Mode                                                                 |
| ------------------- | --------------------------------------------------------------------------- | ------------------------------------------------------------------------- | --------- |
| **Medical History** | ![Light](docs/screenshots/patient_history_desktop_1280x800_light.png)       | ![Dark](docs/screenshots/patient_history_desktop_1280x800_dark.png)       |
| **Vaccinations**    | ![Light](docs/screenshots/patient_vaccinations_desktop_1280x800_light.png)  | ![Dark](docs/screenshots/patient_vaccinations_desktop_1280x800_dark.png)  |
| **Prescriptions**   | ![Light](docs/screenshots/patient_prescriptions_desktop_1280x800_light.png) | ![Dark](docs/screenshots/patient_prescriptions_desktop_1280x800_dark.png) |
| **Appointments**    | ![Light](docs/screenshots/patient_appointments_desktop_1280x800_light.png)  | ![Dark](docs/screenshots/patient_appointments_desktop_1280x800_dark.png)  |
| **Boarding**        | ![Light](docs/screenshots/patient_boarding_desktop_1280x800_light.png)      | ![Dark](docs/screenshots/patient_boarding_desktop_1280x800_dark.png)      |
| **Tasks**           | ![Light](docs/screenshots/patient_tasks_desktop_1280x800_light.png)         | ![Dark](docs/screenshots/patient_tasks_desktop_1280x800_dark.png)         |
| **Estimates**       | ![Light](docs/screenshots/patient_estimates_desktop_1280x800_light.png)     | ![Dark](docs/screenshots/patient_estimates_desktop_1280x800_dark.png)     |
| **Forms**           | ![Light](docs/screenshots/patient_forms_desktop_1280x800_light.png)         | ![Dark](docs/screenshots/patient_forms_desktop_1280x800_dark.png)         |
| **Invoices**        | ![Light](docs/screenshots/patient_invoices_desktop_1280x800_light.png)      | ![Dark](docs/screenshots/patient_invoices_desktop_1280x800_dark.png)      |
| **Labs**            | ![Light](docs/screenshots/patient_labs_desktop_1280x800_light.png)          | ![Dark](docs/screenshots/patient_labs_desktop_1280x800_dark.png)          |
| **Reminders**       | ![Light](docs/screenshots/patient_reminders_desktop_1280x800_light.png)     | ![Dark](docs/screenshots/patient_reminders_desktop_1280x800_dark.png)     | [cite: 1] |

### Patient Management Dialogs (Add Record)

Standardized modals for adding records across all patient sub-sections.

| Section             | Light Mode                                                                      | Dark Mode                                                                     |
| ------------------- | ------------------------------------------------------------------------------- | ----------------------------------------------------------------------------- | --------- |
| **Medical History** | ![Light](docs/screenshots/patient_history_add_desktop_1280x800_light.png)       | ![Dark](docs/screenshots/patient_history_add_desktop_1280x800_dark.png)       |
| **Vaccinations**    | ![Light](docs/screenshots/patient_vaccinations_add_desktop_1280x800_light.png)  | ![Dark](docs/screenshots/patient_vaccinations_add_desktop_1280x800_dark.png)  |
| **Prescriptions**   | ![Light](docs/screenshots/patient_prescriptions_add_desktop_1280x800_light.png) | ![Dark](docs/screenshots/patient_prescriptions_add_desktop_1280x800_dark.png) |
| **Appointments**    | ![Light](docs/screenshots/patient_appointments_add_desktop_1280x800_light.png)  | ![Dark](docs/screenshots/patient_appointments_add_desktop_1280x800_dark.png)  |
| **Boarding**        | ![Light](docs/screenshots/patient_boarding_add_desktop_1280x800_light.png)      | ![Dark](docs/screenshots/patient_boarding_add_desktop_1280x800_dark.png)      |
| **Tasks**           | ![Light](docs/screenshots/patient_tasks_add_desktop_1280x800_light.png)         | ![Dark](docs/screenshots/patient_tasks_add_desktop_1280x800_dark.png)         |
| **Estimates**       | ![Light](docs/screenshots/patient_estimates_add_desktop_1280x800_light.png)     | ![Dark](docs/screenshots/patient_estimates_add_desktop_1280x800_dark.png)     |
| **Forms**           | ![Light](docs/screenshots/patient_forms_add_desktop_1280x800_light.png)         | ![Dark](docs/screenshots/patient_forms_add_desktop_1280x800_dark.png)         |
| **Invoices**        | ![Light](docs/screenshots/patient_invoices_add_desktop_1280x800_light.png)      | ![Dark](docs/screenshots/patient_invoices_add_desktop_1280x800_dark.png)      |
| **Labs**            | ![Light](docs/screenshots/patient_labs_add_desktop_1280x800_light.png)          | ![Dark](docs/screenshots/patient_labs_add_desktop_1280x800_dark.png)          |
| **Reminders**       | ![Light](docs/screenshots/patient_reminders_add_desktop_1280x800_light.png)     | ![Dark](docs/screenshots/patient_reminders_add_desktop_1280x800_dark.png)     | [cite: 1] |

### Patient Management Dialogs (Print / Report)

Standardized modals for generating reports and printing.

| Section             | Light Mode                                                                        | Dark Mode                                                                       |
| ------------------- | --------------------------------------------------------------------------------- | ------------------------------------------------------------------------------- | --------- |
| **Medical History** | ![Light](docs/screenshots/patient_history_print_desktop_1280x800_light.png)       | ![Dark](docs/screenshots/patient_history_print_desktop_1280x800_dark.png)       |
| **Vaccinations**    | ![Light](docs/screenshots/patient_vaccinations_print_desktop_1280x800_light.png)  | ![Dark](docs/screenshots/patient_vaccinations_print_desktop_1280x800_dark.png)  |
| **Prescriptions**   | ![Light](docs/screenshots/patient_prescriptions_print_desktop_1280x800_light.png) | ![Dark](docs/screenshots/patient_prescriptions_print_desktop_1280x800_dark.png) |
| **Appointments**    | ![Light](docs/screenshots/patient_appointments_print_desktop_1280x800_light.png)  | ![Dark](docs/screenshots/patient_appointments_print_desktop_1280x800_dark.png)  |
| **Boarding**        | ![Light](docs/screenshots/patient_boarding_print_desktop_1280x800_light.png)      | ![Dark](docs/screenshots/patient_boarding_print_desktop_1280x800_dark.png)      |
| **Tasks**           | ![Light](docs/screenshots/patient_tasks_print_desktop_1280x800_light.png)         | ![Dark](docs/screenshots/patient_tasks_print_desktop_1280x800_dark.png)         |
| **Estimates**       | ![Light](docs/screenshots/patient_estimates_print_desktop_1280x800_light.png)     | ![Dark](docs/screenshots/patient_estimates_print_desktop_1280x800_dark.png)     |
| **Forms**           | ![Light](docs/screenshots/patient_forms_print_desktop_1280x800_light.png)         | ![Dark](docs/screenshots/patient_forms_print_desktop_1280x800_dark.png)         |
| **Invoices**        | ![Light](docs/screenshots/patient_invoices_print_desktop_1280x800_light.png)      | ![Dark](docs/screenshots/patient_invoices_print_desktop_1280x800_dark.png)      |
| **Labs**            | ![Light](docs/screenshots/patient_labs_print_desktop_1280x800_light.png)          | ![Dark](docs/screenshots/patient_labs_print_desktop_1280x800_dark.png)          |
| **Reminders**       | ![Light](docs/screenshots/patient_reminders_print_desktop_1280x800_light.png)     | ![Dark](docs/screenshots/patient_reminders_print_desktop_1280x800_dark.png)     | [cite: 1] |

### Client Details

The client details view provides a comprehensive overview of client records with tabbed navigation.

| Tab              | Light Mode                                                                | Dark Mode                                                               |
| ---------------- | ------------------------------------------------------------------------- | ----------------------------------------------------------------------- | --------- |
| **Client Info**  | ![Light](docs/screenshots/client_info_desktop_1280x800_light.png)         | ![Dark](docs/screenshots/client_info_desktop_1280x800_dark.png)         |
| **Patients**     | ![Light](docs/screenshots/client_patients_desktop_1280x800_light.png)     | ![Dark](docs/screenshots/client_patients_desktop_1280x800_dark.png)     |
| **Financial**    | ![Light](docs/screenshots/client_financial_desktop_1280x800_light.png)    | ![Dark](docs/screenshots/client_financial_desktop_1280x800_dark.png)    |
| **Appointments** | ![Light](docs/screenshots/client_appointments_desktop_1280x800_light.png) | ![Dark](docs/screenshots/client_appointments_desktop_1280x800_dark.png) |
| **Boarding**     | ![Light](docs/screenshots/client_boarding_desktop_1280x800_light.png)     | ![Dark](docs/screenshots/client_boarding_desktop_1280x800_dark.png)     |
| **Tasks**        | ![Light](docs/screenshots/client_tasks_desktop_1280x800_light.png)        | ![Dark](docs/screenshots/client_tasks_desktop_1280x800_dark.png)        |
| **Reminders**    | ![Light](docs/screenshots/client_reminders_desktop_1280x800_light.png)    | ![Dark](docs/screenshots/client_reminders_desktop_1280x800_dark.png)    |
| **Forms**        | ![Light](docs/screenshots/client_forms_desktop_1280x800_light.png)        | ![Dark](docs/screenshots/client_forms_desktop_1280x800_dark.png)        |
| **Messaging**    | ![Light](docs/screenshots/client_messaging_desktop_1280x800_light.png)    | ![Dark](docs/screenshots/client_messaging_desktop_1280x800_dark.png)    | [cite: 1] |

### Client Management Dialogs (Add Record)

| Section          | Light Mode                                                                    | Dark Mode                                                                   |
| ---------------- | ----------------------------------------------------------------------------- | --------------------------------------------------------------------------- | --------- |
| **Patients**     | ![Light](docs/screenshots/client_patients_add_desktop_1280x800_light.png)     | ![Dark](docs/screenshots/client_patients_add_desktop_1280x800_dark.png)     |
| **Financial**    | ![Light](docs/screenshots/client_financial_add_desktop_1280x800_light.png)    | ![Dark](docs/screenshots/client_financial_add_desktop_1280x800_dark.png)    |
| **Appointments** | ![Light](docs/screenshots/client_appointments_add_desktop_1280x800_light.png) | ![Dark](docs/screenshots/client_appointments_add_desktop_1280x800_dark.png) |
| **Boarding**     | ![Light](docs/screenshots/client_boarding_add_desktop_1280x800_light.png)     | ![Dark](docs/screenshots/client_boarding_add_desktop_1280x800_dark.png)     |
| **Tasks**        | ![Light](docs/screenshots/client_tasks_add_desktop_1280x800_light.png)        | ![Dark](docs/screenshots/client_tasks_add_desktop_1280x800_dark.png)        |
| **Reminders**    | ![Light](docs/screenshots/client_reminders_add_desktop_1280x800_light.png)    | ![Dark](docs/screenshots/client_reminders_add_desktop_1280x800_dark.png)    |
| **Forms**        | ![Light](docs/screenshots/client_forms_add_desktop_1280x800_light.png)        | ![Dark](docs/screenshots/client_forms_add_desktop_1280x800_dark.png)        |
| **Messaging**    | ![Light](docs/screenshots/client_messaging_add_desktop_1280x800_light.png)    | ![Dark](docs/screenshots/client_messaging_add_desktop_1280x800_dark.png)    | [cite: 1] |

### Responsive Audit (Phone & Tablet)

Standardized phone and tablet captures (`<route>_<orientation>_<width>x<height>_<theme>.png`) in portrait and landscape orientations:

- **Phone Portrait**: `390x844` (`phone_portrait_390x844`)
- **Phone Landscape**: `844x390` (`phone_landscape_844x390`)
- **Tablet Portrait**: `768x1024` (`tablet_portrait_768x1024`)
- **Tablet Landscape**: `1024x768` (`tablet_landscape_1024x768`)

| View (Light Mode) | Phone Portrait (`390x844`)                                                        | Phone Landscape (`844x390`)                                                         | Tablet Portrait (`768x1024`)                                                         | Tablet Landscape (`1024x768`)                                                          |
| ----------------- | --------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------- |
| **Dashboard**     | ![Phone Portrait](docs/screenshots/dashboard_phone_portrait_390x844_light.png)    | ![Phone Landscape](docs/screenshots/dashboard_phone_landscape_844x390_light.png)    | ![Tablet Portrait](docs/screenshots/dashboard_tablet_portrait_768x1024_light.png)    | ![Tablet Landscape](docs/screenshots/dashboard_tablet_landscape_1024x768_light.png)    |
| **Patients**      | ![Phone Portrait](docs/screenshots/patients_phone_portrait_390x844_light.png)     | ![Phone Landscape](docs/screenshots/patients_phone_landscape_844x390_light.png)     | ![Tablet Portrait](docs/screenshots/patients_tablet_portrait_768x1024_light.png)     | ![Tablet Landscape](docs/screenshots/patients_tablet_landscape_1024x768_light.png)     |
| **Clients**       | ![Phone Portrait](docs/screenshots/clients_phone_portrait_390x844_light.png)      | ![Phone Landscape](docs/screenshots/clients_phone_landscape_844x390_light.png)      | ![Tablet Portrait](docs/screenshots/clients_tablet_portrait_768x1024_light.png)      | ![Tablet Landscape](docs/screenshots/clients_tablet_landscape_1024x768_light.png)      |
| **Appointments**  | ![Phone Portrait](docs/screenshots/appointments_phone_portrait_390x844_light.png) | ![Phone Landscape](docs/screenshots/appointments_phone_landscape_844x390_light.png) | ![Tablet Portrait](docs/screenshots/appointments_tablet_portrait_768x1024_light.png) | ![Tablet Landscape](docs/screenshots/appointments_tablet_landscape_1024x768_light.png) |

## Authentication & Role-Based Access Control

The application uses **JWT-based authentication** with role-based access control (RBAC). All API endpoints are secured and require a valid JWT token. The Angular frontend handles login, token storage, and automatic token injection via an HTTP interceptor.

### Login Page

| Login Screen                                        | Quick-Fill Role Selection                               |
| --------------------------------------------------- | ------------------------------------------------------- |
| ![Login Page](docs/screenshots/auth_login_page.png) | ![Login Filled](docs/screenshots/auth_login_filled.png) |

### Authenticated Dashboard

| Full App Layout (Admin view with Settings)          | Toolbar with User Info                                            |
| --------------------------------------------------- | ----------------------------------------------------------------- |
| ![App Layout](docs/screenshots/auth_app_layout.png) | ![Dashboard Toolbar](docs/screenshots/auth_dashboard_toolbar.png) |

### User Roles

| Role           | Label          | Permissions                                             |
| :------------- | :------------- | :------------------------------------------------------ |
| `OFFICE_ADMIN` | Office Admin   | Full access: all data, clinic settings, user management |
| `DOCTOR`       | Veterinarian   | Clinical data: patients, appointments, medical history  |
| `TECH`         | Vet Technician | Patient data read/write; no settings access             |
| `CLIENT`       | Client         | Client portal access (future feature)                   |

### Development Test Accounts

All accounts use password: **`Password123!`**

| Role           | Email                           |
| :------------- | :------------------------------ |
| Office Admin   | `admin@springfieldvet.com`      |
| Veterinarian   | `dr.smith@springfieldvet.com`   |
| Veterinarian   | `dr.johnson@springfieldvet.com` |
| Vet Technician | `tech@springfieldvet.com`       |
| Client         | `sarah.johnson@email.com`       |

> **Note:** The login page includes **Quick-Fill buttons** for each role to simplify local development and testing.

### API Authentication (Swagger)

The Swagger UI at `/api-docs` supports full JWT authentication:

1. Call `POST /api/auth/login` with your email and password.
2. Copy the `access_token` from the response.
3. Click the **Authorize 🔓** button in Swagger and paste the token.
4. All subsequent Swagger requests will include `Authorization: Bearer <token>`.

````bash
# Example login request
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email": "admin@springfieldvet.com", "password": "Password123!"}'
```[cite: 1]

## Tools & Documentation

- **Swagger UI (API Docs)**: [http://localhost:3000/api-docs](http://localhost:3000/api-docs)
- **Prisma Studio (DB Manager)**: [http://localhost:5555](http://localhost:5555) (Run `npm run db:studio`)

## Documentation Maintenance

### Generating Screenshots

The screenshots in this `README.md` and the `docs/screenshots` directory are automatically generated to ensure consistency across Light and Dark modes.

To refresh all screenshots:

1. Ensure the application is running (`npm start`).
2. Run the generation script:
   ```bash
   # Desktop (1280x800)
   node docs/maintenance/generate_screenshots.js

   # Phone & tablet portrait/landscape audit
   node docs/maintenance/generate_screenshots.js --responsive

   # Desktop + phone & tablet audit
   node docs/maintenance/generate_screenshots.js --all

````

This script uses Playwright to:

- Navigate to all key application routes.
- Capture screenshots in both **Light** and **Dark** modes.
- Save the results directly to `docs/screenshots/`.

## Project Structure

- `vet-clinic`: Angular Frontend with Material Design.
- `api`: NestJS Backend.
- `shared-types`: Shared TypeScript interfaces and DTOs.
- `prisma`: Database schema and migrations.
- `docker`: Docker entrypoint and related scripts.

## Technical Details

- **Frontend**: Angular + Angular Material. Responsive design for mobile, tablet, and desktop.
- **Backend**: NestJS for a structured, scalable API.
- **Database**: Prisma ORM with PostgreSQL.
- **Authentication**: Passport.js + JWT (RS256). Dual token extraction supports both HttpOnly cookies (browser) and `Authorization: Bearer` headers (Swagger / REST clients). Passwords hashed with bcrypt (12 rounds).
- **Authorization**: Custom `RolesGuard` with `@Roles()` decorator enforces role-based access on all API controllers. Angular `authGuard` and `roleGuard` protect frontend routes.
- **Deployment**: Fully containerized with Docker Compose (PostgreSQL + App in a single `docker compose up`).
