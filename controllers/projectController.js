import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import Project from "../models/Project.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// GET /api/projects - PUBLIC
export const getProjects = async (req, res) => {
  try {
    const filter = {};
    if (req.query.category && req.query.category !== "All") {
      filter.category = req.query.category;
    }
    const projects = await Project.find(filter).sort({ order: 1, createdAt: -1 });
    res.json(projects);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

// GET /api/projects/:id - PUBLIC
export const getProjectById = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) return res.status(404).json({ message: "Project nahi mila." });
    res.json(project);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

// POST /api/projects - PROTECTED
export const createProject = async (req, res) => {
  try {
    const { title, category, description, link, featured, order } = req.body;

    if (!title || !category || !description) {
      return res.status(400).json({ message: "Title, category aur description zaroori hain." });
    }

    const project = await Project.create({
      title,
      category,
      description,
      link: link || "",
      featured: featured === "true" || featured === true,
      order: order ? Number(order) : 0,
      image: req.file ? `/uploads/${req.file.filename}` : "",
    });

    res.status(201).json(project);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

// PUT /api/projects/:id - PROTECTED
export const updateProject = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) return res.status(404).json({ message: "Project nahi mila." });

    const { title, category, description, link, featured, order } = req.body;

    if (title !== undefined) project.title = title;
    if (category !== undefined) project.category = category;
    if (description !== undefined) project.description = description;
    if (link !== undefined) project.link = link;
    if (featured !== undefined) project.featured = featured === "true" || featured === true;
    if (order !== undefined) project.order = Number(order);

    if (req.file) {
      if (project.image) {
        const oldPath = path.join(__dirname, "..", project.image);
        fs.unlink(oldPath, () => {});
      }
      project.image = `/uploads/${req.file.filename}`;
    }

    await project.save();
    res.json(project);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

// DELETE /api/projects/:id - PROTECTED
export const deleteProject = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) return res.status(404).json({ message: "Project nahi mila." });

    if (project.image) {
      const imgPath = path.join(__dirname, "..", project.image);
      fs.unlink(imgPath, () => {});
    }

    await project.deleteOne();
    res.json({ message: "Project delete ho gaya." });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};
