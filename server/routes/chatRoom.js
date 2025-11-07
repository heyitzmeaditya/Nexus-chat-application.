import express from "express";
import {
  createChatRoom,
  getChatRoomOfUser,
  getChatRoomOfUsers,
} from "../controllers/chatRoom.js";

const router = express.Router();

// ✅ Create a new chat room or get existing
router.post("/", createChatRoom);

// ✅ Get all chat rooms for a single user
router.get("/:userId", getChatRoomOfUser);

// ✅ Get a specific chat room between two users
router.get("/:firstUserId/:secondUserId", getChatRoomOfUsers);

export default router;
