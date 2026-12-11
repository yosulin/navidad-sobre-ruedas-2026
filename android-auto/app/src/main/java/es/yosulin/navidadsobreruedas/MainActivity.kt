package es.yosulin.navidadsobreruedas
import android.app.Activity
import android.os.Bundle
import android.widget.TextView
class MainActivity: Activity() {
 override fun onCreate(savedInstanceState: Bundle?) {
  super.onCreate(savedInstanceState)
  setContentView(TextView(this).apply { text = "Navidad sobre ruedas v0.1\nConecta Android Auto para probar los destinos."; textSize = 22f; setPadding(32,64,32,32) })
 }
}
