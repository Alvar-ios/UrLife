# Pone la dirección de la política de privacidad en español (es-ES) en palomapp.es. Solo toca eso. No envía nada a revisión.
# Si la ficha no está en modo editable, crea la versión VERSION (un borrador vacío) para poder editarla.
require "spaceship"
Spaceship::ConnectAPI.token = Spaceship::ConnectAPI::Token.create(key_id: ENV["ASC_KEY_ID"], issuer_id: ENV["ASC_ISSUER_ID"], filepath: ENV["ASC_KEY_PATH"])
app = Spaceship::ConnectAPI::App.find("es.palomapp.finanzas")
info = app.fetch_edit_app_info
unless info
  puts "La ficha no es editable: creo la versión #{ENV['VERSION']} (borrador)"
  begin; app.ensure_version!(ENV["VERSION"], platform: "IOS"); rescue => e; puts "No he podido crear la versión: #{e.message[0, 160]}"; end
  info = app.fetch_edit_app_info or abort("Sigue sin haber información editable")
end
URL = "https://www.palomapp.es/privacidad.html"
info.get_app_info_localizations.each do |l|
  next if l.locale == "en-US" # esa ya apunta a palomapp.es (?lang=en)
  puts "#{l.locale}: antes #{l.privacy_policy_url.inspect}"
  l.update(attributes: { privacy_policy_url: URL })
  puts "#{l.locale}: ahora #{URL}"
end
puts "NO se ha enviado a revisión."
