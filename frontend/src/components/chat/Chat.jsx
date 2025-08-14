import { useEffect } from "react";

const Chat = ({ messages, newMessage, onMessageChange, onSendMessage }) => {
  const username = sessionStorage.getItem("username");

  useEffect(() => {
    const chatWindow = document.getElementById("chat-window");
    if (chatWindow) {
      chatWindow.scrollTop = chatWindow.scrollHeight;
    }
  }, [messages]);

  return (
    <>
      {/* Chat Messages */}
      <div
        id="chat-window"
        className="max-h-[200px] overflow-y-auto rounded-lg bg-transparent flex flex-col"
      >
        {messages.length === 0 ? (
          <div className="text-gray-500 text-xs">No messages yet</div>
        ) : (
          messages.map((msg, index) => (
            <div
              key={index}
              className={`flex flex-col mb-3 ${
                msg.user === username ? "items-end" : "items-start"
              }`}
            >
              {/* Username Label */}
              <span className="text-[10px] text-purple-600 font-medium mb-1">
                {msg.user === username ? "You" : msg.user}
              </span>

              {/* Message Bubble */}
              <div
                className={`${
                  msg.user === username
                    ? "bg-purple-500 text-white"
                    : "bg-neutral-800 text-white"
                } rounded-xl px-3 py-2 max-w-[60%] break-words whitespace-pre-wrap text-xs`}
              >
                {msg.text}
              </div>
            </div>
          ))
        )}
      </div>

      {/* Input Field */}
      <div className="mt-2">
        <input
          type="text"
          value={newMessage}
          onChange={(e) => onMessageChange(e.target.value)}
          placeholder="Type a message"
          className="w-full text-xs rounded-lg border border-gray-300 px-2 py-1 focus:outline-none focus:ring-2 focus:ring-indigo-400"
        />
      </div>

      {/* Send Button */}
      <button
        onClick={onSendMessage}
        className="mt-2 w-full rounded-lg text-xs bg-indigo-500 hover:bg-indigo-600 text-white py-1"
      >
        Send
      </button>
    </>
  );
};

export default Chat;
