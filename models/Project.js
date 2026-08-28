import mongoose from "mongoose";

const ProjectSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    category: {
      type: String,
      required: true,
      enum: [
        "Web Development",
        "Mobile Apps",
        "AI Solutions",
        "UI/UX Design",
        "Brand Identity",
        "Graphic Design",
        "Video Editing",
      ],
    },
    description: { type: String, required: true },
    image: { type: String, default: "" }, // stored path e.g. /uploads/xxxx.jpg
    link: { type: String, default: "" }, // "View Project" external link
    featured: { type: Boolean, default: false },
    order: { type: Number, default: 0 }, // for manual sorting on the portfolio page
  },
  { timestamps: true }
);

export default mongoose.model("Project", ProjectSchema);
