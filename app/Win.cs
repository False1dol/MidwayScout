// Takes pictures of Dota's window and draws the click-through overlay. Never touches the game's memory or sends it input. C# 5.
using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.Drawing;
using System.Drawing.Imaging;
using System.Globalization;
using System.IO;
using System.Runtime.InteropServices;
using System.Windows;
using System.Windows.Controls;
using System.Windows.Interop;
using System.Windows.Media;
using System.Windows.Shapes;

namespace Midway
{
    [StructLayout(LayoutKind.Sequential)] public struct Box { public int Left, Top, Right, Bottom; }
    [StructLayout(LayoutKind.Sequential)] public struct Pt { public int X, Y; }

    public static class Native
    {
        [DllImport("user32.dll")] static extern IntPtr GetForegroundWindow();
        [DllImport("user32.dll")] static extern uint GetWindowThreadProcessId(IntPtr h, out uint pid);
        [DllImport("user32.dll")] static extern bool GetClientRect(IntPtr h, out Box r);
        [DllImport("user32.dll")] static extern bool ClientToScreen(IntPtr h, ref Pt p);
        [DllImport("user32.dll")] static extern bool IsIconic(IntPtr h);
        [DllImport("user32.dll")] static extern bool IsWindow(IntPtr h);
        [DllImport("user32.dll")] static extern IntPtr MonitorFromWindow(IntPtr h, uint f);
        [DllImport("user32.dll")] public static extern bool SetProcessDPIAware();
        [DllImport("user32.dll")] public static extern int GetWindowLong(IntPtr h, int i);
        [DllImport("user32.dll")] public static extern int SetWindowLong(IntPtr h, int i, int v);
        [DllImport("user32.dll")] public static extern bool SetWindowPos(IntPtr h, IntPtr after, int x, int y, int w, int t, uint f);
        [DllImport("user32.dll")] public static extern bool SetWindowDisplayAffinity(IntPtr h, uint a);

        static IntPtr last = IntPtr.Zero; static uint lastPid; static bool lastIs;
        /// Dota's window when it can be seen: in front, or on another screen than the window in front
        public static IntPtr Dota()
        {
            IntPtr f = GetForegroundWindow(); if (f == IntPtr.Zero) return IntPtr.Zero;
            uint pid; GetWindowThreadProcessId(f, out pid);
            if (pid != lastPid) { lastPid = pid; try { using (Process p = Process.GetProcessById((int)pid)) lastIs = p.ProcessName.Equals("dota2", StringComparison.OrdinalIgnoreCase); } catch (Exception) { lastIs = false; } }
            if (lastIs) { last = f; return f; }
            if (last == IntPtr.Zero || !IsWindow(last) || IsIconic(last)) return IntPtr.Zero;
            return MonitorFromWindow(last, 2) != MonitorFromWindow(f, 2) ? last : IntPtr.Zero;
        }
        [DllImport("user32.dll")] static extern bool GetCursorPos(out Pt p);
        /// where the mouse points, as fractions of the game window
        public static string Mouse(Box b)
        {
            Pt p; if (!GetCursorPos(out p) || b.Right <= b.Left || b.Bottom <= b.Top) return "";
            return string.Format(CultureInfo.InvariantCulture, "[{0:0.000},{1:0.000}]", (p.X - b.Left) / (double)(b.Right - b.Left), (p.Y - b.Top) / (double)(b.Bottom - b.Top));
        }
        /// the mouse in pixels of the whole screen, and whether this window is the one in front
        public static bool Point(IntPtr h, out Pt p) { p = new Pt(); return GetForegroundWindow() == h && GetCursorPos(out p); }
        public static bool Area(IntPtr h, out Box b)
        {
            Pt p = new Pt(); b = new Box();
            if (!GetClientRect(h, out b) || !ClientToScreen(h, ref p) || b.Right < 640 || b.Bottom < 400) return false;
            b.Left = p.X; b.Top = p.Y; b.Right += p.X; b.Bottom += p.Y; return true;
        }
    }

    public static class Screen
    {
        public static int W, H;          // size of the last picture
        public static bool Black;        // the last picture was empty
        /// picture of a part of the screen (fractions of the window), at most `max` pixels wide (exactly that wide when negative), as BMP
        public static byte[] Grab(Box b, double l, double t, double r, double d, int max)
        {
            int fw = b.Right - b.Left, fh = b.Bottom - b.Top;
            int x = b.Left + (int)(fw * l), y = b.Top + (int)(fh * t), w = Math.Max(40, (int)(fw * (r - l))), h = Math.Max(40, (int)(fh * (d - t)));
            using (Bitmap full = new Bitmap(w, h, System.Drawing.Imaging.PixelFormat.Format32bppRgb))
            {
                using (Graphics g = Graphics.FromImage(full)) g.CopyFromScreen(x, y, 0, 0, new System.Drawing.Size(w, h), CopyPixelOperation.SourceCopy);
                int lit = 0; for (int i = 1; i < 12; i++) for (int j = 1; j < 12; j++) { System.Drawing.Color c = full.GetPixel(w * i / 12, h * j / 12); if (c.R + c.G + c.B > 12) lit++; }
                Black = lit == 0;
                if (max > 0 && w <= max) { W = w; H = h; return Bytes(full); }
                max = Math.Abs(max); int nw = max, nh = (int)Math.Round((double)h * max / w);
                using (Bitmap small = new Bitmap(nw, nh, System.Drawing.Imaging.PixelFormat.Format32bppRgb))
                {
                    using (Graphics g = Graphics.FromImage(small)) { g.InterpolationMode = System.Drawing.Drawing2D.InterpolationMode.HighQualityBicubic; g.DrawImage(full, 0, 0, nw, nh); }
                    W = nw; H = nh; return Bytes(small);
                }
            }
        }
        /// several parts of one and the same moment: rows of left, top, right, bottom, width as for Grab. Shrinking and enlarging is done side by side
        public static byte[][] Many(Box b, double[][] parts, out int[] ws, out int[] hs)
        {
            int fw = b.Right - b.Left, fh = b.Bottom - b.Top, n = parts.Length; byte[][] o = new byte[n][]; int[] a = new int[n], c = new int[n];
            using (Bitmap full = new Bitmap(fw, fh, System.Drawing.Imaging.PixelFormat.Format32bppRgb))
            {
                using (Graphics g = Graphics.FromImage(full)) g.CopyFromScreen(b.Left, b.Top, 0, 0, new System.Drawing.Size(fw, fh), CopyPixelOperation.SourceCopy);
                int lit = 0; for (int i = 1; i < 12; i++) for (int j = 1; j < 12; j++) { System.Drawing.Color q = full.GetPixel(fw * i / 12, fh * j / 12); if (q.R + q.G + q.B > 12) lit++; }
                Black = lit == 0; Bitmap[] cut = new Bitmap[n];
                for (int i = 0; i < n; i++) { double[] p = parts[i]; cut[i] = full.Clone(new System.Drawing.Rectangle((int)(fw * p[0]), (int)(fh * p[1]), Math.Min(fw - (int)(fw * p[0]), Math.Max(40, (int)(fw * (p[2] - p[0])))), Math.Min(fh - (int)(fh * p[1]), Math.Max(40, (int)(fh * (p[3] - p[1]))))), System.Drawing.Imaging.PixelFormat.Format32bppRgb); }
                System.Threading.Tasks.Parallel.For(0, n, i =>
                {
                    using (Bitmap one = cut[i])
                    {
                        int max = (int)parts[i][4]; if (max > 0 && one.Width <= max) { a[i] = one.Width; c[i] = one.Height; o[i] = Bytes(one); return; }
                        max = Math.Abs(max); a[i] = max; c[i] = (int)Math.Round((double)one.Height * max / one.Width);
                        using (Bitmap small = new Bitmap(a[i], c[i], System.Drawing.Imaging.PixelFormat.Format32bppRgb)) { using (Graphics g = Graphics.FromImage(small)) { g.InterpolationMode = System.Drawing.Drawing2D.InterpolationMode.HighQualityBicubic; g.DrawImage(one, 0, 0, a[i], c[i]); } o[i] = Bytes(small); }
                    }
                });
            }
            ws = a; hs = c; W = a[0]; H = c[0]; return o;
        }
        static int[] kept = new int[0], fresh = new int[0];
        /// how many small spots of the shop differ from the picture that was last read enlarged. Takes the full picture that Grab just made
        public static int Moved(byte[] bmp, int w, int h, double half)
        {
            int at = BitConverter.ToInt32(bmp, 10), row = w * 4, x0 = (int)(w * (0.5 - half)), x1 = (int)(w * (0.5 + half)), y0 = (int)(h * 0.1), y1 = (int)(h * 0.84), size = Math.Max(4, h / 120), nx = (x1 - x0) / size, ny = (y1 - y0) / size, n = 0;
            fresh = new int[nx * ny];
            for (int j = 0; j < ny; j++) for (int i = 0; i < nx; i++)
            {
                int sum = 0, c = 0;
                for (int y = 0; y < size; y += 2) for (int x = 0; x < size; x += 2) { int q = at + (h - 1 - (y0 + j * size + y)) * row + (x0 + i * size + x) * 4; sum += bmp[q] + bmp[q + 1] + bmp[q + 2]; c++; }
                fresh[j * nx + i] = sum / c;
            }
            if (kept.Length != fresh.Length) return fresh.Length;
            for (int i = 0; i < fresh.Length; i++) if (Math.Abs(fresh[i] - kept[i]) > 36) n++;
            return n;
        }
        /// the picture given to Moved is now the one that was read enlarged
        public static void Settle() { kept = fresh; }
        /// how many hearts on the LIVES card are full: the width of bright red left of the "+1", divided by the width of one heart
        public static int Hearts(Box b, double x, double y)
        {
            double k = (b.Bottom - b.Top) / 1080.0; int cx = b.Left + (int)((b.Right - b.Left) * x), cy = b.Top + (int)((b.Bottom - b.Top) * y);
            int w = (int)(100 * k), h = Math.Max(3, (int)(10 * k));
            using (Bitmap p = new Bitmap(w, h, System.Drawing.Imaging.PixelFormat.Format32bppRgb))
            {
                using (Graphics g = Graphics.FromImage(p)) g.CopyFromScreen(cx - (int)(75 * k), cy + (int)(51 * k), 0, 0, new System.Drawing.Size(w, h), CopyPixelOperation.SourceCopy);
                return CountHearts(p, k);
            }
        }
        /// brightness (0 to 765) down the left edge of the cards on the right: a bought card is nearly black. One number per 8 rows, from row 150 of 1080
        public static string Edge(Box b, double x)
        {
            double k = (b.Bottom - b.Top) / 1080.0; int cx = b.Left + (int)((b.Right - b.Left) * x), w = Math.Max(3, (int)(4 * k)), h = (int)(560 * k);
            System.Text.StringBuilder s = new System.Text.StringBuilder();
            using (Bitmap p = new Bitmap(w, h, System.Drawing.Imaging.PixelFormat.Format32bppRgb))
            {
                using (Graphics g = Graphics.FromImage(p)) g.CopyFromScreen(cx - (int)(131 * k), b.Top + (int)(150 * k), 0, 0, new System.Drawing.Size(w, h), CopyPixelOperation.SourceCopy);
                for (int i = 0; i < 70; i++) { int y = Math.Min(h - 1, (int)((i * 8 + 4) * k)), n = 0; for (int j = 0; j < w; j++) { System.Drawing.Color c = p.GetPixel(j, y); n += c.R + c.G + c.B; } s.Append(i > 0 ? "," : "").Append(n / w); }
            }
            return s.ToString();
        }
        public static int CountHearts(Bitmap p, double k)
        {
            int red = 0;
            for (int i = 0; i < p.Width; i++) { int n = 0; for (int j = 0; j < p.Height; j++) { System.Drawing.Color c = p.GetPixel(i, j); if (c.R > 90 && c.R > c.G * 2 && c.R > c.B * 2) n++; } if (n * 2 >= p.Height) red++; }
            return (int)Math.Round(red / (22.0 * k));
        }
        static byte[] Bytes(Bitmap b) { using (MemoryStream m = new MemoryStream()) { b.Save(m, ImageFormat.Bmp); return m.ToArray(); } }
    }

    /// Recognises small game pictures on the screen by comparing them with the pictures in the img folder: allies at the top left, items of a watched hero.
    public static class Look
    {
        static Dictionary<string, double[]> heroes, items, souvenirs;
        // a picture shrunk to a few colours, without its average colour, at length 1
        static double[] Feel(Bitmap from, RectangleF part, int w, int h, out double spread)
        {
            double[] v = new double[w * h * 3];
            using (Bitmap s = new Bitmap(w, h, System.Drawing.Imaging.PixelFormat.Format24bppRgb))
            {
                using (Graphics g = Graphics.FromImage(s)) { g.InterpolationMode = System.Drawing.Drawing2D.InterpolationMode.HighQualityBicubic; g.PixelOffsetMode = System.Drawing.Drawing2D.PixelOffsetMode.HighQuality; g.DrawImage(from, new RectangleF(0, 0, w, h), part, GraphicsUnit.Pixel); }
                for (int y = 0; y < h; y++) for (int x = 0; x < w; x++) { System.Drawing.Color c = s.GetPixel(x, y); int i = (y * w + x) * 3; v[i] = c.R; v[i + 1] = c.G; v[i + 2] = c.B; }
            }
            double all = 0;
            for (int k = 0; k < 3; k++) { double m = 0; for (int i = k; i < v.Length; i += 3) m += v[i]; m /= w * h; for (int i = k; i < v.Length; i += 3) { v[i] -= m; all += v[i] * v[i]; } }
            spread = Math.Sqrt(all / v.Length); double n = Math.Sqrt(all); if (n > 0) for (int i = 0; i < v.Length; i++) v[i] /= n;
            return v;
        }
        static Dictionary<string, double[]> Load(string kind, double l, double t, double r, double d, int w, int h)
        {
            Dictionary<string, double[]> o = new Dictionary<string, double[]>(); if (!Directory.Exists(Overlay.Img)) return o;
            foreach (string f in Directory.GetFiles(Overlay.Img, kind + "_*.png"))
            {
                string id = System.IO.Path.GetFileNameWithoutExtension(f).Substring(2); if (id.StartsWith("recipe")) continue;
                try { using (Bitmap b = new Bitmap(f)) { double s; o[id] = Feel(b, new RectangleF((float)(b.Width * l), (float)(b.Height * t), (float)(b.Width * (r - l)), (float)(b.Height * (d - t))), w, h, out s); } } catch (Exception) { }
            }
            return o;
        }
        static string Best(Dictionary<string, double[]> set, double[] v, out double first, out double second)
        {
            string id = ""; first = -1; second = -1;
            foreach (KeyValuePair<string, double[]> q in set) { double s = 0; for (int i = 0; i < v.Length; i++) s += v[i] * q.Value[i]; if (s > first) { second = first; first = s; id = q.Key; } else if (s > second) second = s; }
            return id;
        }
        static Bitmap Cut(Box b, double x, double y, double w, double h)
        {
            Bitmap p = new Bitmap(Math.Max(1, (int)Math.Round(w)), Math.Max(1, (int)Math.Round(h)), System.Drawing.Imaging.PixelFormat.Format24bppRgb);
            using (Graphics g = Graphics.FromImage(p)) g.CopyFromScreen(b.Left + (int)Math.Round(x), b.Top + (int)Math.Round(y), 0, 0, p.Size, CopyPixelOperation.SourceCopy); return p;
        }
        /// the heroes in the row at the top left, as "a","b". Your own large portrait is left out; when all four are equal, all are given
        public static string Allies(Box b) { double k = (b.Bottom - b.Top) / 1080.0; using (Bitmap p = Cut(b, 0, 0, 480 * k, 76 * k)) return AlliesIn(p, k); }
        public static string AlliesIn(Bitmap p, double k)
        {
            if (heroes == null) heroes = Load("h", .15, .10, .90, .85, 24, 14);
            string best = "", lives = ""; double top = 0;
            foreach (int[] row in new int[][] { new int[] { 268, 343, 418 }, new int[] { 166, 241, 316, 391 } })
            {
                string s = "", l = ""; double sum = 0; int n;
                if (row.Length == 3 && (n = HeartsAt(p, k, 194, 68)) >= 0) l = "[\"me\"," + n + "]";
                foreach (int x in row) { double a, c, z; string id = Best(heroes, Feel(p, new RectangleF((float)((x + 7) * k), (float)(12 * k), (float)(56 * k), (float)(31 * k)), 24, 14, out z), out a, out c); if (a >= .70 && a - c >= .20) { s += (s == "" ? "" : ",") + "\"" + id + "\""; sum += a; if ((n = HeartsAt(p, k, x + 13, 53)) >= 0) l += (l == "" ? "" : ",") + "[\"" + id + "\"," + n + "]"; } }
                if (sum > top || (top == 0 && lives == "")) { top = sum; best = s; lives = l; }
            }
            Lives = lives; return best;
        }
        /// the hearts under the portraits from the last look, as ["hero",2], with "me" for your own large portrait
        public static string Lives = "";
        /// how many of the three or four hearts of one portrait are full, -1 when they are not all visible. x: the first of three
        static int HeartsAt(Bitmap p, double k, double x, double y)
        {
            int n = 3; if (Heart(p, k, x - 13, y) > 0 && Heart(p, k, x + 46, y) > 0) { n = 4; x -= 8; }
            else if (Heart(p, k, x - 5, y) == 0 && Heart(p, k, x + 37, y) == 0) { n = 2; x += 8; }
            int full = 0; bool gap = false;
            for (int i = 0; i < n; i++) { int h = Heart(p, k, x + 16 * i, y); if (h == 0 || (h == 2 && gap)) return -1; if (h == 2) full++; else gap = true; }
            return full;
        }
        /// 2 for a full heart, 1 for an empty one, 0 for none
        static int Heart(Bitmap p, double k, double x, double y)
        {
            int r = 0, g = 0, b = 0, c = 0, cx = (int)Math.Round(x * k), cy = (int)Math.Round(y * k), d = Math.Max(1, (int)Math.Round(2 * k));
            for (int j = Math.Max(0, cy - d); j <= Math.Min(p.Height - 1, cy + d); j++) for (int i = Math.Max(0, cx - d); i <= Math.Min(p.Width - 1, cx + d); i++) { System.Drawing.Color q = p.GetPixel(i, j); r += q.R; g += q.G; b += q.B; c++; }
            if (c == 0) return 0; r /= c; g /= c; b /= c;
            if (r > 95 && r > 2 * g && r > 2 * b) return 2;
            return r > 34 && r < 70 && r - g > 12 && r - b > 14 && g < 40 ? 1 : 0;
        }
        /// the six main slots of the hero that is shown at the bottom: item names, "" for an empty slot, "?" when not sure
        public static string Items(Box b) { double k = (b.Bottom - b.Top) / 1080.0; using (Bitmap p = Cut(b, (b.Right - b.Left) / 2.0 + 140 * k, 936 * k, 230 * k, 106 * k)) return ItemsIn(p, k); }
        public static string ItemsIn(Bitmap p, double k)
        {
            if (items == null) items = Load("i", .035, .045, .965, .955, 24, 18);
            string best = ""; double top = -1;
            foreach (int shift in new int[] { 0, 14 })
            {
                string s = ""; double sum = 0;
                for (int i = 0; i < 6; i++)
                {
                    double a, c, z; double[] v = Feel(p, new RectangleF((float)((7 + 66 * (i % 3) + shift + 2) * k), (float)((7 + 47 * (i / 3) + 2) * k), (float)(57 * k), (float)(41 * k)), 24, 18, out z);
                    string id = Best(items, v, out a, out c); if (z < 22) { id = ""; sum += .7; } else { sum += a; if (a < .70 || a - c < .04) id = "?"; }
                    s += (i > 0 ? "," : "") + "\"" + id + "\"";
                }
                if (sum > top) { top = sum; best = s; }
            }
            return best;
        }
        /// the round souvenir pictures of the hero that is shown at the bottom, as "a","b", "?" when not sure. The row is centred, so its middle is known and not how many there are
        public static string Souvenirs(Box b) { double k = (b.Bottom - b.Top) / 1080.0; using (Bitmap p = Cut(b, (b.Right - b.Left) / 2.0 + 480 * k, 1004 * k, 260 * k, 60 * k)) return SouvenirsIn(p, k); }
        public static string SouvenirsIn(Bitmap p, double k)
        {
            if (souvenirs == null) souvenirs = Load("v", .17, .17, .83, .83, 20, 20);
            string best = ""; double top = 0; string[] seen = new string[11]; double[] sure = new double[11];
            for (int i = 0; i < 11; i++)
            {
                // places half a picture apart; a square inside the circle, in two sizes
                sure[i] = -1; seen[i] = "?";
                foreach (double r in new double[] { 14.5, 13.2 })
                {
                    double a, c, z; double[] v = Feel(p, new RectangleF((float)((130 + (i - 5) * 22 - r) * k), (float)((30 - r) * k), (float)(2 * r * k), (float)(2 * r * k)), 20, 20, out z);
                    string id = Best(souvenirs, v, out a, out c); if (z > 12 && a > sure[i] && a >= .82 && a - c >= .12) { sure[i] = a; seen[i] = id; }
                }
            }
            for (int n = 1; n <= 6; n++)
            {
                string s = ""; double sum = 0; int hit = 0;
                for (int i = 0; i < n; i++) { int at = 5 - (n - 1) + 2 * i; if (sure[at] > 0) { sum += sure[at]; hit++; } else sum -= .6; s += (i > 0 ? "," : "") + "\"" + seen[at] + "\""; }
                if (hit * 2 >= n && sum > top) { top = sum; best = s; }
            }
            return best;
        }
        /// the gold number at the bottom right, three times as large. Inverted reads best, but misses some round numbers that the plain one has
        public static byte[] Gold(Box b, bool invert) { double k = (b.Bottom - b.Top) / 1080.0; using (Bitmap p = Cut(b, b.Right - b.Left - 108 * k, 1028 * k, 98 * k, 36 * k)) return GoldIn(p, k, invert); }
        public static byte[] GoldIn(Bitmap p, double k, bool invert)
        {
            int w = (int)(294), h = (int)(108), e = invert ? 40 : 0;
            using (Bitmap o = new Bitmap(w + 2 * e, h + 2 * e, System.Drawing.Imaging.PixelFormat.Format32bppRgb))
            {
                using (Graphics g = Graphics.FromImage(o)) { g.Clear(System.Drawing.Color.White); g.InterpolationMode = System.Drawing.Drawing2D.InterpolationMode.HighQualityBicubic; g.PixelOffsetMode = System.Drawing.Drawing2D.PixelOffsetMode.HighQuality; g.DrawImage(p, new RectangleF(e, e, w, h), new RectangleF(0, 0, p.Width, p.Height), GraphicsUnit.Pixel); }
                if (invert)
                {
                    int lo = 255, hi = 0; int[] v = new int[w * h];
                    for (int y = 0; y < h; y++) for (int x = 0; x < w; x++) { int c = o.GetPixel(x + e, y + e).G; v[y * w + x] = c; if (c < lo) lo = c; if (c > hi) hi = c; }
                    for (int y = 0; y < h; y++) for (int x = 0; x < w; x++) { int c = 255 - 255 * (v[y * w + x] - lo) / Math.Max(1, hi - lo); o.SetPixel(x + e, y + e, System.Drawing.Color.FromArgb(c, c, c)); }
                }
                using (MemoryStream m = new MemoryStream()) { o.Save(m, ImageFormat.Bmp); return m.ToArray(); }
            }
        }
    }

    /// The card for what the mouse points at. A window of its own on a thread of its own, so that it answers at once while the shop is being read.
    public static class Hover
    {
        sealed class Spot { public double X, Y, W, H; public string[] F; public string Text; }
        static volatile List<Spot> spots = new List<Spot>(); static volatile string[] free; static string last = ""; static readonly object gate = new object();
        static IntPtr dota = IntPtr.Zero; static Box area; static DateTime fed = DateTime.MinValue;
        static Window win; static IntPtr handle; static Spot shown; static DateTime since, lost; static string over = ""; static double drawnFor; static bool open;
        static readonly Dictionary<string, ImageSource> pics = new Dictionary<string, ImageSource>(); const double Wide = 280;

        public static void Start()
        {
            System.Threading.Thread t = new System.Threading.Thread(Run); t.SetApartmentState(System.Threading.ApartmentState.STA); t.IsBackground = true; t.Name = "hover"; t.Start();
        }
        public static void Clear() { lock (gate) fed = DateTime.MinValue; }
        /// the advice, and where the game is. Rows that start with H: x, y, w, h as fractions, tier, line, leads to, goes with, drawback, gold, its own picture, A when it has augments, arrowheads from -2 to 2
        public static void Feed(string text, IntPtr game, Box where)
        {
            lock (gate) { dota = game; area = where; fed = DateTime.UtcNow; }
            int at = text.IndexOf("\nV\t", StringComparison.Ordinal); string rows = at < 0 ? "" : text.Substring(at + 1); if (rows == last) return; last = rows;
            List<Spot> l = new List<Spot>();
            foreach (string row in rows.Split('\n'))
            {
                string[] f = row.TrimEnd('\r').Split('\t'); if (f[0] == "V" && f.Length > 4) free = f; if (f.Length < 11 || f[0] != "H") continue;
                Spot s = new Spot(); s.X = Overlay.D(f[1]); s.Y = Overlay.D(f[2]); s.W = Overlay.D(f[3]); s.H = Overlay.D(f[4]); s.F = f; s.Text = string.Join("\t", f, 5, f.Length - 5); l.Add(s);
            }
            spots = l;
        }
        static void Run()
        {
            try
            {
                win = new Window(); win.WindowStyle = WindowStyle.None; win.AllowsTransparency = true; win.Background = System.Windows.Media.Brushes.Transparent; win.Topmost = true; win.ShowInTaskbar = false; win.ShowActivated = false;
                win.IsHitTestVisible = false; win.ResizeMode = ResizeMode.NoResize; win.Title = "Midway Scout card"; win.Width = 10; win.Height = 10; win.Opacity = 0;
                handle = new WindowInteropHelper(win).EnsureHandle(); Native.SetWindowLong(handle, -20, Native.GetWindowLong(handle, -20) | 0x80000 | 0x20 | 0x80 | 0x8000000); Native.SetWindowDisplayAffinity(handle, 0x11);
                System.Windows.Threading.DispatcherTimer t = new System.Windows.Threading.DispatcherTimer(); t.Interval = TimeSpan.FromMilliseconds(30); t.Tick += delegate { try { Look(); } catch (Exception) { } }; t.Start();
                System.Windows.Threading.Dispatcher.Run();
            }
            catch (Exception) { }
        }
        static void Look()
        {
            List<Spot> l = spots; if (l.Count == 0 && !open) return;
            IntPtr g; Box b; DateTime f; lock (gate) { g = dota; b = area; f = fed; } DateTime now = DateTime.UtcNow; Pt p; double w = b.Right - b.Left, h = b.Bottom - b.Top; Spot hit = null;
            if (w > 300 && h > 200 && (now - f).TotalSeconds < 6 && Native.Point(g, out p))
            {
                double x = (p.X - b.Left) / w, y = (p.Y - b.Top) / h; hit = Under(l, x, y);
                // a reading can miss an item for a moment, often because Dota's own tooltip covers it: keep the card while the mouse stays there
                if (hit == null && shown != null && x >= shown.X && x <= shown.X + shown.W && y >= shown.Y && y <= shown.Y + shown.H) { if (lost == DateTime.MinValue) lost = now; if ((now - lost).TotalSeconds < 3) hit = shown; } else lost = DateTime.MinValue;
            }
            if (hit == null) { over = ""; if (open) Fade(false); return; }
            string at = hit.X.ToString("0.000") + hit.Y.ToString("0.000"); if (at != over) { over = at; since = now; }
            // a moment of rest first, so that nothing flashes while the mouse crosses the shop. Once a card is open the next one follows at once
            if (!open && (now - since).TotalMilliseconds < 140) return;
            if (!open || shown == null || shown.Text != hit.Text || shown.X != hit.X || shown.Y != hit.Y || drawnFor != h) { shown = hit; drawnFor = h; Place(hit, free, b, w, h); }
            if (!open) Fade(true);
        }
        static Spot Under(List<Spot> l, double x, double y)
        {
            Spot r = null; foreach (Spot s in l) if (x >= s.X && x <= s.X + s.W && y >= s.Y && y <= s.Y + s.H && (r == null || s.H * s.W < r.H * r.W)) r = s; return r;
        }
        static void Fade(bool on)
        {
            open = on; if (on && !win.IsVisible) win.Show();
            System.Windows.Media.Animation.DoubleAnimation a = new System.Windows.Media.Animation.DoubleAnimation(on ? 1 : 0, TimeSpan.FromMilliseconds(on ? 110 : 90));
            if (!on) { shown = null; a.Completed += delegate { if (!open) win.Hide(); }; }
            win.BeginAnimation(UIElement.OpacityProperty, a);
        }
        /// Under the column the item stands in, on the bare wood. When that is too short, without the last row, and then to the right of the shop.
        /// Dota opens its own window to the left of an item, so neither place hides it or a price
        static void Place(Spot s, string[] v, Box b, double w, double h)
        {
            HwndSource src = HwndSource.FromHwnd(handle); double dpi = src == null ? 1 : src.CompositionTarget.TransformToDevice.M11, k = h / 1080 / dpi, room = 16 * k, mid = (s.X + s.W / 2) * w, x = 0, y = 0; FrameworkElement card = null;
            foreach (string q in v[4].Split(';'))
            {
                string[] c = q.Split(','); if (c.Length < 3 || Math.Abs(Overlay.D(c[0]) * w - mid) > 30 * k * dpi) continue; y = Overlay.D(c[1]) * h + 6 * k * dpi; double end = Overlay.D(c[2]) * h;
                for (int less = 0; less < 2 && card == null; less++) { FrameworkElement t = Card(s.F, k, Wide, less == 1); if (y + Tall(t) * dpi <= end) { card = t; x = Overlay.D(c[0]) * w - Wide / 2 * k * dpi; } }
            }
            if (card == null)
            {
                // the nearest other free place that Dota's own window cannot reach: it opens to the left of the item, or to the right where the left has no room
                double u = k * dpi, from = s.X * w, to = from + s.W * w, best = 1e9; bool both = s.F.Length > 12 && s.F[12] == "A"; if (both || from <= 385 * u) to += 385 * u; if (from > 385 * u) from -= 385 * u; // the window of an augment opens to the right
                if (v[1].Length > 0 && w - Overlay.D(v[1]) * w > 160 * u && (!both || Overlay.D(v[1]) * w > to)) best = Math.Abs(Overlay.D(v[1]) * w + 90 * u - mid);
                foreach (string q in v[4].Split(';'))
                {
                    string[] c = q.Split(','); if (c.Length < 3) continue; double at = Overlay.D(c[0]) * w, far = Math.Abs(at - mid), top = Overlay.D(c[1]) * h + 6 * u; if (far >= best || far < 30 * u || at + Wide / 2 * u > from && at - Wide / 2 * u < to) continue;
                    FrameworkElement t = Card(s.F, k, Wide, false); if (top + Tall(t) * dpi > Overlay.D(c[2]) * h) continue; card = t; best = far; x = at - Wide / 2 * u; y = top;
                }
            }
            if (card == null)
            {
                double left = v[1].Length > 0 ? Overlay.D(v[1]) * w + 4 * k * dpi : w, wide = Math.Min(Wide, (w - left) / dpi / k - 6); if (wide < 150) { win.Content = null; return; }
                card = Card(s.F, k, wide, false); x = left; y = Math.Max(0, Math.Min(Overlay.D(v[2]) * h, Overlay.D(v[3]) * h - Tall(card) * dpi));
            }
            Tall(card); double cw = card.DesiredSize.Width, ch = card.DesiredSize.Height; Border hold = new Border(); hold.Padding = new Thickness(room); hold.Child = card; win.Content = hold;
            Native.SetWindowPos(handle, new IntPtr(-1), b.Left + (int)Math.Round(x - room * dpi), b.Top + (int)Math.Round(y - room * dpi), (int)Math.Ceiling((cw + 2 * room) * dpi), (int)Math.Ceiling((ch + 2 * room) * dpi), 0x10);
        }
        static double Tall(FrameworkElement e) { e.Measure(new System.Windows.Size(double.PositiveInfinity, double.PositiveInfinity)); return e.DesiredSize.Height; }
        static ImageSource Load(string name)
        {
            ImageSource m; if (pics.TryGetValue(name, out m)) return m; string file = System.IO.Path.Combine(Overlay.Img, name + ".png");
            if (File.Exists(file)) { System.Windows.Media.Imaging.BitmapImage i = new System.Windows.Media.Imaging.BitmapImage(); i.BeginInit(); i.CacheOption = System.Windows.Media.Imaging.BitmapCacheOption.OnLoad; i.UriSource = new Uri(file); i.EndInit(); i.Freeze(); m = i; }
            pics[name] = m; return m;
        }
        static SolidColorBrush Ink(byte a, byte r, byte g, byte b) { SolidColorBrush c = new SolidColorBrush(System.Windows.Media.Color.FromArgb(a, r, g, b)); c.Freeze(); return c; }
        static readonly SolidColorBrush White = Ink(255, 242, 246, 250), Soft = Ink(255, 168, 188, 205), Gold = Ink(255, 255, 201, 74), Dull = Ink(255, 230, 217, 168), Line = Ink(60, 160, 170, 185), Edge = Ink(255, 60, 83, 105), Ground = Ink(255, 20, 31, 44), Mute = Ink(255, 142, 162, 182);
        static TextBlock Say(string t, double size, SolidColorBrush c, bool strong) { TextBlock l = new TextBlock(); l.Text = t; l.FontSize = size; l.Foreground = c; l.FontWeight = strong ? FontWeights.SemiBold : FontWeights.Normal; l.TextWrapping = TextWrapping.Wrap; return l; }
        static Border Picture(string name, double w, double h, double round)
        {
            Border o = new Border(); o.Width = w; o.Height = h; o.CornerRadius = new CornerRadius(round); ImageSource m = Load(name);
            if (m == null) o.Background = Line; else { ImageBrush i = new ImageBrush(m); i.Stretch = Stretch.UniformToFill; RenderOptions.SetBitmapScalingMode(i, BitmapScalingMode.HighQuality); o.Background = i; } return o;
        }
        static StackPanel Row(double top) { StackPanel r = new StackPanel(); r.Orientation = Orientation.Horizontal; r.Margin = new Thickness(0, top, 0, 0); return r; }
        static TextBlock Count(string t, double size, SolidColorBrush c) { TextBlock l = Say(t, size, c, true); l.FontFamily = Overlay.Signs; l.TextWrapping = TextWrapping.NoWrap; l.VerticalAlignment = VerticalAlignment.Center; return l; }
        static System.Windows.Shapes.Path Stroke(string d, double w, double h, SolidColorBrush c, double k)
        {
            System.Windows.Shapes.Path p = new System.Windows.Shapes.Path(); p.Data = System.Windows.Media.Geometry.Parse(d); p.Stroke = c; p.StrokeThickness = 2; p.Width = w; p.Height = h; p.LayoutTransform = new ScaleTransform(k, k); p.HorizontalAlignment = HorizontalAlignment.Left; p.VerticalAlignment = VerticalAlignment.Top; return p;
        }
        /// a picture with its tier hanging over the upper edge, and a gold line when it is planned
        static Grid Tiered(string name, string tier, double w, double h, double flag, bool planned, double k)
        {
            Grid g = new Grid(); g.HorizontalAlignment = HorizontalAlignment.Left; g.VerticalAlignment = VerticalAlignment.Top; g.Children.Add(Picture(name, w * k, h * k, 4 * k));
            if (planned) { Border r = new Border(); r.BorderBrush = Gold; r.BorderThickness = new Thickness(2 * k); r.CornerRadius = new CornerRadius(5 * k); r.Margin = new Thickness(-k); g.Children.Add(r); }
            if (tier.Length > 0) { Grid t = Overlay.Flag(tier, flag * k, k); t.Margin = new Thickness(flag * 0.2 * k, -flag * 0.12 * k, 0, 0); g.Children.Add(t); }
            return g;
        }
        /// a plus and what it works with, as many pictures as there is room for. The arrowheads stand in front where no gold line carries them
        static StackPanel With(string names, double room, int heads, double top, double k)
        {
            StackPanel row = Row(top); bool first = true; if (heads != 0) { FrameworkElement a = Overlay.Heads(heads, 19 * k); a.Margin = new Thickness(0, 0, 9 * k, 0); row.Children.Add(a); room -= 28; } if (names.Length == 0) return row;
            System.Windows.Shapes.Path p = Stroke("M2,14 L14,14 M8,8 L8,20", 16, 28, Mute, k); p.Margin = new Thickness(0, 0, 6 * k, 0); row.Children.Add(p); room -= 22;
            foreach (string q in names.Split(';')) { double w = q.StartsWith("i_") ? 38 : 28; if (room < w) break; Border o = Picture(q, w * k, 28 * k, 4 * k); o.Margin = new Thickness(first ? 0 : 6 * k, 0, 0, 0); first = false; row.Children.Add(o); room -= w + 6; } return row;
        }
        /// f: H, x, y, w, h, tier, line, leads to, goes with, drawback, gold, its own picture, A for augments, arrowheads. The same signs as in the side window: pennant, arrowheads, gold light, red eye
        public static FrameworkElement Card(string[] f, double k, double wide, bool less)
        {
            bool big = wide > 230, poor = f[10].StartsWith("-"); string own = f.Length > 11 ? f[11] : "", tier = f[5], gold = f[10].Length > 1 ? f[10].Substring(1).Split(' ')[0] : ""; int n = 0, arrows = f.Length > 13 ? (int)Overlay.D(f[13]) : 0;
            double inner = wide - 24, pw = own.StartsWith("i_") ? big ? 88 : 66 : own.Length > 0 ? big ? 64 : 48 : tier.Length > 0 ? 31 : 0; bool aside = own.Length > 0 && gold.Length == 0;
            StackPanel all = new StackPanel(); all.Margin = new Thickness(11 * k); all.Width = inner * k;
            // the thing itself, and beside it the gold that is left afterwards
            DockPanel top = new DockPanel(); all.Children.Add(top); if (pw > 0) { Grid o = own.Length > 0 ? Tiered(own, tier, pw, big ? 64 : 48, big ? 25 : 20, false, k) : Overlay.Flag(tier, pw * k, k); o.Margin = new Thickness(0, 0, 12 * k, 0); DockPanel.SetDock(o, Dock.Left); top.Children.Add(o); }
            StackPanel side = new StackPanel(); side.VerticalAlignment = VerticalAlignment.Center; top.Children.Add(side);
            if (gold.Length > 0)
            {
                StackPanel r = Row(0), q = big ? r : Row(k); FrameworkElement c = Overlay.Coin((big ? 16.5 : 14) * k); c.Margin = new Thickness(0, 0, 6 * k, 0); r.Children.Add(c); r.Children.Add(Count(gold, (big ? 23 : 19) * k, poor ? Overlay.Bad : White)); side.Children.Add(r);
                TextBlock l = Say(poor ? "short" : "left", 13.5 * k, Soft, false); l.VerticalAlignment = VerticalAlignment.Center; l.Margin = new Thickness(big ? 6 * k : 0, big ? 5 * k : 0, 0, 0); q.Children.Add(l);
                if (arrows != 0) { FrameworkElement a = Overlay.Heads(arrows, 19 * k); a.Margin = new Thickness(10 * k, k, 0, 0); q.Children.Add(a); } if (!big) side.Children.Add(q);
            }
            TextBlock line = f[6].Length > 0 ? Say(f[6], 14.5 * k, White, false) : null; bool beside = line != null && (aside || gold.Length == 0 && f[9].Length == 0); if (beside) side.Children.Add(line);
            if (f[9].Length > 0)
            {
                DockPanel d = new DockPanel(); d.Margin = new Thickness(-2 * k, side.Children.Count > 0 ? 4 * k : 0, 0, 0); Border eye = Picture("x_eldritch", 20 * k, 20 * k, 0); eye.VerticalAlignment = VerticalAlignment.Top; eye.Margin = new Thickness(0, 0, 4 * k, 0); d.Children.Add(eye);
                TextBlock t = Say(f[9], 14.5 * k, Overlay.Bad, true); t.VerticalAlignment = VerticalAlignment.Center; d.Children.Add(t); side.Children.Add(d);
            }
            if (line != null && !beside) { line.Margin = new Thickness(0, 7 * k, 0, 0); all.Children.Add(line); }
            string with = less ? "" : f[8]; if (aside && (arrows != 0 || with.Length > 0)) side.Children.Add(With(with, inner - pw - 12, arrows, side.Children.Count > 0 ? 6 * k : 0, k));
            if (f[7].Length > 0)
            {
                StackPanel row = Row(9 * k); double each = big ? 50 : 44, tall = each * 0.74; int max = Math.Min(4, (int)((inner - 22 + 6) / (each + 6)));
                System.Windows.Shapes.Path a = Stroke("M2,13 L8,19 L2,25 M8,13 L14,19 L8,25", 16, 38, Mute, k); a.Margin = new Thickness(0, 0, 6 * k, 0); row.Children.Add(a);
                foreach (string q in f[7].Split(';'))
                {
                    string[] v = q.Split('|'); if (v.Length < 4 || n >= max) continue; StackPanel one = new StackPanel(); one.Margin = new Thickness(n++ > 0 ? 6 * k : 0, 0, 0, 0);
                    one.Children.Add(Tiered(v[0], v[1], each, tall, big ? 17 : 15, v[3] == "1", k));
                    TextBlock c = Count(v[2], 13.5 * k, Dull); c.HorizontalAlignment = HorizontalAlignment.Center; c.Margin = new Thickness(0, 2 * k, 0, 0); one.Children.Add(c); row.Children.Add(one);
                }
                all.Children.Add(row);
            }
            if (!aside && with.Length > 0) all.Children.Add(With(with, inner, 0, 8 * k, k));
            Border b = new Border(); b.Child = all; b.CornerRadius = new CornerRadius(8 * k); b.Background = Ground; b.BorderBrush = Edge; b.BorderThickness = new Thickness(Math.Max(1, k));
            // the shadow is on a plate behind the card, so that the text stays sharp
            Border shade = new Border(); shade.CornerRadius = b.CornerRadius; shade.Background = Ground; System.Windows.Media.Effects.DropShadowEffect e = new System.Windows.Media.Effects.DropShadowEffect(); e.BlurRadius = 16 * k; e.ShadowDepth = 3 * k; e.Direction = 270; e.Opacity = 0.7; shade.Effect = e;
            Grid both = new Grid(); both.Children.Add(shade); both.Children.Add(b); both.HorizontalAlignment = HorizontalAlignment.Left; both.VerticalAlignment = VerticalAlignment.Top; TextOptions.SetTextFormattingMode(both, TextFormattingMode.Ideal); both.SetValue(System.Windows.Controls.Control.FontFamilyProperty, Overlay.Words); return both;
        }
    }

    /// See-through window over the game that lets every click pass.
    public class Overlay
    {
        readonly Window win = new Window(); readonly Canvas canvas = new Canvas(); IntPtr handle; string drawn = null; Box at;
        public Overlay()
        {
            win.WindowStyle = WindowStyle.None; win.AllowsTransparency = true; win.Background = System.Windows.Media.Brushes.Transparent; win.Topmost = true;
            win.ShowInTaskbar = false; win.ShowActivated = false; win.IsHitTestVisible = false; win.ResizeMode = ResizeMode.NoResize; win.Title = "Midway Scout overlay";
            win.Width = 200; win.Height = 200; win.Content = canvas;
            handle = new WindowInteropHelper(win).EnsureHandle();
            // layered, click-through, no taskbar entry, never takes the focus
            Native.SetWindowLong(handle, -20, Native.GetWindowLong(handle, -20) | 0x80000 | 0x20 | 0x80 | 0x8000000);
            Native.SetWindowDisplayAffinity(handle, 0x11);   // keep our own text out of the pictures we read
        }
        internal System.Windows.Threading.Dispatcher Thread { get { return win.Dispatcher; } }
        public void Hide() { if (win.IsVisible) win.Hide(); }
        public void Show(Box b)
        {
            if (!win.IsVisible) { win.Show(); at = new Box(); }
            if (b.Left != at.Left || b.Top != at.Top || b.Right != at.Right || b.Bottom != at.Bottom) { at = b; drawn = null; }
            Native.SetWindowPos(handle, new IntPtr(-1), b.Left, b.Top, b.Right - b.Left, b.Bottom - b.Top, 0x10);
        }
        static SolidColorBrush Hue(string c) { SolidColorBrush b = new SolidColorBrush((System.Windows.Media.Color)System.Windows.Media.ColorConverter.ConvertFromString(c)); b.Freeze(); return b; }
        static SolidColorBrush Tone(string t) { return t == "good" ? Good : t == "pick" ? Hue("#FFC94A") : t == "warn" ? Bad : t == "dim" ? Hue("#A8BCCD") : Hue("#F2F6FA"); }
        internal static SolidColorBrush Good { get { return Hue(Blind ? "#56B4E9" : "#53DAB2"); } }
        internal static SolidColorBrush Bad { get { return Hue(Blind ? "#E8A0C8" : "#FF8672"); } }
        /// signs and numbers, and words, as in the side window
        internal static readonly System.Windows.Media.FontFamily Signs = new System.Windows.Media.FontFamily("Bahnschrift, Segoe UI"), Words = new System.Windows.Media.FontFamily("Segoe UI Variable Text, Segoe UI");
        internal static double D(string s) { double v; double.TryParse(s, NumberStyles.Float, CultureInfo.InvariantCulture, out v); return v; }
        static System.Windows.Media.Color Light(double a) { return System.Windows.Media.Color.FromArgb((byte)(255 * a), 255, 208, 110); }
        /// set by the page: how strong the light on a card is, and colours that also work for colour-blind players
        public static double Power = 1; public static bool Blind;
        /// A warm light around a card, as if the game lit it. Inside it stays nearly clear, so that pictures and prices keep their colours.
        void Glow(double x, double y, double w, double h, double k, double s)
        {
            double round = Math.Min(w, h) < 40 * k ? Math.Min(w, h) / 2 : 4 * k;   // a pin is round, a card is not
            for (int i = 0; i < 20; i++)
            {
                double o = i * 1.4 * k; System.Windows.Shapes.Rectangle r = new System.Windows.Shapes.Rectangle(); r.Width = Math.Max(2, w + 2 * o); r.Height = Math.Max(2, h + 2 * o);
                r.RadiusX = r.RadiusY = round + o; r.StrokeThickness = 1.5 * k; r.Stroke = new SolidColorBrush(Light(0.95 * s * Math.Pow(1 - i / 20.0, 2) * Math.Min(1, (i + 2) / 3.0)));
                Canvas.SetLeft(r, x - o); Canvas.SetTop(r, y - o); canvas.Children.Add(r);
            }
            System.Windows.Shapes.Rectangle top = new System.Windows.Shapes.Rectangle(); top.Width = Math.Max(2, w); top.Height = Math.Max(2, h); top.RadiusX = top.RadiusY = round;
            GradientStopCollection g = new GradientStopCollection(); g.Add(new GradientStop(Light(0.15 * s), 0)); g.Add(new GradientStop(Light(0.05 * s), Math.Min(1, 70 * k / Math.Max(1, h)))); g.Add(new GradientStop(Light(0.03 * s), 1));
            top.Fill = new LinearGradientBrush(g, 90); Canvas.SetLeft(top, x); Canvas.SetTop(top, y); canvas.Children.Add(top);
        }
        /// folder with the pictures taken from the game
        public static string Img = "";
        static readonly SolidColorBrush Night = Hue("#0B111A"), Cream = Hue("#FFF6DC"), Ring = Hue("#FFD77A");
        /// a letter or a number whose middle is exactly in the middle of the box, whatever the font does
        static System.Windows.Shapes.Path Sign(string t, double size, SolidColorBrush c, double w, double h)
        {
            FormattedText l = new FormattedText(t, CultureInfo.InvariantCulture, FlowDirection.LeftToRight, new Typeface(Signs, FontStyles.Normal, FontWeights.Bold, FontStretches.Normal), size, c, 1);
            Geometry g = l.BuildGeometry(new System.Windows.Point(0, 0)); Rect r = g.Bounds; System.Windows.Shapes.Path p = new System.Windows.Shapes.Path(); if (r.IsEmpty) return p;
            GeometryGroup all = new GeometryGroup(); all.Children.Add(g); all.Transform = new TranslateTransform((w - r.Width) / 2 - r.X, (h - r.Height) / 2 - r.Y); p.Data = all; p.Fill = c; p.HorizontalAlignment = HorizontalAlignment.Left; p.VerticalAlignment = VerticalAlignment.Top; return p;
        }
        /// a tier as a pennant with a notch, "w" wide. A soft dark rim makes it stand out on every ground
        internal static Grid Flag(string t, double w, double k)
        {
            double h = Math.Round(w * 1.28, 1); Grid g = new Grid(); g.Width = w; g.Height = h; g.HorizontalAlignment = HorizontalAlignment.Left; g.VerticalAlignment = VerticalAlignment.Top;
            PointCollection p = new PointCollection(new System.Windows.Point[] { new System.Windows.Point(0, 0), new System.Windows.Point(w, 0), new System.Windows.Point(w, h), new System.Windows.Point(w / 2, h * 0.78), new System.Windows.Point(0, h) }); p.Freeze();
            for (int i = 3; i >= 0; i--)
            {
                System.Windows.Shapes.Polygon l = new System.Windows.Shapes.Polygon(); l.Points = p; g.Children.Add(l);
                if (i == 0) { l.Fill = Hue(Blind ? (t == "S" ? "#E69F00" : t == "A" ? "#56B4E9" : t == "B" ? "#CC79A7" : t == "C" ? "#C9CFD3" : "#8997AA") : t == "S" ? "#FFB02E" : t == "A" ? "#53DAB2" : t == "B" ? "#6BB6FF" : t == "C" ? "#BBC7D7" : "#8997AA"); break; }
                l.Stroke = new SolidColorBrush(System.Windows.Media.Color.FromArgb((byte)(i == 1 ? 95 : i == 2 ? 55 : 28), 0, 0, 0)); l.StrokeThickness = (i * 2.6 - 0.6) * k; l.StrokeLineJoin = PenLineJoin.Round; l.RenderTransform = new TranslateTransform(0, 1.5 * k);
            }
            g.Children.Add(Sign(t, w * 0.775, Night, w, h * 0.78)); return g;
        }
        /// one or two arrowheads: up for good, down for bad
        internal static FrameworkElement Heads(int n, double w)
        {
            bool up = n > 0, two = Math.Abs(n) > 1; string one = up ? "M2,8 L8,2 L14,8" : "M2,2 L8,8 L14,2", next = up ? " M2,14 L8,8 L14,14" : " M2,8 L8,14 L14,8";
            System.Windows.Shapes.Path p = new System.Windows.Shapes.Path(); p.Data = System.Windows.Media.Geometry.Parse(two ? one + next : one); p.Stroke = up ? Good : Bad; p.StrokeThickness = 3; p.StrokeStartLineCap = p.StrokeEndLineCap = PenLineCap.Round; p.StrokeLineJoin = PenLineJoin.Round;
            p.Width = 16; p.Height = two ? 17 : 11; p.LayoutTransform = new ScaleTransform(w / 16, w / 16); p.VerticalAlignment = VerticalAlignment.Center; return p;
        }
        internal static FrameworkElement Coin(double d)
        {
            System.Windows.Shapes.Ellipse e = new System.Windows.Shapes.Ellipse(); e.Width = e.Height = d; e.VerticalAlignment = VerticalAlignment.Center; RadialGradientBrush b = new RadialGradientBrush(); b.Center = b.GradientOrigin = new System.Windows.Point(0.35, 0.3); b.RadiusX = b.RadiusY = 0.75;
            b.GradientStops.Add(new GradientStop(System.Windows.Media.Color.FromRgb(255, 233, 168), 0)); b.GradientStops.Add(new GradientStop(System.Windows.Media.Color.FromRgb(240, 179, 45), 0.55)); b.GradientStops.Add(new GradientStop(System.Windows.Media.Color.FromRgb(201, 138, 22), 1)); b.Freeze(); e.Fill = b; return e;
        }
        void Put(UIElement e, double x, double y) { Canvas.SetLeft(e, x); Canvas.SetTop(e, y); canvas.Children.Add(e); }
        /// hangs over the upper left corner of a card: the tier as a pennant, and in a round chip what to buy first when there are several. The chip rides on the upper edge, so that the item's picture below it stays free. Either part can be missing
        void Tag(double x, double y, double k, string t, string order)
        {
            double at = x - 13 * k; if (t.Length > 0) { Put(Flag(t, 31 * k, k), at, y - 6 * k); at += 33 * k; } if (order.Length == 0) return;
            Grid g = new Grid(); double d = 28 * k; System.Windows.Shapes.Ellipse e = new System.Windows.Shapes.Ellipse(); e.Width = e.Height = d; e.Fill = Night; e.Stroke = Ring; e.StrokeThickness = 1.6 * k; g.Children.Add(e); g.Children.Add(Sign(order, 17.5 * k, Cream, d, d)); Put(g, at, y - 15 * k);
        }
        /// a dark plate with round corners, so that a word is readable on any ground
        static Border Plate(double k, UIElement inside)
        {
            Border b = new Border(); b.CornerRadius = new CornerRadius(8 * k); b.Background = new SolidColorBrush(System.Windows.Media.Color.FromArgb(238, 20, 31, 44)); b.BorderBrush = Hue("#3C5369"); b.BorderThickness = new Thickness(Math.Max(1, k)); b.HorizontalAlignment = HorizontalAlignment.Right; b.Child = inside; return b;
        }
        /// a picture from the game with round corners
        static Border Pic(string name, double w, double h, double k)
        {
            string file = System.IO.Path.Combine(Img, name + ".png"); if (!File.Exists(file)) return null;
            System.Windows.Media.Imaging.BitmapImage m = new System.Windows.Media.Imaging.BitmapImage(); m.BeginInit(); m.CacheOption = System.Windows.Media.Imaging.BitmapCacheOption.OnLoad; m.UriSource = new Uri(file); m.EndInit();
            ImageBrush i = new ImageBrush(m); i.Stretch = Stretch.UniformToFill; RenderOptions.SetBitmapScalingMode(i, BitmapScalingMode.HighQuality);
            Border b = new Border(); b.Width = w * k; b.Height = h * k; b.CornerRadius = new CornerRadius(5 * k); b.Background = i; return b;
        }
        /// a picture in the gold light that means "now"
        static Grid Lit(Border pic, double k)
        {
            Grid g = new Grid(); g.HorizontalAlignment = HorizontalAlignment.Left; g.VerticalAlignment = VerticalAlignment.Top;
            for (int i = 0; i < 9; i++)
            {
                double o = (i * 1.8 + 2) * k; Border r = new Border(); r.Margin = new Thickness(-o); r.CornerRadius = new CornerRadius(5 * k + o); r.BorderThickness = new Thickness(2 * k); r.BorderBrush = new SolidColorBrush(Light(0.6 * Power * Math.Pow(1 - i / 9.0, 2))); g.Children.Add(r);
            }
            g.Children.Add(pic); Border l = new Border(); l.Margin = new Thickness(-2 * k); l.CornerRadius = new CornerRadius(6 * k); l.BorderThickness = new Thickness(2.5 * k); l.BorderBrush = Tone("pick"); g.Children.Add(l); return g;
        }
        /// the skill to level up: its picture with a round arrow at the lower right corner
        static Grid Skill(string name, double k)
        {
            Border i = Pic(name, 56, 56, k); if (i == null) return null; Grid g = Lit(i, k); g.HorizontalAlignment = HorizontalAlignment.Right; g.Margin = new Thickness(0, 8 * k, 12 * k, 0);
            Grid c = new Grid(); c.Width = c.Height = 28 * k; c.HorizontalAlignment = HorizontalAlignment.Right; c.VerticalAlignment = VerticalAlignment.Bottom; c.Margin = new Thickness(0, 0, -10 * k, -10 * k);
            System.Windows.Shapes.Ellipse e = new System.Windows.Shapes.Ellipse(); e.Fill = Night; e.Stroke = Good; e.StrokeThickness = 1.8 * k; c.Children.Add(e);
            System.Windows.Shapes.Path a = new System.Windows.Shapes.Path(); a.Data = System.Windows.Media.Geometry.Parse("M8,14 L8,2.500 M3,7.500 L8,2.500 L13,7.500"); a.Stroke = Good; a.StrokeThickness = 2.6; a.StrokeStartLineCap = a.StrokeEndLineCap = PenLineCap.Round; a.StrokeLineJoin = PenLineJoin.Round; a.Width = a.Height = 16; a.LayoutTransform = new ScaleTransform(k, k); a.HorizontalAlignment = HorizontalAlignment.Center; a.VerticalAlignment = VerticalAlignment.Center; c.Children.Add(a);
            g.Children.Add(c); return g;
        }
        /// the item to hand over: its picture, with its middle at this point
        void Item(double x, double y, double k, string name) { Border i = Pic(name, 88, 64, k); if (i != null) Put(Lit(i, k), x - 44 * k, y - 32 * k); }
        /// rows: "O<tab>strength<tab>1 for colour-blind colours" first, "T<tab>tone<tab>text" for a word, "M<tab>x<tab>y<tab>w<tab>h<tab>tone<tab>order" for a light, "B<tab>x<tab>y<tab>letter" for a tier, "G<tab>x<tab>y<tab>letter" for the tier of an augment on an item, "I<tab>x<tab>y<tab>picture" for an item, "U<tab>picture" for a skill, positions as fractions
        public void Draw(string text)
        {
            double w = win.ActualWidth, h = win.ActualHeight, k = h / 1080; if (w < 300 || h < 200) return;
            int card = text.IndexOf("\nV\t", StringComparison.Ordinal); if (card >= 0) text = text.Substring(0, card); // the rest is for the card at the mouse
            if (text == drawn) return; drawn = text; canvas.Children.Clear();
            StackPanel side = new StackPanel(); Dictionary<string, string[]> tags = new Dictionary<string, string[]>(); List<string[]> items = new List<string[]>(); Grid skill = null;
            foreach (string row in text.Split('\n'))
            {
                string[] f = row.TrimEnd('\r').Split('\t');
                if (f[0] == "O" && f.Length >= 3) { Power = Math.Max(0.3, Math.Min(1, D(f[1]))); Blind = f[2] == "1"; }
                else if (f[0] == "T" && f.Length >= 3)
                {
                    TextBlock t = new TextBlock(); t.Text = f[2]; t.TextWrapping = TextWrapping.Wrap; t.MaxWidth = 190 * k; t.Foreground = Tone(f[1]); t.FontSize = Math.Max(12, 16 * k); t.FontWeight = FontWeights.SemiBold; t.FontFamily = Words;
                    Border p = Plate(k, t); p.Padding = new Thickness(12 * k, 6 * k, 12 * k, 7 * k); p.Margin = new Thickness(0, 0, 0, 8 * k); side.Children.Add(p);
                }
                else if (f[0] == "M" && f.Length >= 7)
                {
                    // the first one shines most, the next ones less
                    double s = f[5] != "good" ? 0.7 : f[6] == "2" ? 0.8 : f[6] == "3" ? 0.62 : 1; Glow(D(f[1]) * w, D(f[2]) * h, D(f[3]) * w, D(f[4]) * h, k, s * Power);
                    if (f[6].Length > 0) tags[f[1] + " " + f[2]] = new string[] { f[1], f[2], "", f[6] };
                }
                else if (f[0] == "B" && f.Length >= 4) { string[] g; if (tags.TryGetValue(f[1] + " " + f[2], out g)) g[2] = f[3]; else tags[f[1] + " " + f[2]] = new string[] { f[1], f[2], f[3], "" }; }
                else if (f[0] == "G" && f.Length >= 4)
                {
                    // a good augment that comes with the item: a small pennant at the right end of its lowest line
                    Put(Flag(f[3], 19 * k, k), D(f[1]) * w - 30 * k, D(f[2]) * h - 12 * k);
                }
                else if (f[0] == "I" && f.Length >= 4) items.Add(f);
                else if (f[0] == "U" && f.Length >= 2) skill = Skill(f[1], k);
            }
            foreach (string[] g in tags.Values) Tag(D(g[0]) * w, D(g[1]) * h, k, g[2], g[3]);
            foreach (string[] f in items) Item(D(f[1]) * w, D(f[2]) * h, k, f[3]);
            if (skill != null) side.Children.Add(skill);
            if (side.Children.Count == 0) return;
            side.Width = 230 * k; Canvas.SetLeft(side, w - side.Width - 12 * k); Canvas.SetTop(side, h * 0.27); canvas.Children.Add(side);
        }
    }
}
