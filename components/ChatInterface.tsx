
import React, { useState, useRef, useEffect } from 'react';
import type { ChatMessage } from '../types';
import { getChatStream } from '../services/geminiService';
import Spinner from './common/Spinner';

const ChatInterface: React.FC = () => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);
  
  const handleSend = async () => {
    if (input.trim() === '' || isLoading) return;

    const userMessage: ChatMessage = { id: `user-${Date.now()}`, role: 'user', text: input };
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    const modelMessageId = `model-${Date.now()}`;
    // Add a placeholder for the model's response
    setMessages(prev => [...prev, { id: modelMessageId, role: 'model', text: '' }]);
    
    try {
        const history = messages.map(msg => ({
            role: msg.role,
            parts: [{ text: msg.text }]
        }));

        const stream = await getChatStream(history, input);
        
        let fullResponse = '';
        for await (const chunk of stream) {
            const chunkText = chunk.text;
            fullResponse += chunkText;
            setMessages(prev => prev.map(msg => 
                msg.id === modelMessageId ? { ...msg, text: fullResponse } : msg
            ));
        }

    } catch (error) {
      console.error('Error sending message:', error);
       setMessages(prev => prev.map(msg => 
            msg.id === modelMessageId ? { ...msg, text: 'Sorry, I encountered an error. Please try again.' } : msg
        ));
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      handleSend();
    }
  };

  return (
    <div className="flex flex-col h-full max-w-4xl mx-auto">
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {messages.length === 0 && (
                <div className="text-center text-[#6b9080] pt-16">
                    <h2 className="text-2xl font-bold text-[#21372d]">Welcome to TaxAgent.AI</h2>
                    <p className="mt-2">Ask me anything about Indonesian taxes.</p>
                </div>
            )}
            {messages.map((message) => (
                <div key={message.id} className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-xl px-4 py-3 rounded-xl shadow ${
                        message.role === 'user' 
                        ? 'bg-[#6b9080] text-white' 
                        : 'bg-white text-[#21372d]'
                    }`}>
                        <p className="whitespace-pre-wrap">{message.text}</p>
                        {message.role === 'model' && message.text === '' && <Spinner size="5" color="#21372d" />}
                    </div>
                </div>
            ))}
            <div ref={messagesEndRef} />
        </div>
        <div className="p-4 border-t border-[#cce3de] bg-white rounded-b-xl">
            <div className="flex items-center space-x-2">
                <input
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyPress={handleKeyPress}
                    placeholder="Type your question here..."
                    className="bg-white text-[#21372d] flex-1 p-3 border border-[#a4c3b2] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#6b9080]"
                    disabled={isLoading}
                />
                <button
                    onClick={handleSend}
                    disabled={isLoading}
                    className="px-6 py-3 bg-[#21372d] text-white font-semibold rounded-lg shadow-md hover:bg-[#6b9080] disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
                >
                    {isLoading ? <Spinner size="5" color="white" /> : 'Send'}
                </button>
            </div>
        </div>
    </div>
  );
};

export default ChatInterface;
