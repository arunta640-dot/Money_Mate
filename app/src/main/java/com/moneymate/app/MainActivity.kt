package com.moneymate.app

import android.annotation.TargetApi
import android.app.Activity
import android.app.KeyguardManager
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.content.res.Configuration
import android.graphics.Color
import android.hardware.biometrics.BiometricManager
import android.hardware.biometrics.BiometricPrompt
import android.net.Uri
import android.os.Build
import android.os.Bundle
import android.os.CancellationSignal
import android.view.View
import android.view.WindowInsets
import android.view.WindowManager
import android.webkit.JavascriptInterface
import android.webkit.ValueCallback
import android.webkit.WebChromeClient
import android.webkit.WebResourceRequest
import android.webkit.WebView
import android.webkit.WebViewClient
import android.widget.FrameLayout
import org.json.JSONObject
import java.io.File

@Suppress("DEPRECATION")
class MainActivity : Activity() {
    private lateinit var webView: WebView
    private lateinit var root: FrameLayout
    private var pendingName: String? = null
    private var fileCallback: ValueCallback<Array<Uri>>? = null

    // Fingerprint: work that arrives while the app is not in front waits for onResume.
    private var inFront = false
    private var whenInFront: (() -> Unit)? = null
    private var fingerCancel: CancellationSignal? = null

    private val darkBg = Color.rgb(10, 20, 22)
    private val lightBg = Color.rgb(241, 245, 244)

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        pendingName = savedInstanceState?.getString(KEY_PENDING)
        root = FrameLayout(this)
        webView = WebView(this)
        root.addView(webView, FrameLayout.LayoutParams(FrameLayout.LayoutParams.MATCH_PARENT, FrameLayout.LayoutParams.MATCH_PARENT))
        applyBars(phoneIsDark())

        with(webView.settings) {
            javaScriptEnabled = true
            domStorageEnabled = true
            allowFileAccess = true          // keep file:// origin so existing MoneyMate data stays readable
            allowContentAccess = false
        }
        // Everything the app needs ships inside the APK. Never navigate anywhere else.
        webView.webViewClient = object : WebViewClient() {
            override fun shouldOverrideUrlLoading(view: WebView?, request: WebResourceRequest?): Boolean =
                request?.url?.scheme != "file"
        }
        webView.webChromeClient = object : WebChromeClient() {
            // Lets the "Restore" button open the system file picker.
            override fun onShowFileChooser(
                view: WebView?,
                callback: ValueCallback<Array<Uri>>?,
                params: WebChromeClient.FileChooserParams?
            ): Boolean {
                if (callback == null) return false
                fileCallback?.onReceiveValue(null)
                fileCallback = callback
                val intent = Intent(Intent.ACTION_GET_CONTENT).apply {
                    addCategory(Intent.CATEGORY_OPENABLE)
                    type = "*/*"
                }
                return try {
                    startActivityForResult(Intent.createChooser(intent, "Choose a MoneyMate backup"), REQ_PICK)
                    true
                } catch (e: Exception) {
                    fileCallback = null
                    false
                }
            }
        }
        webView.addJavascriptInterface(Bridge(), "AndroidBridge")

        // Keep content clear of the status bar, navigation bar and keyboard (Android 15 draws edge-to-edge).
        // The padding goes on a frame around the page, because a WebView ignores padding set on itself.
        root.setOnApplyWindowInsetsListener { v, insets ->
            if (Build.VERSION.SDK_INT >= 30) {
                val b = insets.getInsets(WindowInsets.Type.systemBars() or WindowInsets.Type.displayCutout() or WindowInsets.Type.ime())
                v.setPadding(b.left, b.top, b.right, b.bottom)
                WindowInsets.CONSUMED
            } else {
                v.setPadding(insets.systemWindowInsetLeft, insets.systemWindowInsetTop, insets.systemWindowInsetRight, insets.systemWindowInsetBottom)
                insets.consumeSystemWindowInsets()
            }
        }
        setContentView(root)
        webView.loadUrl("file:///android_asset/index.html")
    }

    private fun phoneIsDark(): Boolean =
        (resources.configuration.uiMode and Configuration.UI_MODE_NIGHT_MASK) == Configuration.UI_MODE_NIGHT_YES

    private fun applyBars(dark: Boolean) {
        val bg = if (dark) darkBg else lightBg
        window.decorView.setBackgroundColor(bg)
        window.statusBarColor = bg
        window.navigationBarColor = bg
        if (Build.VERSION.SDK_INT >= 23) {
            var flags = window.decorView.systemUiVisibility
            flags = if (dark) flags and View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR.inv() else flags or View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR
            if (Build.VERSION.SDK_INT >= 26) {
                flags = if (dark) flags and View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR.inv() else flags or View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR
            }
            window.decorView.systemUiVisibility = flags
        }
        root.setBackgroundColor(bg)
        webView.setBackgroundColor(bg)
    }

    /** Methods the web app can call. Only local, bundled pages are ever loaded, so this surface is not reachable from the web. */
    inner class Bridge {
        @JavascriptInterface
        fun saveFile(name: String, mime: String, content: String) {
            runOnUiThread {
                // Kept in a private file, so the backup survives if Android closes the app behind the file picker.
                val ok = try { pendingFile().writeText(content, Charsets.UTF_8); true } catch (e: Exception) { false }
                if (!ok) { report(name, false); return@runOnUiThread }
                pendingName = name
                val intent = Intent(Intent.ACTION_CREATE_DOCUMENT).apply {
                    addCategory(Intent.CATEGORY_OPENABLE)
                    type = mime
                    putExtra(Intent.EXTRA_TITLE, name)
                }
                try {
                    startActivityForResult(intent, REQ_SAVE)
                } catch (e: Exception) {
                    finishSave(null)
                }
            }
        }

        /** "finger", "code" (screen lock only), "none" (the phone has no lock) or "no" (Android older than 9). */
        @JavascriptInterface
        fun fingerState(): String = try { readFingerState() } catch (e: Exception) { "no" }

        /** Android shows its own box. The page only hears yes or no through __mmFinger(id, ok, code). */
        @JavascriptInterface
        fun askFinger(title: String, id: Int) {
            runOnUiThread { inFrontDo { if (Build.VERSION.SDK_INT >= 28) showFinger(title, id) else tellFinger(id, false, -1) } }
        }

        @JavascriptInterface
        fun isDark(): Boolean = phoneIsDark()

        @JavascriptInterface
        fun setTheme(dark: Boolean) { runOnUiThread { applyBars(dark) } }

        @JavascriptInterface
        fun setSecure(on: Boolean) {
            runOnUiThread {
                if (on) window.setFlags(WindowManager.LayoutParams.FLAG_SECURE, WindowManager.LayoutParams.FLAG_SECURE)
                else window.clearFlags(WindowManager.LayoutParams.FLAG_SECURE)
            }
        }
    }

    override fun onActivityResult(requestCode: Int, resultCode: Int, data: Intent?) {
        super.onActivityResult(requestCode, resultCode, data)
        when (requestCode) {
            REQ_PICK -> {
                val result = if (resultCode == RESULT_OK) WebChromeClient.FileChooserParams.parseResult(resultCode, data) else null
                fileCallback?.onReceiveValue(result)
                fileCallback = null
            }
            REQ_SAVE -> finishSave(if (resultCode == RESULT_OK) data?.data else null)
        }
    }

    private fun pendingFile() = File(cacheDir, "pending-save")

    /** Writes the waiting file to the place the person chose, then tells the page whether it really worked. */
    private fun finishSave(uri: Uri?) {
        val name = pendingName ?: "file"
        val file = pendingFile()
        val ok = uri != null && file.exists() && try {
            val out = contentResolver.openOutputStream(uri)
            if (out == null) false else { out.use { o -> file.inputStream().use { it.copyTo(o) } }; true }
        } catch (e: Exception) {
            false
        }
        file.delete()
        pendingName = null
        report(name, ok)
    }

    private fun inFrontDo(work: () -> Unit) { if (inFront) work() else whenInFront = work }

    private fun readFingerState(): String {
        if (Build.VERSION.SDK_INT < 28) return "no"
        val phoneLock = (getSystemService(Context.KEYGUARD_SERVICE) as KeyguardManager).isDeviceSecure
        if (!phoneLock) return "none"
        val finger = when {
            Build.VERSION.SDK_INT >= 30 -> getSystemService(BiometricManager::class.java)
                .canAuthenticate(BiometricManager.Authenticators.BIOMETRIC_STRONG) == BiometricManager.BIOMETRIC_SUCCESS
            Build.VERSION.SDK_INT >= 29 -> getSystemService(BiometricManager::class.java).canAuthenticate() == BiometricManager.BIOMETRIC_SUCCESS
            else -> packageManager.hasSystemFeature(PackageManager.FEATURE_FINGERPRINT)
        }
        // Android 9 can't offer the phone's code in this box, so there it needs a finger reader.
        return if (finger) "finger" else if (Build.VERSION.SDK_INT >= 29) "code" else "no"
    }

    @TargetApi(28)
    private fun showFinger(title: String, id: Int) {
        try {
            fingerCancel?.cancel()
            val cancel = CancellationSignal()
            fingerCancel = cancel
            val box = BiometricPrompt.Builder(this).setTitle(title)
            if (Build.VERSION.SDK_INT >= 29) box.setConfirmationRequired(false)
            when {
                Build.VERSION.SDK_INT >= 30 -> box.setAllowedAuthenticators(
                    BiometricManager.Authenticators.BIOMETRIC_STRONG or BiometricManager.Authenticators.DEVICE_CREDENTIAL)
                Build.VERSION.SDK_INT >= 29 -> box.setDeviceCredentialAllowed(true)
                else -> box.setNegativeButton("Use PIN", mainExecutor) { _, _ -> tellFinger(id, false, 13) }
            }
            box.build().authenticate(cancel, mainExecutor, object : BiometricPrompt.AuthenticationCallback() {
                override fun onAuthenticationSucceeded(result: BiometricPrompt.AuthenticationResult?) = tellFinger(id, true, 0)
                override fun onAuthenticationError(errorCode: Int, errString: CharSequence?) = tellFinger(id, false, errorCode)
            })
        } catch (e: Exception) {
            tellFinger(id, false, -1)
        }
    }

    private fun tellFinger(id: Int, ok: Boolean, code: Int) = inFrontDo {
        webView.evaluateJavascript("window.__mmFinger && window.__mmFinger($id, $ok, $code)", null)
    }

    private fun report(name: String, ok: Boolean) {
        webView.evaluateJavascript("window.__mmSaved && window.__mmSaved(${JSONObject.quote(name)}, $ok)", null)
    }

    override fun onSaveInstanceState(outState: Bundle) {
        super.onSaveInstanceState(outState)
        outState.putString(KEY_PENDING, pendingName)
    }

    override fun onConfigurationChanged(newConfig: Configuration) {
        super.onConfigurationChanged(newConfig)
        webView.evaluateJavascript("window.__mmDark && window.__mmDark(${phoneIsDark()})", null)
    }

    // Pausing the WebView makes Android flush localStorage to disk when the app goes to the background.
    override fun onPause() { super.onPause(); inFront = false; webView.onPause() }
    override fun onResume() {
        super.onResume()
        webView.onResume()
        inFront = true
        whenInFront?.let { whenInFront = null; it() }
    }

    override fun onBackPressed() {
        // Let the web app close sheets / go back a screen first; exit only from the home screen.
        webView.evaluateJavascript("(window.__mmBack ? window.__mmBack() : false)") { handled ->
            if (handled != "true") finish()
        }
    }

    companion object {
        private const val REQ_PICK = 1001
        private const val REQ_SAVE = 1002
        private const val KEY_PENDING = "pendingName"
    }
}
