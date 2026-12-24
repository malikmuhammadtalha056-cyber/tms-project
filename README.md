# Transport Management System (TMS) — Group 7 (University of Chakwal)

Full-stack web project with **React + Vite** (Frontend), **Python + Flask REST API** (Backend), and **MySQL 8+** (Database) with JWT role-based login.

---

## Folder Structure
- `backend/` — Flask API (`app.py`), seed script (`seed.py`), Python packages (`requirements.txt`), config template (`.env.example`)
- `frontend/` — React + Vite app (`src/`, `index.html`, `package.json`, `package-lock.json`)
- `database/`
  - `tms_full_backup.sql` — **Complete MySQL backup** (tables + current live data — recommended!)
  - `tms_schema.sql` — Empty database schema only (tables without data)
- `setup_friend.bat` — One-click dependency setup script (Windows)
- `run_tms.bat` — One-click launcher for Backend + Frontend (Windows)

---

## Step 1: Required Software (Install before running)
1. **Python 3.10+** — During installation, tick **"Add Python to PATH"**.
2. **Node.js LTS** (includes `npm`).
3. **MySQL Server 8+** and **MySQL Workbench**.

---

## Step 2: Import the SQL Database
1. Open **MySQL Workbench** and connect to your local MySQL server (`localhost:3306`).
2. Click **File → Open SQL Script...** and select **`database/tms_full_backup.sql`**.
3. Click the **Execute (⚡ lightning icon)** button to run the full script.
   - This creates the `tms_db` database, all 7 tables, and all saved data.

*(Alternative: If you only want fresh demo data, execute `database/tms_schema.sql` instead, and after Step 3 run `backend\venv\Scripts\python.exe backend\seed.py`.)*

---

## Step 3: Setup Dependencies & MySQL Password

### Option A — Easy One-Click Setup (Windows)
1. Double-click **`setup_friend.bat`**.
2. It will automatically:
   - Create `backend\venv` and install all Python packages (`pip install -r requirements.txt`).
   - Install all frontend packages (`npm install` inside `frontend/`).
   - Create `backend\.env` from `backend\.env.example` and open it in Notepad.
3. In **`backend\.env`**, replace `YOUR_MYSQL_PASSWORD` with your laptop's MySQL password and save (`Ctrl+S`):
   ```env
   DATABASE_URL=mysql+pymysql://root:YOUR_MYSQL_PASSWORD@localhost:3306/tms_db
   JWT_SECRET_KEY=replace-with-a-long-random-secret
   ```

### Option B — Manual Terminal Setup
**Backend:**
```powershell
cd backend
python -m venv venv
.\venv\Scripts\Activate.ps1
pip install -r requirements.txt
copy .env.example .env
# Edit .env and set your MySQL password in DATABASE_URL
```
**Frontend (second terminal):**
```powershell
cd frontend
npm install
```

---

## Step 4: Run the Project (Presentation Time)
- **Easy way:** Double-click **`run_tms.bat`**.
  - Backend starts at `http://127.0.0.1:5000`
  - Frontend starts at `http://localhost:5173` and opens automatically in your browser.
- **Manual way:** Run `python app.py` inside `backend\` (with venv active) and `npm run dev` inside `frontend\` in two separate terminals.
- **Keep both terminal windows open** while giving the presentation!

---

## Step 5: Demo Login Accounts (Password for all: `Pass123!`)
| Role | Email | Password | What to show in Presentation |
|---|---|---|---|
| **Admin** | `admin@uoc.edu.pk` | `Pass123!` | Overview KPIs, add/edit Vehicles, Drivers, Routes, Schedules, Students, Trips, Reports |
| **Driver** | `driver@uoc.edu.pk` | `Pass123!` | View assigned trips and manually update trip status (`On Route` / `Delayed`) & current stop |
| **Student** | `student@uoc.edu.pk` | `Pass123!` | View assigned route, schedules, and live trip status |
| **Management** | `management@uoc.edu.pk` | `Pass123!` | View fleet overview and status reports |

---

## Troubleshooting
- **"API offline" or database error:** Check that MySQL service is running, `tms_db` was imported from `database/tms_full_backup.sql`, and your MySQL password in `backend/.env` is correct.
- **Port already in use:** Close any old `python app.py` or `vite` terminal windows and run `run_tms.bat` again.
- **SRS Note:** Driver trip status and current stop are updated manually in the app (no hardware GPS tracking).
