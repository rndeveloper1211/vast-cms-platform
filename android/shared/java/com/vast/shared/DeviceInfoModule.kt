package com.vast.shared

import android.os.Build
import android.provider.Settings
import com.facebook.react.bridge.Arguments
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod
import com.facebook.react.bridge.Promise

class DeviceInfoModule(private val context: ReactApplicationContext) : ReactContextBaseJavaModule(context) {
  override fun getName() = "VastDeviceInfo"

  @ReactMethod
  fun getDeviceInfo(promise: Promise) {
    try {
      val androidId = Settings.Secure.getString(context.contentResolver, Settings.Secure.ANDROID_ID)
      if (androidId.isNullOrBlank()) {
        promise.reject("DEVICE_ID_UNAVAILABLE", "Android device ID is unavailable.")
        return
      }
      val result = Arguments.createMap()
      result.putString("deviceId", androidId)
      result.putString("manufacturer", Build.MANUFACTURER)
      result.putString("model", Build.MODEL)
      result.putString("deviceName", "${Build.MANUFACTURER} ${Build.MODEL}".trim())
      promise.resolve(result)
    } catch (error: Exception) {
      promise.reject("DEVICE_INFO_ERROR", error.message, error)
    }
  }
}
