document.addEventListener('DOMContentLoaded', () => {
    const chatForm = document.getElementById('chat-form');
    const chatInput = document.getElementById('chat-input');
    const chatHistory = document.getElementById('chat-history');

    // Focus on the chat input field by default
    chatInput.focus();

    // Handle form submission for sending a new message
    chatForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const messageText = chatInput.value.trim();

        if (messageText) {
            // Add the user's message to the chat history
            appendMessage(messageText, 'user');
            chatInput.value = '';

            // Simulate an AI response after a short delay
            setTimeout(() => {
                generateAiResponse(messageText);
            }, 600);
        }
    });

    /**
     * Appends a new message to the chat history.
     * @param {string} text - The message text.
     * @param {string} sender - The sender ('user' or 'ai').
     */
    function appendMessage(text, sender) {
        const messageElement = document.createElement('div');
        messageElement.classList.add('chat-message', `${sender}-message`);

        const bubbleElement = document.createElement('div');
        bubbleElement.classList.add('chat-bubble');
        bubbleElement.innerHTML = `<p>${text}</p>`;

        messageElement.appendChild(bubbleElement);
        chatHistory.appendChild(messageElement);

        // Scroll to the latest message
        chatHistory.scrollTop = chatHistory.scrollHeight;
    }

    /**
     * Generates a simple, simulated AI response.
     * @param {string} userInput - The user's original message.
     */
    function generateAiResponse(userInput) {
        let aiResponse = "I'm a demo bot. I can't answer that, but I appreciate the question!";

        // Simple keyword-based responses for demonstration
        if (userInput.toLowerCase().includes('hello') || userInput.toLowerCase().includes('hi')) {
            aiResponse = "Hello there! How can I assist with your project specification today?";
        } else if (userInput.toLowerCase().includes('feature')) {
            aiResponse = "That's a great question about features. Remember to list each core feature on a new line in the form for clarity.";
        } else if (userInput.toLowerCase().includes('help')) {
            aiResponse = "Of course, I'm here to help. What do you need assistance with? You can ask about design, technology, or project scope.";
        } else if (userInput.toLowerCase().includes('thank')) {
            aiResponse = "You're welcome! Let me know if anything else comes to mind.";
        }

        appendMessage(aiResponse, 'ai');
    }
});
