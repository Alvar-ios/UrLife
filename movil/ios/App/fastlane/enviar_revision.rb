# Espera a que la compilación BUILD esté lista, la elige para la versión VERSION y la ENVÍA A REVISIÓN (con el OK del dueño, 15/12/2026).
require "spaceship"
Spaceship::ConnectAPI.token = Spaceship::ConnectAPI::Token.create(key_id: ENV["ASC_KEY_ID"], issuer_id: ENV["ASC_ISSUER_ID"], filepath: ENV["ASC_KEY_PATH"])
VER = ENV["VERSION"]; BUILD = ENV["BUILD"]
app = Spaceship::ConnectAPI::App.find("es.palomapp.finanzas")
b = nil
90.times do
  b = Spaceship::ConnectAPI::Build.all(app_id: app.id, version: VER, build_number: BUILD).first
  break if b && b.processing_state == "VALID"
  puts "Esperando la compilación #{BUILD}: #{b ? b.processing_state : 'aún no aparece'}"; sleep 60
end
abort("La compilación #{BUILD} no está lista") unless b && b.processing_state == "VALID"
if b.uses_non_exempt_encryption.nil?
  b.update(attributes: { usesNonExemptEncryption: false }); puts "Cifrado: declarado que no usa cifrado especial"
end
v = app.get_app_store_versions(filter: { platform: "IOS" }).find { |x| x.version_string == VER } or abort("No encuentro la versión")
v.select_build(build_id: b.id); puts "Compilación #{BUILD} elegida para #{VER}"
subs = (Spaceship::ConnectAPI.get_review_submissions(app_id: app.id).to_models rescue [])
subs.each { |x| puts "Envío existente: #{x.state} · #{x.platform}" }
sub = app.get_ready_review_submission(platform: "IOS", includes: "items") rescue nil
begin
  sub ||= app.create_review_submission(platform: "IOS")
rescue => e
  puts "Crear envío: #{e.class}: #{e.message.to_s[0, 400]}"
end
abort("No he podido crear el envío") unless sub
puts "Envío listo: #{sub.state}"
begin; sub.add_app_store_version_to_review_items(app_store_version_id: v.id); rescue => e; puts "Añadir versión: #{e.message.to_s[0, 400]}"; end
begin; sub.submit_for_review; rescue => e; abort("Enviar: #{e.message.to_s[0, 600]}"); end
sleep 10
puts "Estado de la versión: " + app.get_app_store_versions(filter: { platform: "IOS" }).find { |x| x.version_string == VER }.app_store_state.to_s
puts "ENVIADA A REVISIÓN."
# reintento 15/12
