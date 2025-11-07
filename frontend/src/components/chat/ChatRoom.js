import { useState, useEffect } from "react";
import AllUsers from "./AllUsers";
import ChatForm from "./ChatForm";
import Message from "./Message";
import Welcome from "./Welcome";
import { getMessagesOfChatRoom, sendMessage } from "../../services/ChatService";

export default function ChatRoom({
  users = [],
  chatRooms = [],
  setChatRooms = () => {},
  onlineUsersId = [],
  currentUser = {},
}) {
  const [currentChat, setCurrentChat] = useState(null);
  const [messages, setMessages] = useState([]);

  useEffect(() => {
    if (currentChat?._id) {
      fetchMessages(currentChat._id);
    }
  }, [currentChat]);

  const fetchMessages = async (roomId) => {
    try {
      const res = await getMessagesOfChatRoom(roomId);
      setMessages(res || []);
    } catch (error) {
      console.error("Failed to fetch messages:", error);
      setMessages([]);
    }
  };

  const handleSendMessage = async (message) => {
    if (!message || !currentChat?._id) return;
    try {
      const msgData = {
        chatRoomId: currentChat._id,
        senderId: currentUser.uid,
        text: message,
      };
      const res = await sendMessage(msgData);
      setMessages((prev) => [...prev, res]);
    } catch (err) {
      console.error("Failed to send message:", err);
    }
  };

  return (
    <div className="flex w-full h-screen">
      {/* Left Sidebar */}
      <div className="w-1/3 border-r border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-800">
        <AllUsers
          users={users}
          chatRooms={chatRooms}
          setChatRooms={setChatRooms}
          onlineUsersId={onlineUsersId}
          currentUser={currentUser}
          changeChat={setCurrentChat}
        />
      </div>

      {/* Chat Window */}
      <div className="flex-1 flex flex-col bg-gray-100 dark:bg-gray-900">
        {currentChat ? (
          <>
            <div className="flex-1 overflow-auto">
              {messages.map((msg, index) => (
                <Message
                  key={index}
                  message={msg}
                  currentUser={currentUser}
                  onlineUsersId={onlineUsersId}
                />
              ))}
            </div>
            <ChatForm onSendMessage={handleSendMessage} />
          </>
        ) : (
          <Welcome />
        )}
      </div>
    </div>
  );
}
