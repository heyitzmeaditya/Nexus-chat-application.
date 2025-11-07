import { useState, useEffect } from "react";
import { createChatRoom } from "../../services/ChatService";
import Contact from "./Contact";
import UserLayout from "../layouts/UserLayout";

function classNames(...classes) {
  return classes.filter(Boolean).join(" ");
}

export default function AllUsers({
  users = [],
  chatRooms = [],
  setChatRooms = () => {},
  onlineUsersId = [],
  currentUser = {},
  changeChat = () => {},
}) {
  const [selectedChat, setSelectedChat] = useState(null);
  const [nonContacts, setNonContacts] = useState([]);
  const [contactIds, setContactIds] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [filteredUsers, setFilteredUsers] = useState([]);

  /** Build contact IDs safely **/
  useEffect(() => {
    if (!Array.isArray(chatRooms) || !currentUser?.uid) return;
    const ids = chatRooms
      .map((chatRoom) =>
        chatRoom?.members?.find((member) => member !== currentUser.uid)
      )
      .filter(Boolean);
    setContactIds(ids);
  }, [chatRooms, currentUser?.uid]);

  /** Compute nonContacts **/
  useEffect(() => {
    if (!Array.isArray(users) || !currentUser?.uid) return;
    const filtered =
      users?.filter?.(
        (f) => f?.uid !== currentUser.uid && !contactIds.includes(f?.uid)
      ) || [];
    setNonContacts(filtered);
    setFilteredUsers(filtered);
  }, [contactIds, users, currentUser?.uid]);

  /** Safe Search **/
  const handleSearch = (e) => {
    try {
      if (!e?.target) return;
      const value = e.target.value || "";
      const searchValue = value.trim().toLowerCase();
      setSearchTerm(value);

      const list = Array.isArray(nonContacts) ? nonContacts : [];

      if (searchValue.length === 0) {
        setFilteredUsers(list);
        return;
      }

      const results = list.filter((user) => {
        const name =
          typeof user?.name === "string"
            ? user.name.toLowerCase()
            : user?.displayName?.toLowerCase() || "";
        return name.includes(searchValue);
      });

      setFilteredUsers(results || []);
    } catch (err) {
      console.error("Error in handleSearch:", err);
      setFilteredUsers([]);
    }
  };

  /** Change active chat **/
  const changeCurrentChat = (index, chat) => {
    setSelectedChat(index);
    changeChat(chat);
  };

  /** Create new chat safely **/
  const handleNewChatRoom = async (user) => {
    if (!currentUser?.uid || !user?.uid) return;
    const members = {
      senderId: currentUser.uid,
      receiverId: user.uid,
    };
    try {
      const res = await createChatRoom(members);
      if (res) {
        setChatRooms((prev) => [...(prev || []), res]);
        changeChat(res);
      }
    } catch (err) {
      console.error("Failed to create chat room:", err);
    }
  };

  return (
    <div>
      {/* Single 🔍 Search Bar */}
      <div className="p-2">
        <input
          type="text"
          placeholder="Search users..."
          className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-sky-600 dark:bg-gray-800 dark:text-white"
          value={searchTerm}
          onChange={handleSearch}
        />
      </div>

      <ul className="overflow-auto h-[30rem]">
        {/* 💬 Chats */}
        <h2 className="my-2 mb-2 ml-2 text-gray-900 dark:text-white">Chats</h2>
        <li>
          {Array.isArray(chatRooms) && chatRooms.length > 0 ? (
            chatRooms.map((chatRoom, index) => (
              <div
                key={index}
                className={classNames(
                  index === selectedChat
                    ? "bg-gray-100 dark:bg-gray-700"
                    : "transition duration-150 ease-in-out cursor-pointer bg-white border-b border-gray-200 hover:bg-gray-100 dark:bg-gray-900 dark:border-gray-700 dark:hover:bg-gray-700",
                  "flex items-center px-3 py-2 text-sm "
                )}
                onClick={() => changeCurrentChat(index, chatRoom)}
              >
                <Contact
                  chatRoom={chatRoom}
                  onlineUsersId={onlineUsersId}
                  currentUser={currentUser}
                />
              </div>
            ))
          ) : (
            <p className="text-gray-400 text-center py-3">No chats yet</p>
          )}
        </li>

        {/* 👥 Other Users */}
        <h2 className="my-2 mb-2 ml-2 text-gray-900 dark:text-white">
          Other Users
        </h2>
        <li>
          {Array.isArray(filteredUsers) && filteredUsers.length > 0 ? (
            filteredUsers.map((nonContact, index) => (
              <div
                key={index}
                className="flex items-center px-3 py-2 text-sm bg-white border-b border-gray-200 hover:bg-gray-100 dark:bg-gray-900 dark:border-gray-700 dark:hover:bg-gray-700 cursor-pointer"
                onClick={() => handleNewChatRoom(nonContact)}
              >
                <UserLayout user={nonContact} onlineUsersId={onlineUsersId} />
              </div>
            ))
          ) : (
            <p className="text-gray-400 text-center py-3">
              No matching users found
            </p>
          )}
        </li>
      </ul>
    </div>
  );
}
