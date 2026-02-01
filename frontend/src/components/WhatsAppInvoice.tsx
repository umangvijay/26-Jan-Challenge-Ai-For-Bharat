import { motion } from 'framer-motion';
import { Share2, FileText } from 'lucide-react';

interface WhatsAppInvoiceProps {
  product: string;
  quantity: number;
  price: number;
  role: 'farmer' | 'trader';
}

/**
 * WhatsApp Invoice Component
 * 
 * Generates and shares deal invoice via WhatsApp.
 * Provides viral growth through social sharing.
 * 
 * Features:
 * - Pre-formatted invoice message
 * - Direct WhatsApp integration
 * - Professional invoice format
 * - Patriotic branding
 */
export default function WhatsAppInvoice({ product, quantity, price, role }: WhatsAppInvoiceProps) {
  const totalAmount = price > 0 ? (quantity * price).toFixed(2) : '0.00';
  const action = role === 'farmer' ? 'Sold' : 'Bought';
  
  const handleShareWhatsApp = () => {
    const invoiceText = `🧾 *Samanvay Mandi Invoice*

📦 Product: ${product}
⚖️ Quantity: ${quantity} kg
💰 Rate: ₹${price}/kg
💵 Total: ₹${totalAmount}

✅ Deal ${action.toLowerCase()} successfully!
🤖 Verified by AI Price Coach

🇮🇳 *Digital Swaraj - AI for Bharat 2026*
Powered by Samanvay Mandi`;

    const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(invoiceText)}`;
    window.open(whatsappUrl, '_blank');
  };

  return (
    <motion.div
      initial={{ scale: 0.8, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ duration: 0.5, type: "spring" }}
      className="mt-6 bg-white rounded-2xl shadow-2xl border-4 border-green-500 overflow-hidden max-w-md mx-auto"
    >
      {/* Invoice Header */}
      <div className="bg-gradient-to-r from-green-500 to-emerald-600 text-white p-6 text-center">
        <FileText className="w-16 h-16 mx-auto mb-3" />
        <h2 className="text-2xl font-bold">🧾 Invoice</h2>
        <p className="text-sm opacity-90 mt-1">Samanvay Mandi</p>
      </div>

      {/* Invoice Details */}
      <div className="p-6 space-y-4">
        {/* Product Info */}
        <div className="flex justify-between items-center border-b pb-3">
          <span className="text-gray-600 font-medium">📦 Product:</span>
          <span className="text-gray-900 font-bold text-lg">{product}</span>
        </div>

        {/* Quantity */}
        <div className="flex justify-between items-center border-b pb-3">
          <span className="text-gray-600 font-medium">⚖️ Quantity:</span>
          <span className="text-gray-900 font-bold text-lg">{quantity} Kg</span>
        </div>

        {/* Price per Kg */}
        <div className="flex justify-between items-center border-b pb-3">
          <span className="text-gray-600 font-medium">💰 Rate:</span>
          <span className="text-gray-900 font-bold text-lg">₹{price}/kg</span>
        </div>

        {/* Total Amount */}
        <div className="flex justify-between items-center bg-green-50 p-4 rounded-lg border-2 border-green-300">
          <span className="text-green-800 font-bold text-lg">💵 Total Amount:</span>
          <span className="text-green-900 font-bold text-2xl">₹{totalAmount}</span>
        </div>

        {/* Transaction Type */}
        <div className="flex justify-between items-center border-b pb-3">
          <span className="text-gray-600 font-medium">👤 Role:</span>
          <span className="text-gray-900 font-bold capitalize">{role}</span>
        </div>

        {/* Status */}
        <div className="bg-green-100 border-2 border-green-400 rounded-lg p-4 text-center">
          <p className="text-green-800 font-bold text-lg">
            ✅ Deal {action} Successfully!
          </p>
          <p className="text-green-700 text-sm mt-1">
            🤖 Verified by AI Price Coach
          </p>
        </div>

        {/* WhatsApp Share Button */}
        <button
          onClick={handleShareWhatsApp}
          className="
            w-full px-6 py-4 rounded-xl font-bold text-lg
            bg-gradient-to-r from-green-500 to-emerald-600
            text-white shadow-lg hover:shadow-xl
            transform hover:scale-105 transition-all duration-200
            flex items-center justify-center gap-3
            border-2 border-green-400
          "
        >
          <Share2 className="w-6 h-6" />
          Share Invoice on WhatsApp
        </button>

        {/* Footer */}
        <div className="text-center pt-4 border-t">
          <p className="text-xs text-gray-500">
            🇮🇳 Digital Swaraj - AI for Bharat 2026
          </p>
          <p className="text-xs text-gray-400 mt-1">
            Powered by Samanvay Mandi
          </p>
        </div>
      </div>
    </motion.div>
  );
}
