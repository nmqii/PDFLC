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
    <footer className="border-t border-gray-200 bg-white">
      <div className="mx-auto max-w-7xl px-6 py-10">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
          <div>
            <h2 className="text-xl font-bold text-blue-600">PDFLC</h2>

            <p className="mt-2 text-sm font-semibold text-slate-700">
              {settings?.platform_name ||
                "Prima Digital Financial Learning Center"}
            </p>

            <p className="mt-2 text-sm leading-relaxed text-gray-500">
              {settings?.platform_description ||
                "Platform pembelajaran literasi keuangan digital."}
            </p>
          </div>

          <div>
            <h3 className="font-semibold text-slate-800">Informasi Kontak</h3>

            <div className="mt-4 space-y-3 text-sm text-gray-500">
              {settings?.contact_email && (
                <p>
                  <span className="font-medium text-slate-700">Email:</span>{" "}
                  <a
                    href={`mailto:${settings.contact_email}`}
                    className="transition hover:text-blue-600"
                  >
                    {settings.contact_email}
                  </a>
                </p>
              )}

              {settings?.contact_phone && (
                <p>
                  <span className="font-medium text-slate-700">WhatsApp:</span>{" "}
                  <a
                    href={`https://wa.me/${phoneNumber}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="transition hover:text-blue-600"
                  >
                    {settings.contact_phone}
                  </a>
                </p>
              )}
            </div>
          </div>

          <div>
            <h3 className="font-semibold text-slate-800">Lokasi Kami</h3>

            <p className="mt-4 text-sm leading-relaxed text-gray-500">
              {settings?.address || "Informasi alamat belum tersedia."}
            </p>

            {settings?.website && (
              <a
                href={settings.website}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-3 inline-block text-sm font-medium text-blue-600 hover:text-blue-700"
              >
                Kunjungi Website
              </a>
            )}
          </div>
        </div>

        <div className="mt-8 border-t border-gray-100 pt-6">
          <p className="text-center text-sm text-gray-500">
            © {new Date().getFullYear()} PDFLC. All Team PKM SIRIMA.
          </p>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
