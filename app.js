// CONSTANTES
const express = require("express");

const app = express();
const PORT = 3000;

const fs = require("fs");
const path = require("path");

const session = require("express-session");

const cookieParser = require("cookie-parser");

// CONFIGURACIONES
app.set("view engine", "ejs");
app.use(express.urlencoded({ extended: true }));
app.use(
  session({
    secret: "suenos-valenti-secreto",
    resave: false,
    saveUninitialized: false,
  }),
);
app.use(cookieParser());

app.use(express.static("public"));

app.use((req, res, next) => {
  res.locals.tema = req.cookies.tema || "claro";
  res.locals.usuario = req.session.usuario || null;
  next();
});

// FUNCIONES AUXILIARES
function logAccion(mensaje) {
  const rutaLog = path.join(__dirname, "data", "logs.txt");
  const linea = `[${new Date().toLocaleString()}] ${mensaje}\n`;

  fs.appendFile(rutaLog, linea, () => {});
}

function obtenerSesiones() {
  const rutaSesiones = path.join(__dirname, "data", "sesiones.json");

  const data = fs.readFileSync(rutaSesiones, "utf8");
  return JSON.parse(data);
}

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

app.get("/login", (req, res) => {
  res.render("login", {
    error: null,
  });
});

app.get("/perfil", (req, res) => {
  if (!req.session.usuario) {
    return res.redirect("/login");
  }

  res.render("perfil");
});

app.get("/preferencias", (req, res) => {
  res.render("preferencias");
});

app.get("/sesiones", (req, res) => {
  const sesiones = obtenerSesiones();
  const carrito = req.session.carrito || [];

  res.render("sesiones", {
    sesiones,
    carrito,
  });
});

app.get("/carrito/agregar/:id", (req, res) => {
  const id = parseInt(req.params.id);

  const sesiones = obtenerSesiones();
  const sesion = sesiones.find((s) => s.id === id);

  if (!sesion) {
    return res.redirect("/sesiones");
  }

  if (!req.session.carrito) {
    req.session.carrito = [];
  }

  req.session.carrito.push(sesion);

  logAccion(`Sesión añadida al carrito: ${sesion.nombre}`);

  res.redirect("/sesiones");
});

app.get("/carrito/vaciar", (req, res) => {
  req.session.carrito = [];

  logAccion("Carrito espiritual vaciado");

  res.redirect("/sesiones");
});

app.get("/logout", (req, res) => {
  req.session.destroy(() => {
    res.redirect("/");
  });
});

app.get("/tema/:modo", (req, res) => {
  const modo = req.params.modo;

  if (modo !== "claro" && modo !== "oscuro") {
    return res.redirect("/preferencias");
  }

  res.cookie("tema", modo, {
    maxAge: 1000 * 60 * 60 * 24 * 30,
  });

  res.redirect("/preferencias");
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

  logAccion(`Usuario creado: ${nombre} - ${email}`);

  res.redirect("/login");
});

app.post("/login", (req, res) => {
  const { email, password } = req.body;

  const rutaUsuarios = path.join(__dirname, "data", "usuarios.json");

  if (!fs.existsSync(rutaUsuarios)) {
    return res.render("login", { error: "No hay usuarios registrados" });
  }

  const usuarios = JSON.parse(fs.readFileSync(rutaUsuarios, "utf8"));

  const usuario = usuarios.find((u) => u.email === email);

  if (!usuario || password !== "1234") {
    return res.render("login", { error: "Credenciales incorrectas" });
  }

  // LOGIN CORRECTO
  req.session.usuario = usuario;

  logAccion(`Sesión iniciada: ${email}`);

  res.redirect("/perfil");
});

// INICIAR SERVIDOR
app.listen(PORT, () => {
  console.log(`Servidor activo en http://localhost:${PORT}`);
});
