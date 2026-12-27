package expo.modules.ultrasms

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.util.Log

/**
 * Manifest endpoint required for SMS-role eligibility.
 * MMS PDU download, parsing and persistence are intentionally not implemented yet.
 */
class MmsDeliverReceiver : BroadcastReceiver() {
  override fun onReceive(context: Context, intent: Intent) {
    Log.w("UltraSms", "MMS received; MMS processing is not implemented in this milestone")
  }
}
