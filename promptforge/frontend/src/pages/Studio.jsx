import { useState, useRef, useEffect } from 'react';
import { Send, Loader2, Copy } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { oneDark } from 'react-syntax-highlighter/dist/esm/styles/prism';
import toast from 'react-hot-toast';
import Sidebar from '../components/layout/Sidebar';
import useAuthStore from '../store/authStore';
import { chatAPI } from '../services/api';

// Available AI providers to choose from
const PROVIDERS = [
  { value: 'openai', label: 'ChatGPT (GPT-4o)' },
  { value: 'claude', label: 'Claude Sonnet' },
  { value: 'gemini', label: 'Gemini Pro' },
  { value: 'groq', label: 'Groq (Llama 3)' },
];

const Studio = () => {
  // State for messages in current chat
  const [messages, setMessages] = useState([]);

  // State for the input text
  const [input, setInput] = useState('');

  // Which AI to use
  const [provider, setProvider] = useState('openai');

  // Is AI currently responding?
  const [isStreaming, setIsStreaming] = useState(false);

  // Current chat ID
  const [chatId, setChatId] = useState(null);

  // Ref to scroll to bottom of chat
  const bottomRef = useRef(null);

  // Get token from auth store
  const { token } = useAuthStore();

  // Auto-scroll to bottom whenever messages change
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Start a brand new chat
  const newChat = () => {
    setMessages([]);
    setChatId(null);
    setInput('');
  };

  // Called when user sends a message
  const sendMessage = async () => {
    if (!input.trim() || isStreaming) return;

    const userMessage = input.trim();
    setInput(''); // Clear input

    // Add user message to UI immediately
    setMessages((prev) => [...prev, { role: 'user', content: userMessage }]);

    // Add empty assistant message that will be filled as stream comes in
    setMessages((prev) => [...prev, { role: 'assistant', content: '' }]);

    setIsStreaming(true);

    try {
      // Call backend streaming endpoint directly with fetch
      // We use fetch (not axios) because axios doesn't support streaming easily
      const response = await fetch(
        `${import.meta.env.VITE_API_URL || 'http://localhost:5000/api'}/chat/send`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            chatId,
            message: userMessage,
            provider,
          }),
        }
      );

      if (!response.ok) {
        throw new Error(`Server responded with ${response.status}`);
      }

      // Capture the chat id the backend created/used, for new chats
      const returnedChatId = response.headers.get('X-Chat-Id');
      if (returnedChatId && !chatId) {
        setChatId(returnedChatId);
      }

      // Create a reader to read the stream chunk by chunk
      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let fullResponse = '';

      // Read stream loop
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        // Decode the chunk
        const chunk = decoder.decode(value);

        // Split by newlines (SSE format sends "data: {...}\n\n")
        const lines = chunk.split('\n');

        for (const line of lines) {
          // Skip empty lines
          if (!line.startsWith('data: ')) continue;

          // Get the JSON part after "data: "
          const data = line.slice(6);

          // "[DONE]" means stream is finished
          if (data === '[DONE]') break;

          try {
            const parsed = JSON.parse(data);

            if (parsed.error) {
              toast.error(parsed.error);
              continue;
            }

            if (parsed.text) {
              fullResponse += parsed.text;

              // Update the last message (assistant) with new text
              setMessages((prev) => {
                const updated = [...prev];
                updated[updated.length - 1].content = fullResponse;
                return updated;
              });
            }
          } catch {
            // Ignore parse errors for incomplete chunks
          }
        }
      }

      // Persist the final assistant response now that streaming is done
      if (fullResponse && (returnedChatId || chatId)) {
        await chatAPI.saveResponse({
          chatId: returnedChatId || chatId,
          content: fullResponse,
        });
      }
    } catch (error) {
      toast.error('Failed to get response');
      // Remove the empty assistant message on error
      setMessages((prev) => prev.slice(0, -1));
    } finally {
      setIsStreaming(false);
    }
  };

  // Handle Enter key to send
  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault(); // Don't add newline
      sendMessage();
    }
  };

  // Copy message text to clipboard
  const copyMessage = (text) => {
    navigator.clipboard.writeText(text);
    toast.success('Copied!');
  };

  return (
    <div className="flex h-screen bg-dark-900">
      <Sidebar />

      <div className="flex flex-col flex-1 min-w-0">
        {/* Top Bar */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/10">
          <h1 className="text-lg font-semibold text-white">AI Studio</h1>

          <div className="flex items-center gap-3">
            <button
              onClick={newChat}
              className="text-sm text-white/60 hover:text-white border border-white/10 hover:bg-white/5 px-3 py-2 rounded-lg transition-colors"
            >
              + New Chat
            </button>

            {/* Provider selector */}
            <select
              value={provider}
              onChange={(e) => setProvider(e.target.value)}
              className="bg-white/5 border border-white/10 text-white text-sm rounded-lg px-3 py-2 focus:outline-none focus:border-primary-500"
            >
              {PROVIDERS.map((p) => (
                <option key={p.value} value={p.value} className="bg-dark-800">
                  {p.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Messages Area */}
        <div className="flex-1 overflow-y-auto px-4 py-6 space-y-6">
          {/* Welcome message if no messages yet */}
          {messages.length === 0 && (
            <div className="flex flex-col items-center justify-center h-full text-center animate-fade-in">
              <div className="w-16 h-16 bg-primary-500/20 rounded-2xl flex items-center justify-center mb-4">
                <span className="text-3xl">⚡</span>
              </div>
              <h2 className="text-2xl font-bold text-white mb-2">PromptForge Studio</h2>
              <p className="text-white/50 max-w-md">
                Describe your idea and I'll help you craft the perfect prompt for any AI model.
              </p>
            </div>
          )}

          {/* Render each message */}
          {messages.map((msg, index) => (
            <div
              key={index}
              className={`flex gap-4 animate-slide-up ${
                msg.role === 'user' ? 'justify-end' : 'justify-start'
              }`}
            >
              {/* AI Avatar */}
              {msg.role === 'assistant' && (
                <div className="w-8 h-8 bg-primary-500 rounded-lg flex items-center justify-center flex-shrink-0 mt-1">
                  <span className="text-xs">AI</span>
                </div>
              )}

              {/* Message bubble */}
              <div
                className={`max-w-2xl rounded-2xl px-4 py-3 ${
                  msg.role === 'user'
                    ? 'bg-primary-500/20 text-white border border-primary-500/30'
                    : 'bg-white/5 text-white/90 border border-white/10'
                }`}
              >
                {msg.role === 'assistant' ? (
                  // Render AI response as markdown
                  <div className="prose prose-invert prose-sm max-w-none">
                    <ReactMarkdown
                      components={{
                        // Custom code block rendering with syntax highlighting
                        code({ inline, className, children }) {
                          const language = className?.replace('language-', '') || 'text';
                          return inline ? (
                            <code className="bg-white/10 px-1 rounded text-primary-300 text-sm">
                              {children}
                            </code>
                          ) : (
                            <SyntaxHighlighter
                              language={language}
                              style={oneDark}
                              className="rounded-lg !mt-2 !mb-2"
                            >
                              {String(children)}
                            </SyntaxHighlighter>
                          );
                        },
                      }}
                    >
                      {msg.content}
                    </ReactMarkdown>

                    {/* Show blinking cursor while streaming */}
                    {isStreaming && index === messages.length - 1 && (
                      <span className="inline-block w-2 h-4 bg-primary-500 animate-pulse ml-1" />
                    )}
                  </div>
                ) : (
                  // User message — plain text
                  <p className="whitespace-pre-wrap text-sm">{msg.content}</p>
                )}

                {/* Copy button (only for completed AI messages) */}
                {msg.role === 'assistant' && !isStreaming && msg.content && (
                  <button
                    onClick={() => copyMessage(msg.content)}
                    className="mt-2 flex items-center gap-1 text-xs text-white/40 hover:text-white/70 transition-colors"
                  >
                    <Copy size={12} />
                    Copy
                  </button>
                )}
              </div>
            </div>
          ))}

          {/* Invisible div at bottom for auto-scroll */}
          <div ref={bottomRef} />
        </div>

        {/* Input Area — fixed at bottom */}
        <div className="border-t border-white/10 px-4 py-4">
          <div className="max-w-3xl mx-auto">
            <div className="flex items-end gap-3 bg-white/5 border border-white/10 rounded-2xl px-4 py-3">
              {/* Textarea for input */}
              <textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Describe your idea... (Enter to send, Shift+Enter for new line)"
                rows={1}
                className="flex-1 bg-transparent text-white placeholder-white/30 resize-none focus:outline-none text-sm leading-relaxed max-h-32 overflow-y-auto"
                style={{ minHeight: '24px' }}
              />

              {/* Send / Stop button */}
              <button
                onClick={sendMessage}
                disabled={!input.trim() || isStreaming}
                className="flex-shrink-0 w-9 h-9 bg-primary-500 hover:bg-primary-600 disabled:opacity-50 disabled:cursor-not-allowed rounded-xl flex items-center justify-center transition-colors"
              >
                {isStreaming ? (
                  <Loader2 size={16} className="text-white animate-spin" />
                ) : (
                  <Send size={16} className="text-white" />
                )}
              </button>
            </div>

            <p className="text-center text-white/20 text-xs mt-2">
              PromptForge can make mistakes. Verify important information.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Studio;
