/**
 * @license
 * Akhanei (এখানেই) — Shopping Cart Drawer Component
 */

import React, { useEffect, useRef, useState } from 'react';
import { useApp } from '../../context/AppContext';
import { resolveMediaUrl, handleMediaError } from '../../utils/media';
import { X, Trash2, ArrowRight, ShieldCheck, ShoppingBag, Move } from 'lucide-react';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  onProceedToCheckout: () => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({ isOpen, onClose, onProceedToCheckout }) => {
  const { cart, removeFromCart, clearCart, t } = useApp();
  const [offset, setOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const panelRef = useRef<HTMLDivElement>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  const dragRef = useRef<{
    active: boolean;
    startX: number;
    startY: number;
    origX: number;
    origY: number;
  }>({ active: false, startX: 0, startY: 0, origX: 0, origY: 0 });

  useEffect(() => {
    if (!isOpen) {
      setOffset({ x: 0, y: 0 });
      return;
    }
    setOffset({ x: 0, y: 0 });
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCloseRef.current();
    };
    window.addEventListener('keydown', handleKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', handleKey);
      document.body.style.overflow = prev;
    };
  }, [isOpen]);

  const handleDragStart = (e: React.PointerEvent<HTMLElement>) => {
    const target = e.target as HTMLElement | null;
    if (target?.closest('button, a, input, select, textarea')) return;
    if (!panelRef.current) return;
    dragRef.current = {
      active: true,
      startX: e.clientX,
      startY: e.clientY,
      origX: offset.x,
      origY: offset.y
    };
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // ignore
    }
  };

  const handleDragMove = (e: React.PointerEvent<HTMLElement>) => {
    if (!dragRef.current.active || !panelRef.current) return;
    const dx = e.clientX - dragRef.current.startX;
    const dy = e.clientY - dragRef.current.startY;
    const rect = panelRef.current.getBoundingClientRect();
    const minX = -Math.max(40, window.innerWidth - rect.width + Math.min(80, rect.width * 0.25));
    const maxX = Math.min(80, rect.width * 0.25);
    const minY = 0;
    const maxY = Math.max(48, window.innerHeight - 72);
    const nextX = Math.min(Math.max(dragRef.current.origX + dx, minX), maxX);
    const nextY = Math.min(Math.max(dragRef.current.origY + dy, minY), maxY);
    setOffset({ x: nextX, y: nextY });
  };

  const handleDragEnd = (e: React.PointerEvent<HTMLElement>) => {
    if (!dragRef.current.active) return;
    dragRef.current.active = false;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // ignore
    }
  };

  if (!isOpen) return null;

  const totalPaisa = cart.reduce((sum, item) => sum + item.pricePaisa, 0);

  return (
    <div
      className="fixed inset-0 z-[80] overflow-hidden bg-slate-900/55 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      onClick={onClose}
    >
      <div className="absolute inset-y-0 right-0 max-w-full flex pl-4 sm:pl-10 pointer-events-none">
        <div
          ref={panelRef}
          onClick={e => e.stopPropagation()}
          style={{ transform: `translate3d(${offset.x}px, ${offset.y}px, 0)` }}
          className="pointer-events-auto w-screen max-w-md bg-white dark:bg-slate-900 shadow-2xl flex flex-col text-[#0F172A] dark:text-white max-h-dvh rounded-l-2xl border-l border-slate-200 dark:border-slate-800"
        >
          {/* Draggable Header */}
          <div
            onPointerDown={handleDragStart}
            onPointerMove={handleDragMove}
            onPointerUp={handleDragEnd}
            onPointerCancel={handleDragEnd}
            title="ধরে যেকোনো দিকে সরান"
            className="flex items-center justify-between border-b border-[#E2E8F0] dark:border-slate-800 px-4 sm:px-6 py-4 shrink-0 cursor-grab active:cursor-grabbing select-none touch-none"
          >
            <div className="flex items-center gap-2 min-w-0">
              <ShoppingBag className="h-5 w-5 text-blue-700 dark:text-blue-400 shrink-0" />
              <h2 className="text-base font-extrabold text-[#0F172A] dark:text-white truncate">
                আপনার কার্ট ({cart.length})
              </h2>
              <span className="inline-flex items-center gap-1 rounded bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 text-[10px] font-bold text-slate-600 dark:text-slate-300 shrink-0">
                <Move className="h-3 w-3" /> সরান
              </span>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-red-50 hover:text-red-700 transition-colors cursor-pointer shrink-0"
              aria-label="বন্ধ করুন"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Cart Items List */}
          <div className="flex-1 overflow-y-auto p-6 space-y-4">
            {cart.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-center py-12">
                <ShoppingBag className="h-12 w-12 text-slate-400 mb-3" />
                <p className="text-sm font-bold text-slate-900">আপনার কার্টটি বর্তমানে ফাঁকা</p>
                <p className="text-xs text-slate-700 max-w-xs mt-1">
                  পণ্য যুক্ত করতে আমাদের যাচাইকৃত সফটওয়্যার স্ক্রিপ্ট, নতুন পণ্য, এক্সেল কিট ও ই-বুকগুলো দেখুন।
                </p>
              </div>
            ) : (
              cart.map((item, index) => {
                const licenseText =
                  item.selectedLicense === 'personal'
                    ? 'ব্যক্তিগত লাইসেন্স'
                    : item.selectedLicense === 'commercial'
                    ? 'বাণিজ্যিক লাইসেন্স'
                    : 'মাস্টার রিসেল রাইটস';
                return (
                  <div
                    key={`${item.product.id}-${item.selectedLicense}-${index}`}
                    className="flex gap-4 rounded-xl border border-[#E2E8F0] dark:border-slate-800 bg-[#F8FAFC] dark:bg-slate-800/70 p-3.5"
                  >
                    <img
                      src={resolveMediaUrl(item.product.coverImage)}
                      alt={item.product.title}
                      onError={handleMediaError}
                      className="h-16 w-16 rounded-lg object-cover bg-slate-200 shrink-0"
                    />
                    <div className="flex flex-1 flex-col justify-between">
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <h4 className="text-xs font-bold text-[#0F172A] dark:text-white line-clamp-1">
                            {item.product.title}
                          </h4>
                          <button
                            type="button"
                            onClick={() => removeFromCart(item.product.id)}
                            className="text-slate-600 dark:text-slate-300 hover:text-red-600 transition-colors"
                            aria-label="মুছে ফেলুন"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                        <span className="text-xs text-blue-700 dark:text-blue-400 font-bold">
                          {licenseText}
                        </span>
                      </div>

                      <div className="flex items-center justify-between pt-1">
                        <span className="text-xs font-mono text-slate-700 dark:text-slate-300">{item.product.fileFormat}</span>
                        <span className="text-sm font-extrabold text-[#0F172A] dark:text-white tabular-nums">
                          {t('common.bdt')}{(item.pricePaisa / 100).toLocaleString()}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Footer Summary & Checkout */}
          {cart.length > 0 && (
            <div className="border-t border-[#E2E8F0] dark:border-slate-800 bg-[#F8FAFC] dark:bg-slate-950 p-6 space-y-4">
              <div className="space-y-1.5 text-xs">
                <div className="flex justify-between text-slate-700 dark:text-slate-300">
                  <span>সাব-টোটাল</span>
                  <span className="tabular-nums font-bold text-slate-900 dark:text-white">
                    {t('common.bdt')}{(totalPaisa / 100).toLocaleString()}
                  </span>
                </div>
                <div className="flex justify-between text-slate-700 dark:text-slate-300">
                  <span>ডিজিটাল ডেলিভারি ও ভ্যাট</span>
                  <span className="text-blue-700 dark:text-blue-400 font-bold">ফ্রি (৳০)</span>
                </div>
                <div className="flex justify-between text-base font-extrabold text-[#0F172A] dark:text-white pt-2 border-t border-[#E2E8F0] dark:border-slate-800">
                  <span>মোট প্রদেয়</span>
                  <span className="tabular-nums text-orange-600">
                    {t('common.bdt')}{(totalPaisa / 100).toLocaleString()}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={clearCart}
                  className="rounded-xl border border-slate-300 dark:border-slate-700 px-3 py-2.5 text-xs font-bold text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  খালি করুন
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onProceedToCheckout();
                  }}
                  className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-blue-700 py-3 text-xs font-bold text-white shadow-md hover:bg-blue-800 transition-colors"
                >
                  <span>বিকাশ, নগদ ও কার্ড দিয়ে পেমেন্ট করুন</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>

              <p className="flex items-center justify-center gap-1.5 text-xs text-slate-700 dark:text-slate-300 text-center font-medium">
                <ShieldCheck className="h-3.5 w-3.5 text-blue-700 dark:text-blue-400" />
                সার্ভার-সাইড ভেরিফাইড পেমেন্ট ও তাৎক্ষণিক ডিজিটাল ডাউনলোড।
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
