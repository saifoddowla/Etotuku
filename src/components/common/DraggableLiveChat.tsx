/**
 * @license
 * Akhanei (এখানেই) — Draggable Instant Live Chat Widget (Bottom-Right Start, Movable Anywhere)
 */

import React, { useState, useRef, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { MessageCircle, X, Send, GripHorizontal, Phone } from 'lucide-react';

export const DraggableLiveChat: React.FC = () => {
  const { chatMessages, sendChatMessage, systemSettings } = useApp();
  const [isOpen, setIsOpen] = useState(false);
  const [inputText, setInputText] = useState('');

  // Position state in viewport pixels (null = default bottom-right anchor)
  const [position, setPosition] = useState<{ x: number; y: number } | null>(null);
  const isDraggingRef = useRef(false);
  const dragMovedRef = useRef(false);
  const dragStartRef = useRef<{ pointerX: number; pointerY: number; elemX: number; elemY: number }>({
    pointerX: 0,
    pointerY: 0,
    elemX: 0,
    elemY: 0
  });
  const containerRef = useRef<HTMLDivElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen && messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [chatMessages, isOpen]);

  // Keep inside viewport on window resize
  useEffect(() => {
    const handleResize = () => {
      if (!position || !containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      const maxX = Math.max(8, window.innerWidth - rect.width - 8);
      const maxY = Math.max(8, window.innerHeight - rect.height - 8);
      setPosition(prev =>
        prev
          ? {
              x: Math.min(Math.max(8, prev.x), maxX),
              y: Math.min(Math.max(8, prev.y), maxY)
            }
          : null
      );
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [position]);

  const handlePointerDown = (e: React.PointerEvent) => {
    // Only drag from button or drag handle header
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    isDraggingRef.current = true;
    dragMovedRef.current = false;
    dragStartRef.current = {
      pointerX: e.clientX,
      pointerY: e.clientY,
      elemX: rect.left,
      elemY: rect.top
    };
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!isDraggingRef.current || !containerRef.current) return;
    const dx = e.clientX - dragStartRef.current.pointerX;
    const dy = e.clientY - dragStartRef.current.pointerY;

    if (Math.abs(dx) > 4 || Math.abs(dy) > 4) {
      dragMovedRef.current = true;
    }

    const rect = containerRef.current.getBoundingClientRect();
    const maxX = Math.max(8, window.innerWidth - rect.width - 8);
    const maxY = Math.max(8, window.innerHeight - rect.height - 8);

    const nextX = Math.min(Math.max(8, dragStartRef.current.elemX + dx), maxX);
    const nextY = Math.min(Math.max(8, dragStartRef.current.elemY + dy), maxY);
    setPosition({ x: nextX, y: nextY });
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    if (!isDraggingRef.current) return;
    isDraggingRef.current = false;
    try {
      (e.currentTarget as HTMLElement).releasePointerCapture(e.pointerId);
    } catch {
      // ignore
    }
  };

  const handleToggleButtonClick = () => {
    if (dragMovedRef.current) {
      dragMovedRef.current = false;
      return;
    }
    setIsOpen(prev => !prev);
  };

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;
    sendChatMessage(inputText.trim());
    setInputText('');
  };

  const styleObj: React.CSSProperties = position
    ? { left: `${position.x}px`, top: `${position.y}px` }
    : { right: '12px', bottom: '12px' };

  return (
    <div
      ref={containerRef}
      style={styleObj}
      className="fixed z-50 select-none touch-none"
    >
      {isOpen ? (
        <div className="w-[calc(100vw-24px)] max-w-[360px] max-h-[75dvh] flex flex-col rounded-2xl border border-slate-300 bg-white shadow-2xl overflow-hidden dark:border-slate-700 dark:bg-slate-900">
          {/* Draggable Chat Header */}
          <div
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            className="flex items-center justify-between bg-blue-700 px-4 py-3 text-white cursor-grab active:cursor-grabbing"
          >
            <div className="flex items-center gap-2.5">
              <GripHorizontal className="h-4 w-4 text-blue-200 shrink-0" />
              <div>
                <h3 className="text-xs font-extrabold tracking-tight">
                  এতটুকু (Etotuku) লাইভ চ্যাট
                </h3>
                <p className="text-xs text-blue-100 font-mono">
                  হটলাইন: {systemSettings.contactPhone}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="rounded-lg p-1 text-white hover:bg-blue-800 transition-colors"
              aria-label="চ্যাট বন্ধ করুন"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Quick Call Action Bar */}
          <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 px-3.5 py-2 text-xs text-slate-800 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200">
            <span className="font-semibold">ড্র্যাগ করে স্ক্রিনের যেকোনো স্থানে সরান</span>
            <a
              href={`tel:${systemSettings.contactPhone.replace(/\s+/g, '')}`}
              className="flex items-center gap-1 rounded bg-orange-600 px-2.5 py-1 text-xs font-bold text-white hover:bg-orange-700 transition-colors"
            >
              <Phone className="h-3 w-3" /> কল করুন
            </a>
          </div>

          {/* Messages Feed */}
          <div className="h-64 overflow-y-auto p-3.5 space-y-3 bg-white dark:bg-slate-900 select-text touch-auto">
            {chatMessages.map(msg => {
              const isUser = msg.sender === 'user';
              return (
                <div
                  key={msg.id}
                  className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}
                >
                  <div
                    className={`max-w-[85%] rounded-2xl px-3.5 py-2 text-xs leading-relaxed ${
                      isUser
                        ? 'bg-blue-700 text-white rounded-br-sm'
                        : 'bg-slate-100 text-slate-900 border border-slate-200 rounded-bl-sm dark:bg-slate-800 dark:text-slate-100 dark:border-slate-700'
                    }`}
                  >
                    <p className="font-bold text-xs opacity-90 mb-0.5">{msg.senderName}</p>
                    <p>{msg.text}</p>
                  </div>
                  <span className="text-xs text-slate-600 dark:text-slate-400 mt-1 px-1">
                    {msg.timestamp}
                  </span>
                </div>
              );
            })}
            <div ref={messagesEndRef} />
          </div>

          {/* Message Input */}
          <form
            onSubmit={handleSend}
            className="flex items-center gap-2 border-t border-slate-200 bg-slate-50 p-2.5 dark:border-slate-800 dark:bg-slate-950"
          >
            <input
              type="text"
              value={inputText}
              onChange={e => setInputText(e.target.value)}
              placeholder="আপনার প্রশ্ন বা মেসেজ লিখুন..."
              className="flex-1 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
            <button
              type="submit"
              className="flex h-9 w-9 items-center justify-center rounded-xl bg-orange-600 text-white hover:bg-orange-700 transition-colors shrink-0"
              aria-label="মেসেজ পাঠান"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </div>
      ) : (
        <button
          type="button"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onClick={handleToggleButtonClick}
          className="flex items-center gap-2.5 rounded-full bg-blue-700 px-4 py-3 text-xs font-extrabold text-white shadow-xl hover:bg-blue-800 transition-colors cursor-grab active:cursor-grabbing border-2 border-white dark:border-slate-800"
          title="টেনে যেকোনো স্থানে নিন অথবা ক্লিক করে চ্যাট শুরু করুন"
        >
          <MessageCircle className="h-5 w-5 text-orange-300 shrink-0" />
          <span className="whitespace-nowrap">লাইভ চ্যাট</span>
        </button>
      )}
    </div>
  );
};
