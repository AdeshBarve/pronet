const dotenv = require("dotenv");
dotenv.config();
const express = require("express");
const { DBConnect } = require("./config/DBConnect.js");
const Router = require("./routes/routes.js");
const app = express();
app.use(express.json());
app.use("/", Router);
DBConnect();

app.listen(process.env.PORT, () => {
  console.log(`Server is running on port ${process.env.PORT}`);
});
