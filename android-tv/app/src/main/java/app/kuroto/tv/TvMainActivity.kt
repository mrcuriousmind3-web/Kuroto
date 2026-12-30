package app.kuroto.tv

import android.annotation.SuppressLint
import android.graphics.Color
import android.graphics.drawable.GradientDrawable
import android.net.Uri
import android.os.Bundle
import android.os.Handler
import android.os.Looper
import android.os.Message
import android.os.SystemClock
import android.view.Gravity
import android.view.InputDevice
import android.view.KeyEvent
import android.view.MotionEvent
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
    private lateinit var mouseBtn: Button
    private lateinit var mouseCursor: FrameLayout
    private lateinit var hintBanner: TextView
    private lateinit var fullscreenContainer: FrameLayout
    private var customView: View? = null
    private var customViewCallback: WebChromeClient.CustomViewCallback? = null

    private var currentMirrorIndex = 0
    private var attemptedFailovers = 0
    private val mirrorHosts = listOf(
        "https://kuroto-production.up.railway.app",
        "https://kuroto.mrcuriousmind3.workers.dev",
        "https://kuroto-alt.mrcuriousmind3.workers.dev",
        "https://kuroto-watch.mrcuriousmind3.workers.dev",
        "https://kuroto-live.mrcuriousmind3.workers.dev"
    )
    private val mirrorLabels = listOf("Railway", "CF Main", "CF Alt", "CF Watch", "CF Live")

    private val uiHandler = Handler(Looper.getMainLooper())
    private val hideDockRunnable = Runnable {
        tvDock.visibility = View.GONE
        if (!mouseModeEnabled) webView.requestFocus()
    }
    private val hideHintRunnable = Runnable { hintBanner.visibility = View.GONE }

    // D-Pad Air-Mouse state (ON by default, intercepted in dispatchKeyEvent before WebView)
    private var mouseModeEnabled = true
    private var cursorX = 640f
    private var cursorY = 360f
    private var cursorInitialized = false
    private var moveDx = 0f
    private var moveDy = 0f
    private var moveHoldFrames = 0

    private val mouseLoopRunnable = object : Runnable {
        override fun run() {
            if (mouseModeEnabled && (moveDx != 0f || moveDy != 0f)) {
                moveHoldFrames++
                val speed = (10f + (moveHoldFrames * 1.6f)).coerceAtMost(36f)
                val maxW = (rootLayout.width - 32).coerceAtLeast(100).toFloat()
                val maxH = (rootLayout.height - 32).coerceAtLeast(100).toFloat()

                cursorX = (cursorX + moveDx * speed).coerceIn(0f, maxW)
                cursorY = (cursorY + moveDy * speed).coerceIn(0f, maxH)

                mouseCursor.translationX = cursorX
                mouseCursor.translationY = cursorY

                // Hover move + smooth auto-scroll near top or bottom screen edge
                dispatchMouseHover(cursorX + 16f, cursorY + 16f)
                if (cursorY <= 36f && moveDy < 0f) {
                    webView.scrollBy(0, -28)
                } else if (cursorY >= maxH - 36f && moveDy > 0f) {
                    webView.scrollBy(0, 28)
                }
                uiHandler.postDelayed(this, 16L)
            }
        }
    }

    private fun activeBaseUrl(): String = mirrorHosts[currentMirrorIndex]
    private fun activeMirrorLabel(): String = mirrorLabels[currentMirrorIndex]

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
            setBackgroundColor(Color.parseColor("#06060B"))
        }

        webView = WebView(this).apply {
            setBackgroundColor(Color.parseColor("#06060B"))
            setLayerType(View.LAYER_TYPE_HARDWARE, null)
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

        mouseCursor = buildAirMouseCursor()

        hintBanner = TextView(this).apply {
            text = "Air-Mouse ON • D-Pad: Move  |  OK: Click  |  MENU / 0: Dock & Mode"
            textSize = 12f
            setTextColor(Color.WHITE)
            setPadding(24, 10, 24, 10)
            background = GradientDrawable().apply {
                setColor(Color.parseColor("#CC0A0A10"))
                cornerRadius = 999f
                setStroke(2, Color.parseColor("#EF4444"))
            }
            visibility = View.VISIBLE
        }

        tvDock = buildTvDock()
        offlineOverlay = buildOfflineOverlay()

        rootLayout.addView(
            webView,
            FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT)
        )
        rootLayout.addView(
            fullscreenContainer,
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
            hintBanner,
            FrameLayout.LayoutParams(ViewGroup.LayoutParams.WRAP_CONTENT, ViewGroup.LayoutParams.WRAP_CONTENT, Gravity.BOTTOM or Gravity.CENTER_HORIZONTAL).apply {
                bottomMargin = 24
            }
        )
        rootLayout.addView(
            mouseCursor,
            FrameLayout.LayoutParams(32, 32, Gravity.TOP or Gravity.START)
        )
        rootLayout.addView(
            offlineOverlay,
            FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT)
        )

        setContentView(rootLayout)

        rootLayout.post {
            if (!cursorInitialized && rootLayout.width > 0 && rootLayout.height > 0) {
                cursorInitialized = true
                cursorX = rootLayout.width / 2f
                cursorY = rootLayout.height / 2f
                mouseCursor.translationX = cursorX
                mouseCursor.translationY = cursorY
            }
        }
        uiHandler.postDelayed(hideHintRunnable, 6000)

        webView.webViewClient = object : WebViewClient() {
            override fun shouldOverrideUrlLoading(view: WebView?, request: WebResourceRequest?): Boolean {
                val url = request?.url?.toString() ?: return true
                if (url == "about:blank" || url.startsWith("blob:") || url.startsWith("data:")) {
                    return false
                }
                val host = Uri.parse(url).host?.lowercase() ?: ""
                if (
                    host.contains("kuroto-production.up.railway.app") ||
                    host.contains("mrcuriousmind3.workers.dev") ||
                    host.contains("netlify.app") ||
                    host.contains("anilist.co")
                ) {
                    return false
                }
                return true
            }

            override fun onPageStarted(view: WebView?, url: String?, favicon: android.graphics.Bitmap?) {
                loadingBar.visibility = View.VISIBLE
                offlineOverlay.visibility = View.GONE
            }

            override fun onPageFinished(view: WebView?, url: String?) {
                attemptedFailovers = 0
                loadingBar.visibility = View.GONE
                injectTvFocusCss()
            }

            override fun onReceivedError(view: WebView?, request: WebResourceRequest?, error: WebResourceError?) {
                if (request?.isForMainFrame == true) {
                    if (attemptedFailovers < mirrorHosts.size - 1) {
                        attemptedFailovers++
                        currentMirrorIndex = (currentMirrorIndex + 1) % mirrorHosts.size
                        mirrorBtn.text = "Mirror: ${activeMirrorLabel()}"
                        webView.loadUrl("${activeBaseUrl()}/home")
                        return
                    }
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
                mouseCursor.bringToFront()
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
    }

    private fun buildAirMouseCursor(): FrameLayout {
        val outer = FrameLayout(this).apply {
            background = GradientDrawable().apply {
                shape = GradientDrawable.OVAL
                setColor(Color.parseColor("#E6EF4444"))
                setStroke(4, Color.WHITE)
            }
            elevation = 32f
            visibility = View.VISIBLE
        }
        val dot = View(this).apply {
            background = GradientDrawable().apply {
                shape = GradientDrawable.OVAL
                setColor(Color.WHITE)
            }
        }
        outer.addView(dot, FrameLayout.LayoutParams(8, 8, Gravity.CENTER))
        return outer
    }

    private fun toggleMouseMode() {
        mouseModeEnabled = !mouseModeEnabled
        mouseBtn.text = if (mouseModeEnabled) "Air-Mouse: ON" else "Air-Mouse: OFF"
        if (mouseModeEnabled) {
            if (rootLayout.width > 0 && rootLayout.height > 0 && !cursorInitialized) {
                cursorInitialized = true
                cursorX = rootLayout.width / 2f
                cursorY = rootLayout.height / 2f
            }
            mouseCursor.translationX = cursorX
            mouseCursor.translationY = cursorY
            mouseCursor.visibility = View.VISIBLE
            tvDock.visibility = View.GONE
            showHint("Air-Mouse ON • D-Pad: Move  |  OK: Click  |  MENU / 0: Dock")
        } else {
            mouseCursor.visibility = View.GONE
            moveDx = 0f
            moveDy = 0f
            uiHandler.removeCallbacks(mouseLoopRunnable)
            showHint("D-Pad Focus Mode ON • Press 0 or MENU for Air-Mouse")
        }
    }

    private fun showHint(msg: String) {
        hintBanner.text = msg
        hintBanner.visibility = View.VISIBLE
        uiHandler.removeCallbacks(hideHintRunnable)
        uiHandler.postDelayed(hideHintRunnable, 4000)
    }

    private fun dispatchMouseHover(x: Float, y: Float) {
        val target: View = if (fullscreenContainer.visibility == View.VISIBLE) fullscreenContainer else webView
        val now = SystemClock.uptimeMillis()
        val hover = MotionEvent.obtain(now, now, MotionEvent.ACTION_HOVER_MOVE, x, y, 0)
        hover.source = InputDevice.SOURCE_MOUSE
        target.dispatchGenericMotionEvent(hover)
        hover.recycle()
    }

    private fun dispatchVirtualClick(x: Float, y: Float) {
        val target: View = if (fullscreenContainer.visibility == View.VISIBLE) fullscreenContainer else webView
        val downTime = SystemClock.uptimeMillis()
        val downEvent = MotionEvent.obtain(downTime, downTime, MotionEvent.ACTION_DOWN, x, y, 0)
        val upEvent = MotionEvent.obtain(downTime, downTime + 45L, MotionEvent.ACTION_UP, x, y, 0)
        target.dispatchTouchEvent(downEvent)
        target.dispatchTouchEvent(upEvent)
        downEvent.recycle()
        upEvent.recycle()

        mouseCursor.animate().scaleX(0.75f).scaleY(0.75f).setDuration(70).withEndAction {
            mouseCursor.animate().scaleX(1f).scaleY(1f).setDuration(90).start()
        }.start()
    }

    private fun buildTvDock(): LinearLayout {
        val dockBg = GradientDrawable().apply {
            setColor(Color.parseColor("#E60A0A10"))
            cornerRadius = 28f
            setStroke(2, Color.parseColor("#EF4444"))
        }

        val dock = LinearLayout(this).apply {
            orientation = LinearLayout.HORIZONTAL
            gravity = Gravity.CENTER_VERTICAL
            background = dockBg
            setPadding(20, 12, 20, 12)
            visibility = View.GONE
            elevation = 28f
        }

        fun makeDockBtn(label: String, onClick: () -> Unit): Button {
            return Button(this).apply {
                text = label
                textSize = 13f
                isAllCaps = false
                setTextColor(Color.WHITE)
                setPadding(20, 10, 20, 10)
                isFocusable = true
                isFocusableInTouchMode = true
                setOnClickListener {
                    onClick()
                    if (!mouseModeEnabled) showDockTemporarily()
                }
                setOnFocusChangeListener { v, hasFocus ->
                    v.setBackgroundColor(if (hasFocus) Color.parseColor("#DC2626") else Color.TRANSPARENT)
                }
                setBackgroundColor(Color.TRANSPARENT)
            }
        }

        dock.addView(makeDockBtn("Home") { webView.loadUrl("${activeBaseUrl()}/home") })
        dock.addView(makeDockBtn("Search") { webView.loadUrl("${activeBaseUrl()}/search") })
        dock.addView(makeDockBtn("Chat") { webView.loadUrl("${activeBaseUrl()}/chat") })
        dock.addView(makeDockBtn("Manga") { webView.loadUrl("${activeBaseUrl()}/manga") })
        dock.addView(makeDockBtn("Profile") { webView.loadUrl("${activeBaseUrl()}/profile") })
        mouseBtn = makeDockBtn("Air-Mouse: ON") { toggleMouseMode() }
        dock.addView(mouseBtn)
        mirrorBtn = makeDockBtn("Mirror: Railway") {
            attemptedFailovers = 0
            currentMirrorIndex = (currentMirrorIndex + 1) % mirrorHosts.size
            mirrorBtn.text = "Mirror: ${activeMirrorLabel()}"
            showHint("Switched to Kuroto ${activeMirrorLabel()} mirror")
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
                text = "All backup mirrors could not be reached. Check your TV internet connection."
                textSize = 15f
                setTextColor(Color.LTGRAY)
                gravity = Gravity.CENTER
                setPadding(0, 16, 0, 32)
            })
            addView(Button(this@TvMainActivity).apply {
                text = "Retry Next Mirror"
                setBackgroundColor(Color.parseColor("#DC2626"))
                setTextColor(Color.WHITE)
                isFocusable = true
                setOnClickListener {
                    offlineOverlay.visibility = View.GONE
                    attemptedFailovers = 0
                    currentMirrorIndex = (currentMirrorIndex + 1) % mirrorHosts.size
                    mirrorBtn.text = "Mirror: ${activeMirrorLabel()}"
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
              style.textContent = '*:focus-visible { outline: 3px solid #ef4444 !important; outline-offset: 2px !important; }';
              document.head.appendChild(style);
            })();
        """.trimIndent()
        webView.evaluateJavascript(js, null)
    }

    private fun showDockTemporarily() {
        tvDock.visibility = View.VISIBLE
        tvDock.bringToFront()
        uiHandler.removeCallbacks(hideDockRunnable)
        uiHandler.postDelayed(hideDockRunnable, 6000)
    }

    override fun dispatchGenericMotionEvent(ev: MotionEvent?): Boolean {
        if (ev != null && ev.isFromSource(InputDevice.SOURCE_MOUSE) && ev.action == MotionEvent.ACTION_SCROLL) {
            val vScroll = ev.getAxisValue(MotionEvent.AXIS_VSCROLL)
            if (vScroll != 0f) {
                webView.scrollBy(0, (-vScroll * 140f).toInt())
                return true
            }
        }
        return super.dispatchGenericMotionEvent(ev)
    }

    override fun dispatchKeyEvent(event: KeyEvent): Boolean {
        val keyCode = event.keyCode
        val action = event.action

        // Global shortcuts handled BEFORE WebView can consume remote keys
        if (action == KeyEvent.ACTION_DOWN) {
            when (keyCode) {
                KeyEvent.KEYCODE_MENU, KeyEvent.KEYCODE_INFO, KeyEvent.KEYCODE_GUIDE -> {
                    if (tvDock.visibility == View.VISIBLE) {
                        tvDock.visibility = View.GONE
                    } else {
                        showDockTemporarily()
                        tvDock.getChildAt(0)?.requestFocus()
                    }
                    return true
                }
                KeyEvent.KEYCODE_0 -> {
                    toggleMouseMode()
                    return true
                }
                KeyEvent.KEYCODE_PAGE_UP, KeyEvent.KEYCODE_CHANNEL_UP -> {
                    webView.scrollBy(0, -320)
                    return true
                }
                KeyEvent.KEYCODE_PAGE_DOWN, KeyEvent.KEYCODE_CHANNEL_DOWN -> {
                    webView.scrollBy(0, 320)
                    return true
                }
                KeyEvent.KEYCODE_MEDIA_PLAY_PAUSE, KeyEvent.KEYCODE_MEDIA_PLAY, KeyEvent.KEYCODE_MEDIA_PAUSE -> {
                    webView.evaluateJavascript("window.postMessage({source:'anikage-player-host',type:'togglePlay'},'*');", null)
                    return true
                }
            }
        }

        // Handle D-Pad Air-Mouse BEFORE WebView spatial navigation
        if (mouseModeEnabled && tvDock.visibility != View.VISIBLE && offlineOverlay.visibility != View.VISIBLE) {
            when (keyCode) {
                KeyEvent.KEYCODE_DPAD_UP, KeyEvent.KEYCODE_DPAD_DOWN, KeyEvent.KEYCODE_DPAD_LEFT, KeyEvent.KEYCODE_DPAD_RIGHT -> {
                    if (action == KeyEvent.ACTION_DOWN) {
                        moveDx = when (keyCode) {
                            KeyEvent.KEYCODE_DPAD_LEFT -> -1f
                            KeyEvent.KEYCODE_DPAD_RIGHT -> 1f
                            else -> 0f
                        }
                        moveDy = when (keyCode) {
                            KeyEvent.KEYCODE_DPAD_UP -> -1f
                            KeyEvent.KEYCODE_DPAD_DOWN -> 1f
                            else -> 0f
                        }
                        if (event.repeatCount == 0) {
                            moveHoldFrames = 0
                            uiHandler.removeCallbacks(mouseLoopRunnable)
                            uiHandler.post(mouseLoopRunnable)
                        }
                    } else if (action == KeyEvent.ACTION_UP) {
                        moveDx = 0f
                        moveDy = 0f
                        moveHoldFrames = 0
                        uiHandler.removeCallbacks(mouseLoopRunnable)
                    }
                    return true
                }
                KeyEvent.KEYCODE_DPAD_CENTER, KeyEvent.KEYCODE_ENTER, KeyEvent.KEYCODE_NUMPAD_ENTER -> {
                    if (action == KeyEvent.ACTION_UP) {
                        dispatchVirtualClick(cursorX + 16f, cursorY + 16f)
                    }
                    return true
                }
            }
        }

        if (keyCode == KeyEvent.KEYCODE_BACK && action == KeyEvent.ACTION_DOWN) {
            if (customView != null) {
                webView.webChromeClient?.onHideCustomView()
                return true
            }
            if (tvDock.visibility == View.VISIBLE) {
                tvDock.visibility = View.GONE
                return true
            }
            if (webView.canGoBack()) {
                webView.goBack()
                return true
            }
        }

        return super.dispatchKeyEvent(event)
    }

    override fun onDestroy() {
        uiHandler.removeCallbacks(hideDockRunnable)
        uiHandler.removeCallbacks(hideHintRunnable)
        uiHandler.removeCallbacks(mouseLoopRunnable)
        webView.destroy()
        super.onDestroy()
    }
}
