const mongoose = require("mongoose");

const communityPostSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
  },
  content: {
    type: String,
    required: true,
    minlength: 10,
    maxlength: 5000,
  },
  tags: {
    type: [String], // Example: ["JavaScript", "React", "Node.js"]
    default: [],
  },
  authorId: {
    type: mongoose.Schema.Types.ObjectId,
  },
});



module.exports = mongoose.model("CommunityPost", communityPostSchema);
