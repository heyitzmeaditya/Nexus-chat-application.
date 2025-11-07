import { useEffect, useRef, useState } from "react";
import {
  getAllUsers,
  getChatRooms,
  initiateSocketConnection,
} from "../../services/ChatService";
import { useAuth } from "../../contexts/AuthContext";

import ChatRoom from "../chat/ChatRoom";
import Welcome from "../chat/Welcome";
import AllUsers from "../chat/AllUsers";
import SearchUsers from "../chat/SearchUsers";

export default function ChatLayout() {
  const [users, setUsers] = useState([]);
  const [filteredUsers, setFilteredUsers] = useState([]);
  const [chatRooms, setChatRooms] = useState([]);
  const [filteredRooms, setFilteredRooms] = useState([]);

  const [currentChat, setCurrentChat] = useState(null);
  const [onlineUsersId, setOnlineUsersId] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");

  const [isContact, setIsContact] = useState(false);

  const socket = useRef();
  const { currentUser } = useAuth();

  /** ✅ Establish socket connection **/
  useEffect(() => {
    if (!currentUser?.uid) return;

    const getSocket = async () => {
      try {
        const res = await initiateSocketConnection();
        socket.current = res;

        socket.current.emit("addUser", currentUser.uid);
        socket.current.on("getUsers", (users) => {
          const userIds = users.map((u) => u[0]);
          setOnlineUsersId(userIds);
        });
      } catch (err) {
        console.error("Socket connection failed:", err);
      }
    };

    getSocket();

    return () => {
      socket.current?.disconnect();
    };
  }, [currentUser?.uid]);

  /** ✅ Fetch chat rooms **/
  useEffect(() => {
    const fetchChatRooms = async () => {
      try {
        const res = await getChatRooms(currentUser.uid);
        setChatRooms(Array.isArray(res) ? res : []);
      } catch (err) {
        console.error("Failed to fetch chat rooms:", err);
        setChatRooms([]);
      }
    };

    if (currentUser?.uid) fetchChatRooms();
  }, [currentUser?.uid]);

  /** ✅ Fetch all users **/
  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const res = await getAllUsers();
        const filtered = Array.isArray(res)
          ? res.filter((u) => u.uid !== currentUser.uid)
          : [];
        setUsers(filtered);
      } catch (err) {
        console.error("Failed to fetch users:", err);
        setUsers([]);
      }
    };
    fetchUsers();
  }, [currentUser?.uid]);

  /** ✅ Update filtered lists **/
  useEffect(() => {
    setFilteredUsers(users);
    setFilteredRooms(chatRooms);
  }, [users, chatRooms]);

  /** ✅ Handle Search **/
  const handleSearch = (query) => {
    setSearchQuery(query);

    const lower = query.toLowerCase();
    const searchedUsers = users.filter((user) =>
      user.displayName?.toLowerCase()?.includes(lower)
    );

    const searchedIds = searchedUsers.map((u) => u.uid);

    if (chatRooms.length > 0) {
      let foundRoom = null;
      chatRooms.forEach((chatRoom) => {
        const isUserContact = chatRoom.members.some(
          (member) => member !== currentUser.uid && searchedIds.includes(member)
        );
        if (isUserContact) foundRoom = chatRoom;
      });

      if (foundRoom) {
        setIsContact(true);
        setFilteredRooms([foundRoom]);
        setFilteredUsers([]);
      } else {
        setIsContact(false);
        setFilteredUsers(searchedUsers);
        setFilteredRooms([]);
      }
    } else {
      setFilteredUsers(searchedUsers);
      setFilteredRooms([]);
    }
  };

  /** ✅ Handle chat change (when user clicks) **/
  const handleChatChange = (chatRoom) => {
    console.log("Chat selected:", chatRoom);
    setCurrentChat(chatRoom);
  };

  return (
    <div className="container mx-auto">
      <div className="min-w-full bg-white border-x border-b border-gray-200 dark:bg-gray-900 dark:border-gray-700 rounded lg:grid lg:grid-cols-3">
        {/* Left Sidebar */}
        <div className="bg-white border-r border-gray-200 dark:bg-gray-900 dark:border-gray-700 lg:col-span-1">
          <SearchUsers handleSearch={handleSearch} />

          <AllUsers
            users={searchQuery ? filteredUsers : users}
            chatRooms={searchQuery ? filteredRooms : chatRooms}
            setChatRooms={setChatRooms}
            onlineUsersId={onlineUsersId}
            currentUser={currentUser}
            changeChat={handleChatChange} // ✅ The key connection
          />
        </div>

        {/* Right Chat Section */}
        <div className="lg:col-span-2">
          {currentChat ? (
            <ChatRoom
              currentChat={currentChat}
              currentUser={currentUser}
              socket={socket}
            />
          ) : (
            <Welcome />
          )}
        </div>
      </div>
    </div>
  );
}
