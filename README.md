# Student Management System

A simple, front-end **Student Management System** for managing students, teachers, classes, attendance, and exam records. Built with plain HTML, CSS, and JavaScript and runs entirely in the browser using `localStorage` for data storage.

## Features

- **Login** (demo front-end auth)
- **Dashboard** overview with key stats and recent activity
- **Students**: add, edit, view details, delete, search/filter
- **Teachers**: add, edit, delete
- **Classes**: add, edit, delete, assign adviser, see student counts
- **Attendance**: take attendance per class/date, view saved records
- **Exams**: create exams per class, record and review scores
- **Responsive layout** with sidebar navigation
- **Demo data** seeded automatically on first run

## Tech Stack

- HTML5
- CSS3 (custom, no framework)
- Vanilla JavaScript
- Browser `localStorage` (no backend)

## Project Structure

```text
Student-Management-System/
├── index.html                # Redirects to login
├── login.html                # Sign-in page
├── dashboard.html            # Main dashboard
├── attendance/
│   └── attendance.html
├── class/
│   └── class.html
├── exam/
│   └── exam.html
├── students/
│   ├── list.html
│   ├── add-student.html
│   └── student-detail.html
├── teacher/
│   └── teacher.html
├── css/
│   ├── style.css             # Base styles/components
│   ├── dashboard.css         # Layout/dashboard styles
│   └── responsive.css        # Responsive rules
└── js/
    ├── app.js                # Shared helpers, storage, layout/auth guard
    ├── auth.js               # Login handling
    ├── dashboard.js          # Dashboard stats/rendering
    ├── student.js            # Student list
    ├── student-form.js       # Add/edit student
    ├── student-detail.js     # Student detail view
    ├── teacher.js            # Teacher CRUD
    ├── class.js              # Class CRUD
    ├── attendance.js         # Attendance recording
    └── exam.js               # Exams and scores
```

## Getting Started

No build step or dependencies required.

1. Download/clone the project.
2. Open `index.html` (or `login.html`) in a browser.
   - For the best experience, serve it with a simple local static server (optional), e.g.:
     - VS Code "Live Server" extension, or
     - `python -m http.server` (then open the shown URL)

## Demo Login

- **Username:** `admin`
- **Password:** `admin123`

## Notes

- This is a front-end demo. Authentication is not secure and data is stored only in your browser's `localStorage`.
- Clearing browser site data will reset the app to its initial seeded demo state.
- To reset manually, clear `localStorage` keys starting with `sms_`.

## Possible Next Improvements

- Real backend (API + database)
- Proper authentication and roles
- Import/export data
- Pagination for large lists
- Attendance reports and analytics
- Print/export report cards
