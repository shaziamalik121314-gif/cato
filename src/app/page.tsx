"use client";
import React, { useState, createContext, useContext, ReactNode, useMemo } from 'react';

// --- 1. TYPES ---
interface Product { id: number; name: string; price: number; description: string; image: string; category: string; stock: number; }
interface CartItem extends Product { quantity: number; }
interface CartContextType { cart: CartItem[]; addToCart: (p: Product) => void; removeFromCart: (id: number) => void; total: number; }

const CartContext = createContext<CartContextType | undefined>(undefined);

// --- 2. IMAGE COMPONENT (With Error Handling) ---
// Yeh component image load na hone par gradient dikhayega
const SafeImage = ({ src, alt, className }: { src: string; alt: string; className: string }) => {
  const [error, setError] = useState(false);
  return error ? (
    <div className={`${className} bg-linear-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white text-xs font-bold p-4 text-center`}>
      {alt}
    </div>
  ) : (
    <img src={src} alt={alt} className={className} onError={() => setError(true)} />
  );
};

// --- 3. CONTEXT PROVIDER ---
const CartProvider = ({ children }: { children: ReactNode }) => {
  const [cart, setCart] = useState<CartItem[]>([]);
  const addToCart = (p: Product) => setCart(prev => {
    const ex = prev.find(i => i.id === p.id);
    return ex ? prev.map(i => i.id === p.id ? { ...i, quantity: i.quantity + 1 } : i) : [...prev, { ...p, quantity: 1 }];
  });
  const removeFromCart = (id: number) => setCart(prev => prev.filter(i => i.id !== id));
  const total = useMemo(() => cart.reduce((acc, i) => acc + (i.price * i.quantity), 0), [cart]);
  return <CartContext.Provider value={{ cart, addToCart, removeFromCart, total }}>{children}</CartContext.Provider>;
};

const useCart = () => {
  const c = useContext(CartContext);
  if (!c) throw new Error("Context Missing");
  return c;
};

// --- 4. DATA ---
const ITEMS: Product[] = Array.from({ length: 24 }).map((_, i) => ({
  id: i + 1,
  name: `Premium Item ${i + 1}`,
  price: Math.floor(Math.random() * 500) + 50,
  description: "High-end quality product with seamless integration and modern design.",
  image: `https://picsum.photos/seed/${i + 99}/600/800`, // Dynamic placeholders
  category: i % 2 === 0 ? 'Fashion' : 'Tech',
  stock: 12
}));

// --- 5. DASHBOARD VIEW ---
const DashboardView = () => (
  <div className="p-8 bg-gray-50 min-h-screen">
    <div className="flex justify-between items-center mb-8">
      <h2 className="text-3xl font-black italic underline decoration-blue-500">ADMIN CONTROL</h2>
      <div className="flex gap-4">
        <div className="bg-white p-4 rounded-2xl shadow-sm border px-10">
          <p className="text-[10px] font-bold text-gray-400">DAILY REVENUE</p>
          <p className="text-xl font-black">$12,450</p>
        </div>
      </div>
    </div>
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      <div className="bg-white p-6 rounded-3xl shadow-sm border">
        <h4 className="font-bold mb-4">Inventory Overview</h4>
        <div className="space-y-4">
          {ITEMS.slice(0, 5).map(item => (
            <div key={item.id} className="flex justify-between items-center border-b pb-2">
              <span className="text-sm font-medium">{item.name}</span>
              <span className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded-full font-bold">{item.stock} in stock</span>
            </div>
          ))}
        </div>
      </div>
      <div className="bg-slate-900 p-6 rounded-3xl text-white">
        <h4 className="font-bold mb-4">System Health</h4>
        <p className="text-sm opacity-60 italic">All systems operational. TypeScript 5.0 compilation successful. Image fallback engine active.</p>
      </div>
    </div>
  </div>
);

// --- 6. MAIN APP ---
export default function ECommerce() {
  const [page, setPage] = useState('home');

  return (
    <CartProvider>
      <div className="font-sans text-slate-900">
        {/* Navigation */}
        <nav className="bg-white border-b p-6 flex justify-between items-center sticky top-0 z-50">
          <h1 className="text-2xl font-black tracking-tighter text-blue-600 cursor-pointer" onClick={() => setPage('home')}>QUANTUM.</h1>
          <div className="flex gap-8 text-xs font-black uppercase tracking-widest text-gray-400">
            <button onClick={() => setPage('home')} className={page === 'home' ? 'text-black' : ''}>Store</button>
            <button onClick={() => setPage('about')}>Story</button>
            <button onClick={() => setPage('contact')}>Contact</button>
            <button onClick={() => setPage('admin')} className="bg-black text-white px-3 py-1 rounded-lg">Admin</button>
          </div>
          <button onClick={() => setPage('cart')} className="bg-blue-600 text-white px-4 py-2 rounded-full text-xs font-bold">BAG</button>
        </nav>

        {/* Content */}
        <main>
          {page === 'home' && (
            <div className="p-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
              {ITEMS.map(p => (
                <div key={p.id} className="group">
                  <div className="aspect-4/5 rounded-[2.5rem] overflow-hidden mb-4 shadow-sm border border-gray-100">
                    <SafeImage src={p.image} alt={p.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
                  </div>
                  <div className="flex justify-between items-center">
                    <div>
                      <h3 className="font-bold">{p.name}</h3>
                      <p className="text-xs text-gray-400 font-bold uppercase tracking-widest">{p.category}</p>
                    </div>
                    <span className="font-black text-blue-600">${p.price}</span>
                  </div>
                </div>
              ))}
            </div>
          )}

          {page === 'admin' && <DashboardView />}

          {page === 'about' && (
            <div className="p-20 text-center">
              <h2 className="text-6xl font-black mb-10 tracking-tighter">OUR MISSION</h2>
              <p className="max-w-2xl mx-auto text-xl text-gray-400">Building robust e-commerce solutions with zero tolerance for broken images or code errors.</p>
            </div>
          )}

          {page === 'contact' && (
            <div className="p-20 max-w-xl mx-auto">
              <h2 className="text-4xl font-black text-center mb-8">GET IN TOUCH</h2>
              <form className="space-y-4" onSubmit={e => e.preventDefault()}>
                <input type="text" placeholder="Name" className="w-full p-4 bg-gray-50 rounded-2xl outline-none focus:ring-2 ring-blue-500" />
                <textarea placeholder="Message" className="w-full p-4 bg-gray-100 rounded-2xl h-40 outline-none focus:ring-2 ring-blue-500"></textarea>
                <button className="w-full bg-blue-600 text-white py-4 rounded-2xl font-bold uppercase tracking-widest shadow-lg">Submit</button>
              </form>
            </div>
          )}
        </main>

        <footer className="bg-slate-900 text-white p-10 mt-20 text-center opacity-30 text-[10px] font-bold tracking-[0.5em]">
          © 2026 QUANTUM STORE | BUILT WITH TYPESCRIPT & TAILWIND
        </footer>
      </div>
    </CartProvider>
  );
}