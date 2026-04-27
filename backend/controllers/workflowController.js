import SettlementCase from "../models/SettlementCase.js";
import Contract from "../models/Contract.js";

export const closeContractAndStartWorkflow = async (req, res) => {
  const { contractId } = req.body;
  const contract = await Contract.findById(contractId);

  // Logic to decide Positive vs Negative
  const balance = contract.totalPaid - contract.totalDue;
  const type = balance >= 0 ? "POSITIVE" : "NEGATIVE";

  const newCase = await SettlementCase.create({
    contractId: contract._id,
    customerName: contract.customerName,
    type: type,
    balance: balance,
    securityDeposit: contract.securityDeposit,
    guaranteeType: contract.guaranteeType,
    hasEjar: contract.isEjar,
    currentOwner: "MANAGEMENT", // Always starts here
    currentStep: "AWAITING_APPROVAL"
  });

  contract.status = "CLOSED";
  await contract.save();

  res.json(newCase);
};


const delay = (ms) => new Promise(res => setTimeout(res, ms));

// NOTIFY: Simulated Notification Service
const notify = (owner, msg) => console.log(`[NOTIFY ${owner}]: ${msg}`);

export const handleAction = async (req, res) => {
  const { action, role } = req.body; // Role sent from frontend to simulate auth
  try {
    const item = await SettlementCase.findById(req.params.id);
    if (!item) return res.status(404).json({ message: "Not found" });

    // CONTROL: Validation - Only the current owner can act
    if (item.currentOwner !== role) {
      return res.status(403).json({ message: `Access Denied. Waiting for ${item.currentOwner}` });
    }

    // STATE MACHINE: Process flow based on department action
    if (item.type === "POSITIVE") {
      if (action === "APPROVE") {
        item.currentStep = "UPLOAD_TO_EJAR";
        item.currentOwner = "OPERATIONS";
        notify("OPERATIONS", "Please upload handover to Ejar.");
      } else if (action === "UPLOAD") {
        await delay(1000); // RELEASE: Mock API call
        item.ejarStatus = "UPLOADED";
        item.currentStep = "DEACTIVATE_DOCS";
        item.currentOwner = "LEGAL";
      } else if (action === "DEACTIVATE") {
        await delay(1000); // RELEASE: Mock Nafiz API
        item.legalStatus = "DEACTIVATED";
        item.currentStep = "ISSUE_REFUND";
        item.currentOwner = "FINANCE";
      } else if (action === "REFUND") {
        item.financeStatus = "REFUNDED";
        item.status = "COMPLETED";
      }
    } else {
      // NEGATIVE FLOW
      if (action === "APPROVE") {
        const covered = item.securityDeposit >= Math.abs(item.balance);
        item.currentStep = covered ? "UPLOAD_TO_EJAR" : "LEGAL_CLAIM";
        item.currentOwner = covered ? "OPERATIONS" : "LEGAL";
      } else if (action === "CLAIM") {
        if (item.guaranteeType === "PN") item.legalStatus = "ENFORCEMENT";
        else if (item.guaranteeType === "BG") {
             item.currentStep = "LIQUIDATE_BG";
             item.currentOwner = "FINANCE";
             return await item.save() && res.json(item);
        }
        item.status = "COMPLETED";
      } else if (action === "LIQUIDATE") {
        await delay(1000);
        item.financeStatus = "LIQUIDATED";
        item.status = "COMPLETED";
      }
    }

    item.history.push({ step: item.currentStep, user: role });
    await item.save();
    res.json(item);
  } catch (err) { res.status(500).json({ error: err.message }); }
};

// REPORTING: Stats for Charts
export const getStats = async (req, res) => {
  const stats = await SettlementCase.aggregate([{ $group: { _id: "$currentOwner", count: { $sum: 1 } } }]);
  const completed = await SettlementCase.countDocuments({ status: "COMPLETED" });
  res.json({ stats, completed });
};
