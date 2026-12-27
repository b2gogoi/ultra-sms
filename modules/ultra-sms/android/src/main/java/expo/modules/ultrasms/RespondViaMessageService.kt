package expo.modules.ultrasms

import android.app.Service
import android.content.Intent
import android.os.IBinder

/**
 * Android default-SMS-role response service endpoint.
 * A full external respond-via-message flow will be wired in the compose milestone.
 */
class RespondViaMessageService : Service() {
  override fun onBind(intent: Intent?): IBinder? = null
}
