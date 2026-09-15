import Consultation from "../models/Consultation.js";

// Create new consultation booking (Public API)
export const createConsultation = async (req, res) => {
  try {
    const { name, email, company, goal, date, time } = req.body;

    if (!name || !email || !date || !time) {
      return res.status(400).json({ message: "Please fill all required fields." });
    }

    const newConsultation = new Consultation({
      name,
      email,
      company,
      goal,
      date,
      time,
    });

    await newConsultation.save();
    res.status(201).json({ message: "Consultation booked successfully.", consultation: newConsultation });
  } catch (error) {
    res.status(500).json({ message: "Failed to book consultation. Please try again later.", error: error.message });
  }
};

// Fetch all consultations (Admin Only)
export const getConsultations = async (req, res) => {
  try {
    const consultations = await Consultation.find().sort({ createdAt: -1 });
    res.status(200).json(consultations);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch consultations.", error: error.message });
  }
};

// Update consultation status (Admin Only)
export const updateConsultationStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const updatedConsultation = await Consultation.findByIdAndUpdate(
      id,
      { status },
      { returnDocument: "after" }
    );

    if (!updatedConsultation) {
      return res.status(404).json({ message: "Consultation record not found." });
    }

    res.status(200).json(updatedConsultation);
  } catch (error) {
    res.status(500).json({ message: "Failed to update consultation status.", error: error.message });
  }
};

// Delete consultation (Admin Only)
export const deleteConsultation = async (req, res) => {
  try {
    const { id } = req.params;
    const deletedConsultation = await Consultation.findByIdAndDelete(id);

    if (!deletedConsultation) {
      return res.status(404).json({ message: "Consultation record not found." });
    }

    res.status(200).json({ message: "Consultation deleted successfully." });
  } catch (error) {
    res.status(500).json({ message: "Failed to delete consultation.", error: error.message });
  }
};