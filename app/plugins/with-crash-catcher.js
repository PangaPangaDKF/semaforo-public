// with-crash-catcher.js
// Expo config plugin: native crash catcher for Semaforo.
// Saves the last uncaught Android exception in SharedPreferences and shows it
// on the next launch with native buttons (share / copy / close). No network,
// no personal data: only the stack trace, device model, Android version, ABIs
// and the app version.
const { withMainActivity, withMainApplication } = require('@expo/config-plugins')

const MARK_BEGIN = '// semaforo-crash-catcher begin'
const PREFS_NAME = 'semaforo_crash'
const PREFS_KEY = 'last_crash'

const MAIN_APPLICATION_SNIPPET = `  // semaforo-crash-catcher begin
  // Installed in attachBaseContext, NOT in onCreate: Android installs the ContentProviders (androidx.startup,
  // WorkManager, …) BEFORE Application.onCreate, and the crash of 2026-12-07 (WorkDatabase_Impl.<init> stripped by
  // R8) happened inside InitializationProvider. A handler set in onCreate would never have seen it.
  override fun attachBaseContext(base: android.content.Context) {
    super.attachBaseContext(base)
    val previousCrashHandler = Thread.getDefaultUncaughtExceptionHandler()
    Thread.setDefaultUncaughtExceptionHandler { thread, error ->
      try {
        val crashTrace = android.util.Log.getStackTraceString(error).take(12000)
        val crashDetails = buildString {
          append("Hora: ")
          append(java.text.SimpleDateFormat("yyyy-MM-dd HH:mm:ss", java.util.Locale.US).format(java.util.Date()))
          append('\\n')
          append("Hilo: ")
          append(thread?.name ?: "desconocido")
          append('\\n')
          append("Modelo: ")
          append(android.os.Build.MANUFACTURER)
          append(' ')
          append(android.os.Build.MODEL)
          append('\\n')
          append("Android: ")
          append(android.os.Build.VERSION.RELEASE)
          append(" (SDK ")
          append(android.os.Build.VERSION.SDK_INT)
          append(")\\n")
          append("ABIs: ")
          append(android.os.Build.SUPPORTED_ABIS.joinToString(", "))
          append('\\n')
          append("App: ")
          append(packageManager.getPackageInfo(packageName, 0).versionName ?: "desconocida")
          append("\\n\\n")
          append(crashTrace)
        }
        getSharedPreferences("${PREFS_NAME}", android.content.Context.MODE_PRIVATE)
          .edit()
          .putString("${PREFS_KEY}", crashDetails)
          .commit()
      } catch (ignored: Throwable) {
      }
      if (previousCrashHandler != null) {
        previousCrashHandler.uncaughtException(thread, error)
      } else {
        android.os.Process.killProcess(android.os.Process.myPid())
      }
    }
  }
  // semaforo-crash-catcher end`

const MAIN_ACTIVITY_SNIPPET = `    // semaforo-crash-catcher begin
    try {
      val crashPrefs = getSharedPreferences("${PREFS_NAME}", android.content.Context.MODE_PRIVATE)
      val savedCrash = crashPrefs.getString("${PREFS_KEY}", null)
      if (savedCrash != null) {
        val crashText = android.widget.TextView(this).apply {
          text = savedCrash
          textSize = 10f
          typeface = android.graphics.Typeface.MONOSPACE
          setTextIsSelectable(true)
          setPadding(24, 24, 24, 24)
        }
        val crashScroll = android.widget.ScrollView(this).apply { addView(crashText) }
        android.app.AlertDialog.Builder(this)
          .setTitle("La app se cerró la vez pasada")
          .setView(crashScroll)
          .setPositiveButton("Compartir") { _, _ ->
            try {
              val shareIntent = android.content.Intent(android.content.Intent.ACTION_SEND)
              shareIntent.type = "text/plain"
              shareIntent.putExtra(android.content.Intent.EXTRA_TEXT, savedCrash)
              startActivity(android.content.Intent.createChooser(shareIntent, "Compartir falla"))
            } catch (ignored: Throwable) {
            }
          }
          .setNeutralButton("Copiar") { _, _ ->
            try {
              val clipboardManager =
                getSystemService(android.content.Context.CLIPBOARD_SERVICE) as android.content.ClipboardManager
              clipboardManager.setPrimaryClip(android.content.ClipData.newPlainText("Falla de Semáforo", savedCrash))
            } catch (ignored: Throwable) {
            }
          }
          .setNegativeButton("Cerrar") { _, _ -> }
          .setOnDismissListener { crashPrefs.edit().remove("${PREFS_KEY}").commit() }
          .show()
      }
    } catch (ignored: Throwable) {
    }
    // semaforo-crash-catcher end`

function insertAfterAnchor(contents, snippet, anchor, label) {
  if (contents.includes(MARK_BEGIN)) return contents
  const match = contents.match(anchor)
  if (!match || match.index === undefined) {
    throw new Error(`with-crash-catcher: no encontré el ancla ${label}`)
  }
  const insertAt = match.index + match[0].length
  return `${contents.slice(0, insertAt)}\n${snippet}${contents.slice(insertAt)}`
}

function applyToMainApplication(contents) {
  if (!contents.includes(MARK_BEGIN) && /override fun attachBaseContext\(/.test(contents)) {
    throw new Error(
      'with-crash-catcher: MainApplication.kt ya tiene attachBaseContext; une el manejador a mano en el complemento',
    )
  }
  return insertAfterAnchor(
    contents,
    MAIN_APPLICATION_SNIPPET,
    /^class MainApplication\b[^\n]*\{[ \t]*$/m,
    'class MainApplication … { en MainApplication.kt',
  )
}

function applyToMainActivity(contents) {
  return insertAfterAnchor(
    contents,
    MAIN_ACTIVITY_SNIPPET,
    /^[ \t]*super\.onCreate\(.*\)[ \t]*$/m,
    'super.onCreate(...) en MainActivity.kt',
  )
}

function withCrashCatcher(config) {
  const withApplication = withMainApplication(config, (mod) => {
    mod.modResults.contents = applyToMainApplication(mod.modResults.contents)
    return mod
  })
  return withMainActivity(withApplication, (mod) => {
    mod.modResults.contents = applyToMainActivity(mod.modResults.contents)
    return mod
  })
}

module.exports = withCrashCatcher
module.exports.applyToMainActivity = applyToMainActivity
module.exports.applyToMainApplication = applyToMainApplication
