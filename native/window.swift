// A window that shows the map with the web engine built into macOS.
// The address comes in on the first line of the input. When the input ends, so does this.
import AppKit
import WebKit

func fail(_ text: String) -> Never { FileHandle.standardError.write((text + "\n").data(using: .utf8)!); exit(1) }
func address() -> URL { guard let line = readLine(), let url = URL(string: line), url.host == "127.0.0.1" else { fail("No address to open.") }; return url }

final class Shell: NSObject, NSApplicationDelegate, NSWindowDelegate, WKNavigationDelegate, WKUIDelegate, WKDownloadDelegate {
  let home: URL
  var window: NSWindow!, view: WKWebView!, titles: NSKeyValueObservation?, ready = false
  init(_ home: URL) { self.home = home }

  func applicationDidFinishLaunching(_ note: Notification) {
    let setup = WKWebViewConfiguration()
    // Nothing is kept on this computer.
    setup.websiteDataStore = .nonPersistent()
    setup.mediaTypesRequiringUserActionForPlayback = []
    view = WKWebView(frame: .zero, configuration: setup)
    view.navigationDelegate = self; view.uiDelegate = self
    let screen = NSScreen.main?.visibleFrame.size ?? NSSize(width: 1400, height: 900)
    window = NSWindow(contentRect: NSRect(x: 0, y: 0, width: min(1400, screen.width * 0.9), height: min(900, screen.height * 0.9)),
                      styleMask: [.titled, .closable, .miniaturizable, .resizable], backing: .buffered, defer: false)
    window.title = "Code Harbor"; window.minSize = NSSize(width: 380, height: 420)
    window.backgroundColor = NSColor(red: 0.11, green: 0.12, blue: 0.13, alpha: 1)
    window.contentView = view; window.delegate = self; window.isReleasedWhenClosed = false
    window.center(); window.makeKeyAndOrderFront(nil); window.makeFirstResponder(view)
    titles = view.observe(\.title) { [weak self] v, _ in if let t = v.title, !t.isEmpty { self?.window.title = t } }
    NSApp.activate(ignoringOtherApps: true)
    view.load(URLRequest(url: home))
    URLSession(configuration: .ephemeral).dataTask(with: home.appendingPathComponent("mark.svg")) { data, _, _ in
      if let data, let image = NSImage(data: data) { DispatchQueue.main.async { NSApp.applicationIconImage = image } }
    }.resume()
  }
  func applicationShouldTerminateAfterLastWindowClosed(_ app: NSApplication) -> Bool { true }

  func webView(_ v: WKWebView, didFinish n: WKNavigation!) { if !ready { ready = true; print("ready"); fflush(stdout) } }
  func webView(_ v: WKWebView, didFailProvisionalNavigation n: WKNavigation!, withError error: Error) { if !ready { fail(error.localizedDescription) } }
  func webViewWebContentProcessDidTerminate(_ v: WKWebView) { v.reload() }

  // The map stays here. Links to other places open in the person's browser.
  func ours(_ url: URL?) -> Bool { url?.scheme == "blob" || (url?.host == home.host && url?.port == home.port) }
  func outside(_ url: URL?) { if let url, url.scheme == "https" { NSWorkspace.shared.open(url) } }
  func webView(_ v: WKWebView, decidePolicyFor a: WKNavigationAction, decisionHandler done: @escaping (WKNavigationActionPolicy) -> Void) {
    if a.shouldPerformDownload { return done(ours(a.request.url) ? .download : .cancel) }
    if a.targetFrame == nil || !ours(a.request.url) { outside(a.request.url); return done(.cancel) }
    done(.allow)
  }
  func webView(_ v: WKWebView, createWebViewWith c: WKWebViewConfiguration, for a: WKNavigationAction, windowFeatures f: WKWindowFeatures) -> WKWebView? { outside(a.request.url); return nil }

  // Saving a photo, and choosing a folder.
  func webView(_ v: WKWebView, navigationAction a: WKNavigationAction, didBecome d: WKDownload) { d.delegate = self }
  func download(_ d: WKDownload, decideDestinationUsing r: URLResponse, suggestedFilename name: String, completionHandler done: @escaping (URL?) -> Void) {
    let panel = NSSavePanel(); panel.nameFieldStringValue = name
    #if TESTING
    panel.directoryURL = URL(fileURLWithPath: ProcessInfo.processInfo.environment["SAVE_TO"] ?? "/tmp")
    #endif
    panel.beginSheetModal(for: window) { answer in
      guard answer == .OK, let url = panel.url else { return done(nil) }
      // The panel has already asked about replacing a file, and a download will not.
      try? FileManager.default.removeItem(at: url); done(url)
    }
  }
  func webView(_ v: WKWebView, runOpenPanelWith p: WKOpenPanelParameters, initiatedByFrame f: WKFrameInfo, completionHandler done: @escaping ([URL]?) -> Void) {
    let panel = NSOpenPanel(); panel.canChooseDirectories = p.allowsDirectories; panel.canChooseFiles = !p.allowsDirectories; panel.allowsMultipleSelection = p.allowsMultipleSelection
    panel.beginSheetModal(for: window) { done($0 == .OK ? panel.urls : nil) }
  }
}

func menus() -> NSMenu {
  let bar = NSMenu()
  func add(_ title: String, _ items: [(String, Selector, String)]) {
    let menu = NSMenu(title: title), top = NSMenuItem()
    for (name, action, key) in items { menu.addItem(withTitle: name, action: action, keyEquivalent: key) }
    top.submenu = menu; bar.addItem(top)
  }
  add("Code Harbor", [("Hide Code Harbor", #selector(NSApplication.hide(_:)), "h"), ("Quit Code Harbor", #selector(NSApplication.terminate(_:)), "q")])
  add("Edit", [("Cut", #selector(NSText.cut(_:)), "x"), ("Copy", #selector(NSText.copy(_:)), "c"), ("Paste", #selector(NSText.paste(_:)), "v"), ("Select All", #selector(NSText.selectAll(_:)), "a")])
  add("View", [("Reload", #selector(WKWebView.reload(_:)), "r")])
  add("Window", [("Close", #selector(NSWindow.performClose(_:)), "w"), ("Minimize", #selector(NSWindow.performMiniaturize(_:)), "m")])
  return bar
}

let app = NSApplication.shared, shell = Shell(address())
app.setActivationPolicy(.regular); app.mainMenu = menus(); app.delegate = shell
DispatchQueue.global().async {
  while let line = readLine() {
    #if TESTING
    let parts = line.split(separator: " ", maxSplits: 1).map(String.init)
    DispatchQueue.main.async {
      if parts[0] == "run" { shell.view.callAsyncJavaScript(parts[1], in: nil, in: .page) { print("= \((try? $0.get()) ?? "error \($0)")"); fflush(stdout) } }
      if parts[0] == "window" { print("= \(shell.window.windowNumber)"); fflush(stdout) }
      if parts[0] == "sheet" { let p = shell.window.attachedSheet as? NSSavePanel; print("= \(p?.nameFieldStringValue ?? "none")"); fflush(stdout); if let p { shell.window.endSheet(p, returnCode: .OK) } }
      if parts[0] == "close" { shell.window.performClose(nil) }
    }
    #endif
    _ = line
  }
  DispatchQueue.main.async { NSApp.terminate(nil) }
}
app.run()
