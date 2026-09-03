import React from 'react';
import { MessageCircle } from 'lucide-react';

export default function WhatsAppButton({ phoneNumber = '919876543210', message = "Hi NOOLBYTES, I'm interested in your courses and would like to know more." }) {
  const whatsappUrl = `https://wa.me/${phoneNumber}?text=${encodeURIComponent(message)}`;

  return (
    <a
      href={whatsappUrl}
      target="_blank"
      rel="noopener noreferrer"
      className="fixed bottom-6 right-6 z-40 p-3.5 bg-emerald-500 hover:bg-emerald-600 text-white rounded-full shadow-2xl shadow-emerald-500/40 hover:shadow-emerald-500/60 transition-all transform hover:scale-110 flex items-center justify-center group"
      aria-label="Contact us on WhatsApp"
      title="Chat with NOOLBYTES on WhatsApp"
    >
      <MessageCircle className="w-7 h-7 fill-current stroke-none" />
      <span className="max-w-0 overflow-hidden whitespace-nowrap group-hover:max-w-xs transition-all duration-300 ease-in-out font-medium text-xs text-white pl-0 group-hover:pl-2">
        Chat with Us
      </span>
    </a>
  );
}
