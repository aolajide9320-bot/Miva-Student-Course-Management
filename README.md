# 📚 MIVA Course Tracker — Student Course Management System

A modern, responsive single-page web application (SPA) for students to manage their academic courses, track credit units, and monitor semester progression. Built as a course project for **COS 201 — Computer Programming I** at **Miva Open University**.

---

## ✨ Features

### 🏠 Dashboard
- At-a-glance summary cards showing **Total Courses**, **Total Credit Units**, and **Last Saved** timestamp
- Quick-view table of all registered courses
- Real-time statistics that update automatically as courses are added or removed

### 📋 Course Directory
- Full table view of all courses with code, title, and credit units
- Sortable columns for easy organization
- Inline action buttons for **editing** and **deleting** courses
- Live table filter to quickly narrow down results

### 🔍 Smart Search
- Dedicated search view with live, case-insensitive course lookup
- Visual highlighting for exact code matches
- Warning states when no results are found

### 💾 Data Persistence & File I/O
- **Auto-Save**: Every change (add, update, delete) is automatically persisted to `localStorage`
- **JSON Export**: Download your entire course registry as a timestamped JSON file (e.g., `miva_courses_2026-07-16.json`)
- **JSON Import**: Upload a previously exported JSON backup via file browser or drag-and-drop — duplicates are detected and skipped automatically
- **Activity Log**: Tracks recent import/export operations with timestamps

### ➕ Add & Edit Courses
- Clean modal form with real-time field validation
- Credit units constrained to a valid range (1–6)
- Duplicate course code detection with descriptive error messages
- Visual error borders and inline messages for invalid inputs

---

## 🏗️ Architecture

The application is structured with a clean separation of concerns using four ES6 classes:

| Class | Responsibility |
|---|---|
| **`Course`** | Data model — represents a single course (code, title, units) with serialization/deserialization support |
| **`CourseManager`** | Business logic — CRUD operations, recursive search & unit computation, localStorage persistence, JSON import/export |
| **`UIController`** | View layer — DOM manipulation, view switching, rendering, modals, toast notifications, form validation |
| **`App`** | Application controller — initializes components, wires up event listeners, coordinates manager ↔ UI interactions |

### Key Technical Highlights

- **Recursion**: Course search (`searchByCode`) and total unit computation (`computeTotalUnits`) are implemented using recursive algorithms with explicit base and recursive cases
- **Object-Oriented Design**: Proper encapsulation with ES6 classes, factory methods (`Course.fromJSON`), and serialization (`toJSON`)
- **Exception Handling**: Multi-layer error handling with `try/catch` blocks for input validation, business logic, and file I/O
- **Iteration**: Loops used extensively for table rendering, navigation state management, and data processing

---

## 📂 Project Structure

```
Miva-Student-Course-Management/
├── index.html          # Main HTML file with the complete UI layout
├── app.js              # Application logic (all four ES6 classes)
├── style.css           # Custom CSS animations, transitions, and responsive styles
├── courses.json        # Default course data (7 courses, 16 total units)
├── system_report.md    # Technical report documenting the system design
└── README.md           # This file
```

---

## 🚀 Getting Started

### Prerequisites

- A modern web browser (Chrome, Firefox, Edge, Safari)
- No build tools, package managers, or servers required

### Running Locally

1. **Clone the repository**:
   ```bash
   git clone https://github.com/aolajide9320-bot/Miva-Student-Course-Management.git
   cd Miva-Student-Course-Management
   ```

2. **Open the application**:
   - Simply open `index.html` in your web browser
   - Or use a local development server:
     ```bash
     # Using Python
     python -m http.server 8000

     # Using Node.js
     npx serve .
     ```

3. **Start managing courses** — the app will auto-populate with default courses from `courses.json` on first load.

---

## 🎨 Design System

The UI follows a **Material Design 3**–inspired design system with:

- **Color Palette**: Navy (`#122A44`) and Tan/Gold (`#C9A574`) brand colors with a carefully curated semantic color system
- **Typography**: [Inter](https://fonts.google.com/specimen/Inter) font family throughout
- **Icons**: [Material Symbols Outlined](https://fonts.google.com/icons) icon set
- **Styling**: Tailwind CSS with a custom theme configuration
- **Animations**: Smooth view transitions, modal animations, and toast slide-ins using CSS keyframes and cubic-bezier easing

### Responsive Design
- Desktop: Fixed sidebar navigation with full-width content area
- Mobile: Collapsible sidebar with hamburger menu toggle

---

## 📊 Default Course Data

The application ships with 7 courses pre-loaded:

| Code | Title | Units |
|---|---|---|
| COS 201 | Computer Programming I | 3 |
| CSC 203 | Discrete Structures | 2 |
| ENT 211 | Entrepreneurship and Innovation | 2 |
| IFT 211 | Digital Logic Design | 2 |
| MIVA-SEN 203 | Software Requirements Engineering | 3 |
| MTH 201 | Mathematical Methods I | 2 |
| SEN 201 | Introduction to Software Engineering | 2 |

**Total: 16 credit units**

---

## 🧪 COS 201 Requirements Compliance

This project fulfills all primary assessment criteria for COS 201 — Computer Programming I:

| Requirement | Implementation |
|---|---|
| Classes and Objects | `Course`, `CourseManager`, `UIController`, `App` classes |
| Methods | CRUD operations, search, computation, rendering, validation |
| Decision-Making | View switching, form validation, duplicate detection |
| String Processing | Trimming, case normalization, code formatting |
| Iteration (Loops) | Table rendering, navigation updates, data processing |
| Recursion | `searchByCode()` and `computeTotalUnits()` |
| Exception Handling | Multi-layer `try/catch` for validation, I/O, and business logic |
| File I/O | JSON export/download, JSON import/upload, `localStorage` persistence |
| GUI | Full single-page application with responsive design |

---

## 🛠️ Technologies Used

- **HTML5** — Semantic markup and structure
- **CSS3** — Custom animations, transitions, and responsive layout
- **JavaScript (ES6+)** — Classes, modules, arrow functions, template literals
- **Tailwind CSS** — Utility-first styling via CDN
- **Google Fonts** — Inter typeface
- **Material Symbols** — Icon set
- **Web APIs** — `localStorage`, `FileReader`, `Blob`, Drag & Drop

---

## 📜 License

This project was developed as an academic assignment for **COS 201 — Computer Programming I** at **Miva Open University**.

---

## 👤 Author

**aolajide9320-bot**  
Miva Open University  
COS 201 — Computer Programming I
