
const studentForm = document.getElementById("studentForm");
const studentTable = document.getElementById("studentTable");
const searchInput = document.getElementById("search");

const nameInput = document.getElementById("name");
const emailInput = document.getElementById("email");
const mobileInput = document.getElementById("mobile");
const courseInput = document.getElementById("course");

const editId = document.getElementById("editId");
const submitBtn = document.getElementById("submitBtn");
const cancelBtn = document.getElementById("cancelBtn");

let students = [];

try {
    students = JSON.parse(localStorage.getItem("students")) || [];
    if (!Array.isArray(students)) {
        students = [];
    }
} catch (error) {
    students = [];
}

function saveData() {
    localStorage.setItem("students", JSON.stringify(students));
}

function displayStudents(data = students) {

    studentTable.innerHTML = "";

    document.getElementById("emptyMessage").style.display =
        data.length === 0 ? "block" : "none";

    data.forEach((student, index) => {

        const row = document.createElement("tr");

        row.innerHTML = `
            <td>${index + 1}</td>
            <td>${escapeHTML(student.name)}</td>
            <td>${escapeHTML(student.email)}</td>
            <td>${escapeHTML(student.mobile)}</td>
            <td>${escapeHTML(student.course)}</td>

            <td>
                <button class="btn btn-warning btn-sm"
                    data-action="edit" data-id="${student.id}">
                    Edit
                </button>

                <button class="btn btn-danger btn-sm"
                    data-action="delete" data-id="${student.id}">
                    Delete
                </button>
            </td>
        `;

        studentTable.appendChild(row);
    });

    updateDashboard();
}

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, function(char) {
        const entities = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        };

        return entities[char];
    });
}

function updateDashboard() {

    document.getElementById("totalStudents").innerText =
        students.length;

    const courses = [...new Set(
        students.map(student => student.course)
    )];

    document.getElementById("totalCourses").innerText =
        courses.length;
}

studentForm.addEventListener("submit", function(e) {

    e.preventDefault();

    const studentData = {
        name: nameInput.value.trim(),
        email: emailInput.value.trim(),
        mobile: mobileInput.value.trim(),
        course: courseInput.value
    };

    if (!studentData.name || !studentData.email ||
        !studentData.mobile || !studentData.course) {
        return;
    }

    if (editId.value) {

        students = students.map(student => {

            if (student.id === Number(editId.value)) {
                return {
                    ...student,
                    ...studentData
                };
            }

            return student;
        });

        alert("Student Updated Successfully!");

    } else {

        const newStudent = {
            id: Date.now(),
            ...studentData
        };

        students.push(newStudent);

        alert("Student Added Successfully!");
    }

    saveData();

    studentForm.reset();
    editId.value = "";

    submitBtn.innerText = "Add Student";
    cancelBtn.hidden = true;

    displayStudents();
});

studentTable.addEventListener("click", function(e) {

    const button = e.target.closest("button");

    if (!button) return;

    const id = Number(button.dataset.id);
    const action = button.dataset.action;

    if (action === "edit") {

        const student = students.find(s => s.id === id);

        if (!student) return;

        nameInput.value = student.name;
        emailInput.value = student.email;
        mobileInput.value = student.mobile;
        courseInput.value = student.course;

        editId.value = student.id;

        submitBtn.innerText = "Update Student";
        cancelBtn.hidden = false;

        document.getElementById("formTitle").innerText =
            "Edit Student";

        studentForm.scrollIntoView({
            behavior: "smooth"
        });
    }

    if (action === "delete") {

        const confirmDelete = confirm(
            "Are you sure you want to delete this student?"
        );

        if (confirmDelete) {

            students = students.filter(
                student => student.id !== id
            );

            saveData();
            displayStudents();

            if (editId.value === String(id)) {
                resetForm();
            }

            alert("Student Deleted Successfully!");
        }
    }

});

searchInput.addEventListener("input", function() {

    const searchValue = searchInput.value.toLowerCase().trim();

    const filteredStudents = students.filter(student => {

        return (
            student.name.toLowerCase().includes(searchValue) ||
            student.email.toLowerCase().includes(searchValue) ||
            student.mobile.includes(searchValue) ||
            student.course.toLowerCase().includes(searchValue)
        );

    });

    displayStudents(filteredStudents);
});

function resetForm() {

    studentForm.reset();
    editId.value = "";

    submitBtn.innerText = "Add Student";
    cancelBtn.hidden = true;

    document.getElementById("formTitle").innerText =
        "Add New Student";
}

cancelBtn.addEventListener("click", resetForm);

displayStudents();
