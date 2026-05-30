const userModel = require("../models/user.model");

async function getMe(req, res) {
  const user = await userModel.findById(req.user.id).select("-password");

  res.json({ user });
}

module.exports = { getMe };
