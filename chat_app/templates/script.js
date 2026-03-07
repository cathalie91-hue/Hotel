// Attendre que le DOM et les scripts soient chargés
window.addEventListener('load', function() {
    
    // ================== ÉLÉMENTS DOM ==================
    const serverBody = document.querySelector(".server-body");
    const messageInput = document.querySelector(".message-input");
    const sendButton = document.querySelector("#send-message");
    const chatForm = document.querySelector(".chat-form");
    const emojiButton = document.querySelector("#emoji-button");
    const emojiContainer = document.querySelector("#emoji-picker-container");
    
    // Vérifications
    console.log('✅ DOM chargé');
    console.log('EmojiButton:', emojiButton);
    console.log('EmojiContainer:', emojiContainer);
    console.log('EmojiMart disponible:', typeof window.EmojiMart !== 'undefined');

    // ================== CONNEXION WEBSOCKET ==================
    const ws = new WebSocket('ws://localhost:8765');

    ws.onopen = () => {
        console.log('✅ Connecté au serveur');
    };

    ws.onclose = () => {
        console.log('❌ Déconnecté du serveur');
        const errorMessage = createMessageElement('❌ Déconnecté du serveur', false);
        serverBody.appendChild(errorMessage);
    };

    ws.onerror = (error) => {
        console.error('Erreur WebSocket:', error);
    };

    ws.onmessage = (event) => {
        try {
            const data = JSON.parse(event.data);
            console.log('Message reçu:', data);
            
            const thinkingIndicator = document.querySelector('.bot-message.thinking');
            if (thinkingIndicator) {
                thinkingIndicator.remove();
            }
            
            if (data.type === 'message') {
                const botMessage = createMessageElement(data.content, false);
                serverBody.appendChild(botMessage);
            }
            
            serverBody.scrollTop = serverBody.scrollHeight;
            
        } catch (e) {
            console.log('Message brut:', event.data);
            
            const thinkingIndicator = document.querySelector('.bot-message.thinking');
            if (thinkingIndicator) {
                thinkingIndicator.remove();
            }
            
            const botMessage = createMessageElement(event.data, false);
            serverBody.appendChild(botMessage);
            serverBody.scrollTop = serverBody.scrollHeight;
        }
    };

    // ================== FONCTIONS UTILITAIRES ==================
    const createMessageElement = (content, isUser = false) => {
        const messageDiv = document.createElement("div");
        messageDiv.classList.add("message");
        messageDiv.classList.add(isUser ? "user-message" : "bot-message");
        
        const textDiv = document.createElement("div");
        textDiv.classList.add("message-text");
        textDiv.innerHTML = content;
        
        messageDiv.appendChild(textDiv);
        return messageDiv;
    };

    const createThinkingIndicator = () => {
        const messageDiv = document.createElement("div");
        messageDiv.classList.add("message", "bot-message", "thinking");
        
        const indicatorDiv = document.createElement("div");
        indicatorDiv.classList.add("thinking-indicator");
        
        for (let i = 0; i < 3; i++) {
            const dot = document.createElement("span");
            dot.classList.add("dot");
            indicatorDiv.appendChild(dot);
        }
        
        messageDiv.appendChild(indicatorDiv);
        return messageDiv;
    };

    // ================== EMOJI MART ==================
    if (emojiButton && emojiContainer && window.EmojiMart) {
        console.log('✅ Initialisation emoji-mart...');
        
        let pickerVisible = false;
        let emojiPicker = null;
        
        // Créer le picker une seule fois
        try {
            emojiPicker = new window.EmojiMart.Picker({
                onEmojiSelect: (emoji) => {
                    console.log('Emoji sélectionné:', emoji);
                    messageInput.value += emoji.native || '😊';
                    messageInput.focus();
                    
                    // Cacher le picker
                    emojiContainer.innerHTML = '';
                    pickerVisible = false;
                },
                theme: 'light',
                set: 'native',
                showPreview: false,
                showSkinTones: false,
                emojiSize: 24,
                perLine: 8,
                autoFocus: false
            });
            console.log('✅ Picker créé');
        } catch (error) {
            console.error('❌ Erreur création picker:', error);
        }
        
        // Au clic sur le bouton
        emojiButton.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            
            if (pickerVisible) {
                emojiContainer.innerHTML = '';
                pickerVisible = false;
            } else {
                if (emojiPicker) {
                    emojiContainer.innerHTML = '';
                    emojiContainer.appendChild(emojiPicker);
                    pickerVisible = true;
                }
            }
        });
        
        // Fermer en cliquant ailleurs
        document.addEventListener('click', (e) => {
            if (pickerVisible && 
                !emojiButton.contains(e.target) && 
                !emojiContainer.contains(e.target)) {
                emojiContainer.innerHTML = '';
                pickerVisible = false;
            }
        });
        
    } else {
        console.error('❌ Éléments manquants:');
        if (!emojiButton) console.error('- Bouton emoji non trouvé');
        if (!emojiContainer) console.error('- Conteneur emoji non trouvé');
        if (!window.EmojiMart) console.error('- EmojiMart non chargé');
    }

    // ================== ENVOI DE MESSAGE ==================
    const sendMessage = () => {
        const message = messageInput.value.trim();
        if (!message) return;
        
        const userMessage = createMessageElement(message, true);
        serverBody.appendChild(userMessage);
        
        messageInput.value = "";
        serverBody.scrollTop = serverBody.scrollHeight;
        
        const thinkingIndicator = createThinkingIndicator();
        serverBody.appendChild(thinkingIndicator);
        serverBody.scrollTop = serverBody.scrollHeight;
        
        if (ws.readyState === WebSocket.OPEN) {
            ws.send(JSON.stringify({
                type: 'message',
                pseudo: 'Patient',
                content: message
            }));
        } else {
            setTimeout(() => {
                thinkingIndicator.remove();
                const errorMsg = createMessageElement('❌ Serveur non connecté', false);
                serverBody.appendChild(errorMsg);
            }, 1000);
        }
    };

    // ================== EVENT LISTENERS ==================
    chatForm.addEventListener("submit", (e) => {
        e.preventDefault();
        sendMessage();
    });

    sendButton.addEventListener("click", (e) => {
        e.preventDefault();
        sendMessage();
    });

    messageInput.addEventListener("keypress", (e) => {
        if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            sendMessage();
        }
    });

    // Actions rapides
    document.querySelectorAll('.quick-action').forEach(button => {
        button.addEventListener('click', () => {
            const actionText = button.textContent.trim();
            messageInput.value = actionText;
            sendMessage();
        });
    });

}); // Fin window.load