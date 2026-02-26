import express from "express";
import cors from "cors";
import { authRoutes } from "./routes/authRoutes.js";
import { ridesRoutes } from "./routes/ridesRoutes.js";
import { driverRoutes } from "./routes/driverRoutes.js";
import { walletRoutes } from "./routes/walletRoutes.js";
import { usersRoutes } from "./routes/usersRoutes.js";

const app = express();
app.use(cors());
app.use(express.json());

app.get("/health", (req, res) => res.json({ ok: true }));

app.use("/auth", authRoutes);
app.use("/rides", ridesRoutes);
app.use("/drivers", driverRoutes);
app.use("/wallet", walletRoutes);
app.use("/users", usersRoutes);

const port = process.env.PORT || 5050;
app.listen(port, () => {
  console.log(`✅ Backend running on http://localhost:${port}`);
});
