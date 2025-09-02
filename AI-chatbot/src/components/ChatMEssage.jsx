import ChatbotIcon from './ChatbotIcon';

const ChatMessage = ({ chat }) => {
    const isBot = chat.role === "model";
    
    return (
        <div className={`message-container ${isBot ? 'bot' : 'user'}`}>
            <div className="message-avatar">
                {isBot ? (
                    <ChatbotIcon />
                ) : (
                    <div className="user-avatar">
                        <span className="material-symbols-rounded">person</span>
                    </div>
                )}
            </div>
            <div className="message-content">
                <div className="message-text">
                    {chat.text}
                </div>
            </div>
        </div>
    );
};

export default ChatMessage;