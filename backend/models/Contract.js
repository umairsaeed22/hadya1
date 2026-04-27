import mongoose from "mongoose";

const contractSchema = new mongoose.Schema({
  customerName: String,
  propertyId: String,
  securityDeposit: Number,
  totalDue: Number,
  totalPaid: Number,
  guaranteeType: { type: String, enum: ["PN", "BG", "MANUAL"] },
  isEjar: { type: Boolean, default: true },
  status: { type: String, default: "ACTIVE" } // ACTIVE, CLOSED
});

export default mongoose.model("Contract", contractSchema);
