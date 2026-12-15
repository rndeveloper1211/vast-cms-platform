package com.vast.connect

import android.app.Application
import com.vast.shared.DeviceInfoPackage
import com.vast.shared.LocationPackage
import com.facebook.react.PackageList
import com.facebook.react.ReactApplication
import com.facebook.react.ReactHost
import com.facebook.react.ReactNativeApplicationEntryPoint.loadReactNative
import com.facebook.react.defaults.DefaultReactHost.getDefaultReactHost
import com.hotupdater.HotUpdater

class MainApplication : Application(), ReactApplication {

  override val reactHost: ReactHost by lazy {
    getDefaultReactHost(
      context = applicationContext,
      packageList =
        PackageList(this).packages.apply {
          // Packages that cannot be autolinked yet can be added manually here, for example:
          add(LocationPackage())
          add(DeviceInfoPackage())
        },
      jsBundleFilePath =
        if (!BuildConfig.DEBUG && BuildConfig.OTA_ENABLED) {
          HotUpdater.getJSBundleFile(applicationContext)
        } else {
          null
        },
    )
  }

  override fun onCreate() {
    super.onCreate()
    loadReactNative(this)
  }
}
