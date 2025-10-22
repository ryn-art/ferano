import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useLanguage, type SupportedLanguage } from "@/contexts/LanguageContext";
import { getLanguageName } from "@/lib/languageUtils";
import { Globe } from "lucide-react";

export function LanguageSelector() {
  const { language, setLanguage, t } = useLanguage();

  const languages: SupportedLanguage[] = ['en', 'af', 'zu', 'xh'];

  return (
    <div className="flex items-center space-x-2">
      <Globe className="h-4 w-4 text-muted-foreground" />
      <Select value={language} onValueChange={(value: SupportedLanguage) => setLanguage(value)}>
        <SelectTrigger className="w-[130px]" data-testid="language-selector">
          <SelectValue placeholder={t('nav.selectLanguage')} />
        </SelectTrigger>
        <SelectContent>
          {languages.map((lang) => (
            <SelectItem key={lang} value={lang} data-testid={`language-option-${lang}`}>
              {getLanguageName(lang)}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}