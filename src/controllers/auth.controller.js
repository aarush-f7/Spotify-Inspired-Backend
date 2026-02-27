const userModel = require("../models/user.model");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs")

async function registerUser(req, res) {
  const { username, email, password, role = "user" } = req.body;

  const ifUsreAlreadyExist = await userModel.findOne({
    $or: [
      {username},
      {email},
    ],
  });

  if (ifUsreAlreadyExist) {
    return res.status(409).json({ message: "user already exists in database" });
  }

  const hash = await bcrypt.hash(password, 10);

  const user = await userModel.create({
    username,
    email,
    password: hash,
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


// logic behind user login API  $$$$$$$$$$$$$$$$$$$$$$$$$$


async function loginUser(req, res){

  const {username, email, password} = req.body;

  const user = await userModel.findOne({
    $or: [
      {username},
      {email}
    ]
  })

  if (!user) {
    return  res.status(401).json({ message: "invalid credentials"})
  }

  const isPasswordValid = await bcrypt.compare(password, user.password);

  if (!isPasswordValid) {

    return res.status(401).json({message: "invalid credentials"});

  }

  const token = jwt.sign({
    id: user._id,
    role: user.role,
  }, process.env.JWT_SECRETS)

  res.cookie("token", token);

  res.status(200).json({message: "user logged in successfully",
    user: {
      id: user._id,
      username: user.user,
      email: user.email,
      role: user.role
    }
  });


}


module.exports = {registerUser, loginUser};
