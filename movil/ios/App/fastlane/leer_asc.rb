# Lee la ficha actual (textos públicos y capturas) y la deja en asc_ficha/ para revisarla. No cambia nada.
require "spaceship"; require "json"; require "open-uri"; require "fileutils"
Spaceship::ConnectAPI.token = Spaceship::ConnectAPI::Token.create(key_id: ENV["ASC_KEY_ID"], issuer_id: ENV["ASC_ISSUER_ID"], filepath: ENV["ASC_KEY_PATH"])
out = File.expand_path("asc_ficha"); FileUtils.mkdir_p(out)
app = Spaceship::ConnectAPI::App.find("es.palomapp.finanzas")
info = app.fetch_edit_app_info || app.fetch_live_app_info
r = { app_info: info.get_app_info_localizations.map { |l| { locale: l.locale, name: l.name, subtitle: l.subtitle, privacy_policy_url: l.privacy_policy_url, privacy_choices_url: (l.privacy_choices_url rescue nil) } },
      categorias: [(info.primary_category&.id rescue nil), (info.secondary_category&.id rescue nil)] }
v = app.get_app_store_versions(filter: { platform: "IOS" }).find { |x| x.version_string == ENV["VERSION"] }
r[:version] = { estado: v.app_store_state, copyright: v.copyright, build: (v.build&.version rescue nil) }
r[:version_loc] = v.get_app_store_version_localizations.map do |l|
  sets = l.get_app_screenshot_sets
  d = { locale: l.locale, description: l.description, keywords: l.keywords, promotional_text: l.promotional_text, whats_new: l.whats_new, support_url: l.support_url, marketing_url: l.marketing_url, capturas: {} }
  sets.each do |s|
    d[:capturas][s.screenshot_display_type] = s.app_screenshots.map.with_index do |sc, i|
      f = "#{l.locale}_#{s.screenshot_display_type}_#{i + 1}.png"
      if sc.image_asset && sc.image_asset["templateUrl"]
        url = sc.image_asset["templateUrl"].sub("{w}", sc.image_asset["width"].to_s).sub("{h}", sc.image_asset["height"].to_s).sub("{f}", "png")
        begin; File.binwrite(File.join(out, f), URI.open(url).read); rescue => e; f = "error #{e.message[0,80]}"; end
      end
      { archivo: f, w: sc.image_asset&.dig("width"), h: sc.image_asset&.dig("height") }
    end
  end
  d
end
File.write(File.join(out, "ficha.json"), JSON.pretty_generate(r)); puts JSON.pretty_generate(r).lines.reject { |x| x =~ /description|whats_new/ }.join
