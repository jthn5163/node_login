const express = require("express");
const path = require("path");
const bodyParser = require("body-parser");
const mongoose = require("mongoose"); // MongoDB ODM

const app = express();

// =======================
// ✅ View Engine Setup
// =======================
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

// =======================
// ✅ Middleware
// =======================
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, "static"))); // Serves CSS, JS, images

// =======================
// ✅ MongoDB Connection
// =======================
mongoose.connect("mongodb://127.0.0.1:27017/userDB", {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(() => console.log("✅ MongoDB connected"))
.catch((err) => console.log("❌ MongoDB connection error:", err));

// =======================
// ✅ Mongoose Schema & Model
// =======================
const userSchema = new mongoose.Schema({
  email: { type: String, required: true, unique: true },
  username: { type: String, required: true },
  password: { type: String, required: true },
});

const User = mongoose.model("User", userSchema);

// =======================
// ✅ Routes
// =======================

// ----- Registration page -----
app.get("/register", (req, res) => {
  res.render("register", { error: null });
});

// ----- Login page -----
app.get("/login", (req, res) => {
  res.render("login", { error: null });
});

// ----- Handle Registration -----
app.post("/reg_form", async (req, res) => {
  const { email, username, password, confirm_password } = req.body;

  if (!email || !username || !password || !confirm_password) {
    return res.render("register", { error: "⚠️ Please fill all fields." });
  }

  if (password !== confirm_password) {
    return res.render("register", { error: "⚠️ Passwords do not match." });
  }

  if (password.length < 3) {
    return res.render("register", { error: "⚠️ Password must be at least 8 characters." });
  }

  try {
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.render("register", { error: "⚠️ Email already registered." });
    }

    const newUser = new User({ email, username, password });
    await newUser.save();

    // ✅ Render login page with success message
    res.render("login", { error: "✅ Registration successful! Please login." });
  } catch (err) {
    console.error(err);
    return res.render("register", { error: "⚠️ Server error. Try again later." });
  }
});

// ----- Handle Login -----
app.post("/login_form", async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password)
    return res.render("login", { error: "⚠️ Please fill in all fields." });

  try {
    const user = await User.findOne({ email, password });
    if (!user) {
      return res.render("login", { error: "⚠️ Invalid email or password." });
    }

    // Successful login
    res.send(`✅ Welcome, ${user.username}!`);
  } catch (err) {
    console.error(err);
    res.render("login", { error: "❌ Something went wrong. Try again." });
  }
});

// =======================
// ✅ Start Server
// =======================
app.listen(3000, () => {
  console.log("✅ Server running at http://localhost:3000/register");
});
