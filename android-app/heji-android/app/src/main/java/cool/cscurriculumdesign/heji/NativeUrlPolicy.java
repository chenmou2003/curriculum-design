package cool.cscurriculumdesign.heji;

import java.net.URI;

/** Pure, DNS-free URL policy. Intent inputs only choose a preconfigured development origin. */
final class NativeUrlPolicy {
    static final String DEFAULT_API_BASE = "http://10.0.2.2:8686";
    static final String DOCUMENTED_API_BASE = "http://192.168.1.10:8765";

    private static URI parse(String value) {
        if (value == null) return null;
        try { return new URI(value); } catch (Exception ignored) { return null; }
    }
    private static boolean privateIpv4(String host) {
        if (host == null) return false;
        String[] parts = host.split("\\.", -1);
        if (parts.length != 4) return false;
        int[] n = new int[4];
        for (int i = 0; i < 4; i++) {
            if (!parts[i].matches("0|[1-9][0-9]{0,2}")) return false;
            n[i] = Integer.parseInt(parts[i]);
            if (n[i] > 255) return false;
        }
        return n[0] == 10 || (n[0] == 172 && n[1] >= 16 && n[1] <= 31)
                || (n[0] == 192 && n[1] == 168);
    }
    static String canonicalDevelopmentOrigin(String value) {
        URI u = parse(value == null ? null : value.trim());
        if (u == null || !("http".equals(u.getScheme()) || "https".equals(u.getScheme()))
                || !privateIpv4(u.getHost()) || u.getPort() < 1 || u.getPort() > 65535
                || u.getRawUserInfo() != null || u.getRawQuery() != null || u.getRawFragment() != null
                || !(u.getRawPath().isEmpty() || "/".equals(u.getRawPath()))) return null;
        String origin = u.getScheme() + "://" + u.getHost() + ":" + u.getPort();
        if (!u.getRawAuthority().equals(u.getHost() + ":" + u.getPort())) return null;
        return origin;
    }
    static String resolveApiBase(boolean debug, String extra, String configuredDebugOrigin) {
        if (!debug) return DEFAULT_API_BASE;
        String candidate = canonicalDevelopmentOrigin(extra);
        String configured = canonicalDevelopmentOrigin(configuredDebugOrigin);
        if (candidate != null && (candidate.equals(DEFAULT_API_BASE)
                || candidate.equals(DOCUMENTED_API_BASE) || candidate.equals(configured))) {
            return candidate;
        }
        return DEFAULT_API_BASE;
    }

    private static boolean sanePath(String path) {
        if (path == null || path.indexOf('\\') >= 0 || path.indexOf('\0') >= 0) return false;
        for (String segment : path.split("/", -1)) {
            if (segment.equals(".") || segment.equals("..")) return false;
        }
        return true;
    }
    private static boolean localFile(URI u) {
        return u != null && "file".equals(u.getScheme()) && !u.isOpaque()
                && u.getRawAuthority() == null && sanePath(u.getPath());
    }
    static boolean isBundledDocument(String value) {
        URI u = parse(value);
        return localFile(u) && ("/android_asset/www/index.html".equals(u.getRawPath())
                || "/android_asset/www/merchant.html".equals(u.getRawPath()));
    }
    static boolean isMerchantDocument(String value) {
        URI u=parse(value);
        return localFile(u)&&"/android_asset/www/merchant.html".equals(u.getRawPath());
    }
    static boolean isBundledResource(String value) {
        URI u = parse(value);
        return localFile(u) && u.getRawPath().startsWith("/android_asset/www/")
                && u.getPath().startsWith("/android_asset/www/")
                && !u.getPath().contains("//");
    }
    static boolean isLocalLucideAlias(String value) {
        URI u = parse(value);
        return localFile(u) && "/lucide.min.js".equals(u.getRawPath());
    }
    static boolean isExternalWeb(String value) {
        URI u = parse(value);
        return u != null && ("http".equalsIgnoreCase(u.getScheme()) || "https".equalsIgnoreCase(u.getScheme()))
                && u.getHost() != null && u.getRawUserInfo() == null;
    }

    /** Only the app's virtual file aliases may produce GET backend requests. */
    static String localGetPath(String value) {
        URI u = parse(value);
        if (!localFile(u)) return null;
        String path = u.getRawPath();
        if (!("/health".equals(path) || path.matches("/photo/[0-9]+"))) return null;
        return path + (u.getRawQuery() == null ? "" : "?" + u.getRawQuery());
    }
    /** Bridge accepts only the fixed API namespace, with one endpoint segment. */
    static boolean isApiPath(String value) {
        return value != null && value.matches("/api/[A-Za-z0-9_-]+");
    }
}
