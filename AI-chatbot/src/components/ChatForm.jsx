import { useRef, useState } from 'react';

const ChatForm = ({ setMessages, generateBotResponse }) => {
    const [inputValue, setInputValue] = useState('');
    const inputRef = useRef();

    const handleSubmit = (e) => {
        e.preventDefault();
        const userMessage = inputValue.trim();
        if (!userMessage) return;
        
        // Clear input
        setInputValue('');

        // Append user message and a temporary thinking placeholder once
        setMessages((history) => {
            const withUser = [...history, { role: 'user', text: userMessage }];
            const withThinking = [...withUser, { role: 'model', text: 'Thinking...' }];
            // Call generate with the history including the user message
            generateBotResponse(withUser);
            return withThinking;
        });

        console.log("User message sent:", userMessage);
    }

    const handleKeyDown = (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSubmit(e);
        }
    };

    return (
        <div className="chat-input-container">
            <form onSubmit={handleSubmit} className="chat-form">
                <div className="input-wrapper">
                    <textarea
                        ref={inputRef}
                        placeholder="Message AI Assistant..."
                        className="message-input"
                        value={inputValue}
                        onChange={(e) => setInputValue(e.target.value)}
                        onKeyDown={handleKeyDown}
                        rows={1}
                        required
                    />
                    <button 
                        className={`send-btn ${inputValue.trim() ? 'active' : ''}`} 
                        type="submit"
                        disabled={!inputValue.trim()}
                    >
                        <span className="material-symbols-rounded">send</span>
                    </button>
                </div>
                <div className="input-footer">
                    <p>AI Assistant can make mistakes. Consider checking important information.</p>
                </div>
            </form>
        </div>
    );
};

export default ChatForm;