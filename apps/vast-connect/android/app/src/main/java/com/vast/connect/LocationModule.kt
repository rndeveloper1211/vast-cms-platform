package com.vast.connect

import android.Manifest
import android.app.Activity
import android.content.pm.PackageManager
import android.content.Intent
import android.location.Address
import android.location.Geocoder
import android.location.Location
import android.os.Build
import android.os.Handler
import android.os.Looper
import androidx.core.app.ActivityCompat
import androidx.core.content.ContextCompat
import com.facebook.react.bridge.Arguments
import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod
import com.facebook.react.bridge.ActivityEventListener
import com.facebook.react.bridge.WritableMap
import com.facebook.react.modules.core.PermissionAwareActivity
import com.facebook.react.modules.core.PermissionListener
import com.google.android.gms.location.CurrentLocationRequest
import com.google.android.gms.location.FusedLocationProviderClient
import com.google.android.gms.location.LocationRequest
import com.google.android.gms.location.LocationServices
import com.google.android.gms.location.LocationSettingsRequest
import com.google.android.gms.location.Priority
import com.google.android.gms.common.api.ResolvableApiException
import java.util.Locale
import java.util.concurrent.ExecutorService
import java.util.concurrent.Executors
import java.util.concurrent.atomic.AtomicBoolean

class LocationModule(private val context: ReactApplicationContext) :
  ReactContextBaseJavaModule(context), ActivityEventListener, PermissionListener {

  companion object {
    const val NAME = "VastLocation"
    private const val PERMISSION_REQUEST = 7301
    private const val SETTINGS_REQUEST = 7302
    private const val TIMEOUT_MS = 15_000L
  }

  private val fused: FusedLocationProviderClient = LocationServices.getFusedLocationProviderClient(context)
  private val main = Handler(Looper.getMainLooper())
  private val worker: ExecutorService = Executors.newSingleThreadExecutor()
  private var pending: Request? = null

  init { context.addActivityEventListener(this) }

  override fun getName() = NAME

  @ReactMethod
  fun getCurrentLocation(promise: Promise) {
    val activity = context.currentActivity as? Activity
    if (activity == null) { reject(promise, "NO_ACTIVITY", "An active Android activity is required."); return }
    synchronized(this) {
      if (pending != null) { reject(promise, "LOCATION_ERROR", "A location request is already running."); return }
      pending = Request(promise)
    }
    if (!hasFinePermission()) {
      val permissionActivity = activity as? PermissionAwareActivity
      if (permissionActivity == null) { finishReject("NO_ACTIVITY", "An activity that can request permissions is required."); return }
      permissionActivity.requestPermissions(arrayOf(Manifest.permission.ACCESS_FINE_LOCATION, Manifest.permission.ACCESS_COARSE_LOCATION), PERMISSION_REQUEST, this)
      return
    }
    checkSettings(activity)
  }

  private fun hasFinePermission() = ContextCompat.checkSelfPermission(context, Manifest.permission.ACCESS_FINE_LOCATION) == PackageManager.PERMISSION_GRANTED

  private fun checkSettings(activity: Activity) {
    val request = LocationRequest.Builder(Priority.PRIORITY_HIGH_ACCURACY, 1000L).setWaitForAccurateLocation(true).build()
    val settings = LocationSettingsRequest.Builder().addLocationRequest(request).setAlwaysShow(true).build()
    LocationServices.getSettingsClient(activity).checkLocationSettings(settings)
      .addOnSuccessListener { fetchLocation() }
      .addOnFailureListener { error ->
        if (error is ResolvableApiException) {
          try { error.startResolutionForResult(activity, SETTINGS_REQUEST) }
          catch (_: Exception) { finishReject("GPS_OFF", "Location services are turned off.") }
        } else finishReject("GPS_OFF", "Location services are turned off.")
      }
  }

  private fun fetchLocation() {
    val request = pending ?: return
    val timer = Runnable { finishReject("TIMEOUT", "Location request timed out.") }
    request.timeout = timer
    main.postDelayed(timer, TIMEOUT_MS)
    try {
      val current = CurrentLocationRequest.Builder().setPriority(Priority.PRIORITY_HIGH_ACCURACY).setMaxUpdateAgeMillis(5_000L).build()
      fused.getCurrentLocation(current, null)
        .addOnSuccessListener { location -> if (location != null) finishLocation(location) else fallbackLocation() }
        .addOnFailureListener { fallbackLocation() }
    } catch (_: SecurityException) { finishReject("NO_PERMISSION", "Fine location permission is required.") }
  }

  @Suppress("MissingPermission")
  private fun fallbackLocation() {
    fused.lastLocation
      .addOnSuccessListener { location -> if (location != null) finishLocation(location) else finishReject("NO_LOCATION", "No location is available.") }
      .addOnFailureListener { finishReject("LOCATION_ERROR", "Could not read the device location.") }
  }

  private fun finishLocation(location: Location) {
    val request = takeRequest() ?: return
    worker.execute {
      val result = Arguments.createMap()
      result.putDouble("latitude", location.latitude)
      result.putDouble("longitude", location.longitude)
      result.putDouble("accuracy", location.accuracy.toDouble())
      if (location.hasAltitude()) result.putDouble("altitude", location.altitude) else result.putNull("altitude")
      if (location.hasSpeed()) result.putDouble("speed", location.speed.toDouble()) else result.putNull("speed")
      result.putDouble("timestamp", location.time.toDouble())
      result.putBoolean("isMock", if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) location.isMock else location.isFromMockProvider)
      try { addAddress(result, location) { main.post { request.promise.resolve(result) } } }
      catch (error: Exception) { result.putString("geocodeError", error.message ?: "Reverse geocoding failed."); main.post { request.promise.resolve(result) } }
    }
  }

  @Suppress("DEPRECATION")
  private fun addAddress(result: WritableMap, location: Location, done: () -> Unit) {
    val geocoder = Geocoder(context, Locale.getDefault())
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
      geocoder.getFromLocation(location.latitude, location.longitude, 1, object : Geocoder.GeocodeListener {
        override fun onGeocode(addresses: MutableList<Address>) { putAddress(result, addresses.firstOrNull()); done() }
        override fun onError(errorMessage: String?) { result.putString("geocodeError", errorMessage ?: "Reverse geocoding failed."); done() }
      })
    } else {
      putAddress(result, geocoder.getFromLocation(location.latitude, location.longitude, 1)?.firstOrNull())
      done()
    }
  }

  private fun putAddress(result: WritableMap, address: Address?) {
    if (address == null) { result.putString("geocodeError", "No address found."); return }
    result.putString("fullAddress", address.getAddressLine(0))
    result.putString("houseNo", address.subThoroughfare)
    result.putString("street", address.thoroughfare)
    result.putString("area", address.subLocality)
    result.putString("city", address.locality)
    result.putString("district", address.subAdminArea)
    result.putString("state", address.adminArea)
    result.putString("pincode", address.postalCode)
    result.putString("country", address.countryName)
    result.putString("countryCode", address.countryCode)
  }

  override fun onRequestPermissionsResult(requestCode: Int, permissions: Array<String>, grantResults: IntArray): Boolean {
    if (requestCode != PERMISSION_REQUEST || pending == null) return false
    val activity = context.currentActivity as? Activity
    if (activity == null) finishReject("NO_ACTIVITY", "An active Android activity is required.")
    else if (hasFinePermission()) checkSettings(activity)
    else if (!activity.shouldShowRequestPermissionRationale(Manifest.permission.ACCESS_FINE_LOCATION)) finishReject("BLOCKED", "Location permission is blocked. Enable it in app settings.")
    else finishReject("NO_PERMISSION", "Fine location permission is required.")
    return true
  }

  override fun onActivityResult(activity: Activity, requestCode: Int, resultCode: Int, data: android.content.Intent?) {
    if (requestCode != SETTINGS_REQUEST || pending == null) return
    if (resultCode == Activity.RESULT_OK) fetchLocation() else finishReject("GPS_DENIED", "Location services were not enabled.")
  }

  override fun onNewIntent(intent: Intent) = Unit

  private fun takeRequest(): Request? = synchronized(this) { pending?.also { pending = null; it.timeout?.let(main::removeCallbacks) } }

  private fun finishReject(code: String, message: String) { takeRequest()?.let { reject(it.promise, code, message) } }

  private fun reject(promise: Promise, code: String, message: String) = promise.reject(code, message)

  override fun invalidate() { context.removeActivityEventListener(this); worker.shutdownNow(); super.invalidate() }

  private class Request(val promise: Promise) { var timeout: Runnable? = null }
}
