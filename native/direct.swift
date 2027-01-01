// A trial: the city straight on the graphics card, without a web page. The same
// scripts as the page run in the JavaScript engine built into macOS, on top of
// stage.js, which lies next to this program.
// The address comes in on the first line of the input. When the input ends, so does this.
import AppKit
import JavaScriptCore
import OpenGL.GL3

func note(_ text: String) { FileHandle.standardError.write((text + "\n").data(using: .utf8)!) }
func fail(_ text: String) -> Never { note(text); exit(1) }
func address() -> URL { guard let line = readLine(), let url = URL(string: line), url.host == "127.0.0.1" else { fail("No address to open.") }; return url }
let home = address(), began = CACurrentMediaTime()
let js = JSContext()!
var isReady = false, isLoaded = false
js.exceptionHandler = { _, error in
  let part = { (name: String) in error?.objectForKeyedSubscript(name)?.toString() ?? "" }
  let text = (error?.toString() ?? "Unknown error") + " (" + part("sourceURL") + ":" + part("line") + ") " + part("stack")
  // Scripts that don't run leave nothing to show. A later mistake need not end it.
  if isLoaded { note(text) } else { fail(text.replacingOccurrences(of: "\n", with: " | ")) }
}

// Nothing that is read is kept on this computer.
let quiet = URLSession(configuration: .ephemeral)
func read(_ url: URL) -> String? {
  var found: String?; let done = DispatchSemaphore(value: 0)
  quiet.dataTask(with: url) { data, answer, _ in if (answer as? HTTPURLResponse)?.statusCode == 200, let data { found = String(decoding: data, as: UTF8.self) }; done.signal() }.resume()
  done.wait(); return found
}

// OpenGL for the scripts. These are plain C calls, as there are thousands a second.
typealias Args = UnsafePointer<JSValueRef?>?
func num(_ c: JSContextRef?, _ a: Args, _ i: Int) -> Double { JSValueToNumber(c, a![i], nil) }
func int(_ c: JSContextRef?, _ a: Args, _ i: Int) -> Int32 { let n = num(c, a, i); return n.isFinite ? Int32(truncatingIfNeeded: Int64(n)) : 0 }
func uint(_ c: JSContextRef?, _ a: Args, _ i: Int) -> UInt32 { UInt32(bitPattern: int(c, a, i)) }
func float(_ c: JSContextRef?, _ a: Args, _ i: Int) -> Float { Float(num(c, a, i)) }
func text(_ c: JSContextRef?, _ a: Args, _ i: Int) -> String { JSValue(jsValueRef: a![i], in: js).toString() }
func give(_ c: JSContextRef?, _ n: some BinaryInteger) -> JSValueRef? { JSValueMakeNumber(c, Double(n)) }
func give(_ c: JSContextRef?, _ s: String) -> JSValueRef? { let t = JSStringCreateWithUTF8CString(s); defer { JSStringRelease(t) }; return JSValueMakeString(c, t) }
func bytes(_ c: JSContextRef?, _ a: Args, _ i: Int) -> (UnsafeMutableRawPointer?, Int) {
  let o = JSValueToObject(c, a![i], nil)
  // The pointer is to the start of the whole buffer, of which the array may be a part.
  return (JSObjectGetTypedArrayBytesPtr(c, o, nil)?.advanced(by: JSObjectGetTypedArrayByteOffset(c, o, nil)), JSObjectGetTypedArrayByteLength(c, o, nil))
}
let gl = JSValue(newObjectIn: js)!
var plainArray: GLuint = 0
func def(_ name: String, _ call: @escaping JSObjectCallAsFunctionCallback) {
  let title = JSStringCreateWithUTF8CString(name), c = js.jsGlobalContextRef
  JSObjectSetProperty(c, JSValueToObject(c, gl.jsValueRef, nil), title, JSObjectMakeFunctionWithCallback(c, title, call), 0, nil); JSStringRelease(title)
}
func defineGraphics() {
  def("activeTexture") { c, _, _, _, a, _ in glActiveTexture(uint(c, a, 0)); return nil }
  def("attachShader") { c, _, _, _, a, _ in glAttachShader(uint(c, a, 0), uint(c, a, 1)); return nil }
  def("bindAttribLocation") { c, _, _, _, a, _ in glBindAttribLocation(uint(c, a, 0), uint(c, a, 1), text(c, a, 2)); return nil }
  def("bindBuffer") { c, _, _, _, a, _ in glBindBuffer(uint(c, a, 0), uint(c, a, 1)); return nil }
  def("bindFramebuffer") { c, _, _, _, a, _ in glBindFramebuffer(uint(c, a, 0), uint(c, a, 1)); return nil }
  def("bindTexture") { c, _, _, _, a, _ in glBindTexture(uint(c, a, 0), uint(c, a, 1)); return nil }
  def("bindVertexArray") { c, _, _, _, a, _ in let v = uint(c, a, 0); glBindVertexArray(v == 0 ? plainArray : v); return nil }
  def("blendFunc") { c, _, _, _, a, _ in glBlendFunc(uint(c, a, 0), uint(c, a, 1)); return nil }
  def("bufferRoom") { c, _, _, _, a, _ in glBufferData(uint(c, a, 0), Int(num(c, a, 1)), nil, uint(c, a, 2)); return nil }
  def("bufferData") { c, _, _, _, a, _ in let (p, n) = bytes(c, a, 1); glBufferData(uint(c, a, 0), n, p, uint(c, a, 2)); return nil }
  def("bufferSubData") { c, _, _, _, a, _ in let (p, n) = bytes(c, a, 2); glBufferSubData(uint(c, a, 0), Int(num(c, a, 1)), n, p); return nil }
  def("clear") { c, _, _, _, a, _ in glClear(uint(c, a, 0)); return nil }
  def("compileShader") { c, _, _, _, a, _ in glCompileShader(uint(c, a, 0)); return nil }
  def("createBuffer") { c, _, _, _, _, _ in var n: GLuint = 0; glGenBuffers(1, &n); return give(c, n) }
  def("createFramebuffer") { c, _, _, _, _, _ in var n: GLuint = 0; glGenFramebuffers(1, &n); return give(c, n) }
  def("createTexture") { c, _, _, _, _, _ in var n: GLuint = 0; glGenTextures(1, &n); return give(c, n) }
  def("createVertexArray") { c, _, _, _, _, _ in var n: GLuint = 0; glGenVertexArrays(1, &n); return give(c, n) }
  def("createProgram") { c, _, _, _, _, _ in give(c, glCreateProgram()) }
  def("createShader") { c, _, _, _, a, _ in give(c, glCreateShader(uint(c, a, 0))) }
  def("deleteBuffer") { c, _, _, _, a, _ in var n = uint(c, a, 0); glDeleteBuffers(1, &n); return nil }
  def("deleteVertexArray") { c, _, _, _, a, _ in var n = uint(c, a, 0); glDeleteVertexArrays(1, &n); return nil }
  def("depthFunc") { c, _, _, _, a, _ in glDepthFunc(uint(c, a, 0)); return nil }
  def("depthMask") { c, _, _, _, a, _ in glDepthMask(GLboolean(uint(c, a, 0))); return nil }
  def("depthTexture") { c, _, _, _, a, _ in glTexImage2D(uint(c, a, 0), 0, int(c, a, 1), int(c, a, 2), int(c, a, 3), 0, GLenum(GL_DEPTH_COMPONENT), GLenum(GL_UNSIGNED_INT), nil); return nil }
  def("disable") { c, _, _, _, a, _ in glDisable(uint(c, a, 0)); return nil }
  def("enable") { c, _, _, _, a, _ in glEnable(uint(c, a, 0)); return nil }
  def("disableVertexAttribArray") { c, _, _, _, a, _ in glDisableVertexAttribArray(uint(c, a, 0)); return nil }
  def("enableVertexAttribArray") { c, _, _, _, a, _ in glEnableVertexAttribArray(uint(c, a, 0)); return nil }
  def("drawArrays") { c, _, _, _, a, _ in glDrawArrays(uint(c, a, 0), int(c, a, 1), int(c, a, 2)); return nil }
  def("drawNone") { _, _, _, _, _, _ in glDrawBuffer(GLenum(GL_NONE)); return nil }
  def("framebufferTexture2D") { c, _, _, _, a, _ in glFramebufferTexture2D(uint(c, a, 0), uint(c, a, 1), uint(c, a, 2), uint(c, a, 3), int(c, a, 4)); return nil }
  def("getActiveUniformName") { c, _, _, _, a, _ in
    var name = [GLchar](repeating: 0, count: 256), size: GLint = 0, kind: GLenum = 0
    glGetActiveUniform(uint(c, a, 0), uint(c, a, 1), 256, nil, &size, &kind, &name); return give(c, String(cString: name))
  }
  def("getUniformLocation") { c, _, _, _, a, _ in give(c, glGetUniformLocation(uint(c, a, 0), text(c, a, 1))) }
  def("getParameter") { c, _, _, _, a, _ in var n: GLint = 0; glGetIntegerv(uint(c, a, 0), &n); return give(c, n) }
  def("getProgramParameter") { c, _, _, _, a, _ in var n: GLint = 0; glGetProgramiv(uint(c, a, 0), uint(c, a, 1), &n); return give(c, n) }
  def("getShaderParameter") { c, _, _, _, a, _ in var n: GLint = 0; glGetShaderiv(uint(c, a, 0), uint(c, a, 1), &n); return give(c, n) }
  def("getProgramInfoLog") { c, _, _, _, a, _ in var s = [GLchar](repeating: 0, count: 4096); glGetProgramInfoLog(uint(c, a, 0), 4096, nil, &s); return give(c, String(cString: s)) }
  def("getShaderInfoLog") { c, _, _, _, a, _ in var s = [GLchar](repeating: 0, count: 4096); glGetShaderInfoLog(uint(c, a, 0), 4096, nil, &s); return give(c, String(cString: s)) }
  def("linkProgram") { c, _, _, _, a, _ in glLinkProgram(uint(c, a, 0)); return nil }
  def("useProgram") { c, _, _, _, a, _ in glUseProgram(uint(c, a, 0)); return nil }
  def("polygonOffset") { c, _, _, _, a, _ in glPolygonOffset(float(c, a, 0), float(c, a, 1)); return nil }
  def("readBuffer") { c, _, _, _, a, _ in glReadBuffer(uint(c, a, 0)); return nil }
  def("shaderSource") { c, _, _, _, a, _ in text(c, a, 1).withCString { p in var p: UnsafePointer<GLchar>? = p; glShaderSource(uint(c, a, 0), 1, &p, nil) }; return nil }
  def("texParameteri") { c, _, _, _, a, _ in glTexParameteri(uint(c, a, 0), uint(c, a, 1), int(c, a, 2)); return nil }
  def("uniform1f") { c, _, _, _, a, _ in glUniform1f(int(c, a, 0), float(c, a, 1)); return nil }
  def("uniform1i") { c, _, _, _, a, _ in glUniform1i(int(c, a, 0), int(c, a, 1)); return nil }
  def("uniform2f") { c, _, _, _, a, _ in glUniform2f(int(c, a, 0), float(c, a, 1), float(c, a, 2)); return nil }
  def("uniform4f") { c, _, _, _, a, _ in glUniform4f(int(c, a, 0), float(c, a, 1), float(c, a, 2), float(c, a, 3), float(c, a, 4)); return nil }
  def("uniform3fv") { c, _, _, _, a, _ in let (p, n) = bytes(c, a, 1); glUniform3fv(int(c, a, 0), GLsizei(n / 12), p?.assumingMemoryBound(to: Float.self)); return nil }
  def("uniform4fv") { c, _, _, _, a, _ in let (p, n) = bytes(c, a, 1); glUniform4fv(int(c, a, 0), GLsizei(n / 16), p?.assumingMemoryBound(to: Float.self)); return nil }
  def("uniformMatrix4fv") { c, _, _, _, a, _ in let (p, _) = bytes(c, a, 1); glUniformMatrix4fv(int(c, a, 0), 1, 0, p?.assumingMemoryBound(to: Float.self)); return nil }
  def("vertexAttrib4f") { c, _, _, _, a, _ in glVertexAttrib4f(uint(c, a, 0), float(c, a, 1), float(c, a, 2), float(c, a, 3), float(c, a, 4)); return nil }
  def("vertexAttribPointer") { c, _, _, _, a, _ in
    glVertexAttribPointer(uint(c, a, 0), int(c, a, 1), uint(c, a, 2), 0, int(c, a, 4), UnsafeRawPointer(bitPattern: Int(num(c, a, 5)))); return nil
  }
  def("viewport") { c, _, _, _, a, _ in glViewport(int(c, a, 0), int(c, a, 1), int(c, a, 2), int(c, a, 3)); return nil }
}

// Reading from the local server, whole files and the stream of changes.
final class Wire: NSObject, URLSessionDataDelegate {
  var open: [Int: (id: Int, task: URLSessionDataTask, rest: Data)] = [:]
  lazy var web = URLSession(configuration: .ephemeral, delegate: self, delegateQueue: .main)
  func call(_ name: String, _ args: [Any]) { js.objectForKeyedSubscript("rig")?.invokeMethod(name, withArguments: args) }
  func fetch(_ id: Int, _ path: String) {
    guard let url = URL(string: path, relativeTo: home) else { return }
    quiet.dataTask(with: url) { data, answer, error in DispatchQueue.main.async {
      self.call("fetched", [id, (answer as? HTTPURLResponse)?.statusCode ?? 0, data.map { String(decoding: $0, as: UTF8.self) } ?? error?.localizedDescription ?? ""])
    } }.resume()
  }
  func listen(_ id: Int, _ path: String, _ last: String) {
    guard let url = URL(string: path, relativeTo: home) else { return }
    var ask = URLRequest(url: url); ask.timeoutInterval = 1e7
    if !last.isEmpty { ask.setValue(last, forHTTPHeaderField: "Last-Event-ID") }
    let task = web.dataTask(with: ask); open[task.taskIdentifier] = (id, task, Data()); task.resume()
  }
  func hush(_ id: Int) { for (key, one) in open where one.id == id { one.task.cancel(); open[key] = nil } }
  func urlSession(_ s: URLSession, dataTask t: URLSessionDataTask, didReceive r: URLResponse, completionHandler go: @escaping (URLSession.ResponseDisposition) -> Void) {
    if let one = open[t.taskIdentifier] { call("opened", [one.id, (r as? HTTPURLResponse)?.statusCode == 200]) }
    go(.allow)
  }
  func urlSession(_ s: URLSession, dataTask t: URLSessionDataTask, didReceive data: Data) {
    guard var one = open[t.taskIdentifier] else { return }
    // A letter of several bytes may be cut in two, so only whole lines go on.
    one.rest.append(data)
    if let end = one.rest.lastIndex(of: 10) { let ready = one.rest[...end]; one.rest = Data(one.rest[(end + 1)...]); open[t.taskIdentifier] = one; call("took", [one.id, String(decoding: ready, as: UTF8.self)]) }
    else { open[t.taskIdentifier] = one }
  }
  func urlSession(_ s: URLSession, task t: URLSessionTask, didCompleteWithError e: Error?) { if let one = open.removeValue(forKey: t.taskIdentifier) { call("ended", [one.id]) } }
}

final class City: NSOpenGLView {
  var held = 0
  override var acceptsFirstResponder: Bool { true }
  func send(_ type: String, _ e: NSEvent, _ buttons: Int, _ dx: Double = 0, _ dy: Double = 0) {
    let p = convert(e.locationInWindow, from: nil)
    js.objectForKeyedSubscript("rig")?.invokeMethod("mouse", withArguments: [type, p.x, bounds.height - p.y, buttons, e.modifierFlags.contains(.shift), dx, dy])
  }
  override func mouseDown(with e: NSEvent) { held = 1; send("down", e, 1) }
  override func mouseDragged(with e: NSEvent) { send("move", e, 1) }
  override func mouseUp(with e: NSEvent) { held = 0; send("up", e, 0) }
  override func rightMouseDown(with e: NSEvent) { held = 2; send("down", e, 2) }
  override func rightMouseDragged(with e: NSEvent) { send("move", e, 2) }
  override func rightMouseUp(with e: NSEvent) { held = 0; send("up", e, 0) }
  override func mouseMoved(with e: NSEvent) { if held == 0 { send("move", e, 0) } }
  override func mouseExited(with e: NSEvent) { send("leave", e, 0) }
  override func scrollWheel(with e: NSEvent) { let k = e.hasPreciseScrollingDeltas ? 1.0 : 20.0; send("wheel", e, 0, -e.scrollingDeltaX * k, -e.scrollingDeltaY * k) }
  override func magnify(with e: NSEvent) { send("wheel", e, 0, 0, -e.magnification * 600) }
  override func updateTrackingAreas() {
    trackingAreas.forEach(removeTrackingArea)
    addTrackingArea(NSTrackingArea(rect: bounds, options: [.mouseMoved, .mouseEnteredAndExited, .activeInKeyWindow], owner: self)); super.updateTrackingAreas()
  }
  func key(_ type: String, _ e: NSEvent) {
    guard !e.modifierFlags.contains(.command), let first = e.charactersIgnoringModifiers, !first.isEmpty else { return }
    let name = [123: "ArrowLeft", 124: "ArrowRight", 125: "ArrowDown", 126: "ArrowUp", 53: "Escape"][Int(e.keyCode)] ?? first
    js.objectForKeyedSubscript("rig")?.invokeMethod("key", withArguments: [type, name])
  }
  override func keyDown(with e: NSEvent) { key("keydown", e) }
  override func keyUp(with e: NSEvent) { key("keyup", e) }
}
final class Names: NSView {
  override var isFlipped: Bool { true }
  override func hitTest(_ p: NSPoint) -> NSView? { nil }
  var tags: [(text: NSAttributedString, at: NSPoint, sign: Bool)] = [] { didSet { needsDisplay = true } }
  override func draw(_ r: NSRect) {
    for tag in tags {
      let size = tag.text.size(), box = NSRect(x: tag.at.x - size.width / 2 - 10, y: tag.at.y - size.height - 9, width: size.width + 20, height: size.height + 9)
      (tag.sign ? NSColor(red: 0.11, green: 0.12, blue: 0.13, alpha: 0.96) : NSColor(red: 0.96, green: 0.93, blue: 0.86, alpha: 0.96)).setFill()
      NSBezierPath(roundedRect: box, xRadius: 4, yRadius: 4).fill(); tag.text.draw(at: NSPoint(x: box.minX + 10, y: box.minY + 4.5))
    }
  }
}

final class Shell: NSObject, NSApplicationDelegate, NSWindowDelegate {
  var window: NSWindow!, city: City!, names: Names!, timer: Timer?, last = CGSize.zero, pixels = [0, 0], drawn = 0, spent = 0.0
  var stage: JSValue { js.objectForKeyedSubscript("rig") }

  func applicationDidFinishLaunching(_ n: Notification) {
    let want: [Int] = [NSOpenGLPFAOpenGLProfile, NSOpenGLProfileVersion4_1Core, NSOpenGLPFADoubleBuffer, NSOpenGLPFAAccelerated, NSOpenGLPFAColorSize, 24, NSOpenGLPFADepthSize, 24, NSOpenGLPFASampleBuffers, 1, NSOpenGLPFASamples, 4, 0]
    guard let format = NSOpenGLPixelFormat(attributes: want.map { NSOpenGLPixelFormatAttribute($0) }) else { fail("This Mac offers no OpenGL 4.1.") }
    let screen = NSScreen.main?.visibleFrame.size ?? NSSize(width: 1400, height: 900), frame = NSRect(x: 0, y: 0, width: min(1400, screen.width * 0.9), height: min(900, screen.height * 0.9))
    window = NSWindow(contentRect: frame, styleMask: [.titled, .closable, .miniaturizable, .resizable], backing: .buffered, defer: false)
    window.title = "Code Harbor"; window.delegate = self; window.isReleasedWhenClosed = false; window.minSize = NSSize(width: 380, height: 320); window.acceptsMouseMovedEvents = true
    let all = NSView(frame: frame); all.wantsLayer = true; window.contentView = all
    city = City(frame: frame, pixelFormat: format); city.wantsBestResolutionOpenGLSurface = true; names = Names(frame: frame); names.wantsLayer = true
    for v in [city!, names!] as [NSView] { v.autoresizingMask = [.width, .height]; all.addSubview(v) }
    window.center(); window.makeKeyAndOrderFront(nil); window.makeFirstResponder(city); NSApp.activate(ignoringOtherApps: true)
    guard let gl = city.openGLContext else { fail("OpenGL did not start.") }
    gl.makeCurrentContext(); var one: GLint = 1; gl.setValues(&one, for: .swapInterval); glGenVertexArrays(1, &plainArray); glBindVertexArray(plainArray)
    load()
    timer = Timer(timeInterval: 1 / 60, repeats: true) { [weak self] _ in self?.frame() }; RunLoop.main.add(timer!, forMode: .common)
  }
  func applicationShouldTerminateAfterLastWindowClosed(_ app: NSApplication) -> Bool { true }

  func load() {
    defineGraphics()
    let host = JSValue(newObjectIn: js)!, wire = Wire()
    host.setObject(gl, forKeyedSubscript: "gl" as NSString)
    host.setObject({ (CACurrentMediaTime() - began) * 1000 } as @convention(block) () -> Double, forKeyedSubscript: "now" as NSString)
    host.setObject({ note($0) } as @convention(block) (String) -> Void, forKeyedSubscript: "log" as NSString)
    host.setObject({ wire.fetch($0, $1) } as @convention(block) (Int, String) -> Void, forKeyedSubscript: "fetch" as NSString)
    host.setObject({ wire.listen($0, $1, $2) } as @convention(block) (Int, String, String) -> Void, forKeyedSubscript: "listen" as NSString)
    host.setObject({ wire.hush($0) } as @convention(block) (Int) -> Void, forKeyedSubscript: "hush" as NSString)
    js.setObject(host, forKeyedSubscript: "host" as NSString)
    let here = URL(fileURLWithPath: CommandLine.arguments[0]).deletingLastPathComponent().appendingPathComponent("stage.js")
    func run(_ name: String, _ code: String?) { guard let code else { fail(name + " could not be read.") }; js.evaluateScript(code, withSourceURL: URL(string: name)) }
    run("stage.js", try? String(contentsOf: here, encoding: .utf8)); size()
    guard let page = read(home.appendingPathComponent("index.html")), let list = stage.invokeMethod("page", withArguments: [page]).toString(),
          let scripts = try? JSONDecoder().decode([String].self, from: Data(list.utf8)) else { fail("The map does not answer.") }
    for name in scripts { run(name, read(home.appendingPathComponent(name))) }
    js.evaluateScript("rig.ready()"); isLoaded = true
  }
  // The scripts may draw at less than the full resolution. The system scales that up.
  func size() {
    let s = city.bounds.size; guard s != last else { return }
    last = s; stage.invokeMethod("resize", withArguments: [s.width, s.height, window.backingScaleFactor])
  }
  func frame() {
    city.openGLContext?.makeCurrentContext(); size()
    let from = CACurrentMediaTime(), hidden = !window.occlusionState.contains(.visible)
    guard let out = stage.invokeMethod("frame", withArguments: [hidden]), out.isArray, let now = out.toArray() as? [Int], let gl = city.openGLContext else { return }
    if now != pixels, let c = gl.cglContextObj {
      pixels = now; var wide = [GLint(now[0]), GLint(now[1])]; CGLSetParameter(c, kCGLCPSurfaceBackingSize, &wide); CGLEnable(c, kCGLCESurfaceBackingSize); gl.update()
    }
    gl.flushBuffer(); drawn += 1; spent += CACurrentMediaTime() - from
    if let list = stage.invokeMethod("names", withArguments: []), list.isString, let all = try? JSONSerialization.jsonObject(with: Data(list.toString().utf8)) as? [[Any]] {
      names.tags = all.compactMap { one in
        guard one.count == 4, let text = one[0] as? String, let x = one[1] as? Double, let y = one[2] as? Double else { return nil }
        let sign = (one[3] as? Int) == 1
        return (NSAttributedString(string: text, attributes: [.font: NSFont.systemFont(ofSize: sign ? 15 : 12.5, weight: .semibold), .foregroundColor: sign ? NSColor.white : NSColor(white: 0.12, alpha: 1)]), NSPoint(x: x, y: y), sign)
      }
    }
    if !isReady, stage.invokeMethod("shown", withArguments: []).toBool() { isReady = true; window.title = stage.invokeMethod("title", withArguments: []).toString(); print("ready"); fflush(stdout) }
  }
}

func menus() -> NSMenu {
  let bar = NSMenu()
  for (title, items) in [("Code Harbor", [("Hide Code Harbor", #selector(NSApplication.hide(_:)), "h"), ("Quit Code Harbor", #selector(NSApplication.terminate(_:)), "q")]),
                         ("Window", [("Close", #selector(NSWindow.performClose(_:)), "w"), ("Minimize", #selector(NSWindow.performMiniaturize(_:)), "m")])] {
    let menu = NSMenu(title: title), top = NSMenuItem()
    for (name, action, key) in items { menu.addItem(withTitle: name, action: action, keyEquivalent: key) }
    top.submenu = menu; bar.addItem(top)
  }
  return bar
}

let app = NSApplication.shared, shell = Shell()
app.setActivationPolicy(.regular); app.mainMenu = menus(); app.delegate = shell
DispatchQueue.global().async {
  while let line = readLine() {
    #if TESTING
    let parts = line.split(separator: " ", maxSplits: 1).map(String.init)
    DispatchQueue.main.async {
      if parts[0] == "run" { print("= " + (js.evaluateScript(parts[1])?.toString() ?? "")) }
      if parts[0] == "speed" { print("= \(shell.drawn) pictures, \(shell.spent / Double(max(1, shell.drawn)) * 1000) ms each"); shell.drawn = 0; shell.spent = 0 }
      if parts[0] == "window" { print("= \(shell.window.windowNumber)") }
      fflush(stdout)
    }
    #endif
    _ = line
  }
  DispatchQueue.main.async { NSApp.terminate(nil) }
}
app.run()
