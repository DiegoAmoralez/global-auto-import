import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { MessageCircle, X, Send } from "lucide-react";
import logo from "@/assets/logo.jpg";
import { Button } from "@/components/ui/button";
import { toast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import { useCms } from "@/lib/cms/useCms";
import { LeadSubmitError, submitLead } from "@/lib/leads/submitLead";

const QUICK = [
  "Рассчитать авто",
  "Подобрать авто",
  "Узнать сроки доставки",
  "Связаться в WhatsApp",
  "Связаться в Telegram",
];

export const ChatWidget = () => {
  const { content } = useCms();
  const [open, setOpen] = useState(false);
  const [msg, setMsg] = useState("");
  const [isSending, setIsSending] = useState(false);

  const send = async () => {
    const message = msg.trim();
    if (!message || isSending) return;

    setIsSending(true);
    try {
      await submitLead({
        source: "chat",
        contact: {},
        context: {
          Сообщение: message,
        },
      });
      toast({ title: "Сообщение отправлено", description: "Менеджер ответит в течение 5 минут." });
      setMsg("");
    } catch (error: unknown) {
      toast({
        title: "Не удалось отправить",
        description: error instanceof LeadSubmitError ? error.message : "Попробуйте ещё раз или напишите в мессенджер.",
        variant: "destructive",
      });
    } finally {
      setIsSending(false);
    }
  };

  const label = open ? "Закрыть" : "Написать менеджеру";

  if (!content.siteSettings.chatEnabled) return null;

  return (
    <div className="chat-widget-root">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-label={label}
        className={cn(
          "chat-widget-fab group fixed z-50 flex items-center rounded-full bg-gradient-gold text-accent-foreground shadow-gold",
          "bottom-[max(1.25rem,env(safe-area-inset-bottom))] right-[max(1.25rem,env(safe-area-inset-right))]",
          "transition-[width,min-width,gap,padding,transform,opacity] duration-300 ease-out",
          "hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.98]",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-background",
          open
            ? "min-h-14 gap-2 px-4 py-2.5"
            : "h-14 w-14 justify-center p-0 [@media(hover:hover)]:hover:min-h-14 [@media(hover:hover)]:hover:w-auto [@media(hover:hover)]:hover:max-w-[min(100dvw-2.5rem,17rem)] [@media(hover:hover)]:hover:justify-start [@media(hover:hover)]:hover:gap-2 [@media(hover:hover)]:hover:px-4 [@media(hover:hover)]:hover:py-2.5",
        )}
      >
        <span className="flex h-10 w-10 shrink-0 items-center justify-center" aria-hidden>
          {open ? <X className="h-5 w-5" strokeWidth={2} /> : <MessageCircle className="h-5 w-5" strokeWidth={2} />}
        </span>
        <span
          className={cn(
            "overflow-hidden whitespace-nowrap text-left text-sm font-semibold transition-[max-width,opacity,margin] duration-300 ease-out",
            open
              ? "max-w-[min(100dvw-6rem,14rem)] opacity-100"
              : "max-w-0 opacity-0 [@media(hover:hover)]:group-hover:max-w-[min(100dvw-6rem,14rem)] [@media(hover:hover)]:group-hover:opacity-100 group-focus-visible:max-w-[min(100dvw-6rem,14rem)] group-focus-visible:opacity-100",
          )}
        >
          {label}
        </span>
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={{ duration: 0.2 }}
            className="fixed bottom-[calc(max(1.25rem,env(safe-area-inset-bottom))+4.5rem)] right-[max(1.25rem,env(safe-area-inset-right))] z-50 w-[340px] max-w-[calc(100dvw-2.5rem)] overflow-hidden rounded-3xl border border-border bg-card shadow-elevated"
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
                    type="button"
                    onClick={() => setMsg(q)}
                    className="min-h-10 rounded-full border border-accent/20 bg-accent/10 px-3 py-2 text-sm text-accent transition-colors duration-200 hover:bg-accent hover:text-accent-foreground active:scale-[0.98]"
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
                onKeyDown={(e) => e.key === "Enter" && void send()}
                placeholder="Напишите ваш вопрос…"
                disabled={isSending}
                className="flex-1 bg-secondary rounded-full px-4 py-2.5 text-sm outline-none focus:ring-2 ring-accent/40 disabled:opacity-60"
              />
              <Button onClick={() => void send()} disabled={isSending} size="icon" variant="hero" className="rounded-full">
                <Send className="w-4 h-4" />
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
