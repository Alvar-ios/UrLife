# Revisa (y prepara, sin enviar) la ficha de App Store Connect con la clave de la API. El registro de GitHub es PÚBLICO:
# no se imprimen correos, teléfonos ni contraseñas, solo si están puestos.
require "spaceship"
Spaceship::ConnectAPI.token = Spaceship::ConnectAPI::Token.create(key_id: ENV["ASC_KEY_ID"], issuer_id: ENV["ASC_ISSUER_ID"], filepath: ENV["ASC_KEY_PATH"])
VER = ENV["VERSION"]; BUILD = ENV["BUILD"]; PREPARAR = ENV["PREPARAR"] == "si"
NOTAS = File.read(File.join(__dir__, "novedades_es.txt")).strip
def t(s); puts "\n== #{s}"; end
def p_(k, v); puts "  #{k}: #{v.inspect}"; end
def si(v); v.nil? || v.to_s.strip.empty? ? "NO puesto" : "puesto"; end
def intenta(qué); yield; rescue => e; puts "  (no se pudo #{qué}: #{e.class}: #{e.message.to_s[0, 300]})"; nil; end

app = Spaceship::ConnectAPI::App.find("es.palomapp.finanzas") or abort("No encuentro la app")
t "App"; p_ "nombre", app.name; p_ "idioma principal", app.primary_locale
t "Versiones iOS"
vers = intenta("leer versiones") { app.get_app_store_versions(filter: { platform: "IOS" }, includes: "build") } || []
vers.first(5).each { |v| puts "  #{v.version_string} · #{v.app_store_state} · compilación #{v.build&.version}" }

t "Información de la app"
info = intenta("leer info") { app.fetch_edit_app_info || app.fetch_live_app_info }
if info
  p_ "estado", info.app_store_state rescue nil
  p_ "categoría principal", (info.primary_category&.id rescue nil)
  (intenta("leer idiomas") { info.get_app_info_localizations } || []).each do |l|
    puts "  [#{l.locale}] nombre=#{l.name.inspect} subtítulo=#{l.subtitle.inspect} privacidad=#{l.privacy_policy_url.inspect} privacidadTexto=#{si(l.privacy_policy_text)}"
  end
  intenta("leer clasificación por edad") do
    a = info.fetch_age_rating_declaration
    puts "  edad: " + a.instance_variables.map { |k| "#{k.to_s.delete('@')}=#{a.instance_variable_get(k)}" }.reject { |s| s =~ /=(nil|NONE|false)$/ }.join(", ")
  end
end

t "Compilación #{BUILD}"
b = intenta("leer compilación") { Spaceship::ConnectAPI::Build.all(app_id: app.id, version: VER, build_number: BUILD).first }
if b
  p_ "estado", b.processing_state; p_ "caducada", b.expired; p_ "cifrado no exento", b.uses_non_exempt_encryption
  p_ "versión mínima iOS", b.min_os_version
else
  puts "  No encontrada"
end

t "Privacidad de la app (etiquetas de datos)"
intenta("leer etiquetas de privacidad (Apple no las da con esta clave)") do
  us = Spaceship::ConnectAPI::AppDataUsage.all(app_id: app.id, includes: "category,grouping,purpose,dataProtection")
  us.each { |u| puts "  #{u.category&.id} · #{u.purpose&.id} · #{u.data_protection&.id}" }
  puts "  (ninguna)" if us.empty?
end
intenta("leer estado de publicación de privacidad") do
  st = Spaceship::ConnectAPI::AppDataUsagesPublishState.get(app_id: app.id)
  p_ "publicada", st.published; p_ "fecha", st.last_published
end

t "Versión #{VER}"
v = vers.find { |x| x.version_string == VER }
editable = vers.find { |x| %w[PREPARE_FOR_SUBMISSION DEVELOPER_REJECTED REJECTED METADATA_REJECTED].include?(x.app_store_state) }
if !v && PREPARAR
  if editable
    puts "  Hay una versión editable #{editable.version_string}: le pongo #{VER}"
    editable.update(attributes: { version_string: VER }); v = editable
  else
    v = app.create_version!(version_string: VER, platform: "IOS"); puts "  Creada"
  end
  vers = app.get_app_store_versions(filter: { platform: "IOS" }); v = vers.find { |x| x.version_string == VER }
end
if v
  p_ "estado", v.app_store_state; p_ "publicación", v.release_type
  locs = intenta("leer idiomas") { v.get_app_store_version_localizations } || []
  locs.each do |l|
    if PREPARAR && l.locale.start_with?("es") && l.whats_new.to_s.strip != NOTAS
      intenta("poner novedades") { l.update(attributes: { whats_new: NOTAS }); puts "  [#{l.locale}] novedades puestas" }
    end
    puts "  [#{l.locale}] novedades=#{si(l.whats_new)} descripción=#{si(l.description)} palabras=#{si(l.keywords)} soporte=#{l.support_url.inspect} marketing=#{l.marketing_url.inspect}"
  end
  if PREPARAR && b && b.processing_state == "VALID"
    intenta("elegir compilación") { v.select_build(build_id: b.id); puts "  Compilación #{BUILD} elegida" }
  end
  intenta("leer datos para el revisor") do
    r = v.fetch_app_store_review_detail
    p_ "correo de contacto", si(r.contact_email); p_ "teléfono", si(r.contact_phone); p_ "nombre", si(r.contact_first_name)
    p_ "pide cuenta de prueba", r.demo_account_required; p_ "usuario de prueba", si(r.demo_account_name)
    p_ "contraseña de prueba", si(r.demo_account_password); p_ "notas al revisor", si(r.notes)
  end
end
puts "\nNO se ha enviado a revisión."
