const express = require("express");

const app = express();
const PORT = 4000;

// Middleware: parse incoming JSON request bodies.
app.use(express.json());



// At least three sample employee records, as required in the question.
let employees = [
  {
    id: 1,
    name: "Rahul Sharma",
    employeeId: "EMP101",
    department: "IT",
    salary: 45000
  },
  {
    id: 2,
    name: "Priya Verma",
    employeeId: "EMP102",
    department: "HR",
    salary: 40000
  },
  {
    id: 3,
    name: "Amit Kumar",
    employeeId: "EMP103",
    department: "Finance",
    salary: 42000
  }
];

function isValidEmployee(data, requireId = false) {
  if (!data || typeof data !== "object" || Array.isArray(data)) return false;

  const hasRequiredFields =
    (!requireId || data.id !== undefined) &&
    typeof data.name === "string" && data.name.trim() !== "" &&
    typeof data.employeeId === "string" && data.employeeId.trim() !== "" &&
    typeof data.department === "string" && data.department.trim() !== "" &&
    data.salary !== undefined &&
    Number.isFinite(Number(data.salary)) &&
    Number(data.salary) >= 0;

  return hasRequiredFields;
}

// GET /employees - retrieve all employees.
app.get("/employees", (req, res) => {
  res.status(200).json(employees);
});

// GET /employees/:id - retrieve one employee by ID.
app.get("/employees/:id", (req, res) => {
  const employee = employees.find(item => String(item.id) === req.params.id);

  if (!employee) {
    return res.status(404).json({ message: "Employee not found." });
  }

  return res.status(200).json(employee);
});

// POST /employees - add a new employee.
app.post("/employees", (req, res) => {
  const newEmployee = req.body;

  if (!isValidEmployee(newEmployee, true)) {
    return res.status(400).json({
      message: "Invalid employee. Required: id, name, employeeId, department and a non-negative salary."
    });
  }

  if (employees.some(item => String(item.id) === String(newEmployee.id))) {
    return res.status(409).json({ message: "Employee ID already exists." });
  }

  const employee = {
    id: newEmployee.id,
    name: newEmployee.name.trim(),
    employeeId: newEmployee.employeeId.trim(),
    department: newEmployee.department.trim(),
    salary: Number(newEmployee.salary)
  };

  employees.push(employee);

  return res.status(201).json({
    message: "Employee added successfully",
    employee
  });
});

// PUT /employees/:id - update an existing employee.
app.put("/employees/:id", (req, res) => {
  const index = employees.findIndex(item => String(item.id) === req.params.id);

  if (index === -1) {
    return res.status(404).json({ message: "Employee not found." });
  }

  const updatedData = req.body;
  if (!isValidEmployee(updatedData, false)) {
    return res.status(400).json({
      message: "Invalid employee details. Required: name, employeeId, department and a non-negative salary."
    });
  }

  employees[index] = {
    ...employees[index],
    name: updatedData.name.trim(),
    employeeId: updatedData.employeeId.trim(),
    department: updatedData.department.trim(),
    salary: Number(updatedData.salary)
  };

  return res.status(200).json({
    message: "Employee updated successfully.",
    employee: employees[index]
  });
});

// DELETE /employees/:id - delete an employee.
app.delete("/employees/:id", (req, res) => {
  const index = employees.findIndex(item => String(item.id) === req.params.id);

  if (index === -1) {
    return res.status(404).json({ message: "Employee not found." });
  }

  const deletedEmployee = employees.splice(index, 1)[0];

  return res.status(200).json({
    message: "Employee deleted successfully.",
    employee: deletedEmployee
  });
});

// Handle malformed JSON sent to express.json().
app.use((err, req, res, next) => {
  if (err instanceof SyntaxError && err.status === 400 && "body" in err) {
    return res.status(400).json({ message: "Invalid JSON request body." });
  }
  return next(err);
});

// Handle all unknown routes.
app.use((req, res) => {
  res.status(404).json({ message: "Route not found." });
});

app.listen(PORT, () => {
  console.log(`Express Server running at http://localhost:${PORT}`);
});
