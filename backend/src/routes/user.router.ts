import { Router } from "express";
import { isAuthenticated } from "../middlewares/auth.middleware";
import { followUser, getAllUsers, getProfile, getUserByUsername, unfollowUser, updateAvatar, updateProfile } from "../controllers/user.controller";
import uploadMedia from "../middlewares/multer.middleware";

const router = Router();

router.route('/get-profile').get(isAuthenticated, getProfile);
router.route('/update-profile').patch(isAuthenticated, updateProfile);
router.route('/update-avatar').patch(isAuthenticated,uploadMedia.single('avatar'), updateAvatar);
router.route('/get-all-users').get(isAuthenticated, getAllUsers);
router.route('/get-user-by-username/:userName').get(isAuthenticated, getUserByUsername);
router.route('/follow-user/:userId').post(isAuthenticated, followUser);
router.route('/unfollow-user/:userId').delete(isAuthenticated, unfollowUser);




export default router;