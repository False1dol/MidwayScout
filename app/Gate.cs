// Quick eyes: a few times a second small parts of Dota's window are compared with how they looked when the text was last read.
// That tells at once that a shop opened, closed or was rerolled; reading the text takes much longer. Pictures only, on a thread of its own. C# 5.
using System;
using System.Collections.Generic;
using System.Drawing;
using System.Drawing.Imaging;
using System.Globalization;
using System.IO;
using System.Linq;
using System.Runtime.InteropServices;
using System.Threading;
using System.Windows.Threading;

namespace Midway
{
    /// Waits for a job and keeps the windows of this thread alive meanwhile, so that the overlay can still move and hide
    public static class Wait
    {
        public static bool For(System.Threading.Tasks.Task job, int ms)
        {
            if (job.IsCompleted) return true;
            DispatcherFrame f = new DispatcherFrame(); Dispatcher d = Dispatcher.CurrentDispatcher;
            DispatcherTimer end = new DispatcherTimer(DispatcherPriority.Send); end.Interval = TimeSpan.FromMilliseconds(ms); end.Tick += delegate { end.Stop(); f.Continue = false; }; end.Start();
            job.ContinueWith(delegate { d.BeginInvoke(DispatcherPriority.Send, new Action(delegate { f.Continue = false; })); });
            Dispatcher.PushFrame(f); end.Stop(); return job.IsCompleted;
        }
    }

    public static class Gate
    {
        // Places in window heights: from the middle of the window to the left and right, from the top down. Dota sizes its panels by height.
        struct Part { public double X0, Y0, X1, Y1; public int Nx, Ny, Pieces; public Part(double a, double b, double c, double d, int nx, int ny, int p) { X0 = a; Y0 = b; X1 = c; Y1 = d; Nx = nx; Ny = ny; Pieces = p; } }
        static readonly Part Foot = new Part(-.36, .770, .36, .850, 40, 6, 2);     // the reroll row under the shop
        static readonly Part Names = new Part(-.69, .109, .40, .122, 392, 3, 24);  // the item names at the top of the columns, only the line of text
        static readonly Part Cards = new Part(-.29, .360, .59, .460, 60, 7, 3);    // the titles of a visitor's cards

        /// set once: the overlay to hide, the timer to wake, and the bell that rings when the page has new advice
        public static Overlay Over; public static DispatcherTimer Timer; public static AutoResetEvent Bell = new AutoResetEvent(false);
        static readonly object gate = new object(); static Box area; static string kind = ""; static DateTime fed = DateTime.MinValue;
        static List<double[]> shop = new List<double[]>(); static double[] names, cards; static string file = "";
        static volatile bool gone; static string hint = ""; static DateTime turned = DateTime.MinValue, stirred = DateTime.MinValue;

        /// the shop or the cards that the advice is about are no longer on the screen
        public static bool Gone { get { return gone; } }
        /// what was seen since the last call: open, gone, turn (another page of the shop), still (something stands still where cards could be), or nothing
        public static string Take() { lock (gate) { string h = hint; hint = ""; return h; } }
        /// has seen a shop open or learned what one looks like
        public static bool Ready { get { lock (gate) return shop.Count > 0; } }

        public static void Start(string folder)
        {
            file = Path.Combine(folder, "shop-look.txt");
            try { foreach (string l in File.ReadAllLines(file)) { double[] v = l.Split(' ').Select(x => double.Parse(x, CultureInfo.InvariantCulture)).ToArray(); if (v.Length == Foot.Nx * Foot.Ny) shop.Add(v); } } catch (Exception) { shop.Clear(); }
            Thread t = new Thread(Loop); t.IsBackground = true; t.Name = "gate"; t.Start();
        }
        /// where the game is, and what the advice is about now: shop, choice or something else
        public static void Feed(Box b, string k) { lock (gate) { if (k != kind) { gone = false; kind = k; } area = b; fed = DateTime.UtcNow; } }
        public static void Clear() { lock (gate) { fed = DateTime.MinValue; gone = false; hint = ""; } }
        /// the full picture that was just read, and whether its text is that of a shop
        public static void Learn(byte[] bmp, int w, int h, bool isShop)
        {
            double[] f = isShop ? Of(bmp, w, h, Foot) : null, n = Of(bmp, w, h, Names), c = Of(bmp, w, h, Cards); bool save = false;
            lock (gate)
            {
                names = isShop ? n : null; cards = c;
                // only with the button in sight: a look with one of Dota's own boxes over it would later be found in a picture without a shop
                if (f != null && Button(bmp, w, h) > .09 && Best(f) < .93) { shop.Add(f); if (shop.Count > 4) shop.RemoveAt(0); save = true; }
            }
            if (save) try { File.WriteAllLines(file, shop.Select(v => string.Join(" ", v.Select(x => x.ToString("0", CultureInfo.InvariantCulture)).ToArray())).ToArray()); } catch (Exception) { }
        }
        static double Best(double[] f) { double m = -1; foreach (double[] s in shop) m = Math.Max(m, Like(s, f, Foot).Average()); return m; }

        // the brightness of a grid of cells, 0 to 255
        static double[] Cells(byte[] p, int start, int row, int x0, int y0, int x1, int y1, Part g)
        {
            double[] v = new double[g.Nx * g.Ny]; double sx = (x1 - x0) / (double)g.Nx, sy = (y1 - y0) / (double)g.Ny;
            for (int j = 0; j < g.Ny; j++) for (int i = 0; i < g.Nx; i++)
            {
                int xa = x0 + (int)(i * sx), xb = Math.Max(xa + 1, x0 + (int)((i + 1) * sx)), ya = y0 + (int)(j * sy), yb = Math.Max(ya + 1, y0 + (int)((j + 1) * sy)), sum = 0, n = 0;
                for (int y = ya; y < yb; y += 2) for (int x = xa; x < xb; x += 2) { int q = start + y * row + x * 4; sum += p[q] + p[q + 1] + p[q + 2]; n++; }
                v[j * g.Nx + i] = sum / 3.0 / n;
            }
            return v;
        }
        static double[] Of(byte[] bmp, int w, int h, Part g)
        {
            int at = BitConverter.ToInt32(bmp, 10); // stored from the bottom up
            return Cells(bmp, at + (h - 1) * w * 4, -w * 4, X(w, h, g.X0), (int)(g.Y0 * h), X(w, h, g.X1), (int)(g.Y1 * h), g);
        }
        static int X(int w, int h, double x) { return Math.Max(0, Math.Min(w, (int)(w / 2.0 + x * h))); }
        static byte[] buf = new byte[0]; static double brown;
        /// the longest run of the reroll button's brown near its upper edge, in window heights. The button is 0.19 wide, elsewhere there are only specks
        static double Brown(byte[] p, int start, int row, int w, int h)
        {
            int best = 0, run = 0, y = start + row * (int)(.8093 * h);
            for (int x = 0; x < w; x++) { int q = y + x * 4, r = p[q + 2], g = p[q + 1], b = p[q]; if (r > 85 && r < 135 && g > 65 && g < 115 && r - b > 18 && r - b < 60) { run++; if (run > best) best = run; } else run = 0; }
            return best / (double)h;
        }
        /// for tests: the same for a full picture
        public static double Button(byte[] bmp, int w, int h) { int x = X(w, h, Foot.X0); return Brown(bmp, BitConverter.ToInt32(bmp, 10) + (h - 1) * w * 4 + x * 4, -w * 4, X(w, h, Foot.X1) - x, h); }
        static double[] See(Box b, Part g)
        {
            int w = b.Right - b.Left, h = b.Bottom - b.Top, x0 = X(w, h, g.X0), y0 = (int)(g.Y0 * h), pw = X(w, h, g.X1) - x0, ph = (int)(g.Y1 * h) - y0;
            using (Bitmap p = new Bitmap(pw, ph, PixelFormat.Format32bppRgb))
            {
                using (Graphics q = Graphics.FromImage(p)) q.CopyFromScreen(b.Left + x0, b.Top + y0, 0, 0, p.Size, CopyPixelOperation.SourceCopy);
                BitmapData d = p.LockBits(new Rectangle(0, 0, pw, ph), ImageLockMode.ReadOnly, PixelFormat.Format32bppRgb);
                try { if (buf.Length < d.Stride * ph) buf = new byte[d.Stride * ph]; Marshal.Copy(d.Scan0, buf, 0, d.Stride * ph); if (g.Y0 == Foot.Y0) brown = Brown(buf, -y0 * d.Stride, d.Stride, pw, h); return Cells(buf, 0, d.Stride, 0, 0, pw, ph, g); } finally { p.UnlockBits(d); }
            }
        }
        /// how alike two looks at the same place are, for each piece from left to right: 1 the same, around 0 something else
        static double[] Like(double[] a, double[] b, Part g)
        {
            double[] r = new double[g.Pieces];
            for (int k = 0; k < g.Pieces; k++)
            {
                int i0 = g.Nx * k / g.Pieces, i1 = g.Nx * (k + 1) / g.Pieces, n = (i1 - i0) * g.Ny; double ma = 0, mb = 0, aa = 0, bb = 0, ab = 0;
                for (int j = 0; j < g.Ny; j++) for (int i = i0; i < i1; i++) { ma += a[j * g.Nx + i]; mb += b[j * g.Nx + i]; }
                ma /= n; mb /= n;
                for (int j = 0; j < g.Ny; j++) for (int i = i0; i < i1; i++) { double p = a[j * g.Nx + i] - ma, q = b[j * g.Nx + i] - mb; aa += p * p; bb += q * q; ab += p * q; }
                r[k] = aa < 4 * n && bb < 4 * n ? (Math.Abs(ma - mb) < 12 ? 1 : 0) : aa < n || bb < n ? 0 : ab / Math.Sqrt(aa * bb); // two plain areas are alike when they are equally bright
            }
            return r;
        }
        /// for tests: how alike two full pictures are, at 0 the reroll row, 1 the names, 2 the cards
        public static double[] Compare(byte[] a, int aw, int ah, byte[] b, int bw, int bh, int part) { Part g = part == 0 ? Foot : part == 1 ? Names : Cards; return Like(Of(a, aw, ah, g), Of(b, bw, bh, g), g); }
        /// the share of the pieces with text on them that show another text: another shop changes most names, Dota's own box covers half of them at most
        static double Turned(double[] a, double[] b)
        {
            int all = 0, n = 0; double[] r = Like(a, b, Names);
            for (int k = 0; k < Names.Pieces; k++) { if (Math.Max(Spread(a, k), Spread(b, k)) < 12) continue; all++; if (r[k] < .8) n++; }
            return all == 0 ? 0 : n / (double)all;
        }
        static double Spread(double[] a, int k)
        {
            int i0 = Names.Nx * k / Names.Pieces, i1 = Names.Nx * (k + 1) / Names.Pieces, n = (i1 - i0) * Names.Ny; double m = 0, s = 0;
            for (int j = 0; j < Names.Ny; j++) for (int i = i0; i < i1; i++) m += a[j * Names.Nx + i]; m /= n;
            for (int j = 0; j < Names.Ny; j++) for (int i = i0; i < i1; i++) s += (a[j * Names.Nx + i] - m) * (a[j * Names.Nx + i] - m); return Math.Sqrt(s / n);
        }
        /// for tests: the share of changed names between two full pictures
        public static double Turned(byte[] a, byte[] b, int w, int h) { return Turned(Of(a, w, h, Names), Of(b, w, h, Names)); }
        static double Change(double[] a, double[] b) { double s = 0; for (int i = 0; i < a.Length; i++) s += Math.Abs(a[i] - b[i]); return s / a.Length; }

        static void Tell(string what, bool hide)
        {
            lock (gate) { if (hint != "gone") hint = what; }
            if (hide && Over != null) { Hover.Clear(); Over.Thread.BeginInvoke(DispatcherPriority.Send, new Action(Over.Hide)); }
            Poke();
        }
        /// lets the main loop run now instead of at its next turn
        static void Poke() { DispatcherTimer t = Timer; if (t != null) t.Dispatcher.BeginInvoke(DispatcherPriority.Send, new Action(delegate { t.Interval = TimeSpan.FromMilliseconds(1); })); }

        static void Loop()
        {
            int away = 0, there = 0, other = 0, still = 0, bad = 0; bool open = false, moved = true; double[] lastNames = null, lastCards = null; string was = ""; DateTime since = DateTime.MinValue;
            for (; ; )
            {
                int wait = 300;
                try
                {
                    Box b; string k; DateTime f; double[] n0, c0; lock (gate) { b = area; k = kind; f = fed; n0 = names; c0 = cards; }
                    DateTime now = DateTime.UtcNow;
                    if (k != was) { was = k; away = there = other = still = 0; open = k == "shop"; lastNames = lastCards = null; moved = true; }
                    if ((now - f).TotalSeconds > 12 || b.Right - b.Left < 640) { away = there = 0; }
                    else if (k == "shop")
                    {
                        wait = 70; double s; double[] v = See(b, Foot); lock (gate) s = shop.Count == 0 ? 1 : shop.Max(q => Like(q, v, Foot).Max()); if (brown > .09) s = 1; else if (shop.Count == 0) s = 0;
                        double[] n = See(b, Names);
                        // one of Dota's own boxes can cover the whole row, but then most item names are still there
                        if (s < .55 && (n0 == null || Turned(n0, n) >= .7)) { if (++away == 2 && !gone) { gone = true; Tell("gone", true); } } else { away = 0; if (s > .7 && gone) { gone = false; Poke(); } }
                        // another page: most names changed, and the new ones stand still
                        bool rest = lastNames != null && Change(n, lastNames) < 3; lastNames = n;
                        if (!gone && n0 != null && Turned(n0, n) >= .55) { if (rest && ++other >= 2 && (now - turned).TotalMilliseconds > 900) { turned = now; other = 0; Tell("turn", false); } } else other = 0;
                    }
                    else if (k == "choice")
                    {
                        wait = 70; double[] v = See(b, Cards);
                        if (c0 != null && Like(c0, v, Cards).Max() < .65) { if (++away == 2 && !gone) { gone = true; Tell("gone", true); } } else { away = 0; if (gone) { gone = false; Poke(); } }
                    }
                    else
                    {
                        wait = 110; double[] v = See(b, Foot); double s; lock (gate) s = shop.Count == 0 ? 0 : shop.Max(q => Like(q, v, Foot).Average()); if (brown > .09) s = 1;
                        if (s > .75)
                        {
                            // wait until the names stand still, so that no half-drawn page is read
                            double[] n = See(b, Names); bool rest = lastNames != null && Change(n, lastNames) < 3; lastNames = n; wait = 50; if (there++ == 0) since = now;
                            if (!open && there > 1 && (rest || (now - since).TotalMilliseconds > 700)) { open = true; Tell("open", false); }
                        }
                        else
                        {
                            there = 0; if (s < .55) open = false; lastNames = null;
                            // cards of a visitor: the middle of the screen stands still after it moved
                            double[] c = See(b, Cards); if (lastCards != null) { if (Change(c, lastCards) < .8) still++; else { still = 0; moved = true; } } lastCards = c;
                            if (still == 3 && moved && (now - stirred).TotalSeconds > 2) { stirred = now; moved = false; Tell("still", false); }
                        }
                    }
                    bad = 0;
                }
                catch (Exception) { wait = Math.Min(30000, 1000 * ++bad); }
                if (Bell.WaitOne(wait)) Poke();
            }
        }
    }
}
