import React, { useState, useEffect, useRef } from "react";
import ChatMessage from "./ChatMessage";

function ChatbotColumn({
  spec,
  chatHistory,
  setChatHistory,
  activeFormField,
  setActiveFormField,
  formSpec,
  specId,
  formState,
}) {
  const [userInput, setUserInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const chatHistoryRef = useRef(null);

  // Auto-scroll to the bottom of the chat history when new messages are added
  useEffect(() => {
    if (chatHistoryRef.current) {
      chatHistoryRef.current.scrollTop = chatHistoryRef.current.scrollHeight;
    }
  }, [chatHistory]);

  // Filter chat history based on active form field
  const filteredChatHistory = chatHistory.filter((message) => {
    console.log("Filtering message:", message);
    console.log("Active form field:", activeFormField);
    console.log("Message active_form_field:", message.active_form_field);

    // If no form field is selected, show all messages
    if (!activeFormField) {
      console.log("No active form field, showing all messages");
      return true;
    }
    // Only show messages that match the selected form field
    if (message.active_form_field) {
      const matches = message.active_form_field === activeFormField;
      console.log("Message has active_form_field, matches:", matches);
      return matches;
    }
    // For messages without active_form_field (legacy), don't show them when a form field is selected
    console.log(
      "Message has no active_form_field, excluding it when form field is selected"
    );
    return false;
  });

  console.log("Original chat history length:", chatHistory.length);
  console.log("Filtered chat history length:", filteredChatHistory.length);

  const getAiResponse = async (updatedChatHistory) => {
    try {
      setIsLoading(true);

      // Create system message with context about the form
      let systemMessage = `Your role is to help the user complete this specification document. Provide specific, actionable guidance for the current field based on the context above and what they've already written in other fields. Help them write clear, professional content that follows best practices for this type of specification document and maintains consistency with their existing content.`;
      if (activeFormField && formSpec) {
        const currentField = formSpec.questions.find(
          (q) => q.id === activeFormField
        );
        if (currentField) {
          systemMessage += `\n\nThe user is currently working on the form field: "${currentField.label}".`;
          systemMessage += `\n\nField context: ${currentField.context}`;
          systemMessage += `\n\nField placeholder: ${currentField.placeholder}`;

          // Add current field's content if it exists
          const currentFieldContent = formState[activeFormField] || "";
          if (currentFieldContent.trim()) {
            systemMessage += `\n\nCurrent content in this field: "${currentFieldContent}"`;
          }

          // Add context about other form fields
          systemMessage += `\n\nOther form fields and their current content:`;
          formSpec.questions.forEach((question) => {
            if (question.id !== activeFormField) {
              const fieldContent = formState[question.id] || "";
              if (fieldContent.trim()) {
                systemMessage += `\n- ${question.label}: "${fieldContent}"`;
              }
            }
          });
        }
      }

      systemMessage +=
        "\n\nKeep your responses concise, helpful, and focused on helping the user complete their project specification.";

      // Filter chat history by active form field context
      const contextFilteredHistory = updatedChatHistory.filter((msg) => {
        // If no form field is selected, show all messages
        if (!activeFormField) return true;
        // Only include messages that match the selected form field
        if (msg.active_form_field) {
          return msg.active_form_field === activeFormField;
        }
        // For messages without active_form_field (legacy), don't include them when a form field is selected
        return false;
      });

      // Prepare messages for OpenAI using the filtered chat history
      const messages = [
        { role: "system", content: systemMessage },
        ...contextFilteredHistory.map((msg) => ({
          role: msg.sender === "user" ? "user" : "assistant",
          content: msg.text,
        })),
      ];

      // Call backend API
      const response = await fetch("http://localhost:3001/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          messages: messages,
          activeFormField,
          formSpec,
          specId,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to get AI response");
      }

      const data = await response.json();
      return data.response;
    } catch (error) {
      console.error("Error getting AI response:", error);
      return "I'm sorry, I'm having trouble connecting right now. Please try again later.";
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const messageText = userInput.trim();

    if (messageText && !isLoading) {
      // Add user message
      const newUserMessage = {
        id: Date.now(),
        text: messageText,
        sender: "user",
        active_form_field: activeFormField,
      };

      console.log("New user message:", newUserMessage);
      console.log("Current chat history:", chatHistory);

      // Create updated chat history with user message
      const updatedChatHistory = [...chatHistory, newUserMessage];

      console.log("Updated chat history:", updatedChatHistory);

      // Update chat history with user message
      setChatHistory(updatedChatHistory);
      setUserInput("");

      // Get AI response with updated chat history
      const aiResponseText = await getAiResponse(updatedChatHistory);
      const newAiMessage = {
        id: Date.now() + 1,
        text: aiResponseText,
        sender: "ai",
        active_form_field: activeFormField,
      };

      // Add AI response to chat history
      setChatHistory((prevHistory) => [...prevHistory, newAiMessage]);
    }
  };

  const handleFormFieldChange = (e) => {
    setActiveFormField(e.target.value || null);
  };

  const clearChatHistory = async () => {
    if (
      !window.confirm(
        "Are you sure you want to clear all chat history? This cannot be undone."
      )
    ) {
      return;
    }

    try {
      const response = await fetch(
        `http://localhost:3001/api/specs/${specId}/chat`,
        {
          method: "DELETE",
        }
      );

      if (response.ok) {
        setChatHistory([]);
        console.log("Chat history cleared successfully");
      } else {
        console.error("Failed to clear chat history");
        alert("Failed to clear chat history");
      }
    } catch (error) {
      console.error("Error clearing chat history:", error);
      alert("Error clearing chat history");
    }
  };

  return (
    <div className="chatbot-column">
      <div className="chatbot-header">
        <div className="form-selector">
          <label htmlFor="form-field-select">Working on:</label>
          <select
            id="form-field-select"
            value={activeFormField || ""}
            onChange={handleFormFieldChange}
          >
            <option value="">No form selected</option>
            {formSpec.questions.map((question) => (
              <option key={question.id} value={question.id}>
                {question.label}
              </option>
            ))}
          </select>
        </div>
        <button
          onClick={clearChatHistory}
          className="clear-chat-btn"
          title="Clear all chat history"
        >
          Clear Chat
        </button>
      </div>
      <div className="chat-history" ref={chatHistoryRef}>
        {filteredChatHistory.map((message) => (
          <ChatMessage key={message.id} message={message} />
        ))}
        {isLoading && (
          <div className="chat-message ai-message">
            <div className="chat-bubble">
              <div className="typing-indicator">
                <span></span>
                <span></span>
                <span></span>
              </div>
            </div>
          </div>
        )}
      </div>
      <footer className="chat-footer">
        <form className="chat-input-form" onSubmit={handleSubmit}>
          <input
            type="text"
            id="chat-input"
            placeholder="Ask the AI a question..."
            value={userInput}
            onChange={(e) => setUserInput(e.target.value)}
            disabled={isLoading}
          />
          <button type="submit" aria-label="Send message" disabled={isLoading}>
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="currentColor"
            >
              <path d="M3.478 2.405a.75.75 0 00-.926.94l2.432 7.905H13.5a.75.75 0 010 1.5H4.984l-2.432 7.905a.75.75 0 00.926.94 60.519 60.519 0 0018.445-8.986.75.75 0 000-1.218A60.517 60.517 0 003.478 2.405z" />
            </svg>
          </button>
        </form>
      </footer>
    </div>
  );
}

export default ChatbotColumn;
