herepackage com.example.tacticalfps;
import android.os.Bundle;
import android.webkit.JavascriptInterface;
import android.webkit.WebView;
import com.getcapacitor.BridgeActivity;
public class MainActivity extends BridgeActivity {
  private WebView web;
  @Override public void onCreate(Bundle b) {
    super.onCreate(b);
    web = getBridge().getWebView();
    web.setFocusableInTouchMode(true);
    web.setOnCapturedPointerListener((v, e) -> {
      web.evaluateJavascript("window.nm&&nm(" + e.getX() + "," + e.getY() + "," + e.getButtonState() + ")", null);
      return true;
    });
    web.addJavascriptInterface(this, "Native");
    web.reload();
  }
  @JavascriptInterface public void capture(boolean on) {
    runOnUiThread(() -> { if (on) { web.requestFocus(); web.requestPointerCapture(); } else web.releasePointerCapture(); });
  }
}
