import React from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

function ChatMessage({ message }) {
  console.log("ChatMessage received:", message);
  const { text, sender } = message;
  const messageClass = sender === "user" ? "user-message" : "ai-message";

  return (
    <div className={`chat-message ${messageClass}`}>
      <div className="chat-bubble">
        <ReactMarkdown remarkPlugins={[remarkGfm]}>
          {text || "No text content"}
        </ReactMarkdown>{" "}
      </div>
    </div>
  );
}

export default ChatMessage;
