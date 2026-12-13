package app.kuroto.tv

import android.annotation.SuppressLint
import android.graphics.Color
import android.graphics.drawable.GradientDrawable
import android.net.Uri
import android.os.Bundle
import android.os.Handler
import android.os.Looper
import android.os.Message
import android.view.Gravity
import android.view.KeyEvent
import android.view.View
import android.view.ViewGroup
import android.view.WindowManager
import android.webkit.CookieManager
import android.webkit.WebChromeClient
import android.webkit.WebResourceError
import android.webkit.WebResourceRequest
import android.webkit.WebSettings
import android.webkit.WebView
import android.webkit.WebViewClient
import android.widget.Button
import android.widget.FrameLayout
import android.widget.LinearLayout
import android.widget.ProgressBar
import android.widget.TextView
import androidx.appcompat.app.AppCompatActivity
import androidx.core.view.WindowCompat
import androidx.core.view.WindowInsetsCompat
import androidx.core.view.WindowInsetsControllerCompat

class TvMainActivity : AppCompatActivity() {

    private lateinit var webView: WebView
    private lateinit var rootLayout: FrameLayout
    private lateinit var tvDock: LinearLayout
    private lateinit var loadingBar: ProgressBar
    private lateinit var offlineOverlay: LinearLayout
    private lateinit var mirrorBtn: Button
    private lateinit var fullscreenContainer: FrameLayout
    private var customView: View? = null
    private var customViewCallback: WebChromeClient.CustomViewCallback? = null

    private var usingCloudflareMirror = false
    private val primaryHost = "https://kuroto.vercel.app"
    private val cloudflareHost = "https://kuroto.mrcuriousmind3.workers.dev"

    private val dockHandler = Handler(Looper.getMainLooper())
    private val hideDockRunnable = Runnable { tvDock.visibility = View.GONE }

    private fun activeBaseUrl(): String = if (usingCloudflareMirror) cloudflareHost else primaryHost

    @SuppressLint("SetJavaScriptEnabled")
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)

        window.addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)
        WindowCompat.setDecorFitsSystemWindows(window, false)
        WindowInsetsControllerCompat(window, window.decorView).apply {
            hide(WindowInsetsCompat.Type.systemBars())
            systemBarsBehavior = WindowInsetsControllerCompat.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE
        }

        rootLayout = FrameLayout(this).apply {
            setBackgroundColor(Color.BLACK)
        }

        webView = WebView(this).apply {
            setBackgroundColor(Color.BLACK)
            isFocusable = true
            isFocusableInTouchMode = true
            settings.apply {
                javaScriptEnabled = true
                javaScriptCanOpenWindowsAutomatically = false
                setSupportMultipleWindows(true)
                domStorageEnabled = true
                databaseEnabled = true
                mediaPlaybackRequiresUserGesture = false
                allowFileAccess = false
                useWideViewPort = true
                loadWithOverviewMode = true
                mixedContentMode = WebSettings.MIXED_CONTENT_COMPATIBILITY_MODE
                userAgentString = "$userAgentString KurotoTV/1.0"
            }
        }

        CookieManager.getInstance().apply {
            setAcceptCookie(true)
            setAcceptThirdPartyCookies(webView, true)
        }

        loadingBar = ProgressBar(this, null, android.R.attr.progressBarStyleHorizontal).apply {
            isIndeterminate = true
            visibility = View.GONE
        }

        fullscreenContainer = FrameLayout(this).apply {
            setBackgroundColor(Color.BLACK)
            visibility = View.GONE
        }

        tvDock = buildTvDock()
        offlineOverlay = buildOfflineOverlay()

        rootLayout.addView(
            webView,
            FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT)
        )
        rootLayout.addView(
            loadingBar,
            FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, 8, Gravity.TOP)
        )
        rootLayout.addView(
            tvDock,
            FrameLayout.LayoutParams(ViewGroup.LayoutParams.WRAP_CONTENT, ViewGroup.LayoutParams.WRAP_CONTENT, Gravity.TOP or Gravity.CENTER_HORIZONTAL).apply {
                topMargin = 20
            }
        )
        rootLayout.addView(
            offlineOverlay,
            FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT)
        )
        rootLayout.addView(
            fullscreenContainer,
            FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT)
        )

        setContentView(rootLayout)

        webView.webViewClient = object : WebViewClient() {
            override fun shouldOverrideUrlLoading(view: WebView?, request: WebResourceRequest?): Boolean {
                val url = request?.url?.toString() ?: return true
                if (url == "about:blank" || url.startsWith("blob:") || url.startsWith("data:")) {
                    return false
                }
                val host = Uri.parse(url).host?.lowercase() ?: ""
                if (host.contains("kuroto.vercel.app") || host.contains("mrcuriousmind3.workers.dev") || host.contains("anilist.co")) {
                    return false
                }
                return true
            }

            override fun onPageStarted(view: WebView?, url: String?, favicon: android.graphics.Bitmap?) {
                loadingBar.visibility = View.VISIBLE
                offlineOverlay.visibility = View.GONE
            }

            override fun onPageFinished(view: WebView?, url: String?) {
                loadingBar.visibility = View.GONE
                injectTvFocusCss()
            }

            override fun onReceivedError(view: WebView?, request: WebResourceRequest?, error: WebResourceError?) {
                if (request?.isForMainFrame == true) {
                    loadingBar.visibility = View.GONE
                    offlineOverlay.visibility = View.VISIBLE
                }
            }
        }

        webView.webChromeClient = object : WebChromeClient() {
            override fun onCreateWindow(view: WebView?, isDialog: Boolean, isUserGesture: Boolean, resultMsg: Message?): Boolean {
                return false
            }

            override fun onShowCustomView(view: View?, callback: CustomViewCallback?) {
                if (customView != null) {
                    callback?.onCustomViewHidden()
                    return
                }
                customView = view
                customViewCallback = callback
                fullscreenContainer.addView(
                    view,
                    FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT)
                )
                fullscreenContainer.visibility = View.VISIBLE
                tvDock.visibility = View.GONE
            }

            override fun onHideCustomView() {
                fullscreenContainer.removeAllViews()
                fullscreenContainer.visibility = View.GONE
                customView = null
                customViewCallback?.onCustomViewHidden()
                customViewCallback = null
            }
        }

        webView.loadUrl("${activeBaseUrl()}/home")
        showDockTemporarily()
    }

    private fun buildTvDock(): LinearLayout {
        val dockBg = GradientDrawable().apply {
            setColor(Color.parseColor("#E60A0A0C"))
            cornerRadius = 28f
            setStroke(2, Color.parseColor("#EF4444"))
        }

        val dock = LinearLayout(this).apply {
            orientation = LinearLayout.HORIZONTAL
            gravity = Gravity.CENTER_VERTICAL
            background = dockBg
            setPadding(20, 12, 20, 12)
            visibility = View.GONE
        }

        fun makeDockBtn(label: String, onClick: () -> Unit): Button {
            return Button(this).apply {
                text = label
                textSize = 13f
                isAllCaps = false
                setTextColor(Color.WHITE)
                setPadding(24, 10, 24, 10)
                isFocusable = true
                isFocusableInTouchMode = true
                setOnClickListener {
                    onClick()
                    showDockTemporarily()
                }
                setOnFocusChangeListener { v, hasFocus ->
                    v.setBackgroundColor(if (hasFocus) Color.parseColor("#DC2626") else Color.TRANSPARENT)
                }
                setBackgroundColor(Color.TRANSPARENT)
            }
        }

        dock.addView(makeDockBtn("Home") { webView.loadUrl("${activeBaseUrl()}/home") })
        dock.addView(makeDockBtn("Search") { webView.loadUrl("${activeBaseUrl()}/search") })
        dock.addView(makeDockBtn("Manga") { webView.loadUrl("${activeBaseUrl()}/manga") })
        dock.addView(makeDockBtn("Profile") { webView.loadUrl("${activeBaseUrl()}/profile") })
        mirrorBtn = makeDockBtn("Mirror: Vercel") {
            usingCloudflareMirror = !usingCloudflareMirror
            mirrorBtn.text = if (usingCloudflareMirror) "Mirror: Cloudflare" else "Mirror: Vercel"
            webView.loadUrl("${activeBaseUrl()}/home")
        }
        dock.addView(mirrorBtn)
        dock.addView(makeDockBtn("Reload") { webView.reload() })

        return dock
    }

    private fun buildOfflineOverlay(): LinearLayout {
        return LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            gravity = Gravity.CENTER
            setBackgroundColor(Color.BLACK)
            visibility = View.GONE
            setPadding(48, 48, 48, 48)

            addView(TextView(this@TvMainActivity).apply {
                text = "Kuroto TV — Connection Issue"
                textSize = 24f
                setTextColor(Color.parseColor("#EF4444"))
                gravity = Gravity.CENTER
            })
            addView(TextView(this@TvMainActivity).apply {
                text = "Check your TV internet connection or switch to the Cloudflare Mirror."
                textSize = 15f
                setTextColor(Color.LTGRAY)
                gravity = Gravity.CENTER
                setPadding(0, 16, 0, 32)
            })
            addView(Button(this@TvMainActivity).apply {
                text = "Retry Connection"
                setBackgroundColor(Color.parseColor("#DC2626"))
                setTextColor(Color.WHITE)
                isFocusable = true
                setOnClickListener {
                    offlineOverlay.visibility = View.GONE
                    webView.loadUrl("${activeBaseUrl()}/home")
                }
            })
        }
    }

    private fun injectTvFocusCss() {
        val js = """
            (function() {
              try { window.open = function() { return null; }; } catch(e) {}
              if (document.getElementById('kuroto-tv-css')) return;
              var style = document.createElement('style');
              style.id = 'kuroto-tv-css';
              style.textContent = '*:focus, *:focus-visible { outline: 3px solid #ef4444 !important; outline-offset: 3px !important; box-shadow: 0 0 18px rgba(239,68,68,0.65) !important; border-radius: 8px; }';
              document.head.appendChild(style);
            })();
        """.trimIndent()
        webView.evaluateJavascript(js, null)
    }

    private fun showDockTemporarily() {
        tvDock.visibility = View.VISIBLE
        dockHandler.removeCallbacks(hideDockRunnable)
        dockHandler.postDelayed(hideDockRunnable, 4500)
    }

    override fun onKeyDown(keyCode: Int, event: KeyEvent?): Boolean {
        when (keyCode) {
            KeyEvent.KEYCODE_MENU, KeyEvent.KEYCODE_INFO -> {
                if (tvDock.visibility == View.VISIBLE) {
                    tvDock.visibility = View.GONE
                } else {
                    showDockTemporarily()
                    tvDock.getChildAt(0)?.requestFocus()
                }
                return true
            }
            KeyEvent.KEYCODE_MEDIA_PLAY_PAUSE, KeyEvent.KEYCODE_MEDIA_PLAY, KeyEvent.KEYCODE_MEDIA_PAUSE -> {
                webView.evaluateJavascript("window.postMessage({source:'anikage-player-host',type:'togglePlay'},'*');", null)
                return true
            }
            KeyEvent.KEYCODE_BACK -> {
                if (customView != null) {
                    webView.webChromeClient?.onHideCustomView()
                    return true
                }
                if (tvDock.visibility == View.VISIBLE) {
                    tvDock.visibility = View.GONE
                    webView.requestFocus()
                    return true
                }
                if (webView.canGoBack()) {
                    webView.goBack()
                    return true
                }
            }
        }
        return super.onKeyDown(keyCode, event)
    }

    override fun onDestroy() {
        dockHandler.removeCallbacks(hideDockRunnable)
        webView.destroy()
        super.onDestroy()
    }
}
