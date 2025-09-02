const User = require("../models/User.js");
const bcrypt = require("bcryptjs");
const { decrypt } = require("dotenv");
const jwt = require("jsonwebtoken");
const CommunityPost = require("../models/CommunityPost.js");
const Project = require("../models/Project.js");

const Login = async (req, res) => {
  const { email, password } = req.body;
  console.log("Login request body:", req.body);

  try {
    if (!email || !password) {
      return res.status(400).send("Email and password are required");
    }
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).send("User not found");
    }
    decryptedPassword = await bcrypt.compare(password, user.password);
    console.log("user exist:", user);
    if (!decryptedPassword) {
      return res.status(401).send("Invalid password");
    }
    console.log(
      "User found login :",
      "email :",
      email,
      "Password :",
      password,
      "decryptedPass :",
      decryptedPassword
    );
    if (!user || user.length === 0) {
      return res.status(401).send("Invalid email or password");
    }

    const token = jwt.sign(
      { id: user._id, role: user.role },
      process.env.JWT_SECRET,
      {
        expiresIn: "7d",
      }
    );
    res.status(201).json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    res.status(500).send("Server error during login : ", error.message);
  }
};

const Signup = async (req, res) => {
  const { name, email, password, role } = req.body;
  try {
    if (!name || !email || !password) {
      return res.status(400).send("All fields are required");
    }
    if (role && role !== "student" && role !== "admin") {
      return res.status(400).send("Invalid role");
    }
    const userExist = await User.find({ email });
    if (userExist.length > 0)
      return res.status(400).send("User already exists");
    const encryptedPassword = await bcrypt.hash(password, 10);
    const user = await new User({
      name,
      email,
      password: encryptedPassword,
      role: role || "student",
    });
    user.save();
    res.status(201).json({
      message: "User created successfully",
    });
  } catch (error) {
    res.status(500).send("Server error during signup", error.message);
  }
};

const updateProfile = async (req, res) => {
  try {
    console.log("Profile update request body:", req.body);

    const { name, bio, skills, interests } = req.body;
    // Use req.file for single file upload
    const profilePic = req.file ? req.file.path : null;
    const updateData = {};
    if (name) updateData.name = name;
    if (bio) updateData.bio = bio;
    if (skills) updateData.skills = skills;
    if (interests) updateData.interests = interests;
    if (profilePic) updateData.profilePic = profilePic;
    console.log('Profile Pic :', profilePic);

    const user = await User.findByIdAndUpdate(req.user._id, updateData, {
      new: true,
    });

    res.status(200).json({
      message: "Profile updated successfully",
      user,
    });
  } catch (error) {
    console.log("Error during profile update:", error.message);

    res.status(500).send("Server error during profile update :" + error.message);
  }
};

const createCommunityPost = (req, res) => {
  try {
    const { title, content, authorId, tags } = req.body;
    if (!title || !content || !authorId) {
      return res.status(400).send("Title, content, and author are required");
    }
    const post = new CommunityPost({
      title,
      content,
      tags: tags || [],
      authorId,
    });
    console.log("Creating post:", post);
    post
      .save()
      .then(() => res.status(201).send("Post created successfully"))
      .catch((err) =>
        res.status(500).send("Error creating post: " + err.message)
      );
  } catch (error) {
    res
      .status(500)
      .send("Server error during community post creation", error.message);
  }
  // Functionality to create a community post
};

const updateCommunityPost = async (req, res) => {
  const { postId, title, content, tags } = req.body;
  try {
    if (!postId) {
      return res.status(400).send("Post ID is required");
    }
    const post = await CommunityPost.findByIdAndUpdate(
      postId,
      { title, content, tags },
      { new: true, runValidators: true }
    );
    if (!post) {
      return res.status(404).send("Post not found");
    }
    res.status(200).json({
      message: "Post updated successfully",
      post,
    });
  } catch (error) {
    res
      .status(500)
      .send("Server error during community post update", error.message);
  }
};
const createProjectPost = (req, res) => {
  // Functionality to create a project post
  try {
    const {
      title,
      description,
      requiredSkills,
      timeline,
      createdBy,
      members,
      status,
    } = req.body;
    if (
      !title ||
      !description ||
      !requiredSkills ||
      !timeline ||
      !createdBy ||
      !status
    ) {
      return res.status(400).send("All fields are required");
    }

    const projectPost = new Project({
      title,
      description,
      requiredSkills,
      timeline,
      createdBy,
      members,
      status,
    });
    console.log("Creating project post:", projectPost);
    projectPost
      .save()
      .then(() => res.status(201).send("Project post created successfully"));
  } catch (error) {
    console.error("Error creating project post:", error.message);
    res
      .status(500)
      .send("Server error during project post creation", error.message);
  }
};

const updateProjectPost = async (req, res) => {
  const {
    projectId,
    title,
    description,
    requiredSkills,
    timeline,
    members,
    status,
  } = req.body;
  if (!projectId) {
    return res.status(400).send("Project ID is required");
  }
  try {
    const projectPost = await Project.findByIdAndUpdate(
      projectId,
      { title, description, requiredSkills, timeline, members, status },
      { new: true, runValidators: true }
    );
    if (!projectPost) {
      return res.status(404).send("Project post not found");
    }
    res.status(200).json({
      message: "Project post updated successfully",
      projectPost,
    });
  } catch (error) {
    res
      .status(500)
      .send("Server error during project post update", error.message);
  }
  // Functionality to update a project post }
};

const getUserProjects = async (req, res) => {
  try {
    const projects = await Project.find({ createdBy: req.user._id })
      .populate("members", "name email")
      .exec();
    if (!projects || projects.length === 0) {
      return res.status(404).send("No projects found for this user");
    }
    res.status(200).json({
      message: "Projects retrieved successfully",
      projects,
    });
  } catch (error) {
    res
      .status(500)
      .send("Server error during project retrieval", error.message);
  }
};

const getFeed = async (req, res) => {
  try {
    const projects = await Project.find()
      .populate("createdBy", "name email")
      .populate("members", "name email")
      .exec();
    if (!projects || projects.length === 0) {
      return res.status(404).send("No projects found");
    }
    const posts=await CommunityPost.find()
    .populate("authorId", "name email");
    res.status(200).json({
      message: "All projects and posts retrieved successfully",
      projects,
      posts,
    });
  } catch (error) {
    res
      .status(500)
      .send("Server error during project retrieval", error.message);
  }
};

const getProjectById = async (req, res) => {
  const { projectId } = req.params;
  if (!projectId) {
    return res.status(400).send("Project ID is required");
  }
  try {
    const project = await Project.findById(projectId)
      .populate("createdBy", "name email")
      .populate("members", "name email")
      .exec();
    if (!project) {
      return res.status(404).send("Project not found");
    }
    res.status(200).json({
      message: "Project retrieved successfully",
      project,
    });
  } catch (error) {
    res
      .status(500)
      .send("Server error during project retrieval: " + error.message);
  }
};

const sendConnectionRequest = async (req, res) => {
  const targetUserId = req.params.id;
  try {
    if (!targetUserId) {
      return res.status(400).send("Target user ID is required");
    }
    if (targetUserId === req.user._id.toString()) {
      return res.status(400).send("Cannot send connection request to yourself");
    }
    const targetUser = await User.findById(targetUserId);
    if (!targetUser) {
      return res.status(404).send("Target user not found");
    }
    if (targetUser.connectionRequests.includes(req.user._id)) {
      return res.status(400).send("Connection request already sent");
    }
    targetUser.connectionRequests.push(req.user._id);
    await targetUser.save();
    res.status(200).send("Connection request sent successfully");
  } catch (error) {
    res
      .status(500)
      .send("Server error during sending connection request: " + error.message);
  }
};



module.exports = {
  Login,
  Signup,
  updateProfile,
  createCommunityPost,
  createProjectPost,
  updateProjectPost,
  updateCommunityPost,
  getUserProjects,
  getFeed,
  getProjectById,
  sendConnectionRequest,
  
};
