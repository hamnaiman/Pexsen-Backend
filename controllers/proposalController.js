import Proposal from "../models/Proposal.js";

// Create new proposal (Public API)
export const createProposal = async (req, res) => {
  try {
    const { services, budget, projectInfo, name, email } = req.body;
    
    if (!services || services.length === 0) {
      return res.status(400).json({ message: "Please select at least one service." });
    }

    const newProposal = new Proposal({
      services,
      budget,
      projectInfo,
      name,
      email,
    });
    
    await newProposal.save();
    res.status(201).json({ message: "Proposal submitted successfully.", proposal: newProposal });
  } catch (error) {
    res.status(500).json({ message: "Failed to submit proposal. Please try again later.", error: error.message });
  }
};

// Fetch all proposals (Admin Only)
export const getProposals = async (req, res) => {
  try {
    const proposals = await Proposal.find().sort({ createdAt: -1 });
    res.status(200).json(proposals);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch proposals.", error: error.message });
  }
};

// Update proposal status (Admin Only)
export const updateProposalStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const updatedProposal = await Proposal.findByIdAndUpdate(
      id,
      { status },
      { returnDocument: "after" }
    );

    if (!updatedProposal) {
      return res.status(404).json({ message: "Proposal record not found." });
    }

    res.status(200).json(updatedProposal);
  } catch (error) {
    res.status(500).json({ message: "Failed to update proposal status.", error: error.message });
  }
};

// Delete proposal (Admin Only)
export const deleteProposal = async (req, res) => {
  try {
    const { id } = req.params;
    const deletedProposal = await Proposal.findByIdAndDelete(id);

    if (!deletedProposal) {
      return res.status(404).json({ message: "Proposal record not found." });
    }

    res.status(200).json({ message: "Proposal deleted successfully." });
  } catch (error) {
    res.status(500).json({ message: "Failed to delete proposal.", error: error.message });
  }
};