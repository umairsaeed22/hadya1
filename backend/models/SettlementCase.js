import mongoose from "mongoose";

const settlementSchema = new mongoose.Schema({
  customerName: String,
  type: { type: String, enum: ["POSITIVE", "NEGATIVE"], required: true },
  balance: { type: Number, required: true },
  securityDeposit: { type: Number, default: 0 },
  guaranteeType: { type: String, enum: ["PN", "BG", "MANUAL", "NONE"], default: "NONE" },
  hasEjar: { type: Boolean, default: true },

  // CONTROL: Workflow State & Ownership
  currentOwner: { 
    type: String, 
    enum: ["MANAGEMENT", "OPERATIONS", "LEGAL", "FINANCE"], 
    default: "MANAGEMENT" 
  },
  currentStep: { type: String, default: "AWAITING_APPROVAL" },
  status: { type: String, enum: ["ACTIVE", "COMPLETED"], default: "ACTIVE" },

  // REPORTING: Integration Statuses
  ejarStatus: { type: String, default: "PENDING" },
  legalStatus: { type: String, default: "PENDING" },
  financeStatus: { type: String, default: "PENDING" },
  history: [{ step: String, user: String, timestamp: { type: Date, default: Date.now } }]
}, { timestamps: true });

export default mongoose.model("SettlementCase", settlementSchema);
