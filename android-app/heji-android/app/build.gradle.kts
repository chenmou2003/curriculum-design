import java.io.File

plugins {
    alias(libs.plugins.android.application)
}

// 默认使用正常 web/dist；可传 -PhejiWebDist=<隔离构建目录>。
 // 资源只同步至 build 目录，不覆盖原 assets/www 或旧 APK。
providers.gradleProperty("hejiBuildDir").orNull?.let { layout.buildDirectory.set(file(it)) }
val distDir = file(providers.gradleProperty("hejiWebDist").orNull ?: "../../../web/dist")
val generatedAssets = layout.buildDirectory.dir("generated/heji-assets")
val syncWebDist = tasks.register<Sync>("syncWebDist") {
    from(distDir)
    into(generatedAssets.map { it.dir("www") })
    doFirst { require(File(distDir, "index.html").isFile) { "请先构建禾集前端：" + distDir } }
}

// Optional, explicit development origin; runtime also validates canonical private IPv4.
val debugApiOrigin = providers.gradleProperty("hejiDebugApiBase").orElse("").get()
require(debugApiOrigin.isEmpty() || Regex("https?://[0-9.]+:[0-9]{1,5}/?").matches(debugApiOrigin)) {
    "hejiDebugApiBase must be a private IPv4 HTTP(S) origin with explicit port"
}

android {
    buildFeatures { buildConfig = true }
    namespace = "cool.cscurriculumdesign.heji"
    compileSdk = 35
    sourceSets.getByName("main").assets.setSrcDirs(listOf(generatedAssets.get().asFile))

    defaultConfig {
        applicationId = "cool.cscurriculumdesign.heji"
        minSdk = 26
        targetSdk = 35
        versionCode = 1
        versionName = "1.0.0"
    }

    buildTypes {
        debug {
            buildConfigField("String", "HEJI_DEBUG_API_BASE", "\"$debugApiOrigin\"")
        }
        release {
            buildConfigField("String", "HEJI_DEBUG_API_BASE", "\"\"")
            isMinifyEnabled = false
            proguardFiles(
                getDefaultProguardFile("proguard-android-optimize.txt"),
                "proguard-rules.pro"
            )
        }
    }
    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }
    packaging {
        resources {
            excludes += "/META-INF/{AL2.0,LGPL2.1}"
        }
    }
}

tasks.matching { it.name.startsWith("merge") && it.name.contains("Assets") }
    .configureEach { dependsOn(syncWebDist) }

dependencies {
    implementation(libs.androidx.appcompat)
    testImplementation(libs.junit)
}
