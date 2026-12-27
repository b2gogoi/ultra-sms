import { requireNativeModule } from "expo-modules-core";

export type SmsMessage = {
  id: string;
  threadId: string;
  address: string;
  body: string;
  date: number;
  type: number;
  read: boolean;
};

type UltraSmsNative = {
  isDefaultSmsApp(): Promise<boolean>;
  requestDefaultSmsApp(): void;
  getMessages(limit: number): Promise<SmsMessage[]>;
  sendSms(address: string, body: string): Promise<{ queued: boolean; recipient: string }>;
};

export default requireNativeModule<UltraSmsNative>("UltraSms");
