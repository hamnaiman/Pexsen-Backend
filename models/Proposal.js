import mongoose from "mongoose";

const proposalSchema = new mongoose.Schema(
  {
    services: [{ type: String, required: true }],
    budget: { type: String, required: true },
    projectInfo: { type: String, required: true },
    name: { type: String, required: true },
    email: { type: String, required: true },
    status: {
      type: String,
      enum: ["Pending", "Reviewed", "Proposal Sent", "Closed"],
      default: "Pending",
    },
  },
  { timestamps: true }
);

export default mongoose.model("Proposal", proposalSchema);