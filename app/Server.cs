// Small web server for this computer only. Receives Dota's official game feed and hands it, with the text read
// from the screen, to the side window. C# 5, because Windows PowerShell 5.1 compiles it.
using System;
using System.IO;
using System.Collections.Generic;
using System.Web.Script.Serialization;
using System.Net;
using System.Text;
using System.Threading;

namespace Midway
{
    public static class Server
    {
        static readonly object Gate = new object();
        static HttpListener listener;
        static string root, token, gsi = "null", ocr = "null", sys = "{}", advice = "", map = "null";
        static long n = 1;
        static DateTime gsiAt = DateTime.MinValue, mapAt = DateTime.MinValue, ocrAt = DateTime.MinValue, pollAt = DateTime.MinValue, adviceAt = DateTime.MinValue;
        public static int Port;
        /// rings when the page sent different advice
        public static AutoResetEvent Bell = new AutoResetEvent(false);

        public static void Start(string folder, int port, string secret)
        {
            root = folder; Port = port; token = secret;
            listener = new HttpListener();
            listener.Prefixes.Add("http://localhost:" + port + "/");
            listener.Start();
            Thread t = new Thread(Loop); t.IsBackground = true; t.Start();
        }
        public static void Stop() { try { listener.Stop(); } catch (Exception) { } }

        static void Loop()
        {
            while (listener.IsListening)
            {
                HttpListenerContext c;
                try { c = listener.GetContext(); } catch (Exception) { return; }
                ThreadPool.QueueUserWorkItem(delegate(object o) { Handle((HttpListenerContext)o); }, c);
            }
        }

        public static void SetOcr(string json) { lock (Gate) { ocr = json; ocrAt = DateTime.UtcNow; n++; Monitor.PulseAll(Gate); } }
        public static void SetSys(string json) { lock (Gate) { if (json == sys) return; sys = json; n++; Monitor.PulseAll(Gate); } }
        public static string Advice { get { lock (Gate) { return Age(adviceAt) < 12 ? advice : ""; } } }
        public static double PollAge { get { lock (Gate) { return Age(pollAt); } } }
        public static double GsiAge { get { lock (Gate) { return Age(gsiAt); } } }
        static double Age(DateTime t) { return t == DateTime.MinValue ? 99999 : (DateTime.UtcNow - t).TotalSeconds; }

        static string Num(double v) { return Math.Round(v, 1).ToString(System.Globalization.CultureInfo.InvariantCulture); }

        /// Dota's second feed is large (minimap, events). Only the heroes, the bosses and the purchases are kept, no positions and no names of players
        public static string Small(string body)
        {
            // "previously" and "added" repeat old values and always come last
            foreach (string end in new string[] { "\n\t\"previously\"", "\n\t\"added\"" }) { int cut = body.IndexOf(end, StringComparison.Ordinal); if (cut > 0) body = body.Substring(0, cut); }
            StringBuilder h = new StringBuilder(), u = new StringBuilder(), e = new StringBuilder(), k = new StringBuilder(); var seen = new System.Collections.Generic.Dictionary<string, int>(); var order = new System.Collections.Generic.List<string>();
            foreach (System.Text.RegularExpressions.Match m in Unit.Matches(body))
            {
                string one = m.Value, id = Text(one, "unitname"), image = Text(one, "image");
                if (id.StartsWith("npc_dota_hero_", StringComparison.Ordinal) && image.StartsWith("minimap_herocircle", StringComparison.Ordinal))
                {
                    int v = (image.EndsWith("_self", StringComparison.Ordinal) ? 2 : 0) | (Sight.IsMatch(one) ? 1 : 0), old;
                    if (!seen.TryGetValue(id, out old)) { order.Add(id); old = 0; } seen[id] = old | v;
                }
                else if (Boss.IsMatch(id) && !seen.ContainsKey(id)) { seen[id] = 0; u.Append(u.Length > 0 ? "," : "").Append('"').Append(id).Append('"'); }
            }
            foreach (string id in order) h.Append(h.Length > 0 ? "," : "").Append("[\"").Append(id.Substring(14)).Append("\",").Append(seen[id] >> 1).Append(',').Append(seen[id] & 1).Append(']');
            foreach (System.Text.RegularExpressions.Match m in Event.Matches(body))
            {
                bool buy = m.Groups[1].Value == "ITEM_PURCHASE"; StringBuilder to = buy ? e : k;
                to.Append(to.Length > 0 ? "," : "").Append('['); if (buy) to.Append(m.Groups[2].Value).Append(','); to.Append(m.Groups[3].Value).Append(',').Append(m.Groups[4].Value).Append(']');
            }
            System.Text.RegularExpressions.Match id2 = MatchId.Match(body);
            return "{\"m\":\"" + id2.Groups[1].Value + "\",\"h\":[" + h + "],\"u\":[" + u + "],\"e\":[" + e + "],\"k\":[" + k + "]}";
        }
        static readonly System.Text.RegularExpressions.Regex Unit = Rx("\\{[^{}]*\"unitname\"[^{}]*\\}"), Sight = Rx("\"visionrange\"\\s*:\\s*[1-9]"), Boss = Rx("^npc_dota_(boss_|creature_)[a-z0-9_]+$"),
            Event = Rx("CHAT_MESSAGE_(ITEM_PURCHASE|HERO_KILL)[\\\\\", ]+value[\\\\\": ]+(\\d+)[\\\\\", ]+playerid1[\\\\\": ]+(-?\\d+)[^}]*?[\\\\\"]time[\\\\\": ]+([\\d.]*\\d)"), MatchId = Rx("\"matchid\"\\s*:\\s*\"([0-9]+)\"");
        static System.Text.RegularExpressions.Regex Rx(string s) { return new System.Text.RegularExpressions.Regex(s, System.Text.RegularExpressions.RegexOptions.Compiled); }
        static string Text(string one, string key) { System.Text.RegularExpressions.Match m = System.Text.RegularExpressions.Regex.Match(one, "\"" + key + "\"\\s*:\\s*\"([a-z0-9_]*)\""); return m.Groups[1].Value; }
        // Check the field provided by the game before accepting a snapshot.
        // Bad JSON must leave the last good state intact for the side window.
        static bool ReadFeed(string body, bool mapFeed, out string snapshot)
        {
            snapshot = null;
            try
            {
                JavaScriptSerializer json = new JavaScriptSerializer();
                var feed = json.DeserializeObject(body) as Dictionary<string, object>;
                object auth, key;
                if (feed == null || !feed.TryGetValue("auth", out auth)) return false;
                var fields = auth as Dictionary<string, object>;
                if (fields == null || !fields.TryGetValue("token", out key) || !token.Equals(key)) return false;
                feed.Remove("auth");
                snapshot = mapFeed ? Small(body) : json.Serialize(feed).Replace(token, "");
                return true;
            }
            catch (ArgumentException) { return false; }
            catch (InvalidOperationException) { return false; }
        }

        // ContentLength64 can be unknown for a chunked request.
        static string ReadBody(HttpListenerRequest request)
        {
            const int limit = 2000000;
            if (request.ContentLength64 > limit) return null;
            using (var bytes = new MemoryStream())
            {
                byte[] buffer = new byte[8192];
                int count;
                while ((count = request.InputStream.Read(buffer, 0, buffer.Length)) > 0)
                {
                    if (bytes.Length + count > limit) return null;
                    bytes.Write(buffer, 0, count);
                }
                return Encoding.UTF8.GetString(bytes.GetBuffer(), 0, (int)bytes.Length);
            }
        }

        static void Handle(HttpListenerContext c)
        {
            try
            {
                HttpListenerRequest q = c.Request; string path = q.Url.AbsolutePath, me = "localhost:" + Port;
                string from = q.Headers["Origin"];
                // only this computer's own page and the game may talk to it
                if (!string.Equals(q.UserHostName, me, StringComparison.OrdinalIgnoreCase) || !IPAddress.IsLoopback(q.RemoteEndPoint.Address) || (from != null && from != "http://" + me)) { Send(c, 403, "text/plain", "no"); return; }
                if (q.HttpMethod == "POST")
                {
                    string body = ReadBody(q);
                    if (body == null) { Send(c, 413, "text/plain", "too large"); return; }
                    if (path == "/gsi" || path == "/map")
                    {
                        string snapshot;
                        if (!ReadFeed(body, path == "/map", out snapshot)) { Send(c, 403, "text/plain", "no"); return; }
                        lock (Gate)
                        {
                            if (path == "/gsi") { gsi = snapshot; gsiAt = DateTime.UtcNow; n++; Monitor.PulseAll(Gate); }
                            else
                            {
                                mapAt = DateTime.UtcNow;
                                if (snapshot != map) { map = snapshot; n++; Monitor.PulseAll(Gate); }
                            }
                        }
                        Send(c, 200, "text/plain", "ok"); return;
                    }
                    if (path == "/advice" && from != null) { bool other; lock (Gate) { other = advice != body; advice = body; adviceAt = DateTime.UtcNow; } if (other) Bell.Set(); Send(c, 200, "text/plain", "ok"); return; }
                    Send(c, 404, "text/plain", "no"); return;
                }
                if (path == "/state")
                {
                    long seen; long.TryParse(q.QueryString["seen"], out seen); string s;
                    lock (Gate)
                    {
                        pollAt = DateTime.UtcNow;
                        if (seen == n) Monitor.Wait(Gate, 1500);
                        pollAt = DateTime.UtcNow;
                        s = "{\"n\":" + n + ",\"gsiAge\":" + Num(Age(gsiAt)) + ",\"ocrAge\":" + Num(Age(ocrAt)) + ",\"mapAge\":" + Num(Age(mapAt)) + ",\"map\":" + map + ",\"sys\":" + sys + ",\"gsi\":" + gsi + ",\"ocrStamp\":" + ocrAt.Ticks / 10000 + ",\"ocr\":" + ocr + "}";
                    }
                    Send(c, 200, "application/json", s); return;
                }
                if (path.StartsWith("/img/", StringComparison.Ordinal))
                {
                    string pic = path.Substring(5);
                    if (!System.Text.RegularExpressions.Regex.IsMatch(pic, "^[a-z0-9_]+\\.png$") || !File.Exists(Path.Combine(root, "img", pic))) { Send(c, 404, "text/plain", "no"); return; }
                    byte[] b = File.ReadAllBytes(Path.Combine(root, "img", pic)); HttpListenerResponse r = c.Response;
                    r.ContentType = "image/png"; r.Headers["Cache-Control"] = "max-age=86400"; r.ContentLength64 = b.Length; r.OutputStream.Write(b, 0, b.Length); r.Close(); return;
                }
                if (path == "/log")
                {
                    // for a problem report: the last lines, without the Windows user name
                    string log = File.Exists(Path.Combine(root, "log.txt")) ? File.ReadAllText(Path.Combine(root, "log.txt"), Encoding.UTF8) : "";
                    if (log.Length > 6000) log = log.Substring(log.Length - 6000);
                    log = System.Text.RegularExpressions.Regex.Replace(log, @"(?i)(\\Users\\)[^\\\r\n]+", "$1(name)");
                    Send(c, 200, "text/plain", log); return;
                }
                string file = path == "/" ? "index.html" : path == "/data.json" ? "data.json" : path == "/guide.html" ? "guide.html" : null;
                if (file == null) { Send(c, 404, "text/plain", "no"); return; }
                Send(c, 200, file.EndsWith("html") ? "text/html" : "application/json", File.ReadAllText(Path.Combine(root, file), Encoding.UTF8));
            }
            catch (Exception) { try { c.Response.Abort(); } catch (Exception) { } }
        }
        static void Send(HttpListenerContext c, int code, string type, string text)
        {
            byte[] b = Encoding.UTF8.GetBytes(text); HttpListenerResponse r = c.Response;
            r.StatusCode = code; r.ContentType = type + "; charset=utf-8"; r.Headers["Cache-Control"] = "no-store"; r.ContentLength64 = b.Length;
            r.OutputStream.Write(b, 0, b.Length); r.Close();
        }
    }
}
