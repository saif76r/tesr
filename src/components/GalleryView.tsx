/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, ChevronLeft, ChevronRight, Calendar, Tag, ArrowUpRight, Loader2 } from 'lucide-react';

const fallbackImages = [
  'https://images.unsplash.com/photo-1531403009284-440f080d1e12?w=500&auto=format&fit=crop&q=70',
  'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=500&auto=format&fit=crop&q=70',
  'https://images.unsplash.com/photo-1505751172876-fa1923c5c528?w=500&auto=format&fit=crop&q=70',
  'https://images.unsplash.com/photo-1513151233558-d860c5398176?w=500&auto=format&fit=crop&q=70'
];

const rawImages = [
  'Workshop_Debate Competition_2025-05-03.jpg', 'Workshop_Debate Competition_2025-05-03_1.jpg', 'Workshop_Debate Competition_2025-05-03_2.jpg',
  'Workshop_Debate Competition_2025-05-03_3.jpg', 'Workshop_Debate Competition_2025-05-03_4.jpg', 'Workshop_Debate Competition_2025-05-03_5.jpg',
  'Workshop_Debate Competition_2025-05-03_6.jpg', 'Seminars_Ministry of Woman & Child_2026-01-17.jpg', 'Seminars_Ministry of Woman & Child_2026-01-17_1.jpg',
  'Seminars_Ministry of Woman & Child_2026-01-17_2.jpg', 'Seminars_Ministry of Woman & Child_2026-01-17_3.jpg', 'Seminars_Ministry of Woman & Child_2026-01-17_4.jpg',
  'Seminars_Ministry of Woman & Child_2026-01-17_5.jpg', 'Seminars_Ministry of Woman & Child_2026-01-17_6.jpg', 'Seminars_Ministry of Woman & Child_2026-01-17_7.jpg',
  'Events_Iftar Party 26_2026-03-07.jpg', 'Events_Iftar Party 26_2026-03-07_1.jpg', 'Events_Iftar Party 26_2026-03-07_2.jpg',
  'Events_Iftar Party 26_2026-03-07_3.jpg', 'Events_Iftar Party 26_2026-03-07_4.jpg', 'Events_Iftar Party 26_2026-03-07_5.jpg',
  'Events_Iftar Party 26_2026-03-07_6.jpg', 'Events_Iftar Party 26_2026-03-07_7.jpg', 'Events_Iftar Party 26_2026-03-07_8.jpg',
  'Events_Iftar Party 26_2026-03-07_9.jpg', 'Events_Iftar Party 26_2026-03-07_10.jpg', 'Events_Iftar Party 26_2026-03-07_11.jpg',
  'Awards_Youth Day 2025_2025-08-12.jpg', 'Awards_Youth Day 2025_2025-08-12_1.jpg', 'Awards_Youth Day 2025_2025-08-12_2.jpg',
  'Awards_Youth Day 2025_2025-08-12_3.jpg', 'Awards_Youth Day 2025_2025-08-12_4.jpg', 'Awards_Youth Day 2025_2025-08-12_5.jpg',
  'Awards_Youth Day 2025_2025-08-12_6.jpg', 'Cultural Programs_BGI Cultural Fest 2026_2026-02-20.jpg', 'Cultural Programs_BGI Cultural Fest 2026_2026-02-20_1.jpg',
  'Cultural Programs_BGI Cultural Fest 2026_2026-02-20_2.jpg', 'Cultural Programs_BGI Cultural Fest 2026_2026-02-20_3.jpg', 'Cultural Programs_BGI Cultural Fest 2026_2026-02-20_4.jpg',
  'Cultural Programs_BGI Cultural Fest 2026_2026-02-20_5.jpg', 'Cultural Programs_BGI Cultural Fest 2026_2026-02-20_6.jpg', 'Cultural Programs_BGI Cultural Fest 2026_2026-02-20_7.jpg',
  'Cultural Programs_BGI Cultural Fest 2026_2026-02-20_8.jpg', 'Cultural Programs_BGI Cultural Fest 2026_2026-02-20_9.jpg', 'Cultural Programs_BGI Cultural Fest 2026_2026-02-20_10.jpg',
  'Cultural Programs_BGI Cultural Fest 2026_2026-02-20_11.jpg', 'Cultural Programs_BGI Cultural Fest 2026_2026-02-20_12.jpg', 'Cultural Programs_BGI Cultural Fest 2026_2026-02-20_13.jpg',
  'Cultural Programs_BGI Cultural Fest 2026_2026-02-20_14.jpg', 'Cultural Programs_BGI Cultural Fest 2026_2026-02-20_15.jpg', 'Cultural Programs_BGI Cultural Fest 2026_2026-02-20_16.jpg',
  'Cultural Programs_BGI Cultural Fest 2026_2026-02-20_17.jpg', 'Cultural Programs_BGI Cultural Fest 2026_2026-02-20_18.jpg', 'Cultural Programs_BGI Cultural Fest 2026_2026-02-20_19.jpg',
  'Cultural Programs_BGI Cultural Fest 2026_2026-02-20_20.jpg', 'Cultural Programs_BGI Cultural Fest 2026_2026-02-20_21.jpg', 'Cultural Programs_BGI Cultural Fest 2026_2026-02-20_22.jpg',
  'Cultural Programs_BGI Cultural Fest 2026_2026-02-20_23.jpg', 'Cultural Programs_BGI Cultural Fest 2026_2026-02-20_24.jpg', 'Cultural Programs_BGI Cultural Fest 2026_2026-02-20_25.jpg',
  'Cultural Programs_BGI Cultural Fest 2026_2026-02-20_26.jpg', 'Cultural Programs_BGI Cultural Fest 2026_2026-02-20_27.jpg', 'Cultural Programs_BGI Cultural Fest 2026_2026-02-20_28.jpg',
  'Cultural Programs_BGI Cultural Fest 2026_2026-02-20_29.jpg', 'Cultural Programs_BGI Cultural Fest 2026_2026-02-20_30.jpg', 'Cultural Programs_BGI Cultural Fest 2026_2026-02-20_31.jpg',
  'Cultural Programs_BGI Cultural Fest 2026_2026-02-20_32.jpg', 'Cultural Programs_BGI Cultural Fest 2026_2026-02-20_33.jpg', 'Cultural Programs_BGI Cultural Fest 2026_2026-02-20_34.jpg',
  'Cultural Programs_BGI Cultural Fest 2026_2026-02-20_35.jpg',
];

interface GalleryItem {
  id: number;
  url: string;
  backupUrl: string;
  title: string;
  category: string;
  date: string;
}

function GalleryCard({ item, index, onClick }: { item: GalleryItem; index: number; onClick: () => void }) {
  const [isInView, setIsInView] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);
  const [imgSrc, setImgSrc] = useState(item.url);
  const cardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsInView(true);
          observer.disconnect();
        }
      },
      { rootMargin: '300px' } // কার্ড আসার ৩০০ পিক্সেল আগেই প্রি-লোড স্টার্ট হবে
    );

    if (cardRef.current) observer.observe(cardRef.current);
    return () => observer.disconnect();
  }, []);

  return (
    <div 
      ref={cardRef}
      onClick={onClick}
      className="group relative rounded-2xl overflow-hidden bg-zinc-100 dark:bg-zinc-900 border border-zinc-200/40 dark:border-zinc-800/80 shadow-md hover:shadow-xl hover:scale-[1.01] transition-all duration-300 cursor-pointer h-72 flex flex-col justify-end"
    >
      {!isLoaded && (
        <div className="absolute inset-0 flex items-center justify-center bg-zinc-200 dark:bg-zinc-800">
          <Loader2 className="w-5 h-5 animate-spin text-emerald-500" />
        </div>
      )}
      
      {isInView && (
        <img 
          src={imgSrc} 
          alt={item.title}
          // @ts-ignore - প্রথম দিকের আল্ট্রা ফাস্ট রেন্ডারিং এর জন্য
          fetchpriority={index < 8 ? "high" : "low"}
          onLoad={() => setIsLoaded(true)}
          onError={() => {
            if (imgSrc !== item.backupUrl) {
              setImgSrc(item.backupUrl);
              setIsLoaded(true); 
            }
          }}
          className={`absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ${
            isLoaded ? 'opacity-100' : 'opacity-0'
          }`} 
        />
      )}
      
      <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-zinc-950/20 to-transparent opacity-60 group-hover:opacity-85 transition-opacity"></div>

      <div className="relative p-5 text-white text-left z-10 space-y-2 opacity-90 group-hover:opacity-100 transition-opacity">
        <span className="inline-flex items-center space-x-1 px-2 py-0.5 rounded-md bg-white/20 backdrop-blur-sm text-[8px] font-mono font-bold uppercase tracking-wider">
          <Tag className="w-2.5 h-2.5 text-emerald-300 shrink-0" />
          <span>{item.category}</span>
        </span>
        <h3 className="font-sans font-extrabold text-xs tracking-tight line-clamp-1">{item.title}</h3>
        
        <div className="flex justify-between items-center text-[9px] text-zinc-300 font-mono pt-1.5 border-t border-white/10">
          <span className="flex items-center space-x-1"><Calendar className="w-3 h-3" /> <span>{item.date}</span></span>
          <ArrowUpRight className="w-3.5 h-3.5 text-emerald-300" />
        </div>
      </div>
    </div>
  );
}

export default function GalleryView() {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const categories = ['All', 'Events', 'Workshops', 'Volunteers', 'Awards', 'Cultural Programs', 'Seminars'];

  const galleryItems: GalleryItem[] = rawImages.map((fileName, index) => {
    const nameWithoutExt = fileName.substring(0, fileName.lastIndexOf('.')) || fileName;
    const parts = nameWithoutExt.split('_');
    
    const category = parts[0] || 'Events';
    const title = parts[1] || 'BGI Media Archive';
    const date = parts[2] || 'Recent';

    // স্পেস এরর ফিক্স: Vercel সার্ভারের জন্য ফাইলপাথ এনকোড করা হলো
    const encodedFileName = encodeURIComponent(fileName.trim());

    return {
      id: index + 1,
      url: `/gallery/${encodedFileName}`,
      backupUrl: fallbackImages[index % fallbackImages.length],
      category: category.trim(),
      title: title.trim(),
      date: date.trim()
    };
  });

  const filteredItems = selectedCategory === 'All'
    ? galleryItems
    : galleryItems.filter(item => item.category === selectedCategory);

  return (
    <div id="gallery-view-container" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 text-left">
      
      <div className="space-y-2 border-b border-zinc-100 dark:border-zinc-900 pb-6 mb-10 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <span className="text-[10px] font-bold text-emerald-500 uppercase tracking-widest block">Media Archives</span>
          <h1 className="font-sans font-black text-3xl sm:text-4xl text-zinc-900 dark:text-white">BGI Community Gallery</h1>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">Archived moments of triumph, scientific symposia, and emergency responses.</p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 p-1 bg-zinc-50/50 dark:bg-zinc-950/20 border border-zinc-200/50 dark:border-zinc-850 rounded-xl">
          {categories.map(cat => (
            <button
              key={cat}
              onClick={() => { setSelectedCategory(cat); setLightboxIndex(null); }}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                selectedCategory === cat 
                  ? 'text-emerald-500 bg-white dark:bg-zinc-900 border border-zinc-200/50 dark:border-zinc-800 shadow-sm' 
                  : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-800 dark:hover:text-white'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {filteredItems.map((item, index) => (
          <GalleryCard key={item.id} item={item} index={index} onClick={() => setLightboxIndex(index)} />
        ))}
      </div>

      <AnimatePresence>
        {lightboxIndex !== null && filteredItems[lightboxIndex] && (
          <div className="fixed inset-0 z-50 flex flex-col items-center justify-center p-4 bg-zinc-950/95 backdrop-blur-md text-white select-none" onClick={() => setLightboxIndex(null)}>
            
            <div className="w-full max-w-5xl flex items-center justify-between mb-4 px-2" onClick={e => e.stopPropagation()}>
              <div className="text-left">
                <span className="text-[10px] text-emerald-400 font-mono uppercase tracking-widest block">{filteredItems[lightboxIndex].category} Node</span>
                <h3 className="font-sans font-black text-sm text-white">{filteredItems[lightboxIndex].title}</h3>
              </div>
              <button onClick={() => setLightboxIndex(null)} className="p-1.5 rounded-xl bg-white/10 hover:bg-white/25 text-white transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="relative w-full max-w-4xl max-h-[70vh] flex items-center justify-center" onClick={e => e.stopPropagation()}>
              <button 
                onClick={(e) => { e.stopPropagation(); setLightboxIndex((lightboxIndex - 1 + filteredItems.length) % filteredItems.length); }} 
                className="absolute left-4 p-2 rounded-xl bg-white/10 hover:bg-white/25 text-white hover:scale-105 transition-all z-10"
              >
                <ChevronLeft className="w-6 h-6" />
              </button>

              <img 
                key={filteredItems[lightboxIndex].id}
                src={filteredItems[lightboxIndex].url} 
                alt={filteredItems[lightboxIndex].title} 
                className="max-w-full max-h-[70vh] object-contain rounded-2xl shadow-2xl border border-white/10"
                onError={(e) => {
                  const target = e.target as HTMLImageElement;
                  if (target.src !== filteredItems[lightboxIndex].backupUrl) {
                    target.src = filteredItems[lightboxIndex].backupUrl;
                  }
                }}
              />

              <button 
                onClick={(e) => { e.stopPropagation(); setLightboxIndex((lightboxIndex + 1) % filteredItems.length); }} 
                className="absolute right-4 p-2 rounded-xl bg-white/10 hover:bg-white/25 text-white hover:scale-105 transition-all z-10"
              >
                <ChevronRight className="w-6 h-6" />
              </button>
            </div>

            <div className="text-center font-mono text-xs text-zinc-400 mt-6 bg-white/5 px-4 py-1.5 rounded-full border border-white/5">
              Image {lightboxIndex + 1} of {filteredItems.length} &bull; {filteredItems[lightboxIndex].date}
            </div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}