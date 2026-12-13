using System;
using System.Diagnostics;
using System.Drawing;
using System.IO;
using System.Threading;
using System.Windows.Forms;
using System.Reflection;

[assembly: AssemblyTitle("WILL OS Codex")]
[assembly: AssemblyProduct("WILL OS")]
[assembly: AssemblyDescription("Private, local Codex companion for WILL OS")]

internal sealed class CodexTray : ApplicationContext
{
    const string Site = "https://will-os.limziwei2004.workers.dev/app/lab/codex";
    readonly NotifyIcon tray = new NotifyIcon();
    readonly ToolStripMenuItem state = new ToolStripMenuItem("Starting companion...");
    readonly System.Windows.Forms.Timer timer = new System.Windows.Forms.Timer();
    Process child;
    volatile bool ready;
    static void OpenSite() {
        Process.Start(new ProcessStartInfo(Site) { UseShellExecute = true });
    }
    public CodexTray() {
        state.Enabled = false;
        var menu = new ContextMenuStrip();
        menu.Items.Add(state);
        menu.Items.Add("Open Codex in WILL OS", null, delegate { OpenSite(); });
        menu.Items.Add("Restart companion", null, delegate { Stop(); Start(); });
        menu.Items.Add(new ToolStripSeparator());
        menu.Items.Add("Quit WILL OS Codex", null, delegate { ExitThread(); });
        tray.ContextMenuStrip = menu;
        tray.Icon = SystemIcons.Application;
        tray.Text = "WILL OS Codex";
        tray.DoubleClick += delegate { OpenSite(); };
        tray.Visible = true;
        timer.Interval = 1000;
        timer.Tick += delegate {
            string label = child == null || child.HasExited ? "Offline - restart companion" :
                          ready ? "Ready on this PC" : "Starting companion...";
            state.Text = label;
            tray.Text = "WILL OS Codex - " + label;
        };
        timer.Start();
        Start();
    }
    void Start() {
        ready = false;
        string location = AppDomain.CurrentDomain.BaseDirectory;
        var start = new ProcessStartInfo {
            FileName = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.ProgramFiles), @"nodejs\node.exe"),
            Arguments = "companion.mjs --tray",
            WorkingDirectory = location,
            UseShellExecute = false,
            RedirectStandardInput = true,
            RedirectStandardOutput = true,
            RedirectStandardError = true,
            CreateNoWindow = true
        };
        start.EnvironmentVariables.Remove("NODE_OPTIONS");
        start.EnvironmentVariables.Remove("NODE_PATH");
        start.EnvironmentVariables.Remove("OPENAI_API_KEY");
        start.EnvironmentVariables.Remove("CODEX_API_KEY");
        try {
            var process = new Process { StartInfo = start };
            process.OutputDataReceived += delegate(object sender, DataReceivedEventArgs args) {
                if (sender == child && args.Data == "WILL OS ready") ready = true;
            };
            process.Start();
            child = process;
            child.BeginOutputReadLine();
            child.BeginErrorReadLine();
        } catch {
            Stop();
            tray.ShowBalloonTip(5000, "WILL OS Codex", "Check your Node.js installation and restart the companion.", ToolTipIcon.Warning);
        }
    }
    void Stop() {
        if (child == null) return;
        try {
            if (!child.HasExited) {
                child.StandardInput.Close();
                if (!child.WaitForExit(4000)) child.Kill();
            }
        } catch (InvalidOperationException) { } catch (IOException) { }
        child.Dispose();
        child = null;
    }
    protected override void ExitThreadCore() {
        timer.Stop();
        Stop();
        tray.Visible = false;
        tray.Dispose();
        base.ExitThreadCore();
    }
    [STAThread]
    public static void Main() {
        bool created;
        using (var instance = new Mutex(true, @"Local\WillOsCodexTray", out created)) {
            if (!created) { OpenSite(); return; }
            Application.EnableVisualStyles();
            Application.Run(new CodexTray());
        }
    }
}
