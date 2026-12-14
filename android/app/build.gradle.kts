import java.util.Properties
import org.gradle.api.GradleException

plugins {
    alias(libs.plugins.android.application)
    alias(libs.plugins.kotlin.android)
    alias(libs.plugins.kotlin.compose)
}

val skipNativeBuild = providers.gradleProperty("hoshinoSkipNative").orNull?.toBoolean() == true
val overrideVersionName = providers.gradleProperty("hoshinoVersionName").orNull?.takeIf { it.isNotBlank() }
val overrideVersionCode = providers.gradleProperty("hoshinoVersionCode").orNull?.toIntOrNull()
val requireReleaseSigning = providers.gradleProperty("hoshinoRequireReleaseSigning").orNull?.toBoolean() == true

val releasePropsFile = File(System.getProperty("user.home"), ".android/hoshino-release.properties")
val localReleaseProps = Properties().apply {
    if (releasePropsFile.isFile) {
        releasePropsFile.inputStream().use { load(it) }
    }
}
val releaseStorePath = System.getenv("HOSHINO_KEYSTORE_PATH")
    ?: providers.gradleProperty("hoshinoKeystorePath").orNull
    ?: localReleaseProps.getProperty("storeFile")
val releaseStorePassword = System.getenv("HOSHINO_KEYSTORE_PASSWORD")
    ?: providers.gradleProperty("hoshinoKeystorePassword").orNull
    ?: localReleaseProps.getProperty("storePassword")
val releaseKeyAlias = System.getenv("HOSHINO_KEY_ALIAS")
    ?: providers.gradleProperty("hoshinoKeyAlias").orNull
    ?: localReleaseProps.getProperty("keyAlias")
val releaseKeyPassword = System.getenv("HOSHINO_KEY_PASSWORD")
    ?: providers.gradleProperty("hoshinoKeyPassword").orNull
    ?: localReleaseProps.getProperty("keyPassword")
val hasReleaseSigning = !releaseStorePath.isNullOrBlank() &&
    file(releaseStorePath).isFile &&
    !releaseStorePassword.isNullOrBlank() &&
    !releaseKeyAlias.isNullOrBlank() &&
    !releaseKeyPassword.isNullOrBlank()

android {
    namespace = "com.xnsivy.hoshino"
    compileSdk = 35

    defaultConfig {
        applicationId = "com.xnsivy.hoshino"
        minSdk = 26
        targetSdk = 35
        versionCode = overrideVersionCode ?: 1
        versionName = overrideVersionName ?: "2.5.0"

        testInstrumentationRunner = "androidx.test.runner.AndroidJUnitRunner"

        if (!skipNativeBuild) {
            ndk {
                abiFilters += listOf("arm64-v8a", "x86_64")
            }

            externalNativeBuild {
                cmake {
                    cppFlags += listOf("-std=c++17", "-O2")
                    arguments += listOf("-DANDROID_STL=c++_shared")
                }
            }
        }
    }

    if (!skipNativeBuild) {
        externalNativeBuild {
            cmake {
                path = file("src/main/cpp/CMakeLists.txt")
            }
        }
    }

    signingConfigs {
        if (hasReleaseSigning) {
            create("hoshinoRelease") {
                storeFile = file(releaseStorePath!!)
                storePassword = releaseStorePassword
                keyAlias = releaseKeyAlias
                keyPassword = releaseKeyPassword
                enableV2Signing = true
                enableV3Signing = true
            }
        }
    }

    buildTypes {
        release {
            isMinifyEnabled = false
            proguardFiles(
                getDefaultProguardFile("proguard-android-optimize.txt"),
                "proguard-rules.pro"
            )
            if (hasReleaseSigning) {
                signingConfig = signingConfigs.getByName("hoshinoRelease")
            } else if (requireReleaseSigning) {
                throw GradleException(
                    "Release signing requested (-PhoshinoRequireReleaseSigning=true) but keystore credentials are missing."
                )
            }
        }
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }

    kotlinOptions {
        jvmTarget = "17"
    }

    buildFeatures {
        compose = true
        buildConfig = true
    }

    packaging {
        jniLibs {
            useLegacyPackaging = true
        }
        resources {
            excludes += "/META-INF/{AL2.0,LGPL2.1}"
        }
    }
}

dependencies {
    implementation(libs.androidx.core.ktx)
    implementation(libs.androidx.activity.compose)
    implementation(libs.androidx.lifecycle.runtime.ktx)
    implementation(libs.androidx.lifecycle.runtime.compose)
    implementation(libs.kotlinx.coroutines.android)

    implementation(platform(libs.androidx.compose.bom))
    implementation(libs.androidx.compose.ui)
    implementation(libs.androidx.compose.ui.graphics)
    implementation(libs.androidx.compose.ui.tooling.preview)
    implementation(libs.androidx.compose.material3)
    implementation(libs.androidx.compose.material.icons.extended)

    debugImplementation(libs.androidx.compose.ui.tooling)

    testImplementation(libs.junit)
    testImplementation(libs.org.json)
}
