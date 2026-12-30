# 禾集安卓版（WebView 壳）

原生壳加载随包前端资源（`assets/www`），后端仍为本项目的 Rust 服务。

## 结构

- `heji-android/` — Gradle 工程（`cool.cscurriculumdesign.heji`，minSdk 26 / targetSdk 35）
- `.sdk/` — 本地 Android SDK（platform 35、build-tools 35、platform-tools），约 355 MB，**不入库**
- `.gradle-home/` — Gradle 缓存与 wrapper 分发，**不入库**

所有下载（SDK、Gradle 发行包、依赖缓存）均位于本文件夹内，不写入用户主目录。

## 构建

```bash
# 1) 安卓专用前端构建（相对路径 base）
HEJI_BASE=./ npm --prefix web run build

# 2) 打包 APK（缓存留在项目内）
cd android-app/heji-android
GRADLE_USER_HOME="$PWD/../.gradle-home" ./gradlew :app:assembleDebug --console=plain
# 产物：app/build/outputs/apk/debug/app-debug.apk（约 43 MB，含 40 MB 静态资源）
```

构建时 `syncWebDist` 会把 `web/dist` 同步到 `app/src/main/assets/www`
（符号链接在 APK 中为真实文件）。网页版构建请勿设置 `HEJI_BASE`，保持默认 `/`。

## 后端地址

- 默认 `http://10.0.2.2:8686`（模拟器回连宿主机约定）。
- 真机调试：改电脑局域网 IP，如 `http://192.168.1.10:8765`，并确保手机与电脑同网、后端监听对应端口。
- Debug 版本仅接受模拟器默认地址、下面原文档示例地址，或构建时指定的一个可信局域网地址；Release 始终忽略 Intent extra。
- 覆盖方式（Intent extra，Debug）：

```bash
adb shell am start -n cool.cscurriculumdesign.heji/.MainActivity --es apiBase http://192.168.1.10:8765
```

其他真机局域网地址（以你的实际私网 IPv4 和端口为准），在原隔离构建命令追加
`-PhejiDebugApiBase=http://192.168.1.20:8765`；再用同一准确地址执行上面的 adb
Intent。仅数字私网地址、HTTP(S)、显式端口及可选末尾斜线，不支持任意公网/域名/路径。
无效覆盖回到模拟器默认地址，不自动选择其他服务器。已有 README 示例不需重新配置。
这些 HTTP 地址仅面向本地开发演示；Release 目前保留旧模拟器默认地址，不是线上安全配置，
正式发布前需要部署可信 HTTPS 后端并移除 cleartext 例外，不能仅凭此修复认为传输已加密。

## 请求转发实现

- `POST /api/*`：WebView 拦截器不提供请求体，改由前端 `api.js` 检测
  `window.HejiNative` 后经 `addJavascriptInterface` 原生桥发请求，
  原生用 `HttpURLConnection` 执行并把 `{status, contentType, bodyBase64}` 回调页面构造 `Response` 语义。
  浏览器端无此对象，自动走标准 `fetch`，行为不变。
- `GET /photo/*`、`/health`：无请求体，在 `shouldInterceptRequest` 中同步转发。
- `/lucide.min.js`：同步脚本，从 `assets/www/lucide.min.js` 返回。

## 已验证

- `aapt dump badging`：`package=cool.cscurriculumdesign.heji`、`sdkVersion=26`、`targetSdkVersion=35`、权限含 `INTERNET`。
- APK 内含 `assets/www/index.html` 与 `lucide.min.js`。
- 当前无连接的真机/模拟器，未做设备端冒烟；连上设备后用
  `adb install -r app-debug.apk` 即可验证，后端起在对应端口。

## 三段原音代码动画接入后的隔离构建（推荐）
维护原 Web 构建与旧 APK 时，在禾集工程根目录执行：

```bash
WEB_OUT="$PWD/android-app/heji-android/build/heji-web"
APK_OUT="$PWD/android-app/heji-android/build/heji-apk"
HEJI_BASE=./ npm --prefix web run build -- --outDir "$WEB_OUT" --emptyOutDir
cd android-app/heji-android
GRADLE_USER_HOME="$PWD/../.gradle-home" ./gradlew :app:assembleDebug --offline --no-daemon --max-workers=1 --no-parallel --no-configuration-cache "-PhejiWebDist=$WEB_OUT" "-PhejiBuildDir=$APK_OUT" --console=plain
# 产物：$APK_OUT/outputs/apk/debug/app-debug.apk
```

新的同步任务把资产放在指定构建目录中的 `generated/heji-assets/www`，不覆盖旧
`src/main/assets/www`。代码动画保留本地原音；原 MV 的 MP4 仍保留在源目录但不进入运行包。
现有模拟器默认后端地址不适用于真实手机；需另行配置可达后端地址。当前未进行真机验收。
