// ⚠️ ADJUST THESE IMPORTS to match your actual model file names/locations
// and export style (default vs named export) in your project.
// This assumes Mongoose models named Project, Proposal, Consultation,
// and that Proposal/Consultation schemas have a `status` field plus
// Mongoose's default `timestamps: true` (createdAt).
import Project from "../models/Project.js";
import Proposal from "../models/Proposal.js";
import Consultation from "../models/Consultation.js";

// GET /api/admin/stats
export const getDashboardStats = async (req, res) => {
  try {
    const [
      totalProjects,
      totalProposals,
      totalConsultations,
      proposalsByStatusRaw,
      consultationsByStatusRaw,
      recentProposals,
      recentConsultations,
    ] = await Promise.all([
      Project.countDocuments(),
      Proposal.countDocuments(),
      Consultation.countDocuments(),
      Proposal.aggregate([{ $group: { _id: "$status", count: { $sum: 1 } } }]),
      Consultation.aggregate([{ $group: { _id: "$status", count: { $sum: 1 } } }]),
      Proposal.find().sort({ createdAt: -1 }).limit(5),
      Consultation.find().sort({ createdAt: -1 }).limit(5),
    ]);

    // Turn aggregate results like [{ _id: "Pending", count: 3 }] into { Pending: 3 }
    const toCountMap = (rows) =>
      rows.reduce((acc, row) => {
        acc[row._id] = row.count;
        return acc;
      }, {});

    res.json({
      totals: {
        projects: totalProjects,
        proposals: totalProposals,
        consultations: totalConsultations,
      },
      proposalsByStatus: toCountMap(proposalsByStatusRaw),
      consultationsByStatus: toCountMap(consultationsByStatusRaw),
      recentProposals,
      recentConsultations,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to load dashboard stats" });
  }
};