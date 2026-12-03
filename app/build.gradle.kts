plugins { id("com.android.application"); id("org.jetbrains.kotlin.android") }
android { namespace = "com.ultratech.local"; compileSdk = 35
 defaultConfig { applicationId = "com.ultratech.local"; minSdk = 24; targetSdk = 35; versionCode = 20; versionName = "20.0" }
 compileOptions { sourceCompatibility = JavaVersion.VERSION_17; targetCompatibility = JavaVersion.VERSION_17 }
 kotlinOptions { jvmTarget = "17" }
}
dependencies { implementation("androidx.webkit:webkit:1.12.1"); implementation("androidx.activity:activity-ktx:1.9.3") }
