import { useEffect, useRef, useState } from "react";
import ChatbotIcon from "./components/ChatbotIcon";
import ChatForm from "./components/ChatForm";
import ChatMessage from "./components/ChatMEssage";

const App = () => {
  const [messages, setMessages] = useState([]);
  const chatBodyRef = useRef();

  // Debug: verify env values are loaded
  useEffect(() => {
    if (import.meta.env.DEV) {
      console.log("ENV VITE_API_URL:", import.meta.env.VITE_API_URL);
      console.log("ENV VITE_GEMINI_MODEL:", import.meta.env.VITE_GEMINI_MODEL);
      console.log("ENV VITE_OPENAI_MODEL:", import.meta.env.VITE_OPENAI_MODEL);
      console.log("ENV VITE_API_KEY present:", Boolean(import.meta.env.VITE_API_KEY));
    }
  }, []);

  const generateBotResponse = async (history) => {
    let url = import.meta.env.VITE_API_URL;
    const apiKey = import.meta.env.VITE_API_KEY;
    // If no API URL provided, default to Gemini generateContent endpoint
    if (!url) {
      const model = import.meta.env.VITE_GEMINI_MODEL || "gemini-1.5-flash-latest";
      url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`;
    }
    const isGemini = typeof url === "string" && url.includes("generativelanguage.googleapis.com");
    const isOpenAI = typeof url === "string" && url.includes("api.openai.com");

    let headers = { "Content-Type": "application/json" };
    let body;

    if (isGemini) {
      // If user provided only the base or wrong path, construct the proper endpoint
      const hasGeneratePath = /:generateContent(\?|$)/.test(url);
      const hasModelsPath = /\/models\//.test(url);
      if (!hasGeneratePath || !hasModelsPath) {
        const model = import.meta.env.VITE_GEMINI_MODEL || "gemini-1.5-flash";
        url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`;
      }
      // Append key as query string if not present
      if (apiKey && !/([?&])key=/.test(url)) {
        url += (url.includes("?") ? "&" : "?") + `key=${apiKey}`;
      }
      // Gemini expects contents with parts
      const contents = history.map((chat) => ({
        role: chat.role === "model" ? "model" : "user",
        parts: [{ text: chat.text }]
      }));
      body = JSON.stringify({ contents });
    } else if (isOpenAI) {
      // OpenAI Chat Completions
      if (apiKey) headers = { ...headers, Authorization: `Bearer ${apiKey}` };
      const requestMessages = history.map((chat) => ({
        role: chat.role === "model" ? "assistant" : chat.role,
        content: chat.text
      }));
      const model = import.meta.env.VITE_OPENAI_MODEL || "gpt-3.5-turbo";
      if (!/\/v1\/chat\/completions$/.test(url)) {
        url = "https://api.openai.com/v1/chat/completions";
      }
      body = JSON.stringify({ model, messages: requestMessages });
    } else {
      // Generic JSON API expecting { messages }
      if (apiKey) headers = { ...headers, Authorization: `Bearer ${apiKey}` };
      const requestMessages = history.map((chat) => ({ role: chat.role, content: chat.text }));
      body = JSON.stringify({ messages: requestMessages });
    }

    const requestOptions = { method: "POST", headers, body };
    if (import.meta.env.DEV) {
      try {
        console.log("Requesting:", url);
        console.log("Headers:", headers);
        console.log("Body:", JSON.parse(body));
      } catch {}
    }

    try {
      const response = await fetch(url, requestOptions);
      if (!response.ok) {
        let serverText = "";
        try { serverText = await response.text(); } catch {}
        throw new Error(`${response.status} ${response.statusText}${serverText ? ` - ${serverText}` : ""}`);
      }
      const data = await response.json();

      let botText = "";
      // Try a few common shapes safely
      if (data && typeof data === "string") {
        botText = data;
      } else if (data?.text) {
        botText = data.text;
      } else if (data?.message) {
        botText = data.message;
      } else if (data?.candidates?.[0]?.content?.parts?.[0]?.text) {
        botText = data.candidates[0].content.parts[0].text;
      } else if (data?.candidate?.[0]?.contents?.parts?.[0]?.text) {
        botText = data.candidate[0].contents.parts[0].text;
      } else if (data?.choices?.[0]?.message?.content) {
        botText = data.choices[0].message.content;
      }

      botText = (botText || "").replace(/\*\*(.*?)\*\*/g, "$1").trim();

      setMessages((prev) => [
        ...prev.filter((m) => m.text !== "Thinking..."),
        { role: "model", text: botText || "Sorry, I couldn't generate a response." }
      ]);
    } catch (error) {
      console.error("Error generating bot response:", error);
      const errorText = typeof error?.message === "string" && error.message
        ? `Error contacting the server: ${error.message}`
        : "There was an error contacting the server.";
      setMessages((prev) => [
        ...prev.filter((m) => m.text !== "Thinking..."),
        { role: "model", text: errorText }
      ]);
    }
  };

  useEffect(() => {
    if (!chatBodyRef.current) return;
    chatBodyRef.current.scrollTo({ top: chatBodyRef.current.scrollHeight, behavior: "smooth" });
  }, [messages]);

  return (
    <div className="app">
      {/* Sidebar */}
      <aside className="sidebar">
        <div className="sidebar-header">
          <button className="new-chat-btn">
            <span className="material-symbols-rounded">add</span>
            New Chat
          </button>
        </div>
        <div className="conversation-list">
          <div className="conversation-item">
            <span className="material-symbols-rounded">chat_bubble</span>
            <div className="conversation-title">Current Chat</div>
          </div>
        </div>
      </aside>

      {/* Main Chat Area */}
      <main className="main-chat">
        {/* Chat Header */}
        <div className="chat-header">
          <div className="header-info">
            <ChatbotIcon />
            <h2 className="logo-text">AI Assistant</h2>
          </div>
        </div>

        {/* Chat Body */}
        <div ref={chatBodyRef} className="chat-body">
          <div className="welcome-message">
            <div className="welcome-icon">
              <ChatbotIcon />
            </div>
            <h2>Hey there! 👋</h2>
            <p>How can I assist you today?</p>
          </div>

          {messages.map((chat, index) => (
            <ChatMessage key={index} chat={chat} />
          ))}
        </div>

        {/* Chat Footer */}
        <div className="chat-footer">
          <ChatForm setMessages={setMessages} generateBotResponse={generateBotResponse} />
        </div>
      </main>
    </div>
  );
};

export default App;
