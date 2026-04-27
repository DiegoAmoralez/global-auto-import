import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { MessageCircle, X, Send } from "lucide-react";
import logo from "@/assets/logo.jpg";
import { Button } from "@/components/ui/button";
import { toast } from "@/hooks/use-toast";

const QUICK = [
  "Рассчитать авто",
  "Подобрать авто",
  "Узнать сроки доставки",
  "Связаться в WhatsApp",
  "Связаться в Telegram",
];

export const ChatWidget = () => {
  const [open, setOpen] = useState(false);
  const [msg, setMsg] = useState("");

  const send = () => {
    if (!msg.trim()) return;
    toast({ title: "Сообщение отправлено", description: "Менеджер ответит в течение 5 минут." });
    setMsg("");
  };

  return (
    <>
      <button
        onClick={() => setOpen((v) => !v)}
        className="fixed bottom-5 right-5 z-50 bg-gradient-gold text-accent-foreground rounded-full pl-3 pr-5 py-3 flex items-center gap-2 shadow-gold hover:scale-105 transition-transform"
        aria-label="Открыть чат"
      >
        <div className="w-9 h-9 rounded-full bg-black/15 flex items-center justify-center">
          {open ? <X className="w-5 h-5" /> : <MessageCircle className="w-5 h-5" />}
        </div>
        <span className="font-semibold text-sm">{open ? "Закрыть" : "Написать менеджеру"}</span>
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={{ duration: 0.2 }}
            className="fixed bottom-24 right-5 z-50 w-[340px] max-w-[calc(100vw-2.5rem)] bg-card border border-border rounded-3xl shadow-elevated overflow-hidden"
          >
            <div className="bg-surface-dark text-on-dark p-5 flex items-center gap-3">
              <img src={logo} alt="" className="w-11 h-11 rounded-xl object-cover" />
              <div className="flex-1">
                <div className="font-semibold">Менеджер онлайн</div>
                <div className="text-on-dark/60 text-xs flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-green-400" />
                  Обычно отвечает в течение 5 минут
                </div>
              </div>
            </div>

            <div className="p-4 max-h-72 overflow-y-auto">
              <div className="bg-secondary rounded-2xl rounded-tl-md p-3 text-sm text-foreground mb-3">
                Здравствуйте! 👋 Расскажите, какой автомобиль рассматриваете — подберем варианты с расчетом под ключ.
              </div>
              <div className="flex flex-wrap gap-2">
                {QUICK.map((q) => (
                  <button
                    key={q}
                    onClick={() => setMsg(q)}
                    className="text-xs px-3 py-1.5 rounded-full bg-accent/10 text-accent border border-accent/20 hover:bg-accent hover:text-accent-foreground transition-colors"
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>

            <div className="p-3 border-t border-border flex items-center gap-2">
              <input
                value={msg}
                onChange={(e) => setMsg(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && send()}
                placeholder="Напишите ваш вопрос…"
                className="flex-1 bg-secondary rounded-full px-4 py-2.5 text-sm outline-none focus:ring-2 ring-accent/40"
              />
              <Button onClick={send} size="icon" variant="hero" className="rounded-full"><Send className="w-4 h-4" /></Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};