
// Simple chatbot implementation without Odoo module dependencies
(function() {
    "use strict";

    console.log("=== CUSTOM CHATBOT LOADING ===");

    // Wait for DOM to be ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initChatbot);
    } else {
        initChatbot();
    }

    function initChatbot() {
        console.log("Initializing chatbot...");
        setTimeout(createChatButton, 1000);
    }

    function createChatButton() {
        console.log("Creating chat button...");

        // Check if button already exists
        if (document.querySelector('.o_chatbot_launcher')) {
            console.log("Chat button already exists");
            return;
        }

        // Create chat button
        var chatButton = document.createElement('button');
        chatButton.className = 'o_chatbot_launcher';
        chatButton.innerHTML = '💬 AI Assistant';

        // Apply styles
        Object.assign(chatButton.style, {
            position: 'fixed',
            bottom: '20px',
            right: '20px',
            zIndex: '1001',
            background: '#714B67',
            border: 'none',
            color: 'white',
            padding: '12px 20px',
            borderRadius: '25px',
            cursor: 'pointer',
            fontSize: '14px',
            fontWeight: '600',
            boxShadow: '0 2px 10px rgba(0, 0, 0, 0.2)'
        });

        // Add to body
        document.body.appendChild(chatButton);
        console.log("Chat button created successfully");

        // Add click event
        chatButton.addEventListener('click', function() {
            console.log("Chat button clicked");
            openChatWidget();
        });
    }

    function openChatWidget() {
        // Check if widget already exists
        if (document.querySelector('.o_chatbot_widget')) {
            return;
        }

        // Create chat widget
        var chatWidget = document.createElement('div');
        chatWidget.className = 'o_chatbot_widget';
        chatWidget.innerHTML = `
            <div class="chatbot-header">
                <h4>AI Assistant</h4>
                <button class="btn btn-minimize o_chatbot_minimize">−</button>
                <button class="btn btn-close o_chatbot_close">×</button>
            </div>
            <div class="chatbot-messages">
                <div class="welcome-message">
                    <p>Hello! I'm your AI assistant. How can I help you today?</p>
                </div>
            </div>
            <div class="chatbot-input">
                <textarea class="o_chatbot_input" placeholder="Type your message here..."></textarea>
                <button class="btn btn-primary o_chatbot_send">Send</button>
            </div>
        `;

        // Add to body
        document.body.appendChild(chatWidget);

        // Add event listeners
        setupChatEvents(chatWidget);
    }

    function setupChatEvents(chatWidget) {
        var closeBtn = chatWidget.querySelector('.o_chatbot_close');
        var minimizeBtn = chatWidget.querySelector('.o_chatbot_minimize');
        var sendBtn = chatWidget.querySelector('.o_chatbot_send');
        var input = chatWidget.querySelector('.o_chatbot_input');
        var messagesContainer = chatWidget.querySelector('.chatbot-messages');

        // Close button
        closeBtn.addEventListener('click', function() {
            chatWidget.remove();
        });

        // Minimize button
        minimizeBtn.addEventListener('click', function() {
            chatWidget.classList.toggle('minimized');
        });

        // Send button
        sendBtn.addEventListener('click', sendMessage);

        // Enter key in input
        input.addEventListener('keypress', function(e) {
            if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                sendMessage();
            }
        });

        // Auto-resize textarea
        input.addEventListener('input', function() {
            this.style.height = 'auto';
            this.style.height = (this.scrollHeight) + 'px';
        });

        function sendMessage() {
            var message = input.value.trim();
            console.log("Raw input value:", input.value);
            console.log("Trimmed message:", message);
            console.log("Message type:", typeof message);
            console.log("Message length:", message.length);
            if (!message) return;

            // Clear input
            input.value = '';
            input.style.height = 'auto';

            // Add user message
            addMessage(message, 'user');

            // Show typing indicator
            showTypingIndicator();

            // Disable send button
            sendBtn.disabled = true;

            // Send message to backend (using fetch instead of Odoo RPC)
            sendToBackend(message);
        }

        function addMessage(content, type) {
            var welcomeMsg = messagesContainer.querySelector('.welcome-message');
            if (welcomeMsg) {
                welcomeMsg.remove();
            }

            var messageDiv = document.createElement('div');
            messageDiv.className = 'message ' + type;
            messageDiv.innerHTML = '<div class="message-content">' + escapeHtml(content) + '</div>';

            messagesContainer.appendChild(messageDiv);
            messagesContainer.scrollTop = messagesContainer.scrollHeight;
        }

        function showTypingIndicator() {
            var typingDiv = document.createElement('div');
            typingDiv.className = 'message bot typing-message';
            typingDiv.innerHTML = `
                <div class="message-content typing-indicator">
                    <div class="typing-dots">
                        <span></span><span></span><span></span>
                    </div>
                </div>
            `;

            messagesContainer.appendChild(typingDiv);
            messagesContainer.scrollTop = messagesContainer.scrollHeight;
        }

        function hideTypingIndicator() {
            var typingMsg = messagesContainer.querySelector('.typing-message');
            if (typingMsg) {
                typingMsg.remove();
            }
        }

        function sendToBackend(message) {
    console.log("Sending message to backend:", message);

    // Try using kwargs only (no args)
    const rpcData = {
        jsonrpc: "2.0",
        method: "call",
        params: {
            model: "custom_chatbot.bot",
            method: "process_message",
            args: [],  // Empty args
            kwargs: {
                'message': message,
                'conversation_id': null
            }
        },
        id: Math.floor(Math.random() * 1000000)
    };

    console.log("RPC data being sent:", rpcData);

    fetch('/web/dataset/call_kw', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        credentials: 'same-origin',
        body: JSON.stringify(rpcData)
    })
    .then(response => {
        console.log("Response status:", response.status);
        return response.text();
    })
    .then(text => {
        console.log("Raw response text:", text);

        try {
            const result = JSON.parse(text);
            console.log("Parsed JSON result:", result);

            hideTypingIndicator();
            sendBtn.disabled = false;

            if (result.error) {
                console.error("RPC Error:", result.error);
                addMessage("Server error: " + JSON.stringify(result.error.data?.message || result.error.message), 'bot');
            } else if (result.result) {
                console.log("Success! Result:", result.result);
                addMessage(result.result.response, 'bot');
            } else {
                console.error("No result in response");
                addMessage("No response from server", 'bot');
            }
        } catch (e) {
            console.error("JSON parse error:", e);
            hideTypingIndicator();
            sendBtn.disabled = false;
            addMessage("Invalid response from server", 'bot');
        }
    })
    .catch(error => {
        console.error("Fetch error:", error);
        hideTypingIndicator();
        sendBtn.disabled = false;
        addMessage("Connection error: " + error.message, 'bot');
    });
}
        function escapeHtml(text) {
            var div = document.createElement('div');
            div.textContent = text;
            return div.innerHTML;
        }
    }
})();

