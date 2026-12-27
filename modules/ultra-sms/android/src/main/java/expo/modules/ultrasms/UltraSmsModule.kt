package expo.modules.ultrasms

import android.Manifest
import android.app.Activity
import android.app.role.RoleManager
import android.content.ContentValues
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.net.Uri
import android.os.Build
import android.provider.Telephony
import android.telephony.SmsManager
import android.util.Log
import androidx.core.content.ContextCompat
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

class UltraSmsModule : Module() {
  override fun definition() = ModuleDefinition {
    Name("UltraSms")

    AsyncFunction("isDefaultSmsApp") {
      val context = appContext.reactContext ?: return@AsyncFunction false
      isDefaultSmsApp(context)
    }

    Function("requestDefaultSmsApp") {
      val context = appContext.reactContext ?: throw IllegalStateException("Android context unavailable")
      if (Build.VERSION.SDK_INT < Build.VERSION_CODES.Q) {
        @Suppress("DEPRECATION")
        val intent = Intent(Telephony.Sms.Intents.ACTION_CHANGE_DEFAULT)
          .putExtra(Telephony.Sms.Intents.EXTRA_PACKAGE_NAME, context.packageName)
        intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
        context.startActivity(intent)
      } else {
        val roleManager = context.getSystemService(RoleManager::class.java)
          ?: throw IllegalStateException("Role manager unavailable")
        if (!roleManager.isRoleAvailable(RoleManager.ROLE_SMS)) {
          throw IllegalStateException("SMS role is not available on this device")
        }
        val intent = roleManager.createRequestRoleIntent(RoleManager.ROLE_SMS)
        val activity = appContext.currentActivity
        if (activity != null) {
          activity.startActivityForResult(intent, 7412)
        } else {
          intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
          context.startActivity(intent)
        }
      }
    }

    AsyncFunction("getMessages") { limit: Int ->
      val context = appContext.reactContext ?: throw IllegalStateException("Android context unavailable")
      requireSmsPermission(context, Manifest.permission.READ_SMS)
      if (!isDefaultSmsApp(context)) {
        throw IllegalStateException("Set Ultra SMS as the default SMS app before reading the full SMS database")
      }

      val safeLimit = limit.coerceIn(1, 500)
      val projection = arrayOf(
        Telephony.Sms._ID,
        Telephony.Sms.THREAD_ID,
        Telephony.Sms.ADDRESS,
        Telephony.Sms.BODY,
        Telephony.Sms.DATE,
        Telephony.Sms.TYPE,
        Telephony.Sms.READ
      )
      val messages = mutableListOf<Map<String, Any?>>()
      context.contentResolver.query(
        Telephony.Sms.CONTENT_URI,
        projection,
        null,
        null,
        "${Telephony.Sms.DATE} DESC LIMIT $safeLimit"
      )?.use { cursor ->
        val idCol = cursor.getColumnIndexOrThrow(Telephony.Sms._ID)
        val threadCol = cursor.getColumnIndexOrThrow(Telephony.Sms.THREAD_ID)
        val addressCol = cursor.getColumnIndexOrThrow(Telephony.Sms.ADDRESS)
        val bodyCol = cursor.getColumnIndexOrThrow(Telephony.Sms.BODY)
        val dateCol = cursor.getColumnIndexOrThrow(Telephony.Sms.DATE)
        val typeCol = cursor.getColumnIndexOrThrow(Telephony.Sms.TYPE)
        val readCol = cursor.getColumnIndexOrThrow(Telephony.Sms.READ)
        while (cursor.moveToNext()) {
          messages.add(mapOf(
            "id" to cursor.getLong(idCol).toString(),
            "threadId" to cursor.getLong(threadCol).toString(),
            "address" to (if (cursor.isNull(addressCol)) "" else cursor.getString(addressCol)),
            "body" to (if (cursor.isNull(bodyCol)) "" else cursor.getString(bodyCol)),
            "date" to cursor.getLong(dateCol),
            "type" to cursor.getInt(typeCol),
            "read" to (cursor.getInt(readCol) == 1)
          ))
        }
      }
      messages
    }

    AsyncFunction("sendSms") { address: String, body: String ->
      val context = appContext.reactContext ?: throw IllegalStateException("Android context unavailable")
      requireSmsPermission(context, Manifest.permission.SEND_SMS)
      require(address.isNotBlank()) { "Recipient phone number is required" }
      require(body.isNotBlank()) { "Message body is required" }
      if (!isDefaultSmsApp(context)) {
        throw IllegalStateException("Set Ultra SMS as the default SMS app before sending messages")
      }

      val smsManager = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
        context.getSystemService(SmsManager::class.java)
      } else {
        @Suppress("DEPRECATION")
        SmsManager.getDefault()
      } ?: throw IllegalStateException("SMS service unavailable")

      val parts = smsManager.divideMessage(body)
      if (parts.size > 1) {
        smsManager.sendMultipartTextMessage(address, null, parts, null, null)
      } else {
        smsManager.sendTextMessage(address, null, body, null, null)
      }

      val values = ContentValues().apply {
        put(Telephony.Sms.ADDRESS, address)
        put(Telephony.Sms.BODY, body)
        put(Telephony.Sms.DATE, System.currentTimeMillis())
        put(Telephony.Sms.READ, 1)
        put(Telephony.Sms.TYPE, Telephony.Sms.MESSAGE_TYPE_SENT)
      }
      context.contentResolver.insert(Telephony.Sms.Sent.CONTENT_URI, values)
      mapOf("queued" to true, "recipient" to address)
    }
  }

  private fun isDefaultSmsApp(context: Context): Boolean =
    Telephony.Sms.getDefaultSmsPackage(context) == context.packageName

  private fun requireSmsPermission(context: Context, permission: String) {
    if (ContextCompat.checkSelfPermission(context, permission) != PackageManager.PERMISSION_GRANTED) {
      throw SecurityException("Missing permission: $permission")
    }
  }
}
