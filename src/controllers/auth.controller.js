const userModel = require("../models/user.model")
const bcrypt = require("bcryptjs")
const jwt = require("jsonwebtoken")


/**
 * @name registerUserController
 * @description Register a new user , expects username, email, and password
 * @access Public
 *  */

async function registerUserController(req, res) {

    const { username, email, password } = req.body

    if(!username || !email || !password) {
        return res.status(400).json({
            message: "please provide username, email and password"
        })
    }
    const isUserAlreadyExists = await userModel.findOne({
        $or: [ { username }, { email } ]
     })

     if(isUserAlreadyExists){

        /* isuseralreadyexists.username == username */
        return res.status(400).json({
            message: "Account already exists with this email address or username"
        })
     }
     const hash = await bcrypt.hash(password, 10)

     const user = await userModel.create({
        username,
        email,
        password: hash
     })

     const token = jwt.sign(
        { id: user._id, username: user.username },
        process.env.JWT_SECRET,
        { expiresIn: "1d" }    
     )
     res.cookie("token", token, {
        httpOnly: true,
        sameSite: "lax",
        maxAge: 24 * 60 * 60 * 1000
     })

     res.status(201).json({
        message: "User registerd successfully",
        token,
        user:{
            id: user._id,
            username: user.username,
            email: user.email,
            profilePhoto: user.profilePhoto || ""
        }
     })

}


/**
 * @name loginUserController
 * @description login a user, expects email and password in the request body
 * @access Public
 */
async function loginUserController(req, res) {
    const { username, email, password } = req.body

    if (!password || (!username && !email)) {
        return res.status(400).json({
            message: "please provide username or email and password"
        })
    }

    const user = await userModel.findOne({
        $or: [{ email }, { username }]
    })

    if (!user) {
        return res.status(400).json({
            message: "Invalid email or password"
        })
    }

    const isPasswordValid = await bcrypt.compare(password, user.password)

    if (!isPasswordValid) {
        return res.status(400).json({
            message: "Invalid email or password"
        })
    }

    const token = jwt.sign(
        { id: user._id, username: user.username },
        process.env.JWT_SECRET,
        { expiresIn: "1d" }
    )

    res.cookie("token", token, {
        httpOnly: true,
        sameSite: "lax",
        maxAge: 24 * 60 * 60 * 1000
    })
    return res.status(200).json({
        message: "User loggedIn successfully.",
        token,
        user: {
            id: user._id,
            username: user.username,
            email: user.email,
            profilePhoto: user.profilePhoto || ""
        }
    })
}

/**
 * @name uploadProfilePhotoController
 * @description Upload profile photo for authenticated user
 * @access Private
 */
async function uploadProfilePhotoController(req, res) {
    const userId = req.user.id;
    if (!req.file) {
        return res.status(400).json({ message: "Please upload an image file" });
    }

    try {
        const base64Data = req.file.buffer.toString("base64");
        const dataUri = `data:${req.file.mimetype};base64,${base64Data}`;

        const user = await userModel.findByIdAndUpdate(
            userId,
            { profilePhoto: dataUri },
            { new: true }
        );

        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        return res.status(200).json({
            message: "Profile photo updated successfully",
            profilePhoto: user.profilePhoto
        });
    } catch (err) {
        return res.status(500).json({ message: "Error uploading profile photo: " + err.message });
    }
}

module.exports = {
    registerUserController,
    loginUserController,
    uploadProfilePhotoController
}