const app = require("./app");
const env = require("./config/env");
const { autoSubmitExpired } = require("./services/attempts.service");

const PORT = process.env.PORT || env.port;

app.listen(PORT, "0.0.0.0", () => {
    console.log(`API running on port ${PORT}`);
});

// Auto-submit expired exam attempts every minute
setInterval(() => {
    autoSubmitExpired()
        .then((n) => {
            if (n > 0) {
                console.log(`Auto-submitted ${n} expired attempt(s)`);
            }
        })
        .catch((e) => {
            console.error("Auto-submit job failed:", e.message);
        });
}, 60 * 1000);