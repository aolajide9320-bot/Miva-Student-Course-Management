# Student Course Management System — Technical Report
**Course:** COS 201 — Computer Programming I  
**Institution:** Miva Open University  

---

## 1. System Overview & Running State
The **Student Course Management System** (MIVA Course Tracker) is a modern, responsive single-page web application (SPA) designed to help students track their academic courses and monitor credit progression. It complies with all primary COS 201 requirements, incorporating object-oriented design, recursion, iteration, error handling, persistent data storage, file input/output, and a custom-designed graphical user interface (GUI).

Below is a screenshot of the system running, demonstrating the auto-population of the academic course load:

![Miva Course Tracker Dashboard running with default courses loaded](C:/Users/User/.gemini/antigravity-ide/brain/bc805fcd-ce4a-4e71-9ef1-e2368f25db27/course_tracker_dashboard_1784167522690.png)

---

## 2. Major Features & Architecture

The application is structured into four main ES6 classes to maintain a clean separation of concerns:

### A. Dashboard & Course Directory
- Displays summary statistics: **Total Courses** currently registered, **Total Units** calculated, and the **Last Saved** timestamp.
- Dynamically generates a clean table showing course codes, titles, and credit units.
- Includes a live table view with action buttons for editing or deleting courses.

### B. Inline live-search and Filtering
- Students can search or filter courses live as they type.
- An independent, dedicated Search view allows focused course lookups with success highlights for exact code matches and warning states for queries with no results.

### C. Persistent Storage & File I/O
- **Auto-Persistence**: Auto-saves every modification (add, update, delete) to the browser's `localStorage`.
- **JSON Export**: Serializes the current program registry state to a downloadable JSON file, generating a timestamped file name (e.g., `miva_courses_2026-07-16.json`).
- **JSON Import**: Reads local JSON backup files via the HTML5 `FileReader` API (supporting drag-and-drop or file browsing), merges incoming courses, detects duplicates, and imports records.

---

## 3. Challenges & Exception Handling

Robust validation and exception management were integrated at multiple layers:

### Field Validation
Form inputs are validated in real-time. If a user inputs empty fields or credits outside the acceptable range (1 to 6 units), visual warning borders and descriptive error messages are shown:
```javascript
if (!units || isNaN(parseFloat(units)) || parseFloat(units) < 1 || parseFloat(units) > 6) {
    this.ui.showFieldError('units', 'Units must be between 1 and 6.');
    hasError = true;
}
```

### Business Logic Exceptions
To prevent data corruption or inconsistencies, the `CourseManager` throws explicit errors if duplicates are registered. For example:
```javascript
for (let i = 0; i < this.courses.length; i++) {
    if (this.courses[i].code === code) {
        throw new Error(`A course with code "${code}" already exists.`);
    }
}
```

### File I/O & Parsing Safeguards
File imports are wrapped in `try/catch` statements. If a file is uploaded that is not a JSON file or has a corrupted schema, the application intercepts the crash, logs the incident, and fires a red toast notification:
```javascript
try {
    const data = JSON.parse(jsonString);
    if (!data.courses || !Array.isArray(data.courses)) {
        throw new Error("Invalid file format: missing 'courses' array.");
    }
    // processing ...
} catch (error) {
    this.manager.addActivityLog(error.message, 'error', 'Import Failed');
    this.ui.showToast(error.message, 'error');
}
```

---

## 4. Implementation of Recursion

In compliance with the COS 201 academic assessment criteria, recursion is utilized for core search and calculation tasks, bypassing default iterative array methods (`filter`, `reduce`).

### A. Recursive Course Search
The `searchByCode` method uses linear tail recursion to traverse the course list. It isolates matches using case-insensitive lookup:
- **Base Case**: The index matches or exceeds the array length, returning the collected results.
- **Recursive Step**: Evaluates the course at `index`. If it matches, it is pushed to `results`. The method then calls itself with `index + 1`.

```javascript
searchByCode(query, list = this.courses, index = 0, results = []) {
    // Base Case
    if (index >= list.length) {
        return results;
    }

    const currentCourse = list[index];
    const normalizedQuery = query.trim().toUpperCase();
    const normalizedCode = currentCourse.code.toUpperCase();

    if (normalizedCode.includes(normalizedQuery)) {
        results.push(currentCourse);
    }

    // Recursive Case
    return this.searchByCode(query, list, index + 1, results);
}
```

### B. Recursive Unit Summation
The total semester units are computed recursively via `computeTotalUnits`:
- **Base Case**: If `index` is out of bounds, return `0`.
- **Recursive Step**: Adds the unit weight of the course at the current index to the recursive result of the remaining courses.

```javascript
computeTotalUnits(list = this.courses, index = 0) {
    // Base Case
    if (index >= list.length) {
        return 0;
    }

    // Recursive Case
    return list[index].units + this.computeTotalUnits(list, index + 1);
}
```
Using recursion guarantees O(N) traversal performance while demonstrating advanced control flow within the program's business logic layer.
