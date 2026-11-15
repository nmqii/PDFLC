import { useEffect, useState } from "react";
import { supabase } from "../lib/supabaseClient";

function Footer() {
  const [settings, setSettings] = useState(null);

  useEffect(() => {
    const fetchSettings = async () => {
      const { data, error } = await supabase
        .from("platform_settings")
        .select(
          "platform_name, platform_description, contact_email, contact_phone, address, website",
        )
        .eq("id", 1)
        .single();

      if (!error && data) {
        setSettings(data);
      }
    };

    fetchSettings();
  }, []);

  const phoneNumber = settings?.contact_phone?.replace(/\D/g, "");

  return (
    <footer
      id="site-footer"
      className="border-t border-blue-900 bg-[#102F60] text-white"
    >
      <div className="mx-auto max-w-7xl px-6 py-12">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-3">
          <div>
            <h2 className="text-2xl font-extrabold tracking-wide text-white">
              PDFLC
            </h2>

            <p className="mt-3 text-sm font-semibold text-white">
              {settings?.platform_name ||
                "Prima Digital Financial Learning Center"}
            </p>

            <p className="mt-3 text-sm leading-relaxed text-blue-100">
              {settings?.platform_description ||
                "Platform pembelajaran literasi keuangan digital."}
            </p>
          </div>

          <div>
            <h3 className="font-bold text-white">Informasi Kontak</h3>

            <div className="mt-4 space-y-3 text-sm text-blue-100">
              {settings?.contact_email && (
                <p>
                  <span className="font-semibold text-white">Email: </span>
                  <a
                    href={`mailto:${settings.contact_email}`}
                    className="transition hover:text-[#FFC21A]"
                  >
                    {settings.contact_email}
                  </a>
                </p>
              )}

              {settings?.contact_phone && (
                <p>
                  <span className="font-semibold text-white">WhatsApp: </span>
                  <a
                    href={`https://wa.me/${phoneNumber}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="transition hover:text-[#FFC21A]"
                  >
                    {settings.contact_phone}
                  </a>
                </p>
              )}
            </div>
          </div>

          <div>
            <h3 className="font-bold text-white">Lokasi Kami</h3>

            <p className="mt-4 text-sm leading-relaxed text-blue-100">
              {settings?.address || "Informasi alamat belum tersedia."}
            </p>

            {settings?.website && (
              <a
                href={settings.website}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 inline-block text-sm font-semibold text-[#FFC21A] transition hover:text-yellow-300"
              >
                Kunjungi Website →
              </a>
            )}
          </div>
        </div>

        <div className="mt-10 border-t border-blue-800 pt-6">
          <p className="text-center text-sm text-blue-200">
            © {new Date().getFullYear()} PDFLC. All Team PKM SIRIMA.
          </p>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
