/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import { defineConfig } from 'vite';

export default defineConfig(() => {
  return {
    plugins: [react(), tailwindcss()],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    // 🚀 প্রোডাকশন বিল্ড অপ্টিমাইজেশন (মোবাইল পারফরম্যান্স বুস্ট করার জন্য)
    build: {
      cssCodeSplit: true, // প্রতিটা ভিউর জন্য আলাদা ছোট CSS ফাইল তৈরি করবে, একসাথে পুরোটা লোড হবে না
      minify: 'esbuild',  // কোড সাইজ ছোট (Minify) করার জন্য আল্ট্রা ফাস্ট esbuild ব্যবহার করা হলো
      sourcemap: false,   // প্রোডাকশনে সাইজ কমাতে সোর্সম্যাপ অফ রাখা হলো
      chunkSizeWarningLimit: 600, // বড় চাঙ্কের ওয়ার্নিং লিমিট সামান্য বাড়ানো হলো
      rollupOptions: {
        output: {
          // Firebase এবং Node Modules-এর ভারী লাইব্রেরিগুলোকে আলাদা আলাদা চাঙ্কে ভাগ করা
          manualChunks(id) {
            if (id.includes('node_modules')) {
              if (id.includes('firebase')) {
                return 'vendor-firebase'; // ফায়ারবেজ আলাদা ফাইল হয়ে যাবে
              }
              if (id.includes('motion') || id.includes('framer-motion')) {
                return 'vendor-motion'; // এনিমেশন লাইব্রেরি আলাদা ফাইল হবে
              }
              return 'vendor-core'; // বাকি লাইব্রেরি আলাদা
            }
          },
        },
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});