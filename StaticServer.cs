using System;
using System.IO;
using System.IO.Compression;
using System.Net;
using System.Net.Sockets;
using System.Text;
using System.Threading;
using System.Collections.Generic;

public class StaticServer {
    private static readonly Dictionary<string, string> MimeTypes = new Dictionary<string, string>(StringComparer.OrdinalIgnoreCase) {
        { ".html", "text/html; charset=utf-8" },
        { ".htm", "text/html; charset=utf-8" },
        { ".js", "application/javascript; charset=utf-8" },
        { ".mjs", "application/javascript; charset=utf-8" },
        { ".css", "text/css; charset=utf-8" },
        { ".json", "application/json; charset=utf-8" },
        { ".png", "image/png" },
        { ".jpg", "image/jpeg" },
        { ".jpeg", "image/jpeg" },
        { ".webp", "image/webp" },
        { ".gif", "image/gif" },
        { ".svg", "image/svg+xml" },
        { ".mp4", "video/mp4" },
        { ".webm", "video/webm" },
        { ".mp3", "audio/mpeg" },
        { ".wav", "audio/wav" },
        { ".ico", "image/x-icon" },
        { ".woff", "font/woff" },
        { ".woff2", "font/woff2" },
        { ".ttf", "font/ttf" },
        { ".otf", "font/otf" },
        { ".txt", "text/plain; charset=utf-8" },
        { ".pdf", "application/pdf" },
        { ".webmanifest", "application/manifest+json; charset=utf-8" },
        { ".ogg", "audio/ogg" }
    };

    private TcpListener listener;
    private string rootDir;
    private int port;
    private volatile bool running = false;

    public StaticServer(string root, int portNumber) {
        this.rootDir = Path.GetFullPath(root);
        this.port = portNumber;
    }

    public void Start() {
        listener = new TcpListener(IPAddress.Any, port);
        listener.Server.SetSocketOption(SocketOptionLevel.Socket, SocketOptionName.ReuseAddress, true);
        listener.Start(100);
        running = true;

        while (running) {
            try {
                TcpClient client = listener.AcceptTcpClient();
                ThreadPool.QueueUserWorkItem(ProcessClient, client);
            } catch {
                if (!running) break;
            }
        }
    }

    public void Stop() {
        running = false;
        try { listener.Stop(); } catch {}
    }

    private void ProcessClient(object state) {
        TcpClient client = (TcpClient)state;
        try {
            client.NoDelay = true;
            client.ReceiveTimeout = 15000;
            client.SendTimeout = 30000;

            using (NetworkStream stream = client.GetStream()) {
                byte[] buffer = new byte[8192];
                int totalRead = 0;
                int read;
                
                while (totalRead < buffer.Length && (read = stream.Read(buffer, totalRead, buffer.Length - totalRead)) > 0) {
                    totalRead += read;
                    string preview = Encoding.ASCII.GetString(buffer, 0, totalRead);
                    if (preview.Contains("\r\n\r\n")) break;
                }

                if (totalRead == 0) return;

                string rawReq = Encoding.UTF8.GetString(buffer, 0, totalRead);
                string[] lines = rawReq.Split(new[] { "\r\n" }, StringSplitOptions.None);
                if (lines.Length == 0) return;

                string[] reqLine = lines[0].Split(' ');
                if (reqLine.Length < 2) return;

                string method = reqLine[0].ToUpperInvariant();
                string url = reqLine[1];

                Dictionary<string, string> headers = new Dictionary<string, string>(StringComparer.OrdinalIgnoreCase);
                for (int i = 1; i < lines.Length; i++) {
                    int colon = lines[i].IndexOf(':');
                    if (colon > 0) {
                        string k = lines[i].Substring(0, colon).Trim();
                        string v = lines[i].Substring(colon + 1).Trim();
                        headers[k] = v;
                    }
                }

                int queryIdx = url.IndexOf('?');
                if (queryIdx >= 0) url = url.Substring(0, queryIdx);
                int hashIdx = url.IndexOf('#');
                if (hashIdx >= 0) url = url.Substring(0, hashIdx);

                // Handle /api/accounts endpoint for seamless multi-device profile sync
                if (url.Equals("/api/accounts", StringComparison.OrdinalIgnoreCase)) {
                    if (method == "OPTIONS") {
                        SendCorsOptionsResponse(stream);
                        return;
                    }
                    string dbPath = Path.Combine(rootDir, "accounts_db.json");
                    if (method == "GET") {
                        string json = File.Exists(dbPath) ? File.ReadAllText(dbPath, Encoding.UTF8) : "{}";
                        byte[] jsonBytes = Encoding.UTF8.GetBytes(json);
                        SendResponse(stream, method, 200, "OK", "application/json; charset=utf-8", jsonBytes, null, null, "no-store");
                        return;
                    }
                    if (method == "POST") {
                        int contentLength = 0;
                        if (headers.ContainsKey("Content-Length")) {
                            int parsedLen;
                            if (int.TryParse(headers["Content-Length"], out parsedLen)) {
                                contentLength = parsedLen;
                            }
                        }
                        int headerEnd = rawReq.IndexOf("\r\n\r\n", StringComparison.Ordinal);
                        int bodyStart = (headerEnd >= 0) ? (headerEnd + 4) : totalRead;
                        int bodyRead = Math.Max(0, totalRead - bodyStart);
                        int bufferCap = contentLength > 0 ? contentLength : bodyRead;
                        byte[] bodyBytes = new byte[bufferCap];
                        if (bodyRead > 0 && bodyBytes.Length > 0) {
                            Array.Copy(buffer, bodyStart, bodyBytes, 0, Math.Min(bodyRead, bodyBytes.Length));
                        }
                        int remaining = contentLength - bodyRead;
                        int offset = bodyRead;
                        while (remaining > 0) {
                            int r = stream.Read(bodyBytes, offset, remaining);
                            if (r <= 0) break;
                            offset += r;
                            remaining -= r;
                        }
                        string postJson = Encoding.UTF8.GetString(bodyBytes, 0, offset);
                        if (!string.IsNullOrEmpty(postJson)) {
                            File.WriteAllText(dbPath, postJson, Encoding.UTF8);
                        }
                        byte[] okBytes = Encoding.UTF8.GetBytes("{\"ok\":true}");
                        SendResponse(stream, method, 200, "OK", "application/json; charset=utf-8", okBytes, null, null, "no-store");
                        return;
                    }
                }

                string decodedPath = Uri.UnescapeDataString(url).TrimStart('/');
                if (string.IsNullOrEmpty(decodedPath)) decodedPath = "index.html";

                string fullPath = Path.GetFullPath(Path.Combine(rootDir, decodedPath.Replace('/', Path.DirectorySeparatorChar)));
                if (!fullPath.StartsWith(rootDir, StringComparison.OrdinalIgnoreCase) || !File.Exists(fullPath)) {
                    SendResponse(stream, method, 404, "Not Found", "text/plain", Encoding.UTF8.GetBytes("404 Not Found"), null, null);
                    return;
                }

                FileInfo fi = new FileInfo(fullPath);
                string ext = fi.Extension.ToLowerInvariant();
                string contentType = MimeTypes.ContainsKey(ext) ? MimeTypes[ext] : "application/octet-stream";
                if (fi.Name.Equals("manifest.json", StringComparison.OrdinalIgnoreCase) || ext == ".webmanifest") {
                    contentType = "application/manifest+json; charset=utf-8";
                }
                string cacheControl = (ext == ".html" || ext == ".htm" || ext == ".js" || ext == ".css" || ext == ".webmanifest" || ext == ".json" || ext == ".ico" || fi.Name.StartsWith("icon-", StringComparison.OrdinalIgnoreCase) || fi.Name.StartsWith("logo-", StringComparison.OrdinalIgnoreCase)) ? "no-cache, must-revalidate" : "public, max-age=31536000, immutable";

                // Check Range header
                if (headers.ContainsKey("Range")) {
                    string rangeHeader = headers["Range"];
                    if (rangeHeader.StartsWith("bytes=")) {
                        string rangeVal = rangeHeader.Substring(6).Trim();
                        string[] parts = rangeVal.Split('-');
                        long start = 0;
                        long end = fi.Length - 1;

                        long parsedStart;
                        if (long.TryParse(parts[0], out parsedStart)) {
                            start = parsedStart;
                        }
                        long parsedEnd;
                        if (parts.Length > 1 && long.TryParse(parts[1], out parsedEnd)) {
                            end = parsedEnd;
                        }

                        if (start > end || start >= fi.Length) {
                            byte[] err = Encoding.UTF8.GetBytes("Range Not Satisfiable");
                            SendResponse(stream, method, 416, "Range Not Satisfiable", "text/plain", err, null, "bytes */" + fi.Length);
                            return;
                        }

                        long length = end - start + 1;
                        SendStreamPartial(stream, method, fullPath, start, end, fi.Length, contentType, cacheControl);
                        return;
                    }
                }

                // Check Gzip compression for textual files
                bool isText = (ext == ".html" || ext == ".js" || ext == ".mjs" || ext == ".css" || ext == ".json" || ext == ".svg" || ext == ".txt" || ext == ".webmanifest");
                bool acceptsGzip = headers.ContainsKey("Accept-Encoding") && headers["Accept-Encoding"].IndexOf("gzip", StringComparison.OrdinalIgnoreCase) >= 0;

                if (isText && acceptsGzip) {
                    byte[] fileBytes = File.ReadAllBytes(fullPath);
                    byte[] compressed;
                    using (MemoryStream ms = new MemoryStream()) {
                        using (GZipStream gz = new GZipStream(ms, CompressionLevel.Fastest)) {
                            gz.Write(fileBytes, 0, fileBytes.Length);
                        }
                        compressed = ms.ToArray();
                    }
                    SendResponse(stream, method, 200, "OK", contentType, compressed, "gzip", null, cacheControl);
                    return;
                }

                // Normal full file transfer
                SendStreamFull(stream, method, fullPath, fi.Length, contentType, cacheControl);
            }
        } catch {
        } finally {
            try { client.Close(); } catch {}
        }
    }

    private void SendResponse(NetworkStream stream, string method, int statusCode, string statusMsg, string contentType, byte[] body, string contentEncoding, string contentRange, string cacheControl = "no-cache") {
        StringBuilder sb = new StringBuilder();
        sb.Append("HTTP/1.1 ").Append(statusCode).Append(' ').Append(statusMsg).Append("\r\n");
        sb.Append("Content-Type: ").Append(contentType).Append("\r\n");
        sb.Append("Content-Length: ").Append(body.Length).Append("\r\n");
        sb.Append("Connection: close\r\n");
        sb.Append("Access-Control-Allow-Origin: *\r\n");
        sb.Append("Accept-Ranges: bytes\r\n");
        sb.Append("Cache-Control: ").Append(cacheControl).Append("\r\n");
        if (!string.IsNullOrEmpty(contentEncoding)) {
            sb.Append("Content-Encoding: ").Append(contentEncoding).Append("\r\n");
        }
        if (!string.IsNullOrEmpty(contentRange)) {
            sb.Append("Content-Range: ").Append(contentRange).Append("\r\n");
        }
        sb.Append("\r\n");

        byte[] headerBytes = Encoding.ASCII.GetBytes(sb.ToString());
        stream.Write(headerBytes, 0, headerBytes.Length);
        if (method != "HEAD" && body != null && body.Length > 0) {
            stream.Write(body, 0, body.Length);
        }
        stream.Flush();
    }

    private void SendStreamFull(NetworkStream stream, string method, string filePath, long length, string contentType, string cacheControl) {
        StringBuilder sb = new StringBuilder();
        sb.Append("HTTP/1.1 200 OK\r\n");
        sb.Append("Content-Type: ").Append(contentType).Append("\r\n");
        sb.Append("Content-Length: ").Append(length).Append("\r\n");
        sb.Append("Connection: close\r\n");
        sb.Append("Access-Control-Allow-Origin: *\r\n");
        sb.Append("Accept-Ranges: bytes\r\n");
        sb.Append("Cache-Control: ").Append(cacheControl).Append("\r\n");
        sb.Append("\r\n");

        byte[] headerBytes = Encoding.ASCII.GetBytes(sb.ToString());
        stream.Write(headerBytes, 0, headerBytes.Length);

        if (method != "HEAD") {
            using (FileStream fs = new FileStream(filePath, FileMode.Open, FileAccess.Read, FileShare.ReadWrite, 65536)) {
                byte[] chunk = new byte[65536];
                int bytesRead;
                while ((bytesRead = fs.Read(chunk, 0, chunk.Length)) > 0) {
                    stream.Write(chunk, 0, bytesRead);
                }
            }
        }
        stream.Flush();
    }

    private void SendStreamPartial(NetworkStream stream, string method, string filePath, long start, long end, long totalLength, string contentType, string cacheControl) {
        long length = end - start + 1;
        StringBuilder sb = new StringBuilder();
        sb.Append("HTTP/1.1 206 Partial Content\r\n");
        sb.Append("Content-Type: ").Append(contentType).Append("\r\n");
        sb.Append("Content-Length: ").Append(length).Append("\r\n");
        sb.Append("Content-Range: bytes ").Append(start).Append('-').Append(end).Append('/').Append(totalLength).Append("\r\n");
        sb.Append("Connection: close\r\n");
        sb.Append("Access-Control-Allow-Origin: *\r\n");
        sb.Append("Accept-Ranges: bytes\r\n");
        sb.Append("Cache-Control: ").Append(cacheControl).Append("\r\n");
        sb.Append("\r\n");

        byte[] headerBytes = Encoding.ASCII.GetBytes(sb.ToString());
        stream.Write(headerBytes, 0, headerBytes.Length);

        if (method != "HEAD") {
            using (FileStream fs = new FileStream(filePath, FileMode.Open, FileAccess.Read, FileShare.ReadWrite, 65536)) {
                fs.Seek(start, SeekOrigin.Begin);
                byte[] chunk = new byte[65536];
                long remaining = length;
                while (remaining > 0) {
                    int toRead = (int)Math.Min(chunk.Length, remaining);
                    int bytesRead = fs.Read(chunk, 0, toRead);
                    if (bytesRead <= 0) break;
                    stream.Write(chunk, 0, bytesRead);
                    remaining -= bytesRead;
                }
            }
        }
        stream.Flush();
    }

    private void SendCorsOptionsResponse(NetworkStream stream) {
        string resp = "HTTP/1.1 204 No Content\r\n" +
                      "Access-Control-Allow-Origin: *\r\n" +
                      "Access-Control-Allow-Methods: GET, POST, OPTIONS\r\n" +
                      "Access-Control-Allow-Headers: Content-Type, Authorization\r\n" +
                      "Content-Length: 0\r\n\r\n";
        byte[] b = Encoding.ASCII.GetBytes(resp);
        stream.Write(b, 0, b.Length);
        stream.Flush();
    }
}
