package cool.cscurriculumdesign.heji;

/** Document/Activity ownership and UI-thread back singleflight, independently testable. */
final class NativePageScope {
    static final long NONE = -1;
    static final long NATIVE_BACK = -2;
    private long document = 1;
    private long sequence = 0;
    private long pendingBack = NONE;
    private boolean nativeBackNext;
    private boolean closed;

    synchronized long ticket() { return closed ? NONE : document; }
    synchronized boolean accepts(long ticket) { return !closed && ticket == document; }
    synchronized void advance() {
        if (closed) return;
        document++;
        pendingBack = NONE;
        nativeBackNext = false;
    }
    synchronized long beginBack() {
        if (closed || pendingBack != NONE) return NONE;
        if (nativeBackNext) {
            nativeBackNext = false;
            return NATIVE_BACK;
        }
        return pendingBack = ++sequence;
    }
    synchronized boolean finishBack(long request) {
        if (closed || request <= 0 || pendingBack != request) return false;
        pendingBack = NONE;
        return true;
    }
    synchronized boolean timeoutBack(long request) {
        if (!finishBack(request)) return false;
        nativeBackNext = true;
        return true;
    }
    synchronized void close() {
        closed = true;
        pendingBack = NONE;
        nativeBackNext = false;
    }
}
