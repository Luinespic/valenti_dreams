// CONSTANTES
const express = require("express");

const app = express();
const PORT = 3000;

const fs = require("fs");
const path = require("path");

app.set("view engine", "ejs");
app.use(express.urlencoded({ extended: true }));

// RUTAS GET
app.get("/", (req, res) => {
  res.render("index");
});

app.get("/registro", (req, res) => {
  res.render("registro", {
    errores: [],
    datos: {},
  });
});

// RUTAS POST
app.post("/registro", (req, res) => {
  const { nombre, email, edad, ciudad, intereses } = req.body;
  const errores = [];

  // VALIDACIONES
  if (!nombre || nombre.trim() === "") {
    errores.push("El nombre es obligatorio");
  }

  if (!email || !email.includes("@")) {
    errores.push("Email no válido");
  }

  if (!edad || edad <= 0) {
    errores.push("La edad debe ser mayor que 0");
  }

  if (errores.length > 0) {
    return res.render("registro", {
      errores,
      datos: req.body,
    });
  }

  // USUARIO CORRECTO
  const nuevoUsuario = {
    nombre,
    email,
    edad,
    ciudad,
    intereses,
  };

  const rutaUsuarios = path.join(__dirname, "data", "usuarios.json");

  let usuarios = [];

  if (fs.existsSync(rutaUsuarios)) {
    const data = fs.readFileSync(rutaUsuarios, "utf8");
    usuarios = JSON.parse(data);
  }

  usuarios.push(nuevoUsuario);

  fs.writeFileSync(rutaUsuarios, JSON.stringify(usuarios, null, 2));

  res.redirect("/login");
});

app.listen(PORT, () => {
  console.log(`Servidor activo en http://localhost:${PORT}`);
});
