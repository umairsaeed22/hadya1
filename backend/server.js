import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import dotenv from "dotenv";
import SettlementCase from "./models/SettlementCase.js";
import { handleAction, getStats } from "./controllers/workflowController.js";

dotenv.config();
const app = express();
app.use(cors());
app.use(express.json());

mongoose.connect(process.env.MONGO_URI).then(() => console.log("✅ DB Connected"));


app.post("/api/cases/seed", async (req, res) => {
    const c = await SettlementCase.create({ 
        customerName: "Ahmad Al-Saud", type: "POSITIVE", balance: 1200, 
        securityDeposit: 500, guaranteeType: "PN" 
    });
    res.json(c);
});
app.post("/api/cases/:id/action", handleAction);
app.get("/api/reports/stats", getStats);

app.listen(5000, () => console.log("🚀 Server on 5000"));
