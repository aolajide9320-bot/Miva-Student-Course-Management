/**
 * =====================================================================
 * COS 201 PROGRAMMING I — Student Course Management System
 * =====================================================================
 * 
 * This application demonstrates:
 *   - Proper use of classes and objects
 *   - Methods for performing various operations
 *   - Logical decision-making for menu selection
 *   - Effective handling of invalid input
 *   - Simple string processing (trimming, casing, validation)
 *   - Clean and structured coding style
 *   - Use of iteration (loops)
 *   - Use of recursive features (search & total unit computation)
 *   - Appropriate error handling through exceptions
 *   - File reading and writing for saving/loading the course list
 *   - A simple graphical user interface (GUI)
 * 
 * Author: Student — MIVA Open University
 * Course: COS 201 Programming I
 * =====================================================================
 */

// =====================================================================
// CLASS: Course
// Represents a single course with code, title, and credit units.
// =====================================================================
class Course {
    /**
     * Creates a new Course instance.
     * @param {string} code  - The course code (e.g., "COS201").
     * @param {string} title - The course title (e.g., "Data Structures").
     * @param {number} units - The credit units (between 1 and 6).
     */
    constructor(code, title, units) {
        // String processing: trim whitespace and capitalize code
        this.code = String(code).trim().toUpperCase();
        // String processing: trim whitespace and apply title casing
        this.title = String(title).trim();
        // Parse and validate units as a number
        this.units = parseFloat(units);
    }

    /**
     * Converts the Course to a plain JSON-compatible object.
     * Used for serialization when saving to file.
     * @returns {Object} A plain object with code, title, and units.
     */
    toJSON() {
        return {
            code: this.code,
            title: this.title,
            units: this.units
        };
    }

    /**
     * Factory method to create a Course from a parsed JSON object.
     * Used for deserialization when loading from file.
     * @param {Object} obj - A plain object with code, title, and units.
     * @returns {Course} A new Course instance.
     */
    static fromJSON(obj) {
        return new Course(obj.code, obj.title, obj.units);
    }
}

// =====================================================================
// CLASS: CourseManager
// Manages the internal collection of courses and provides operations
// for adding, searching, computing, saving, and loading courses.
// =====================================================================
class CourseManager {
    constructor() {
        /** @type {Course[]} Internal array storing all courses */
        this.courses = [];
        /** @type {Array} Activity log for save/load operations */
        this.activityLog = [];
        /** @type {string|null} Timestamp of last save */
        this.lastSaved = null;
    }

    /**
     * Adds a new course to the collection.
     * Validates all inputs and checks for duplicate course codes.
     * 
     * @param {string} code  - The course code.
     * @param {string} title - The course title.
     * @param {number} units - The credit units.
     * @returns {Object} Result object with success status and message.
     * 
     * DEMONSTRATES: Error handling, string processing, validation
     */
    addCourse(code, title, units) {
        try {
            // String processing: trim and capitalize
            code = String(code).trim().toUpperCase();
            title = String(title).trim();
            units = parseFloat(units);

            // Validate course code is not empty
            if (!code || code.length === 0) {
                throw new Error("Course code is required.");
            }

            // Validate course title is not empty
            if (!title || title.length === 0) {
                throw new Error("Course title is required.");
            }

            // Validate units are within acceptable range
            if (isNaN(units) || units < 1 || units > 6) {
                throw new Error("Units must be between 1 and 6.");
            }

            // Check for duplicate course code using a loop
            for (let i = 0; i < this.courses.length; i++) {
                if (this.courses[i].code === code) {
                    throw new Error(`A course with code "${code}" already exists.`);
                }
            }

            // Create and add the new course object
            const newCourse = new Course(code, title, units);
            this.courses.push(newCourse);

            // Auto-save to localStorage after adding
            this.saveToLocalStorage();

            return { success: true, message: `Course "${code}" added successfully.`, course: newCourse };
        } catch (error) {
            // Error handling through exceptions
            return { success: false, message: error.message };
        }
    }

    /**
     * Updates an existing course.
     * 
     * @param {string} oldCode - The course code before update.
     * @param {string} newCode - The updated course code.
     * @param {string} title   - The updated course title.
     * @param {number} units   - The updated credit units.
     * @returns {Object} Result object with success status and message.
     */
    updateCourse(oldCode, newCode, title, units) {
        try {
            oldCode = String(oldCode).trim().toUpperCase();
            newCode = String(newCode).trim().toUpperCase();
            title = String(title).trim();
            units = parseFloat(units);

            // Validate inputs
            if (!newCode || newCode.length === 0) {
                throw new Error("Course code is required.");
            }
            if (!title || title.length === 0) {
                throw new Error("Course title is required.");
            }
            if (isNaN(units) || units < 1 || units > 6) {
                throw new Error("Units must be between 1 and 6.");
            }

            // Find index of the course being updated
            const index = this.courses.findIndex(c => c.code === oldCode);
            if (index === -1) {
                throw new Error(`Course "${oldCode}" not found.`);
            }

            // Check for duplicates if code is changed
            if (oldCode !== newCode) {
                for (let i = 0; i < this.courses.length; i++) {
                    if (this.courses[i].code === newCode) {
                        throw new Error(`A course with code "${newCode}" already exists.`);
                    }
                }
            }

            // Update course
            this.courses[index] = new Course(newCode, title, units);

            // Auto-save
            this.saveToLocalStorage();

            return { success: true, message: `Course "${newCode}" updated successfully.` };
        } catch (error) {
            return { success: false, message: error.message };
        }
    }

    /**
     * Returns all stored courses.
     * @returns {Course[]} Array of all courses.
     */
    getAllCourses() {
        return this.courses;
    }

    /**
     * RECURSIVE FUNCTION: Searches for courses matching a code query.
     * 
     * This function recursively walks through the course array, comparing
     * each element's code against the search query. It accumulates matches
     * into a results array and returns them when the base case is reached.
     * 
     * @param {string}   query   - The search query string.
     * @param {Course[]} list    - The list to search (defaults to all courses).
     * @param {number}   index   - Current index in the recursive traversal.
     * @param {Course[]} results - Accumulator for matching courses.
     * @returns {Course[]} Array of matching courses.
     * 
     * DEMONSTRATES: Recursion (recursive search function)
     */
    searchByCode(query, list = this.courses, index = 0, results = []) {
        // Base case: we've examined all courses in the list
        if (index >= list.length) {
            return results;
        }

        // String processing: case-insensitive comparison
        const currentCourse = list[index];
        const normalizedQuery = query.trim().toUpperCase();
        const normalizedCode = currentCourse.code.toUpperCase();

        // Check if the current course code contains the query
        if (normalizedCode.includes(normalizedQuery)) {
            results.push(currentCourse);
        }

        // Recursive case: move to the next course in the list
        return this.searchByCode(query, list, index + 1, results);
    }

    /**
     * RECURSIVE FUNCTION: Computes the total number of credit units.
     * 
     * This function recursively sums the units of each course in the list.
     * At each step, it adds the units of the course at the current index
     * to the sum of all remaining courses (computed recursively).
     * 
     * @param {Course[]} list  - The list of courses (defaults to all courses).
     * @param {number}   index - Current index in the recursive traversal.
     * @returns {number} Total credit units.
     * 
     * DEMONSTRATES: Recursion (recursive count/sum function)
     */
    computeTotalUnits(list = this.courses, index = 0) {
        // Base case: no more courses to sum
        if (index >= list.length) {
            return 0;
        }

        // Recursive case: current course units + sum of remaining courses
        return list[index].units + this.computeTotalUnits(list, index + 1);
    }

    /**
     * Deletes a course by its code.
     * @param {string} code - The course code to delete.
     * @returns {Object} Result object with success status and message.
     * 
     * DEMONSTRATES: Error handling, iteration (loop to find course)
     */
    deleteCourse(code) {
        try {
            const normalizedCode = code.trim().toUpperCase();
            const originalLength = this.courses.length;

            // Use a loop to find and remove the course
            this.courses = this.courses.filter(course => course.code !== normalizedCode);

            if (this.courses.length === originalLength) {
                throw new Error(`Course "${normalizedCode}" not found.`);
            }

            // Auto-save to localStorage
            this.saveToLocalStorage();

            return { success: true, message: `Course "${normalizedCode}" deleted.` };
        } catch (error) {
            return { success: false, message: error.message };
        }
    }

    /**
     * Saves the current course list to browser localStorage.
     * 
     * DEMONSTRATES: File writing (persistence), error handling
     */
    saveToLocalStorage() {
        try {
            const data = {
                courses: this.courses.map(c => c.toJSON()),
                lastSaved: new Date().toISOString(),
                activityLog: this.activityLog
            };
            localStorage.setItem('miva_course_data', JSON.stringify(data));
            this.lastSaved = data.lastSaved;
        } catch (error) {
            console.error("Failed to save to localStorage:", error);
        }
    }

    /**
     * Loads the course list from browser localStorage.
     * 
     * DEMONSTRATES: File reading, deserialization, error handling
     */
    loadFromLocalStorage() {
        try {
            const raw = localStorage.getItem('miva_course_data');
            if (!raw) return false;

            const data = JSON.parse(raw);

            if (data.courses && Array.isArray(data.courses)) {
                this.courses = data.courses.map(obj => Course.fromJSON(obj));
            }
            if (data.lastSaved) {
                this.lastSaved = data.lastSaved;
            }
            if (data.activityLog && Array.isArray(data.activityLog)) {
                this.activityLog = data.activityLog;
            }
            return true;
        } catch (error) {
            console.error("Failed to load from localStorage:", error);
            return false;
        }
    }

    /**
     * Exports the course list as a JSON string for file download.
     * 
     * DEMONSTRATES: File writing (serialization to JSON file)
     * 
     * @returns {string} JSON string of all courses.
     */
    exportToJSON() {
        const exportData = {
            application: "MIVA Course Tracker",
            exportDate: new Date().toISOString(),
            totalCourses: this.courses.length,
            totalUnits: this.computeTotalUnits(),
            courses: this.courses.map(c => c.toJSON())
        };
        return JSON.stringify(exportData, null, 2);
    }

    /**
     * Imports courses from a JSON string (loaded from a file).
     * Merges imported courses with existing ones, skipping duplicates.
     * 
     * DEMONSTRATES: File reading, parsing, error handling, iteration
     * 
     * @param {string} jsonString - The JSON content to import.
     * @returns {Object} Result object with success status and message.
     */
    importFromJSON(jsonString) {
        try {
            const data = JSON.parse(jsonString);

            // Validate the structure
            if (!data.courses || !Array.isArray(data.courses)) {
                throw new Error("Invalid file format: missing 'courses' array.");
            }

            let imported = 0;
            let skipped = 0;

            // Iterate through imported courses
            for (let i = 0; i < data.courses.length; i++) {
                const obj = data.courses[i];

                // Validate each course object
                if (!obj.code || !obj.title || obj.units === undefined) {
                    skipped++;
                    continue;
                }

                // Check for duplicate using string comparison
                const codeNormalized = String(obj.code).trim().toUpperCase();
                const isDuplicate = this.courses.some(c => c.code === codeNormalized);

                if (!isDuplicate) {
                    this.courses.push(Course.fromJSON(obj));
                    imported++;
                } else {
                    skipped++;
                }
            }

            // Auto-save after import
            this.saveToLocalStorage();

            return {
                success: true,
                message: `Imported ${imported} course(s). ${skipped > 0 ? `Skipped ${skipped} duplicate(s).` : ''}`
            };
        } catch (error) {
            return {
                success: false,
                message: error.message || "Failed to parse the file."
            };
        }
    }

    /**
     * Adds an entry to the activity log.
     * @param {string} message - Description of the activity.
     * @param {string} type    - "success" or "error".
     * @param {string} tag     - Tag label (e.g., "Export", "Import").
     */
    addActivityLog(message, type, tag) {
        this.activityLog.unshift({
            message: message,
            type: type,
            tag: tag,
            timestamp: new Date().toISOString()
        });
        // Keep only the last 20 entries
        if (this.activityLog.length > 20) {
            this.activityLog = this.activityLog.slice(0, 20);
        }
        this.saveToLocalStorage();
    }
}

// =====================================================================
// CLASS: UIController
// Handles all DOM manipulation, view switching, form handling, 
// rendering, and toast notifications for the GUI.
// =====================================================================
class UIController {
    constructor() {
        // Cache DOM elements for efficient access
        this.views = {
            dashboard: document.getElementById('view-dashboard'),
            allcourses: document.getElementById('view-allcourses'),
            search: document.getElementById('view-search'),
            saveload: document.getElementById('view-saveload')
        };
        /** @type {boolean} Sort order toggle for All Courses view */
        this.allCoursesSortAsc = true;
        this.navLinks = document.querySelectorAll('.nav-link');
        this.modal = document.getElementById('add-course-modal');
        this.toastContainer = document.getElementById('toast-container');
    }

    /**
     * Switches the visible view by hiding all views and showing the selected one.
     * Also updates the active state on navigation links.
     * 
     * DEMONSTRATES: Logical decision-making for menu selection, iteration
     * 
     * @param {string} viewName - The name of the view to display.
     */
    switchView(viewName) {
        // Hide all views using a loop (iteration)
        Object.values(this.views).forEach(view => {
            view.classList.remove('active');
        });

        // Show the selected view
        if (this.views[viewName]) {
            this.views[viewName].classList.add('active');
        }

        // Update nav link active states using a loop (iteration)
        this.navLinks.forEach(link => {
            link.classList.remove('active');
            link.classList.add('text-on-primary-container/70');
            const icon = link.querySelector('.material-symbols-outlined');
            if (icon) icon.classList.remove('filled');

            if (link.dataset.view === viewName) {
                link.classList.add('active');
                link.classList.remove('text-on-primary-container/70');
                if (icon) icon.classList.add('filled');
            }
        });

        // Close sidebar on mobile after navigation
        document.getElementById('sidebar').classList.remove('open');
    }

    /**
     * Renders the dashboard view with summary statistics and course table.
     * 
     * DEMONSTRATES: Iteration (loop to build table rows), DOM manipulation
     * 
     * @param {Course[]} courses    - Array of all courses.
     * @param {number}   totalUnits - Total credit units (computed recursively).
     * @param {string|null} lastSaved - Timestamp of last save.
     */
    renderDashboard(courses, totalUnits, lastSaved) {
        // Update summary cards
        document.getElementById('stat-total-courses').textContent = courses.length;
        document.getElementById('stat-total-units').textContent = totalUnits;
        document.getElementById('stat-last-saved').textContent = lastSaved
            ? this.formatTimestamp(lastSaved)
            : 'Never';

        const tableBody = document.getElementById('course-table-body');
        const tableContainer = document.getElementById('course-table-container');
        const emptyState = document.getElementById('empty-state');
        const countBadge = document.getElementById('course-count-badge');

        // Decision-making: show table or empty state
        if (courses.length === 0) {
            tableContainer.classList.add('hidden');
            emptyState.classList.remove('hidden');
        } else {
            tableContainer.classList.remove('hidden');
            emptyState.classList.add('hidden');
            countBadge.textContent = `${courses.length} course${courses.length !== 1 ? 's' : ''}`;

            // Clear existing rows
            tableBody.innerHTML = '';

            // Iteration: loop through courses to build table rows
            for (let i = 0; i < courses.length; i++) {
                const course = courses[i];
                const row = document.createElement('tr');
                row.className = 'border-b border-border-subtle hover:bg-page-bg transition-colors group';
                row.innerHTML = `
                    <td class="py-stack-md px-unit font-label-md text-label-md text-primary">${this.escapeHtml(course.code)}</td>
                    <td class="py-stack-md px-unit font-body-md text-body-md text-on-surface">${this.escapeHtml(course.title)}</td>
                    <td class="py-stack-md px-unit">
                        <span class="bg-surface-container-low text-on-surface px-2 py-1 rounded-full font-label-sm text-label-sm border border-border-subtle">${course.units} Unit${course.units !== 1 ? 's' : ''}</span>
                    </td>
                    <td class="py-stack-md px-unit text-right">
                        <button class="delete-course-btn text-on-surface-variant hover:text-status-error transition-colors p-unit rounded opacity-0 group-hover:opacity-100 focus:opacity-100" data-code="${this.escapeHtml(course.code)}" title="Delete course">
                            <span class="material-symbols-outlined">delete</span>
                        </button>
                    </td>
                `;
                tableBody.appendChild(row);
            }
        }
    }

    /**
     * Renders search results or the appropriate empty state.
     * 
     * @param {Course[]} results - The matching courses from recursive search.
     * @param {string}   query   - The search query string.
     */
    renderSearchResults(results, query) {
        const resultsContainer = document.getElementById('search-results-container');
        const noResults = document.getElementById('search-no-results');
        const initial = document.getElementById('search-initial');
        const resultsBody = document.getElementById('search-results-body');
        const resultsTitle = document.getElementById('search-results-title');

        initial.classList.add('hidden');

        if (results.length > 0) {
            resultsContainer.classList.remove('hidden');
            noResults.classList.add('hidden');
            resultsTitle.textContent = `Search Results (${results.length} found)`;

            resultsBody.innerHTML = '';

            // Iteration: build result rows
            for (let i = 0; i < results.length; i++) {
                const course = results[i];
                const isExactMatch = course.code === query.trim().toUpperCase();
                const row = document.createElement('tr');
                row.className = isExactMatch
                    ? 'bg-status-success-bg/20 hover:bg-status-success-bg/30 transition-colors'
                    : 'hover:bg-page-bg transition-colors';
                row.innerHTML = `
                    <td class="px-6 py-4 whitespace-nowrap text-body-md font-body-md font-medium text-primary">${this.escapeHtml(course.code)}</td>
                    <td class="px-6 py-4 whitespace-nowrap text-body-md font-body-md text-on-surface">${this.escapeHtml(course.title)}</td>
                    <td class="px-6 py-4 whitespace-nowrap text-body-md font-body-md text-on-surface-variant">${course.units}</td>
                    <td class="px-6 py-4 whitespace-nowrap text-right text-body-md font-body-md">
                        <span class="text-primary-container border border-primary-container rounded px-3 py-1 text-label-sm font-label-sm inline-flex items-center gap-1">
                            <span class="material-symbols-outlined text-[14px]">info</span> ${course.units} Unit${course.units !== 1 ? 's' : ''}
                        </span>
                    </td>
                `;
                resultsBody.appendChild(row);
            }
        } else {
            resultsContainer.classList.add('hidden');
            noResults.classList.remove('hidden');
            document.getElementById('search-no-results-query').textContent =
                `No results found for "${query}". Please check the spelling or try a different code.`;
        }
    }

    /**
     * Resets the search view to its initial state.
     */
    resetSearchView() {
        document.getElementById('search-input').value = '';
        document.getElementById('search-results-container').classList.add('hidden');
        document.getElementById('search-no-results').classList.add('hidden');
        document.getElementById('search-initial').classList.remove('hidden');
    }

    /**
     * Renders the All Courses view with full table, inline search, sort,
     * status badges, and edit/delete actions.
     *
     * @param {Course[]} courses       - The courses to display (may be filtered).
     * @param {number}   totalCourses  - Total number of courses (unfiltered).
     * @param {number}   totalUnits    - Total units across all courses.
     * @param {string}   filterQuery   - Current inline search query (for highlighting).
     */
    renderAllCourses(courses, totalCourses, totalUnits, filterQuery = '') {
        const tableWrapper = document.getElementById('allcourses-table-wrapper');
        const tableBody = document.getElementById('allcourses-table-body');
        const emptyState = document.getElementById('allcourses-empty');
        const subtitle = document.getElementById('allcourses-subtitle');
        const showingEl = document.getElementById('allcourses-showing');
        const totalUnitsEl = document.getElementById('allcourses-total-units');
        const sortLabel = document.getElementById('allcourses-sort-label');

        subtitle.textContent = `${totalCourses} course${totalCourses !== 1 ? 's' : ''} recorded this semester`;
        showingEl.textContent = `Showing ${courses.length} of ${totalCourses} courses`;
        totalUnitsEl.textContent = `Total units: ${totalUnits}`;
        sortLabel.textContent = this.allCoursesSortAsc ? 'Sort by code ↑' : 'Sort by code ↓';

        if (totalCourses === 0) {
            tableWrapper.classList.add('hidden');
            emptyState.classList.remove('hidden');
            return;
        }

        tableWrapper.classList.remove('hidden');
        emptyState.classList.add('hidden');
        tableBody.innerHTML = '';

        const normalizedFilter = filterQuery.trim().toUpperCase();

        for (let i = 0; i < courses.length; i++) {
            const course = courses[i];
            const isMatch = normalizedFilter && course.code.toUpperCase().includes(normalizedFilter);
            const row = document.createElement('tr');
            row.className = `border-t border-border-subtle hover:bg-page-bg/50 transition-colors group ${isMatch ? 'bg-status-success-bg/15' : ''}`;
            row.innerHTML = `
                <td class="py-[10px] px-stack-md font-label-md text-label-md text-primary">${this.escapeHtml(course.code)}</td>
                <td class="py-[10px] px-stack-md text-body-md text-on-surface">${this.escapeHtml(course.title)}</td>
                <td class="py-[10px] px-stack-md text-body-md text-brand-slate">${course.units}</td>
                <td class="py-[10px] px-stack-md">
                    <span class="bg-status-success-bg text-brand-success-text text-[11px] font-medium px-2.5 py-[3px] rounded-full">Enrolled</span>
                </td>
                <td class="py-[10px] px-stack-md text-right">
                    <button class="allcourses-edit-btn text-brand-slate hover:text-primary transition-colors p-unit rounded opacity-0 group-hover:opacity-100 focus:opacity-100 mr-1" data-code="${this.escapeHtml(course.code)}" title="Edit course">
                        <span class="material-symbols-outlined text-[18px]">edit</span>
                    </button>
                    <button class="allcourses-delete-btn text-brand-slate hover:text-status-error transition-colors p-unit rounded opacity-0 group-hover:opacity-100 focus:opacity-100" data-code="${this.escapeHtml(course.code)}" title="Delete course">
                        <span class="material-symbols-outlined text-[18px]">delete</span>
                    </button>
                </td>
            `;
            tableBody.appendChild(row);
        }
    }

    /**
     * Renders the activity log in the Save/Load view.
     * 
     * @param {Array} activityLog - Array of activity log entries.
     */
    renderActivityLog(activityLog) {
        const logList = document.getElementById('activity-log');
        const emptyLog = document.getElementById('activity-empty');

        if (activityLog.length === 0) {
            logList.innerHTML = '';
            emptyLog.classList.remove('hidden');
            return;
        }

        emptyLog.classList.add('hidden');
        logList.innerHTML = '';

        // Iteration: loop through activity log entries
        for (let i = 0; i < activityLog.length; i++) {
            const entry = activityLog[i];
            const li = document.createElement('li');
            li.className = 'p-4 flex items-start gap-4 hover:bg-page-bg/50 transition-colors';

            const isError = entry.type === 'error';
            const iconBgClass = isError ? 'bg-error-container' : 'bg-status-success-bg';
            const iconColorClass = isError ? 'text-status-error' : 'text-on-tertiary-container';
            const iconName = isError ? 'warning' : 'check_circle';
            const textColorClass = isError ? 'text-status-error' : 'text-on-surface';

            li.innerHTML = `
                <div class="w-8 h-8 rounded-full ${iconBgClass} flex items-center justify-center ${iconColorClass} shrink-0 mt-0.5">
                    <span class="material-symbols-outlined text-[18px]">${iconName}</span>
                </div>
                <div class="flex-1">
                    <p class="text-body-md font-body-md ${textColorClass} flex items-center gap-2">
                        ${this.escapeHtml(entry.message)}
                        <span class="inline-flex items-center px-2 py-0.5 rounded-full text-caption font-caption bg-page-bg text-outline">${this.escapeHtml(entry.tag)}</span>
                    </p>
                    <p class="text-caption font-caption text-on-surface-variant mt-1">${this.formatTimestamp(entry.timestamp)}</p>
                </div>
            `;
            logList.appendChild(li);
        }
    }

    /**
     * Opens the Add Course modal.
     */
    openModal() {
        this.modal.classList.add('open');
        this.clearFormErrors();
        document.getElementById('input-course-code').focus();
    }

    /**
     * Closes the Add Course modal and resets the form.
     */
    closeModal() {
        this.modal.classList.remove('open');
        document.getElementById('add-course-form').reset();
        this.clearFormErrors();
    }

    /**
     * Clears all form validation error states.
     */
    clearFormErrors() {
        const errorElements = ['error-course-code', 'error-course-title', 'error-course-units'];
        errorElements.forEach(id => {
            const el = document.getElementById(id);
            if (el) {
                el.classList.add('hidden');
                el.textContent = '';
            }
        });
        document.getElementById('error-icon-units').classList.add('hidden');

        // Reset input border styles
        ['input-course-code', 'input-course-title', 'input-course-units'].forEach(id => {
            const input = document.getElementById(id);
            if (input) {
                input.classList.remove('border-status-error', 'focus:border-status-error', 'focus:ring-status-error');
                input.classList.add('border-border-subtle', 'focus:border-brand-navy', 'focus:ring-brand-navy');
            }
        });
    }

    /**
     * Shows a validation error on a specific form field.
     * 
     * DEMONSTRATES: Effective handling of invalid input with visual feedback
     * 
     * @param {string} field   - The field identifier ("code", "title", or "units").
     * @param {string} message - The error message to display.
     */
    showFieldError(field, message) {
        const errorEl = document.getElementById(`error-course-${field}`);
        const inputEl = document.getElementById(`input-course-${field}`);

        if (errorEl) {
            errorEl.textContent = message;
            errorEl.classList.remove('hidden');
        }
        if (inputEl) {
            inputEl.classList.remove('border-border-subtle', 'focus:border-brand-navy', 'focus:ring-brand-navy');
            inputEl.classList.add('border-status-error', 'focus:border-status-error', 'focus:ring-status-error');
        }
        if (field === 'units') {
            document.getElementById('error-icon-units').classList.remove('hidden');
        }
    }

    /**
     * Displays a toast notification.
     * 
     * @param {string} message - The notification message.
     * @param {string} type    - "success" or "error".
     */
    showToast(message, type = 'success') {
        const toast = document.createElement('div');
        toast.className = `toast pointer-events-auto flex items-center gap-3 rounded-lg px-4 py-3 shadow-sm ${type === 'success'
            ? 'bg-status-success-bg border border-border-success'
            : 'bg-error-container border border-status-error/30'
            }`;
        toast.setAttribute('role', 'alert');

        const iconName = type === 'success' ? 'check_circle' : 'error';
        const textColor = type === 'success' ? 'text-brand-success-text' : 'text-status-error';

        toast.innerHTML = `
            <span class="material-symbols-outlined filled ${textColor}">${iconName}</span>
            <span class="font-label-md text-label-md ${textColor}">${this.escapeHtml(message)}</span>
            <button class="toast-close ml-2 ${textColor}/70 hover:${textColor} transition-colors">
                <span class="material-symbols-outlined text-[18px]">close</span>
            </button>
        `;

        this.toastContainer.appendChild(toast);

        // Trigger entrance animation
        requestAnimationFrame(() => {
            toast.classList.add('show');
        });

        // Auto-dismiss after 4 seconds
        const dismiss = () => {
            toast.classList.remove('show');
            setTimeout(() => toast.remove(), 400);
        };

        toast.querySelector('.toast-close').addEventListener('click', dismiss);
        setTimeout(dismiss, 4000);
    }

    /**
     * Escapes HTML entities to prevent XSS.
     * @param {string} str - The string to escape.
     * @returns {string} The escaped string.
     */
    escapeHtml(str) {
        const div = document.createElement('div');
        div.textContent = str;
        return div.innerHTML;
    }

    /**
     * Formats an ISO timestamp into a human-readable string.
     * @param {string} isoString - ISO 8601 date string.
     * @returns {string} Formatted date string.
     */
    formatTimestamp(isoString) {
        try {
            const date = new Date(isoString);
            const now = new Date();
            const isToday = date.toDateString() === now.toDateString();

            const timeStr = date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });

            if (isToday) {
                return `Today, ${timeStr}`;
            }

            const dateStr = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
            return `${dateStr}, ${timeStr}`;
        } catch {
            return 'Unknown';
        }
    }
}

// =====================================================================
// CLASS: App
// Entry point of the application. Initializes all components and
// wires event listeners to connect the GUI with business logic.
// =====================================================================
class App {
    constructor() {
        this.manager = new CourseManager();
        this.ui = new UIController();
        this.editingCode = null;

        // Load saved data from localStorage (file reading)
        this.manager.loadFromLocalStorage();

        // Initialize the UI
        this.initEventListeners();
        this.refreshUI();
    }

    /**
     * Wires all event listeners for the application.
     * 
     * DEMONSTRATES: Logical decision-making, event-driven menu selection
     */
    initEventListeners() {
        // ----- Navigation (menu selection) -----
        this.ui.navLinks.forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const viewName = link.dataset.view;
                if (viewName) {
                    this.ui.switchView(viewName);
                    // Refresh data when switching views
                    if (viewName === 'dashboard') {
                        this.refreshDashboard();
                    }
                    if (viewName === 'allcourses') {
                        this.refreshAllCourses();
                    }
                    if (viewName === 'saveload') {
                        this.ui.renderActivityLog(this.manager.activityLog);
                    }
                }
            });
        });

        // ----- Mobile menu toggle -----
        document.getElementById('mobile-menu-btn').addEventListener('click', () => {
            document.getElementById('sidebar').classList.toggle('open');
        });

        // ----- New Course buttons (multiple entry points) -----
        const openModal = () => this.ui.openModal();
        document.getElementById('sidebar-new-course-btn').addEventListener('click', openModal);
        document.getElementById('dashboard-new-course-btn').addEventListener('click', openModal);
        document.getElementById('empty-state-add-btn').addEventListener('click', openModal);

        // ----- Modal close -----
        const handleClose = () => {
            this.editingCode = null;
            this.ui.closeModal();
        };
        document.getElementById('modal-close-btn').addEventListener('click', handleClose);
        document.getElementById('modal-cancel-btn').addEventListener('click', handleClose);

        // Close modal on backdrop click
        document.getElementById('add-course-modal').addEventListener('click', (e) => {
            if (e.target === e.currentTarget) {
                handleClose();
            }
        });

        // Close modal on Escape key
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                handleClose();
            }
        });

        // ----- Add Course Form Submission -----
        document.getElementById('add-course-form').addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleAddCourse();
        });

        // ----- Search -----
        document.getElementById('search-btn').addEventListener('click', () => this.handleSearch());
        document.getElementById('search-input').addEventListener('keydown', (e) => {
            if (e.key === 'Enter') this.handleSearch();
        });
        document.getElementById('clear-search-btn').addEventListener('click', () => {
            this.ui.resetSearchView();
        });

        // Header search navigates to search view
        document.getElementById('header-search-input').addEventListener('focus', () => {
            this.ui.switchView('search');
            document.getElementById('search-input').focus();
        });

        // ----- Save/Load -----
        document.getElementById('export-btn').addEventListener('click', () => this.handleExport());
        document.getElementById('choose-file-btn').addEventListener('click', () => {
            document.getElementById('file-input').click();
        });
        document.getElementById('drop-zone').addEventListener('click', () => {
            document.getElementById('file-input').click();
        });
        document.getElementById('file-input').addEventListener('change', (e) => {
            if (e.target.files.length > 0) {
                this.handleImport(e.target.files[0]);
                e.target.value = ''; // Reset for re-upload
            }
        });

        // Drag and drop
        const dropZone = document.getElementById('drop-zone');
        dropZone.addEventListener('dragover', (e) => {
            e.preventDefault();
            dropZone.classList.add('drag-over');
        });
        dropZone.addEventListener('dragleave', () => {
            dropZone.classList.remove('drag-over');
        });
        dropZone.addEventListener('drop', (e) => {
            e.preventDefault();
            dropZone.classList.remove('drag-over');
            if (e.dataTransfer.files.length > 0) {
                this.handleImport(e.dataTransfer.files[0]);
            }
        });

        // ----- Delete Course (delegated event listener) -----
        document.getElementById('course-table-body').addEventListener('click', (e) => {
            const btn = e.target.closest('.delete-course-btn');
            if (btn) {
                const code = btn.dataset.code;
                if (confirm(`Are you sure you want to delete "${code}"?`)) {
                    this.handleDeleteCourse(code);
                }
            }
        });

        // ----- All Courses view -----
        document.getElementById('allcourses-add-btn').addEventListener('click', () => this.ui.openModal());

        // Inline search (live filtering as user types)
        document.getElementById('allcourses-search-input').addEventListener('input', () => {
            this.refreshAllCourses();
        });

        // Sort toggle
        document.getElementById('allcourses-sort-btn').addEventListener('click', () => {
            this.ui.allCoursesSortAsc = !this.ui.allCoursesSortAsc;
            this.refreshAllCourses();
        });

        // Delete & Edit from All Courses table (delegated)
        document.getElementById('allcourses-table-body').addEventListener('click', (e) => {
            const deleteBtn = e.target.closest('.allcourses-delete-btn');
            if (deleteBtn) {
                const code = deleteBtn.dataset.code;
                if (confirm(`Are you sure you want to delete "${code}"?`)) {
                    this.handleDeleteCourse(code);
                }
                return;
            }
            const editBtn = e.target.closest('.allcourses-edit-btn');
            if (editBtn) {
                const code = editBtn.dataset.code;
                this.handleEditCourse(code);
            }
        });
    }

    /**
     * Handles the Add Course form submission.
     * Validates inputs and delegates to CourseManager.
     * 
     * DEMONSTRATES: Input validation, string processing, error handling
     */
    handleAddCourse() {
        this.ui.clearFormErrors();

        const code = document.getElementById('input-course-code').value;
        const title = document.getElementById('input-course-title').value;
        const units = document.getElementById('input-course-units').value;

        // Client-side validation with specific field errors
        let hasError = false;

        if (!code.trim()) {
            this.ui.showFieldError('code', 'Course code is required.');
            hasError = true;
        }
        if (!title.trim()) {
            this.ui.showFieldError('title', 'Course title is required.');
            hasError = true;
        }
        if (!units || isNaN(parseFloat(units)) || parseFloat(units) < 1 || parseFloat(units) > 6) {
            this.ui.showFieldError('units', 'Units must be between 1 and 6.');
            hasError = true;
        }

        if (hasError) return;

        // Delegate to CourseManager (either update or add)
        let result;
        if (this.editingCode) {
            result = this.manager.updateCourse(this.editingCode, code, title, units);
        } else {
            result = this.manager.addCourse(code, title, units);
        }

        if (result.success) {
            this.editingCode = null;
            this.ui.closeModal();
            this.ui.showToast(result.message, 'success');
            this.refreshUI();
        } else {
            // Show error based on the message content
            if (result.message.includes('code')) {
                this.ui.showFieldError('code', result.message);
            } else if (result.message.includes('title')) {
                this.ui.showFieldError('title', result.message);
            } else if (result.message.includes('Units') || result.message.includes('units')) {
                this.ui.showFieldError('units', result.message);
            } else {
                this.ui.showToast(result.message, 'error');
            }
        }
    }

    /**
     * Handles the search operation using the recursive search method.
     * 
     * DEMONSTRATES: Recursion (calls recursive searchByCode)
     */
    handleSearch() {
        const query = document.getElementById('search-input').value.trim();

        if (!query) {
            this.ui.showToast('Please enter a course code to search.', 'error');
            return;
        }

        // Call the recursive search function
        const results = this.manager.searchByCode(query);
        this.ui.renderSearchResults(results, query);
    }

    /**
     * Handles exporting courses to a downloadable JSON file.
     * 
     * DEMONSTRATES: File writing (Blob + download link)
     */
    handleExport() {
        try {
            if (this.manager.courses.length === 0) {
                this.ui.showToast('No courses to export.', 'error');
                return;
            }

            const jsonString = this.manager.exportToJSON();
            const blob = new Blob([jsonString], { type: 'application/json' });
            const url = URL.createObjectURL(blob);

            // Create a temporary download link
            const link = document.createElement('a');
            link.href = url;
            link.download = `miva_courses_${new Date().toISOString().slice(0, 10)}.json`;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            URL.revokeObjectURL(url);

            // Log the activity
            this.manager.addActivityLog(
                `Saved ${this.manager.courses.length} courses`,
                'success',
                'Export'
            );

            this.manager.lastSaved = new Date().toISOString();
            this.manager.saveToLocalStorage();

            this.ui.showToast(`Exported ${this.manager.courses.length} courses successfully.`, 'success');
            this.ui.renderActivityLog(this.manager.activityLog);
            this.refreshDashboard();
        } catch (error) {
            this.manager.addActivityLog(error.message, 'error', 'Export Failed');
            this.ui.showToast('Failed to export courses.', 'error');
            this.ui.renderActivityLog(this.manager.activityLog);
        }
    }

    /**
     * Handles importing courses from a JSON file.
     * 
     * DEMONSTRATES: File reading (FileReader API), error handling
     * 
     * @param {File} file - The selected file object.
     */
    handleImport(file) {
        // Validate file type
        if (!file.name.endsWith('.json')) {
            this.manager.addActivityLog(
                `Invalid file format: Expected .json, received .${file.name.split('.').pop()}`,
                'error',
                'Import Failed'
            );
            this.ui.showToast('Invalid file format. Please select a .json file.', 'error');
            this.ui.renderActivityLog(this.manager.activityLog);
            return;
        }

        // Read the file using FileReader (file reading)
        const reader = new FileReader();

        reader.onload = (e) => {
            try {
                const jsonString = e.target.result;
                const result = this.manager.importFromJSON(jsonString);

                if (result.success) {
                    this.manager.addActivityLog(result.message, 'success', 'Import');
                    this.ui.showToast(result.message, 'success');
                } else {
                    throw new Error(result.message);
                }
            } catch (error) {
                this.manager.addActivityLog(error.message, 'error', 'Import Failed');
                this.ui.showToast(error.message, 'error');
            }

            this.ui.renderActivityLog(this.manager.activityLog);
            this.refreshUI();
        };

        reader.onerror = () => {
            this.manager.addActivityLog('Could not read the file.', 'error', 'Import Failed');
            this.ui.showToast('Could not read the file.', 'error');
            this.ui.renderActivityLog(this.manager.activityLog);
        };

        reader.readAsText(file);
    }

    /**
     * Handles deleting a course.
     * @param {string} code - The course code to delete.
     */
    handleDeleteCourse(code) {
        const result = this.manager.deleteCourse(code);

        if (result.success) {
            this.ui.showToast(result.message, 'success');
            this.refreshUI();
        } else {
            this.ui.showToast(result.message, 'error');
        }
    }

    /**
     * Handles editing a course — pre-fills the modal for re-adding.
     * Deletes the old entry and opens the modal with pre-filled values.
     * @param {string} code - The course code to edit.
     */
    handleEditCourse(code) {
        const course = this.manager.courses.find(c => c.code === code);
        if (!course) return;

        // Pre-fill the modal inputs
        document.getElementById('input-course-code').value = course.code;
        document.getElementById('input-course-title').value = course.title;
        document.getElementById('input-course-units').value = course.units;

        // Set the editing code state
        this.editingCode = code;

        this.ui.openModal();
    }

    /**
     * Refreshes all UI components with current data.
     */
    refreshUI() {
        this.refreshDashboard();
        this.refreshAllCourses();
    }

    /**
     * Refreshes the dashboard view.
     * Calls the recursive computeTotalUnits function.
     * 
     * DEMONSTRATES: Recursion (via computeTotalUnits call)
     */
    refreshDashboard() {
        const courses = this.manager.getAllCourses();
        // Recursive computation of total units
        const totalUnits = this.manager.computeTotalUnits();
        this.ui.renderDashboard(courses, totalUnits, this.manager.lastSaved);
    }

    /**
     * Refreshes the All Courses view with optional filtering and sorting.
     */
    refreshAllCourses() {
        const allCourses = this.manager.getAllCourses();
        const totalUnits = this.manager.computeTotalUnits();
        const searchInput = document.getElementById('allcourses-search-input');
        const query = searchInput ? searchInput.value.trim() : '';

        // Filter using recursive search if there's a query
        let displayCourses = query
            ? this.manager.searchByCode(query)
            : [...allCourses];

        // Sort by course code
        displayCourses.sort((a, b) => {
            const cmp = a.code.localeCompare(b.code);
            return this.ui.allCoursesSortAsc ? cmp : -cmp;
        });

        this.ui.renderAllCourses(displayCourses, allCourses.length, totalUnits, query);
    }
}

// =====================================================================
// APPLICATION ENTRY POINT
// Initialize the app when the DOM is fully loaded.
// =====================================================================
document.addEventListener('DOMContentLoaded', () => {
    const app = new App();

    // Make app accessible for debugging (optional)
    window.mivaApp = app;
});
