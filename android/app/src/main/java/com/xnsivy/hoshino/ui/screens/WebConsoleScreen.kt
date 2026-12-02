package com.xnsivy.hoshino.ui.screens

import android.annotation.SuppressLint
import android.graphics.Color
import android.webkit.ConsoleMessage
import android.webkit.WebChromeClient
import android.webkit.WebResourceError
import android.webkit.WebResourceRequest
import android.webkit.WebSettings
import android.webkit.WebView
import android.webkit.WebViewClient
import androidx.activity.compose.BackHandler
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.rounded.ArrowBack
import androidx.compose.material.icons.rounded.ErrorOutline
import androidx.compose.material.icons.rounded.Refresh
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.LinearProgressIndicator
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.viewinterop.AndroidView
import com.xnsivy.hoshino.bridge.HoshinoWebBridge
import com.xnsivy.hoshino.container.ContainerLogLevel
import com.xnsivy.hoshino.container.ContainerState
import com.xnsivy.hoshino.container.HoshinoContainerManager
import com.xnsivy.hoshino.ui.components.HoshinoGlassCard
import com.xnsivy.hoshino.ui.components.HoshinoGradientButton
import com.xnsivy.hoshino.ui.components.HoshinoSecondaryButton
import com.xnsivy.hoshino.ui.theme.HoshinoColors
import com.xnsivy.hoshino.ui.theme.HoshinoMonoTypography

@SuppressLint("SetJavaScriptEnabled")
@Composable
fun WebConsoleScreen(
    state: ContainerState,
    onOpenContainerTab: () -> Unit,
    modifier: Modifier = Modifier,
) {
    val targetUrl = remember(state.config, state.directories.frontendDistDetected) {
        state.config.resolveConsoleUrl(state.directories.frontendDistDetected)
    }

    var webViewRef by remember { mutableStateOf<WebView?>(null) }
    var lastRequestedUrl by remember { mutableStateOf<String?>(null) }
    var canGoBack by remember { mutableStateOf(false) }
    var loadProgress by remember { mutableIntStateOf(100) }
    var loadError by remember { mutableStateOf<String?>(null) }

    BackHandler(enabled = canGoBack) {
        webViewRef?.goBack()
    }

    LaunchedEffect(targetUrl, webViewRef) {
        val wv = webViewRef ?: return@LaunchedEffect
        if (lastRequestedUrl != targetUrl) {
            lastRequestedUrl = targetUrl
            loadError = null
            wv.loadUrl(targetUrl)
        }
    }

    DisposableEffect(Unit) {
        onDispose {
            webViewRef?.apply {
                stopLoading()
                removeJavascriptInterface("HoshinoAndroid")
                destroy()
            }
            webViewRef = null
        }
    }

    Column(modifier = modifier.fillMaxSize()) {
        // Address & Navigation Bar
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .background(HoshinoColors.BgCard)
                .border(1.dp, HoshinoColors.BorderSubtle)
                .padding(horizontal = 8.dp, vertical = 4.dp),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(4.dp),
        ) {
            IconButton(
                onClick = { webViewRef?.goBack() },
                enabled = canGoBack,
            ) {
                Icon(
                    imageVector = Icons.AutoMirrored.Rounded.ArrowBack,
                    contentDescription = "Navigate back",
                    tint = if (canGoBack) HoshinoColors.TextMain else HoshinoColors.TextDim,
                )
            }

            Box(
                modifier = Modifier
                    .weight(1f)
                    .clip(RoundedCornerShape(10.dp))
                    .background(HoshinoColors.BgMain)
                    .border(1.dp, HoshinoColors.BorderSubtle, RoundedCornerShape(10.dp))
                    .padding(horizontal = 10.dp, vertical = 8.dp),
            ) {
                Text(
                    text = targetUrl,
                    style = HoshinoMonoTypography,
                    color = HoshinoColors.PrimaryCyan,
                    maxLines = 1,
                    overflow = TextOverflow.Ellipsis,
                )
            }

            IconButton(
                onClick = {
                    loadError = null
                    webViewRef?.reload()
                },
            ) {
                Icon(
                    imageVector = Icons.Rounded.Refresh,
                    contentDescription = "Reload Web Console",
                    tint = HoshinoColors.TextMain,
                )
            }
        }

        if (loadProgress in 1..99) {
            LinearProgressIndicator(
                progress = { loadProgress / 100f },
                modifier = Modifier.fillMaxWidth(),
                color = HoshinoColors.PrimaryCyan,
                trackColor = HoshinoColors.BgCard,
            )
        }

        Box(modifier = Modifier.weight(1f).fillMaxWidth()) {
            AndroidView(
                modifier = Modifier.fillMaxSize(),
                factory = { viewContext ->
                    WebView(viewContext).apply {
                        setBackgroundColor(Color.parseColor("#07090E"))
                        settings.javaScriptEnabled = true
                        settings.domStorageEnabled = true
                        settings.databaseEnabled = true
                        settings.allowFileAccess = false
                        settings.allowContentAccess = false
                        @Suppress("DEPRECATION")
                        settings.allowFileAccessFromFileURLs = false
                        @Suppress("DEPRECATION")
                        settings.allowUniversalAccessFromFileURLs = false
                        settings.useWideViewPort = true
                        settings.loadWithOverviewMode = true
                        settings.mixedContentMode = WebSettings.MIXED_CONTENT_COMPATIBILITY_MODE

                        addJavascriptInterface(
                            HoshinoWebBridge(viewContext.applicationContext),
                            "HoshinoAndroid",
                        )

                        webChromeClient = object : WebChromeClient() {
                            override fun onProgressChanged(view: WebView?, newProgress: Int) {
                                loadProgress = newProgress
                            }

                            override fun onConsoleMessage(consoleMessage: ConsoleMessage?): Boolean {
                                val msg = consoleMessage ?: return false
                                val level = when (msg.messageLevel()) {
                                    ConsoleMessage.MessageLevel.ERROR -> ContainerLogLevel.ERROR
                                    ConsoleMessage.MessageLevel.WARNING -> ContainerLogLevel.WARN
                                    else -> ContainerLogLevel.INFO
                                }
                                HoshinoContainerManager.appendLog(
                                    level,
                                    "WebConsole",
                                    msg.message(),
                                )
                                return true
                            }
                        }

                        webViewClient = object : WebViewClient() {
                            override fun onPageFinished(view: WebView?, url: String?) {
                                canGoBack = view?.canGoBack() == true
                            }

                            override fun onReceivedError(
                                view: WebView?,
                                request: WebResourceRequest?,
                                error: WebResourceError?,
                            ) {
                                if (request?.isForMainFrame == true) {
                                    loadError = error?.description?.toString()
                                        ?: "Unable to reach $targetUrl"
                                }
                            }
                        }

                        lastRequestedUrl = targetUrl
                        webViewRef = this
                        loadUrl(targetUrl)
                    }
                },
            )

            if (loadError != null) {
                Box(
                    modifier = Modifier
                        .fillMaxSize()
                        .background(HoshinoColors.BgMain.copy(alpha = 0.94f))
                        .padding(20.dp),
                    contentAlignment = Alignment.Center,
                ) {
                    HoshinoGlassCard {
                        Column(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalAlignment = Alignment.CenterHorizontally,
                            verticalArrangement = Arrangement.spacedBy(10.dp),
                        ) {
                            Icon(
                                imageVector = Icons.Rounded.ErrorOutline,
                                contentDescription = null,
                                tint = HoshinoColors.StatusAmber,
                                modifier = Modifier.size(36.dp),
                            )
                            Text(
                                text = "Web Console Unreachable",
                                style = MaterialTheme.typography.titleMedium,
                                color = HoshinoColors.TextMain,
                            )
                            Text(
                                text = "Target: $targetUrl\n${loadError.orEmpty()}",
                                style = HoshinoMonoTypography,
                                color = HoshinoColors.TextMuted,
                                textAlign = TextAlign.Center,
                            )
                            Row(
                                modifier = Modifier.fillMaxWidth(),
                                horizontalArrangement = Arrangement.spacedBy(10.dp),
                            ) {
                                HoshinoGradientButton(
                                    onClick = {
                                        loadError = null
                                        webViewRef?.loadUrl(targetUrl)
                                    },
                                    modifier = Modifier.weight(1f),
                                ) {
                                    Text("Retry", style = MaterialTheme.typography.labelLarge)
                                }
                                HoshinoSecondaryButton(
                                    onClick = onOpenContainerTab,
                                    accentColor = HoshinoColors.PrimaryBlue,
                                    modifier = Modifier.weight(1f),
                                ) {
                                    Text("Container", style = MaterialTheme.typography.labelLarge)
                                }
                            }
                        }
                    }
                }
            }
        }
    }
}
