
import { useState, useRef, useEffect } from 'react'
import { sendChatMessage } from '../services/chatApi'
import './Chatbot.css'

function Chatbot() {
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      content:
        'Hello! I am AgriMind AI 🌱 Your agricultural assistant. Ask me about crop diseases, soil health, irrigation, fertilizers, or farming practices.',
    },
  ])

  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const chatEndRef = useRef(null)

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({
      behavior: 'smooth',
    })
  }, [messages, loading])

  async function handleSendMessage(e) {
    e.preventDefault()

    const question = input.trim()

    if (!question || loading) return

    setError('')
    setInput('')

    const previousMessages = messages.filter(
      (message) =>
        message.role === 'user' ||
        message.role === 'assistant'
    )

    const updatedMessages = [
      ...messages,
      {
        role: 'user',
        content: question,
      },
    ]

    setMessages(updatedMessages)
    setLoading(true)

    try {
      const history = previousMessages.map((message) => ({
        role: message.role,
        content: message.content,
      }))

      const result = await sendChatMessage(
        question,
        history
      )

      setMessages((currentMessages) => [
        ...currentMessages,
        {
          role: 'assistant',
          content: result.answer,
          sources: result.sources || [],
          ragUsed: result.rag_used || false,
        },
      ])
    } catch (err) {
      setError(
        err.message ||
          'Unable to connect to AgriMind AI. Please try again.'
      )
    } finally {
      setLoading(false)
    }
  }

  function handleNewChat() {
    setMessages([
      {
        role: 'assistant',
        content:
          'Hello! I am AgriMind AI 🌱 How can I help with your farming questions today?',
      },
    ])

    setInput('')
    setError('')
  }

  return (
    <div className="agri-chat">
      <div className="agri-chat-header">
        <div>
          <h2>AgriMind AI 🌱</h2>
          <p>Your intelligent agricultural assistant</p>
        </div>

        <button
          className="new-chat-button"
          onClick={handleNewChat}
          disabled={loading}
        >
          + New Chat
        </button>
      </div>

      <div className="agri-chat-messages">
        {messages.map((message, index) => (
          <div
            key={index}
            className={`chat-message ${message.role}`}
          >
            <div className="chat-avatar">
              {message.role === 'assistant' ? '🌱' : '👨‍🌾'}
            </div>

            <div className="chat-message-content">
              <div className="chat-bubble">
                {message.content}
              </div>

              {message.sources?.length > 0 && (
                <div className="chat-sources">
                  <strong>Knowledge sources</strong>

                  {message.sources.map((source, sourceIndex) => (
                    <a
                      key={sourceIndex}
                      href={source.url}
                      target="_blank"
                      rel="noreferrer"
                    >
                      {source.name || source.url}
                    </a>
                  ))}
                </div>
              )}
            </div>
          </div>
        ))}

        {loading && (
          <div className="chat-message assistant">
            <div className="chat-avatar">🌱</div>
            <div className="chat-bubble typing">
              AgriMind AI is thinking...
            </div>
          </div>
        )}

        <div ref={chatEndRef} />
      </div>

      {error && (
        <div className="chat-error">
          {error}
        </div>
      )}

      <form
        className="agri-chat-input"
        onSubmit={handleSendMessage}
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask your farming question..."
          disabled={loading}
        />

        <button
          type="submit"
          disabled={loading || !input.trim()}
        >
          {loading ? 'Thinking...' : 'Send'}
        </button>
      </form>

      <p className="chat-disclaimer">
        AI agricultural advice may need verification with local experts.
      </p>
    </div>
  )
}

export default Chatbot
