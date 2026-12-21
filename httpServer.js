const http = require("http");
const fs = require("fs");
const path = require("path");

const PORT = 3000;

// In-memory employee data. Data resets whenever this server restarts.
const employees = [

  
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

const publicDirectory = path.join(__dirname, "public");

function sendJson(res, statusCode, data) {
  res.writeHead(statusCode, { "Content-Type": "application/json; charset=utf-8" });
  res.end(JSON.stringify(data, null, 2));
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let body = "";

    req.on("data", chunk => {
      body += chunk;
      if (body.length > 1_000_000) {
        reject(new Error("Request body is too large."));
        req.destroy();
      }
    });

    req.on("end", () => {
      try {
        resolve(body ? JSON.parse(body) : {});
      } catch {
        reject(new Error("Invalid JSON in request body."));
      }
    });

    req.on("error", reject);
  });
}

function isValidEmployee(employee) {
  return employee &&
    employee.id !== undefined &&
    typeof employee.name === "string" && employee.name.trim() !== "" &&
    typeof employee.employeeId === "string" && employee.employeeId.trim() !== "" &&
    typeof employee.department === "string" && employee.department.trim() !== "" &&
    Number.isFinite(Number(employee.salary)) && Number(employee.salary) >= 0;
}

function serveStaticFile(res, fileName) {
  const filePath = path.join(publicDirectory, fileName);
  fs.readFile(filePath, (error, content) => {
    if (error) {
      sendJson(res, 404, { message: "Static file not found." });
      return;
    }

    const extension = path.extname(filePath).toLowerCase();
    const contentTypes = {
      ".html": "text/html; charset=utf-8",
      ".css": "text/css; charset=utf-8",
      ".js": "text/javascript; charset=utf-8"
    };

    res.writeHead(200, {
      "Content-Type": contentTypes[extension] || "application/octet-stream"
    });
    res.end(content);
  });
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host || "localhost"}`);
  const pathname = url.pathname;

  // Part A2: GET routes
  if (req.method === "GET" && pathname === "/") {
    serveStaticFile(res, "index.html");
    return;
  }

  if (req.method === "GET" && pathname === "/employees") {
    sendJson(res, 200, employees);
    return;
  }

  if (req.method === "GET" && pathname === "/about") {
    res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
    res.end(`
      <!DOCTYPE html>
      <html lang="en">
      <head><meta charset="UTF-8"><title>About</title></head>
      <body>
        <h1>About Employee Management</h1>
        <p>This application demonstrates Node.js HTTP routing, JSON handling,
        the FS module and in-memory employee records.</p>
        <p>HTTP server port: ${PORT}</p>
        <a href="/">Home</a>
      </body>
      </html>
    `);
    return;
  }

  // Demonstrates static file serving through the built-in FS module.
  if (req.method === "GET" && pathname === "/style.css") {
    serveStaticFile(res, "style.css");
    return;
  }

  // Part A3: POST route
  if (req.method === "POST" && pathname === "/add-employee") {
    try {
      const newEmployee = await readJsonBody(req);

      if (!isValidEmployee(newEmployee)) {
        sendJson(res, 400, {
          message: "Invalid employee. Required: id, name, employeeId, department and a non-negative salary."
        });
        return;
      }

      if (employees.some(employee => String(employee.id) === String(newEmployee.id))) {
        sendJson(res, 409, { message: "An employee with this ID already exists." });
        return;
      }

      employees.push({
        id: newEmployee.id,
        name: newEmployee.name.trim(),
        employeeId: newEmployee.employeeId.trim(),
        department: newEmployee.department.trim(),
        salary: Number(newEmployee.salary)
      });

      sendJson(res, 201, {
        message: "Employee added successfully.",
        employee: employees[employees.length - 1]
      });
    } catch (error) {
      sendJson(res, 400, { message: error.message || "Invalid request." });
    }
    return;
  }

  // Part A4: invalid routes and unsupported methods
  sendJson(res, 404, { message: "Route not found." });
});

server.listen(PORT, () => {
  console.log(`HTTP Server running at http://localhost:${PORT}`);
});
