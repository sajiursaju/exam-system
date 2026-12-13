const express = require("express");
const path = require("path");
const cors = require("cors");
const helmet = require("helmet");
const cookieParser = require("cookie-parser");
const rateLimit = require("express-rate-limit");

const liveClassRoutes = require("./routes/liveClass");
const { notFound, errorHandler } = require("./middleware/error");

const app = express();

// Trust cPanel reverse proxy
app.set("trust proxy", 1);

const allowedOrigins = [
    "http://localhost:3000",
    "https://mrexammentormainul.com",
    "https://www.mrexammentormainul.com",
];

app.use(helmet());

app.use(
    cors({
        origin: function(origin, callback) {
            if (!origin || allowedOrigins.includes(origin)) {
                return callback(null, true);
            }
            return callback(
                new Error(`CORS blocked this origin: ${origin}`)
            );
        },
        credentials: true,
        methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
        allowedHeaders: ["Content-Type", "Authorization"],
    })
);

app.use(express.json({ limit: "1mb" }));
app.use(cookieParser());

app.use(
    "/api/uploads", express.static(path.join(__dirname, "..", "uploads"))
);

app.use(
    "/api/auth",
    rateLimit({
        windowMs: 15 * 60 * 1000,
        max: 100,
        standardHeaders: true,
        legacyHeaders: false,
    })
);

app.get("/api/health", (req, res) => {
    res.json({ status: "ok" });
});

// API routes
app.use("/api/auth", require("./routes/auth.routes"));
app.use("/api/users", require("./routes/users.routes"));
app.use("/api/profile", require("./routes/profile.routes"));
app.use("/api/admin/people", require("./routes/adminPeople.routes"));
app.use("/api/exams", require("./routes/exams.routes"));
app.use("/api/questions", require("./routes/questions.routes"));
app.use("/api/attempts", require("./routes/attempts.routes"));
app.use("/api/pdf", require("./routes/pdf.routes"));
app.use("/api/materials", require("./routes/materials.routes"));
app.use("/api/notices", require("./routes/notices.routes"));
app.use("/api/payments", require("./routes/payment.routes"));
app.use("/api/live-class", liveClassRoutes);

// BOOK SHOP - FIXED
// Same router on BOTH paths, otherwise /admin/books = Route not found
// Your frontend Admin page calls /api/admin/books
// Your client site calls /api/books
app.use("/api/books", require("./routes/books.routes"));
app.use("/api/admin/books", require("./routes/books.routes"));
app.use("/api/book-orders", require("./routes/bookOrders.routes"));
app.use("/api/admin/book-orders", require("./routes/bookOrders.routes"));
app.use("/api/orders", require("./routes/bookOrders.routes"));
app.use(errorHandler);

module.exports = app;