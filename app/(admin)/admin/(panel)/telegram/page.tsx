import { telegramChat, telegramTokenSet } from '@/lib/telegram';
import TelegramSetup from '@/components/admin/TelegramSetup';

export default async function TelegramPage() {
  const chat = await telegramChat();
  return <TelegramSetup tokenSet={telegramTokenSet()} chatName={chat ? chat.name || chat.id : null} fromEnv={Boolean(process.env.TELEGRAM_CHAT_ID)} />;
}
