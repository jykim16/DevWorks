import React, { useState, useEffect } from "react";
import config from "../config.json";
import FormsColumn from "./FormsColumn";
import ChatbotColumn from "./ChatbotColumn";

function SpecBuilder() {
  const [formState, setFormState] = useState({});
  const [chatHistory, setChatHistory] = useState([]);
  const [activeFormField, setActiveFormField] = useState(null);
  const [currentSpecId, setCurrentSpecId] = useState(null);
  const [loginId, setLoginId] = useState("default_user");
  const [isLoading, setIsLoading] = useState(false);

  // Initialize form state and welcome message
  useEffect(() => {
    loadExistingData();
  }, []);

  const loadExistingData = async () => {
    setIsLoading(true);
    try {
      // First, get or create a spec and get the spec ID
      const specResponse = await fetch(
        `http://localhost:3001/api/specs/get-or-create/${loginId}`
      );

      if (specResponse.ok) {
        const specData = await specResponse.json();
        setCurrentSpecId(specData.id);
        setLoginId(specData.login_id);

        // Now load the spec data with answers
        const response = await fetch(
          `http://localhost:3001/api/specs/${specData.id}`
        );

        if (response.ok) {
          const spec = await response.json();

          // Load form state from answers
          const loadedFormState = {};
          spec.answers.forEach((answer) => {
            loadedFormState[answer.field_id] = answer.answer;
          });

          setFormState(loadedFormState);
        } else {
          // Initialize with empty values
          const initialFormState = config.formSpec.questions.reduce(
            (acc, q) => {
              acc[q.id] = "";
              return acc;
            },
            {}
          );
          setFormState(initialFormState);
        }

        // Load chat history
        const chatResponse = await fetch(
          `http://localhost:3001/api/specs/${specData.id}/chat`
        );
        if (chatResponse.ok) {
          const chatData = await chatResponse.json();
          console.log("Raw chat data from server:", chatData);
          const formattedChat = chatData.map((msg) => ({
            id: msg.id,
            text: msg.message,
            sender: msg.sender,
            active_form_field: msg.active_form_field,
          }));
          console.log("Formatted chat data:", formattedChat);
          setChatHistory(formattedChat);
        } else {
          // If no chat history, add welcome message
          setChatHistory([
            {
              id: Date.now(),
              text: config.chatSpec.welcomeMessage,
              sender: "ai",
            },
          ]);
        }
      } else {
        throw new Error("Failed to get or create spec");
      }
    } catch (error) {
      console.error("Error loading existing data:", error);
      // Initialize with empty values if there's an error
      const initialFormState = config.formSpec.questions.reduce((acc, q) => {
        acc[q.id] = "";
        return acc;
      }, {});
      setFormState(initialFormState);

      setChatHistory([
        {
          id: Date.now(),
          text: config.chatSpec.welcomeMessage,
          sender: "ai",
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const saveFormData = async () => {
    setIsLoading(true);
    try {
      const answers = Object.entries(formState).map(([field_id, answer]) => {
        const question = config.formSpec.questions.find(
          (q) => q.id === field_id
        );
        return {
          field_id,
          field_label: question ? question.label : field_id,
          answer: answer || "",
        };
      });

      const response = await fetch(
        `http://localhost:3001/api/specs/${currentSpecId}/answers`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ answers }),
        }
      );

      if (!response.ok) {
        throw new Error("Failed to save answers");
      }

      // Form saved successfully - no popup needed
    } catch (error) {
      console.error("Error saving form data:", error);
      alert("Failed to save form data");
    } finally {
      setIsLoading(false);
    }
  };

  const handleFormChange = (e) => {
    const { name, value } = e.target;
    setFormState((prevState) => ({
      ...prevState,
      [name]: value,
    }));
  };

  const handleFormFocus = (fieldId) => {
    setActiveFormField(fieldId);
  };

  const handleFormBlur = () => {
    // Don't clear the active form field on blur
    // It will only be cleared when another form field is focused
  };

  return (
    <div className="app-container">
      <div className="spec-controls">
        <div className="spec-actions">
          {isLoading && <span className="loading-text">Loading...</span>}
          <button onClick={saveFormData} disabled={isLoading}>
            {isLoading ? "Saving..." : "Save Form"}
          </button>
        </div>
      </div>
      <div className="main-content">
        <FormsColumn
          spec={config.formSpec}
          formState={formState}
          onChange={handleFormChange}
          onFocus={handleFormFocus}
          onBlur={handleFormBlur}
          activeFormField={activeFormField}
        />
        <ChatbotColumn
          spec={config.chatSpec}
          chatHistory={chatHistory}
          setChatHistory={setChatHistory}
          activeFormField={activeFormField}
          setActiveFormField={setActiveFormField}
          formSpec={config.formSpec}
          specId={currentSpecId}
          formState={formState}
        />
      </div>
    </div>
  );
}

export default SpecBuilder;
