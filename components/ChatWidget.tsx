import React, { useState, useRef, useEffect } from 'react';
import { GoogleGenAI, Type, FunctionDeclaration, Tool } from "@google/genai";
import { MessageSquare, X, Send, Command, Loader2, ChevronUp } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { Priority, TaskStatus, GoalType, ChatMessage } from '../types';

export const ChatWidget: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    { role: 'model', text: "Uplink established. Ready for tactical support. What is the current bottleneck?" }
  ]);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const { goals, projects, tasks, addGoal, addProject, addTask } = useStore();

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isOpen]);

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = Math.min(textareaRef.current.scrollHeight, 120) + 'px';
    }
  }, [input]);

  // AI CONFIG (Tools kept same as before)
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const createGoalTool: FunctionDeclaration = { name: "createGoal", description: "Create a new long-term goal.", parameters: { type: Type.OBJECT, properties: { title: { type: Type.STRING }, type: { type: Type.STRING }, deadline: { type: Type.STRING } }, required: ["title", "type"] } };
  const createProjectTool: FunctionDeclaration = { name: "createProject", description: "Create a project.", parameters: { type: Type.OBJECT, properties: { goalId: { type: Type.STRING }, title: { type: Type.STRING }, deadline: { type: Type.STRING } }, required: ["goalId", "title"] } };
  const createTaskTool: FunctionDeclaration = { name: "createTask", description: "Create a task.", parameters: { type: Type.OBJECT, properties: { projectId: { type: Type.STRING }, title: { type: Type.STRING }, priority: { type: Type.STRING }, estimatedMinutes: { type: Type.NUMBER } }, required: ["title"] } };
  const tools: Tool[] = [{ functionDeclarations: [createGoalTool, createProjectTool, createTaskTool] }];

  const handleSend = async () => {
    if (!input.trim()) return;

    const userMsg = input;
    const currentHistory = messages.map(m => ({ role: m.role, parts: [{ text: m.text }] }));

    setInput('');
    if (textareaRef.current) textareaRef.current.style.height = 'auto';
    setMessages(prev => [...prev, { role: 'user', text: userMsg }]);
    setIsLoading(true);

    try {
      const systemContext = `ACT AS: Tactical Ops Advisor. STYLE: Concise, Military-grade, No fluff. CONTEXT: GOALS: ${JSON.stringify(goals.map(g => g.title))}, TASKS: ${JSON.stringify(tasks.slice(0,5).map(t => t.title))}. JOB: Help user execute. Use tools to create items.`;

      const chat = ai.chats.create({
        model: "gemini-2.5-flash",
        config: { systemInstruction: systemContext, tools: tools },
        history: currentHistory
      });

      const response = await chat.sendMessage({ message: userMsg });
      const functionCalls = response.functionCalls;
      let toolResponseText = "";

      if (functionCalls && functionCalls.length > 0) {
        for (const call of functionCalls) {
          if (call.name === "createGoal") { const args = call.args as any; addGoal({ id: Date.now().toString(), title: args.title, type: (args.type as GoalType) || GoalType.BUSINESS, deadline: args.deadline || new Date().toISOString().split('T')[0], progress: 0 }); toolResponseText += `[LOG] Objective Established: ${args.title}. `; }
          if (call.name === "createProject") { const args = call.args as any; addProject({ id: Date.now().toString(), goalId: args.goalId, title: args.title, deadline: args.deadline || new Date().toISOString().split('T')[0] }); toolResponseText += `[LOG] Project Initialized: ${args.title}. `; }
          if (call.name === "createTask") { const args = call.args as any; addTask({ id: Date.now().toString(), projectId: args.projectId, title: args.title, priority: (args.priority as Priority) || Priority.MEDIUM, estimatedMinutes: args.estimatedMinutes || 25, status: TaskStatus.TODAY }); toolResponseText += `[LOG] Directive Added: ${args.title}. `; }
        }
        setMessages(prev => [...prev, { role: 'model', text: toolResponseText + " " + (response.text || "Execution vectors updated.") }]);
      } else {
        setMessages(prev => [...prev, { role: 'model', text: response.text || "Copy that." }]);
      }

    } catch (error) {
      console.error("Gemini Error:", error);
      setMessages(prev => [...prev, { role: 'model', text: "ERR: Connection Unstable." }]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <>
      <button
        onClick={() => setIsOpen(true)}
        className={`fixed bottom-20 right-4 lg:bottom-6 lg:right-6 px-4 py-3 bg-zinc-900 border border-zinc-700 text-white font-mono text-xs uppercase tracking-widest hover:bg-zinc-800 transition-all z-40 flex items-center gap-2 shadow-[0_0_20px_rgba(0,0,0,0.5)] ${
          isOpen ? 'scale-0 opacity-0' : 'scale-100 opacity-100'
        }`}
      >
        <Command size={14} /> Ops Uplink
      </button>

      <div
        className={`fixed bottom-20 right-4 lg:bottom-6 lg:right-6 w-[92vw] md:w-[400px] bg-black border border-zinc-800 shadow-[0_0_50px_rgba(0,0,0,0.8)] z-50 transition-all duration-300 transform origin-bottom-right flex flex-col font-mono ${
          isOpen ? 'scale-100 opacity-100 translate-y-0 h-[60vh] lg:h-[600px]' : 'scale-90 opacity-0 translate-y-10 h-0 pointer-events-none'
        }`}
      >
        {/* Header */}
        <div className="p-3 border-b border-zinc-800 flex items-center justify-between bg-zinc-950">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></div>
            <h3 className="font-bold text-white text-xs uppercase tracking-widest">Live Uplink</h3>
          </div>
          <button onClick={() => setIsOpen(false)} className="text-zinc-600 hover:text-white">
            <ChevronUp size={16} className="rotate-180" />
          </button>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-black">
          {messages.map((msg, idx) => (
            <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div
                className={`max-w-[85%] p-3 text-xs leading-relaxed ${
                  msg.role === 'user'
                    ? 'bg-zinc-900 text-white border border-zinc-800'
                    : 'text-emerald-500/80'
                }`}
              >
                {msg.role === 'model' && <span className="mr-2 select-none text-emerald-900">{'>'}</span>}
                {msg.text}
              </div>
            </div>
          ))}
          {isLoading && (
            <div className="flex justify-start">
               <span className="text-emerald-500/50 text-xs animate-pulse">{'>'} Processing...</span>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input */}
        <div className="p-3 border-t border-zinc-800 bg-zinc-950">
          <div className="relative">
            <textarea
              ref={textareaRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="ENTER COMMAND..."
              className="w-full bg-black border border-zinc-800 p-3 pr-10 text-white focus:border-zinc-600 focus:outline-none text-xs resize-none overflow-hidden min-h-[46px] max-h-[120px] font-mono uppercase"
              rows={1}
            />
            <button
              onClick={handleSend}
              disabled={isLoading || !input.trim()}
              className="absolute right-2 bottom-2 p-1.5 text-zinc-500 hover:text-white disabled:opacity-20"
            >
              <Send size={14} />
            </button>
          </div>
        </div>
      </div>
    </>
  );
};