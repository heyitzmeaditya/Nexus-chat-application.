import ChatRoom from "../models/chatRoom.js";

// ✅ Create or return an existing chat room between two users
export const createChatRoom = async (req, res) => {
  try {
    const { senderId, receiverId } = req.body;

    if (!senderId || !receiverId) {
      return res
        .status(400)
        .json({ message: "Missing senderId or receiverId" });
    }

    // Check if chat room already exists
    let chatRoom = await ChatRoom.findOne({
      members: { $all: [senderId, receiverId] },
    });

    if (!chatRoom) {
      chatRoom = await ChatRoom.create({
        members: [senderId, receiverId],
      });
    }

    // ✅ Important: Return the chatRoom so frontend can open it
    return res.status(200).json(chatRoom);
  } catch (err) {
    console.error("Error creating chat room:", err);
    return res
      .status(500)
      .json({ message: "Server error while creating chat room" });
  }
};

// ✅ Get all chat rooms of a single user
export const getChatRoomOfUser = async (req, res) => {
  try {
    const { userId } = req.params;

    const rooms = await ChatRoom.find({
      members: { $in: [userId] },
    }).sort({ updatedAt: -1 });

    return res.status(200).json(rooms);
  } catch (err) {
    console.error("Error fetching user chat rooms:", err);
    return res.status(500).json({ message: "Error fetching chat rooms" });
  }
};

// ✅ Get the chat room between two specific users
export const getChatRoomOfUsers = async (req, res) => {
  try {
    const { firstUserId, secondUserId } = req.params;

    const chatRoom = await ChatRoom.findOne({
      members: { $all: [firstUserId, secondUserId] },
    });

    return res.status(200).json(chatRoom || null);
  } catch (err) {
    console.error("Error fetching chat room between users:", err);
    return res
      .status(500)
      .json({ message: "Error fetching chat room between users" });
  }
};
