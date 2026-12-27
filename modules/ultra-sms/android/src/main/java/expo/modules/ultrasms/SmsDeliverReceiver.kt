package expo.modules.ultrasms

import android.content.BroadcastReceiver
import android.content.ContentValues
import android.content.Context
import android.content.Intent
import android.provider.Telephony
import android.util.Log

class SmsDeliverReceiver : BroadcastReceiver() {
  override fun onReceive(context: Context, intent: Intent) {
    if (intent.action != Telephony.Sms.Intents.SMS_DELIVER_ACTION) return
    val messages = Telephony.Sms.Intents.getMessagesFromIntent(intent)
    if (messages.isNullOrEmpty()) return

    val sender = messages.firstOrNull()?.originatingAddress ?: return
    val body = messages.joinToString(separator = "") { it.messageBody.orEmpty() }
    val timestamp = messages.firstOrNull()?.timestampMillis ?: System.currentTimeMillis()

    try {
      val values = ContentValues().apply {
        put(Telephony.Sms.ADDRESS, sender)
        put(Telephony.Sms.BODY, body)
        put(Telephony.Sms.DATE, timestamp)
        put(Telephony.Sms.READ, 0)
        put(Telephony.Sms.SEEN, 0)
        put(Telephony.Sms.TYPE, Telephony.Sms.MESSAGE_TYPE_INBOX)
      }
      context.contentResolver.insert(Telephony.Sms.Inbox.CONTENT_URI, values)
    } catch (error: Exception) {
      Log.e("UltraSms", "Unable to store incoming SMS", error)
    }
  }
}
