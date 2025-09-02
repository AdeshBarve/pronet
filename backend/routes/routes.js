const authenticate = require("../middlewares/authController");
// const express = require("express");
// const app = express();
const {
  Login,
  Signup,
  updateProfile,
  createCommunityPost,
  updateCommunityPost,
  createProjectPost,
  updateProjectPost,
  getUserProjects,
  getProjectById,
 sendConnectionRequest,
 getFeed, 
} = require("../controllers/userController");
const dotenv = require("dotenv");
const upload = require("../middlewares/cloudinaryUpload");
const authorizeRoles = require("../middlewares/roleMiddleware");
const Router = require("express").Router();
dotenv.config();

Router.get("/", (req, res) => {
  res.send("Welcome to ProNet API");
});

Router.post("/login", Login);
Router.post("/signup", Signup);
Router.put(
  "/update",
  authenticate,
  upload.single("profilePic"), // Use .single for a single file upload field
  updateProfile
);
// Router.post("/adminLogin",  authorizeRoles("admin"), adminLogin)
Router.post("/createCommunityPost", authenticate, createCommunityPost);
Router.put("/updateCommunityPost", authenticate, updateCommunityPost);
Router.post("/createProjectPost", authenticate, createProjectPost);
Router.put("/updateProjectPost", authenticate, updateProjectPost);
Router.get("/getUserProjects", authenticate, getUserProjects);
Router.get("/getFeed", authenticate, getFeed);
Router.get("/getProjectById/:projectId", authenticate, getProjectById);
Router.post("/sendConnectionRequest/:id", authenticate, sendConnectionRequest);
module.exports = Router;
