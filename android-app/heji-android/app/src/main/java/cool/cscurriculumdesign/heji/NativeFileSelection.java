package cool.cscurriculumdesign.heji;

import java.net.URI;
import java.util.function.Consumer;

/** Callback ownership and single-selection policy, independent of Android UI and storage. */
final class NativeFileSelection<T> {
    private Consumer<T> callback;
    private boolean outstanding;
    boolean isOutstanding() { return outstanding; }
    boolean hasCallback() { return callback != null; }
    void restoreOutstanding(boolean value) { if (callback == null) outstanding = value; }

    /** Reject a second request without replacing the first callback. */
    boolean begin(Consumer<T> next) {
        if (outstanding) { next.accept(null); return false; }
        outstanding=true; callback=next; return true;
    }
    /** Navigation or destruction cancels old document; wait for picker result before reuse. */
    void cancelDocument() {
        Consumer<T> old=callback; callback=null;
        if (old!=null) old.accept(null);
    }
    /** An activity result (including cancelled/null) or launch failure releases its slot. */
    void finish(T chosen) {
        if(!outstanding)return;
        outstanding=false;
        Consumer<T> old=callback; callback=null;
        if(old!=null)old.accept(chosen);
    }
    static boolean isJpeg(String mime) { return "image/jpeg".equalsIgnoreCase(mime); }
    static boolean acceptableTypes(String[] types) {
        // A missing accept attribute cannot widen the native JPEG-only picker.
        if(types==null||types.length==0)return true;
        for(String type:types)if(type!=null&&!type.trim().isEmpty()&&!isJpeg(type.trim()))return false;
        return true;
    }

    /** Accept only a single explicitly returned content URI from the picker. */
    static String selectedUri(String data, int clipCount, String clip) {
        if(clipCount<0||clipCount>1)return null;
        if(clipCount==1&&(clip==null||(data!=null&&!data.equals(clip))))return null;
        String chosen=data!=null?data:clipCount==1?clip:null;
        if(chosen==null)return null;
        try{
            URI u=new URI(chosen);
            if(!"content".equals(u.getScheme())||u.isOpaque()||u.getRawAuthority()==null
                    ||!u.getRawAuthority().matches("[A-Za-z0-9._-]+")
                    ||u.getRawPath()==null||u.getRawPath().isEmpty()||u.getRawFragment()!=null)
                return null;
            return chosen;
        }catch(Exception ignored){return null;}
    }
}
