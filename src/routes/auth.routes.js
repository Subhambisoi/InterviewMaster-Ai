const { Router } = require("express")
const authController = require("../controllers/auth.controller")
const authMiddleware = require("../middleware/auth.middleware")
const multer = require("multer")

const authRouter = Router()
const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: 2 * 1024 * 1024 } // 2MB limit
})

/**
 * @route POST /api/auth/register
 * @description Register a new user
 * @access public
 */
authRouter.post("/register", authController.registerUserController)

/**
 * @route POST /api/auth/login
 * @description login user with username or email and password
 * @access Public
 */
authRouter.post("/login", authController.loginUserController)

/**
 * @route PUT /api/auth/profile-photo
 * @description Update user profile photo
 * @access Private
 */
authRouter.put("/profile-photo", authMiddleware, upload.single("avatar"), authController.uploadProfilePhotoController)

module.exports = authRouter