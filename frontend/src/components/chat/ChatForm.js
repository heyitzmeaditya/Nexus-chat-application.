import { useState, useEffect, useRef } from "react";
import { getMessagesOfChatRoom, sendMessage } from "../../services/ChatService";
import Message from "./Message";
import Contact from "./Contact";
import ChatForm from "./ChatForm";

export default function ChatRoom({ currentChat, currentUser, socket }) {
  const [messages, setMessages] = useState([]);
  const [incomingMessage, setIncomingMessage] = useState(null);
  const scrollRef = useRef();

  /** 🧩 Fetch chat messages safely **/
  useEffect(() => {
    const fetchData = async () => {
      if (!currentChat?._id) return; // guard null
      try {
        const res = await getMessagesOfChatRoom(currentChat._id);
        setMessages(Array.isArray(res) ? res : []);
      } catch (err) {
        console.error("Failed to fetch messages:", err);
      }
    };

    fetchData();
  }, [currentChat?._id]);

  /** 🔁 Auto scroll on new messages **/
  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  /** 📥 Listen for incoming socket messages **/
  useEffect(() => {
    if (!socket?.current) return;
    socket.current.on("getMessage", (data) => {
      if (!data) return;
      setIncomingMessage({
        senderId: data.senderId,
        message: data.message,
      });
    });
  }, [socket]);

  /** 📨 Add incoming message to list **/
  useEffect(() => {
    if (incomingMessage) {
      setMessages((prev) => [...prev, incomingMessage]);
    }
  }, [incomingMessage]);

  /** ✉️ Send a new message **/
  const handleFormSubmit = async (messageText) => {
    if (!messageText || !messageText.trim()) return;
    if (!currentChat?._id || !currentUser?.uid) return;

    const receiverId = currentChat.members?.find(
      (member) => member !== currentUser.uid
    );

    // 🔌 Send via socket
    socket?.current?.emit("sendMessage", {
      senderId: currentUser.uid,
      receiverId,
      message: messageText.trim(),
    });

    // 💾 Save to DB
    const messageBody = {
      chatRoomId: currentChat._id,
      sender: currentUser.uid,
      message: messageText.trim(),
    };

    try {
      const res = await sendMessage(messageBody);
      setMessages((prev) => [...prev, res]);
    } catch (err) {
      console.error("Failed to send message:", err);
    }
  };

  return (
    <div className="lg:col-span-2 lg:block">
      <div className="w-full">
        {/* Chat header */}
        <div className="p-3 bg-white border-b border-gray-200 dark:bg-gray-900 dark:border-gray-700">
          <Contact chatRoom={currentChat} currentUser={currentUser} />
        </div>

        {/* Chat messages */}
        <div className="relative w-full p-6 overflow-y-auto h-[30rem] bg-white border-b border-gray-200 dark:bg-gray-900 dark:border-gray-700">
          <ul className="space-y-2">
            {Array.isArray(messages) && messages.length > 0 ? (
              messages.map((message, index) => (
                <div key={index} ref={scrollRef}>
                  <Message message={message} self={currentUser.uid} />
                </div>
              ))
            ) : (
              <p className="text-gray-400 text-center">No messages yet</p>
            )}
          </ul>
        </div>

        {/* Chat input */}
        <ChatForm handleFormSubmit={handleFormSubmit} />
      </div>
    </div>
  );
}
