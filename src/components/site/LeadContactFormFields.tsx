import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { PHONE_COUNTRIES, getPhoneCountry, getPhoneCountryFlagUrl } from "@/lib/phoneCountries";

const fieldClass = "rounded-xl transition-shadow duration-200 focus-visible:ring-2 focus-visible:ring-accent";

const PhoneCountryFlag = ({ flagCode, className }: { flagCode: string; className?: string }) => (
  <img
    src={getPhoneCountryFlagUrl(flagCode)}
    alt=""
    width={20}
    height={15}
    className={`h-4 w-5 shrink-0 rounded-[2px] object-cover shadow-sm ${className ?? ""}`}
    aria-hidden
  />
);

const PhoneCountryDial = ({ flagCode, dial }: { flagCode: string; dial: string }) => (
  <span className="flex items-center gap-1.5">
    <PhoneCountryFlag flagCode={flagCode} />
    <span>{dial}</span>
  </span>
);

type LeadContactFormFieldsProps = {
  idPrefix?: string;
  name: string;
  email: string;
  phoneCountryId: string;
  phoneLocal: string;
  messenger: string;
  onNameChange: (value: string) => void;
  onEmailChange: (value: string) => void;
  onPhoneCountryChange: (value: string) => void;
  onPhoneLocalChange: (value: string) => void;
  onMessengerChange: (value: string) => void;
};

export const LeadContactFormFields = ({
  idPrefix = "lead",
  name,
  email,
  phoneCountryId,
  phoneLocal,
  messenger,
  onNameChange,
  onEmailChange,
  onPhoneCountryChange,
  onPhoneLocalChange,
  onMessengerChange,
}: LeadContactFormFieldsProps) => {
  const phoneCountry = getPhoneCountry(phoneCountryId);

  return (
    <>
      <div className="space-y-2">
        <Label htmlFor={`${idPrefix}-name`}>Имя</Label>
        <Input
          id={`${idPrefix}-name`}
          name="name"
          autoComplete="name"
          required
          value={name}
          onChange={(event) => onNameChange(event.target.value)}
          placeholder="Как к вам обращаться"
          className={fieldClass}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor={`${idPrefix}-email`}>Email</Label>
        <Input
          id={`${idPrefix}-email`}
          name="email"
          type="email"
          autoComplete="email"
          required
          value={email}
          onChange={(event) => onEmailChange(event.target.value)}
          placeholder="you@example.com"
          className={fieldClass}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor={`${idPrefix}-phone`}>Телефон</Label>
        <div className="flex gap-2">
          <Select value={phoneCountryId} onValueChange={onPhoneCountryChange}>
            <SelectTrigger
              aria-label="Код страны"
              className={`h-11 w-[7.25rem] shrink-0 ${fieldClass}`}
            >
              <SelectValue placeholder="Код" />
            </SelectTrigger>
            <SelectContent>
              {PHONE_COUNTRIES.map((country) => (
                <SelectItem key={country.id} value={country.id}>
                  <PhoneCountryDial flagCode={country.flagCode} dial={country.dial} />
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Input
            id={`${idPrefix}-phone`}
            name="phone"
            type="tel"
            autoComplete="tel-national"
            required
            value={phoneLocal}
            onChange={(event) => onPhoneLocalChange(event.target.value)}
            placeholder={phoneCountry.placeholder}
            className={`min-w-0 flex-1 ${fieldClass}`}
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor={`${idPrefix}-messenger`}>Telegram / WhatsApp</Label>
        <Input
          id={`${idPrefix}-messenger`}
          name="messenger"
          autoComplete="off"
          value={messenger}
          onChange={(event) => onMessengerChange(event.target.value)}
          placeholder="@username или номер WhatsApp"
          className={fieldClass}
        />
      </div>
    </>
  );
};
