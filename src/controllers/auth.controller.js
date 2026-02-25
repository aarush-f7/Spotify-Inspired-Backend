const userModel = require("../models/user.model");
const jwt = require("jsonwebtoken");

async function registerUser(req, res) {
  const { username, email, password, role = "user" } = req.body;

  const ifUsreAlreadyExist = await userModel.findOne({
    $or: [
      {
        username,
      },
      {
        email,
      },
    ],
  });

  if (ifUsreAlreadyExist) {
    return res.status(409).json({ message: "user already exists in database" });
  }

  const user = userModel.create({
    username,
    email,
    password,
    role
  })


  const token = jwt.sign({
    id: user._id,
    role: user.role
  },process.env.JWT_SECRETS)


  res.cookie("token", token);

  res.status(201).json({message: "User Register Successfully",
    user: {
        id: user._id,
        username: user.username,
        email: user.email,
        role: user.role
    }
})


}



module.exports = registerUser;
