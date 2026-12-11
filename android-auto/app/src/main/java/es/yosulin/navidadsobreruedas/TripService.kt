package es.yosulin.navidadsobreruedas
import android.content.Intent
import android.net.Uri
import androidx.car.app.*
import androidx.car.app.model.*
import androidx.car.app.validation.HostValidator
class TripService : CarAppService() {
 override fun createHostValidator() = HostValidator.ALLOW_ALL_HOSTS_VALIDATOR
 override fun onCreateSession(): Session = object : Session() {
  override fun onCreateScreen(intent: Intent): Screen = TripScreen(carContext)
 }
}
class TripScreen(context: CarContext): Screen(context) {
 override fun onGetTemplate(): Template {
  val list = ItemList.Builder()
  for (city in listOf("Metz, France", "Reims, France", "Strasbourg, France", "Freiburg im Breisgau, Germany", "Nancy, France")) {
   list.addItem(Row.Builder().setTitle(city).addText("Iniciar navegación").setOnClickListener {
    carContext.startCarApp(Intent(CarContext.ACTION_NAVIGATE, Uri.parse("geo:0,0?q="+Uri.encode(city))))
   }.build())
  }
  return ListTemplate.Builder().setTitle("Navidad sobre ruedas").setHeaderAction(Action.APP_ICON).setSingleList(list.build()).build()
 }
}
