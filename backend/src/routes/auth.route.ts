import { Router } from "express";
import { forgetPassword, forgetPasswordOtpVerify, login, logout, register, verifyOtpRegister } from "../controllers/auth.controller";
import uploadMedia from "../middlewares/multer.middleware";

const router = Router();

router.route('/register').post(uploadMedia.single('avatar'), register);
router.route('/register/verify-otp').post(verifyOtpRegister);
router.route('/login').post(login);
router.route('/forget-password/send-otp').post(forgetPassword);
router.route('/forget-password/verify-otp').post(forgetPasswordOtpVerify);
router.route('/logout').post(logout);

export default router;