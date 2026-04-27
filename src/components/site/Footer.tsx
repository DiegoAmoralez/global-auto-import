import logo from "@/assets/logo.jpg";

export const Footer = () => (
  <footer className="bg-black text-on-dark pt-16 pb-10">
    <div className="container">
      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-10">
        <div>
          <div className="flex items-center gap-3 mb-4">
            <img src={logo} alt="PK Motors" className="h-12 w-12 rounded-xl object-cover" />
            <div>
              <div className="font-bold tracking-wide">PK MOTORS</div>
              <div className="text-[10px] uppercase tracking-[0.25em] text-on-dark/50">Auto Import</div>
            </div>
          </div>
          <p className="text-on-dark/60 text-sm">
            Импорт автомобилей под ключ из Кореи, Китая и США. Прозрачные цены, проверенные авто, поддержка на каждом этапе.
          </p>
        </div>

        <FooterCol title="Навигация" items={[
          ["Главная", "#home"], ["Калькулятор", "#calculator"], ["Примеры авто", "#cars"],
          ["Как мы работаем", "#how"], ["Контакты", "#contacts"],
        ]} />

        <FooterCol title="Страны" items={[
          ["Авто из Кореи", "#korea"], ["Авто из Китая", "#china"], ["Авто из США", "#usa"],
        ]} />

        <div>
          <div className="font-semibold mb-4">Контакты</div>
          <ul className="space-y-2 text-sm text-on-dark/65">
            <li>+7 700 000 00 00</li>
            <li>info@pkmotors.com</li>
            <li>Telegram: @pkmotors</li>
            <li>Алматы, ул. Назарбаева 100</li>
          </ul>
        </div>
      </div>

      <div className="mt-12 pt-6 border-t border-white/10 flex flex-wrap items-center justify-between gap-4 text-xs text-on-dark/45">
        <div>© {new Date().getFullYear()} PK Motors. Все права защищены.</div>
        <div className="flex gap-5">
          <a href="#" className="hover:text-accent">Политика конфиденциальности</a>
          <a href="#" className="hover:text-accent">Условия работы</a>
          <a href="#" className="hover:text-accent">Пользовательское соглашение</a>
        </div>
      </div>
    </div>
  </footer>
);

const FooterCol = ({ title, items }: { title: string; items: [string, string][] }) => (
  <div>
    <div className="font-semibold mb-4">{title}</div>
    <ul className="space-y-2 text-sm text-on-dark/65">
      {items.map(([l, h]) => (
        <li key={l}><a href={h} className="hover:text-accent transition-colors">{l}</a></li>
      ))}
    </ul>
  </div>
);