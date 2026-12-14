# Sube la ficha en inglés (en-US): textos de ficha_en/ y capturas de ficha_en/capturas/<tipo>/ (en orden).
# Solo toca en-US. No envía nada a revisión. El registro es público: no imprime datos personales.
require "spaceship"
Spaceship::ConnectAPI.token = Spaceship::ConnectAPI::Token.create(key_id: ENV["ASC_KEY_ID"], issuer_id: ENV["ASC_ISSUER_ID"], filepath: ENV["ASC_KEY_PATH"])
D = File.join(__dir__, "ficha_en"); L = "en-US"
leer = ->(f) { File.read(File.join(D, f)).strip }
app = Spaceship::ConnectAPI::App.find("es.palomapp.finanzas")
info = app.fetch_edit_app_info or abort("No hay información editable")
il = info.get_app_info_localizations.find { |l| l.locale == L } || info.create_app_info_localization(attributes: { locale: L })
il.update(attributes: { name: leer["name.txt"], subtitle: leer["subtitle.txt"], privacy_policy_url: "https://www.palomapp.es/privacidad.html?lang=en" })
puts "Información de la app (en-US): nombre, subtítulo y privacidad puestos"
v = app.get_app_store_versions(filter: { platform: "IOS" }).find { |x| x.version_string == ENV["VERSION"] } or abort("No encuentro la versión")
vl = v.get_app_store_version_localizations.find { |l| l.locale == L } || v.create_app_store_version_localization(attributes: { locale: L })
vl.update(attributes: { description: leer["description.txt"], keywords: leer["keywords.txt"], promotional_text: leer["promotional_text.txt"],
  whats_new: leer["whats_new.txt"], support_url: "https://www.palomapp.es/en/help/", marketing_url: "https://www.palomapp.es/en/" })
puts "Versión (en-US): descripción, palabras clave, texto promocional, novedades y enlaces puestos"
sets = vl.get_app_screenshot_sets
Dir[File.join(D, "capturas", "*")].sort.each do |dir|
  tipo = File.basename(dir)
  set = sets.find { |s| s.screenshot_display_type == tipo } || vl.create_app_screenshot_set(attributes: { screenshotDisplayType: tipo })
  set.app_screenshots.each(&:delete!) if set.app_screenshots
  Dir[File.join(dir, "*.jpg")].sort.each { |f| Spaceship::ConnectAPI::AppScreenshot.create(app_screenshot_set_id: set.id, path: f, wait_for_processing: false) }
  puts "Capturas #{tipo}: #{Dir[File.join(dir, '*.jpg')].size} subidas"
end
sleep 60
vl = v.get_app_store_version_localizations.find { |l| l.locale == L }
vl.get_app_screenshot_sets.each { |s| puts "  #{s.screenshot_display_type}: " + s.app_screenshots.map { |x| x.asset_delivery_state && x.asset_delivery_state["state"] }.tally.inspect }
puts "NO se ha enviado a revisión."
