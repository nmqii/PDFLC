import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { supabase } from "../lib/supabaseClient";
import { useAuth } from "../context/useAuth";

const teamGroups = [
  {
    value: "lecturer",
    title: "Dosen Pembimbing",
    description:
      "Dosen yang memberikan arahan dan pendampingan dalam pelaksanaan proyek PD FLC.",
  },
  {
    value: "student",
    title: "Mahasiswa",
    description:
      "Mahasiswa yang berkontribusi dalam pengembangan website dan produksi video modul PD FLC.",
  },
];

function About() {
  const { user } = useAuth();

  const [settings, setSettings] = useState(null);
  const [teamMembers, setTeamMembers] = useState([]);
  const [loadingTeam, setLoadingTeam] = useState(true);
  const [teamError, setTeamError] = useState("");

  useEffect(() => {
    const fetchData = async () => {
      const [settingsResult, teamResult] = await Promise.all([
        supabase
          .from("platform_settings")
          .select(
            "platform_name, platform_description, contact_email, contact_phone, address, website",
          )
          .eq("id", 1)
          .single(),

        supabase
          .from("team_members")
          .select("id, name, group_type, role, sort_order")
          .eq("is_active", true)
          .order("sort_order", { ascending: true })
          .order("created_at", { ascending: true }),
      ]);

      if (!settingsResult.error && settingsResult.data) {
        setSettings(settingsResult.data);
      }

      if (teamResult.error) {
        setTeamError("Informasi anggota tim belum dapat dimuat.");
      } else {
        setTeamMembers(teamResult.data || []);
      }

      setLoadingTeam(false);
    };

    fetchData();
  }, []);

  const phoneNumber = settings?.contact_phone?.replace(/\D/g, "");

  const platformName =
    settings?.platform_name || "Prima Digital Financial Learning Center";

  const benefits = [
    {
      title: "Pembelajaran",
      description:
        "Menyediakan materi literasi keuangan yang sederhana dan mudah dipelajari.",
      icon: (
        <>
          <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
          <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2Z" />
          <path d="M8 7h8M8 11h8" />
        </>
      ),
    },
    {
      title: "Pemahaman",
      description:
        "Membantu pengguna memahami konsep keuangan melalui penjelasan praktis.",
      icon: (
        <>
          <path d="M9 18h6M10 22h4" />
          <path d="M8.5 14.5a7 7 0 1 1 7 0c-.9.6-1.5 1.4-1.5 2.5h-4c0-1.1-.6-1.9-1.5-2.5Z" />
        </>
      ),
    },
    {
      title: "Pendamping AI",
      description:
        "Memberikan bantuan melalui AI Learning Assistant saat pengguna membutuhkan penjelasan tambahan.",
      icon: (
        <>
          <rect x="4" y="7" width="16" height="13" rx="3" />
          <path d="M12 3v4M9 13h.01M15 13h.01M9 17h6M2 12v3M22 12v3" />
        </>
      ),
    },
  ];

  return (
    <div className="min-h-screen bg-[#F1F5FB]">
      {/* Hero */}
      <section className="bg-[#E5EDF9] px-6 py-16 md:py-24">
        <div className="mx-auto max-w-7xl">
          <div className="max-w-3xl">
            <span className="inline-flex rounded-full bg-white px-4 py-2 text-xs font-bold tracking-wide text-primary shadow-sm sm:text-sm">
              TENTANG KAMI
            </span>

            <h1 className="mt-5 text-3xl font-extrabold leading-tight text-gray-900 sm:text-4xl md:text-5xl">
              Mengenal Tim di Balik
              <span className="block text-primary">PDFLC</span>
            </h1>

            <p className="mt-4 max-w-2xl text-sm leading-7 text-gray-600 sm:text-base">
              Kenali dosen pembimbing dan mahasiswa yang berkontribusi dalam
              pengembangan Prima Digital Financial Learning Center.
            </p>

            <div className="mt-5 h-1.5 w-16 rounded-full bg-accent" />
          </div>
        </div>
      </section>

      {/* Pengenalan PDFLC */}
      <section className="px-6 py-14 md:py-16">
        <div className="mx-auto max-w-7xl">
          <div className="max-w-4xl">
            <p className="text-sm font-bold uppercase tracking-wider text-primary">
              Sekilas Tentang Kami
            </p>

            <h2 className="mt-2 text-2xl font-extrabold text-gray-900 sm:text-3xl">
              Prima Digital Financial Learning Center
            </h2>

            <p className="mt-4 text-sm leading-7 text-gray-600 sm:text-base">
              {settings?.platform_description ||
                "PDFLC merupakan platform pembelajaran literasi keuangan digital yang membantu pengguna memahami pengelolaan keuangan melalui materi pembelajaran yang praktis dan mudah diakses."}
            </p>
          </div>
        </div>
      </section>

      {/* Profil Tim */}
      <section className="bg-white px-6 py-14 md:py-16">
        <div className="mx-auto max-w-7xl">
          <div className="max-w-2xl">
            <p className="text-sm font-bold uppercase tracking-wider text-primary">
              Orang-Orang di Balik PDFLC
            </p>

            <h2 className="mt-2 text-2xl font-extrabold text-gray-900 sm:text-3xl">
              Tim Pengembang
            </h2>

            <p className="mt-3 text-sm leading-7 text-gray-600 sm:text-base">
              PDFLC dikembangkan melalui kolaborasi dosen pembimbing dan
              mahasiswa dengan kontribusi sesuai bidang masing-masing.
            </p>
          </div>

          {loadingTeam ? (
            <div className="mt-8 rounded-2xl bg-[#F3F6FB] p-8 text-center text-sm text-gray-500">
              Memuat informasi anggota tim...
            </div>
          ) : teamError ? (
            <div className="mt-8 rounded-2xl bg-red-50 p-6 text-center text-sm text-red-600">
              {teamError}
            </div>
          ) : (
            <div className="mt-8 grid gap-6 md:grid-cols-2">
              {teamGroups.map((group) => {
                const members = teamMembers.filter((member) =>
                  group.value === "lecturer"
                    ? member.group_type === "lecturer"
                    : ["website_developer", "video_contributor"].includes(
                        member.group_type,
                      ),
                );

                return (
                  <div
                    key={group.value}
                    className="flex min-w-0 flex-col rounded-2xl border border-[#D5DFED] bg-[#F8FAFD] p-6"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h3 className="text-lg font-bold text-gray-900">
                          {group.title}
                        </h3>
                        <p className="mt-2 text-sm leading-6 text-gray-500">
                          {group.description}
                        </p>
                      </div>

                      <span className="shrink-0 rounded-full bg-[#E8EFF9] px-3 py-1 text-sm font-bold text-primary">
                        {members.length}
                      </span>
                    </div>

                    <div
                      className="mt-5 grid grid-flow-col grid-rows-[repeat(6,minmax(0,auto))] gap-3 overflow-x-auto pb-2"
                      style={{
                        gridTemplateColumns: `repeat(${Math.max(
                          1,
                          Math.ceil(members.length / 6),
                        )}, minmax(220px, 1fr))`,
                      }}
                    >
                      {members.length > 0 ? (
                        members.map((member, index) => (
                          <div
                            key={member.id}
                            className="flex min-w-0 items-center gap-3 rounded-xl bg-white p-3"
                          >
                            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#DCE8F8] text-sm font-bold text-primary">
                              {index + 1}
                            </div>

                            <div className="min-w-0">
                              <p className="break-words text-sm font-bold text-gray-800">
                                {member.name}
                              </p>
                              <p className="mt-1 text-xs text-gray-500">
                                {member.role}
                              </p>
                            </div>
                          </div>
                        ))
                      ) : (
                        <p className="col-span-full rounded-xl bg-white px-4 py-5 text-center text-sm text-gray-500">
                          Belum ada anggota yang ditambahkan.
                        </p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* Tujuan dan Manfaat */}
      <section className="px-6 py-14 md:py-16">
        <div className="mx-auto max-w-7xl">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-sm font-bold uppercase tracking-wider text-primary">
              Tujuan dan Manfaat
            </p>

            <h2 className="mt-2 text-2xl font-extrabold text-gray-900 sm:text-3xl">
              Mendukung Pembelajaran Keuangan
            </h2>

            <p className="mt-3 text-sm leading-7 text-gray-600 sm:text-base">
              Fasilitas yang tersedia untuk membantu pengguna dalam proses
              pembelajaran literasi keuangan.
            </p>
          </div>

          <div className="mt-9 grid gap-5 md:grid-cols-3">
            {benefits.map((benefit) => (
              <div
                key={benefit.title}
                className="rounded-2xl border border-[#D5DFED] bg-white p-6 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-lg"
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#E8EFF9] text-primary">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-6 w-6"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={1.7}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    {benefit.icon}
                  </svg>
                </div>

                <h3 className="mt-5 text-lg font-bold text-gray-900">
                  {benefit.title}
                </h3>

                <p className="mt-2 text-sm leading-7 text-gray-600">
                  {benefit.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Hubungi Kami */}
      {(settings?.contact_email ||
        settings?.contact_phone ||
        settings?.address ||
        settings?.website) && (
        <section className="bg-[#E5EDF9] px-6 py-14 md:py-16">
          <div className="mx-auto max-w-7xl">
            <div className="max-w-2xl">
              <p className="text-sm font-bold uppercase tracking-wider text-primary">
                Informasi Kontak
              </p>

              <h2 className="mt-2 text-2xl font-extrabold text-gray-900 sm:text-3xl">
                Hubungi Kami
              </h2>

              <p className="mt-2 text-sm leading-7 text-gray-600">
                Informasi kontak resmi {platformName}.
              </p>
            </div>

            <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {settings?.contact_email && (
                <div className="border-l-4 border-primary pl-4">
                  <p className="text-xs font-bold uppercase text-gray-500">
                    Email
                  </p>
                  <a
                    href={`mailto:${settings.contact_email}`}
                    className="mt-2 block break-all text-sm font-semibold text-primary hover:underline"
                  >
                    {settings.contact_email}
                  </a>
                </div>
              )}

              {settings?.contact_phone && (
                <div className="border-l-4 border-primary pl-4">
                  <p className="text-xs font-bold uppercase text-gray-500">
                    WhatsApp
                  </p>
                  <a
                    href={`https://wa.me/${phoneNumber}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-2 block text-sm font-semibold text-primary hover:underline"
                  >
                    {settings.contact_phone}
                  </a>
                </div>
              )}

              {settings?.address && (
                <div className="border-l-4 border-primary pl-4">
                  <p className="text-xs font-bold uppercase text-gray-500">
                    Alamat
                  </p>
                  <p className="mt-2 text-sm leading-6 text-gray-700">
                    {settings.address}
                  </p>
                </div>
              )}

              {settings?.website && (
                <div className="border-l-4 border-primary pl-4">
                  <p className="text-xs font-bold uppercase text-gray-500">
                    Website
                  </p>
                  <a
                    href={settings.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-2 block break-all text-sm font-semibold text-primary hover:underline"
                  >
                    {settings.website}
                  </a>
                </div>
              )}
            </div>
          </div>
        </section>
      )}

      {/* CTA */}
      <section className="px-6 pb-12 pt-10 md:pb-16">
        <div className="relative isolate mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 overflow-hidden rounded-2xl bg-[#102F60] px-8 py-8 shadow-md md:flex-row md:items-center md:px-16 md:py-7">
          <div className="pointer-events-none absolute -left-20 -top-24 -z-10 h-64 w-64 rounded-[42%] bg-[#174A9C] opacity-90" />
          <div className="pointer-events-none absolute -bottom-28 -left-20 -z-10 h-56 w-56 rounded-full bg-[#2563C7] opacity-70" />

          <div className="relative">
            <h2 className="text-2xl font-bold text-white md:text-3xl">
              Siap Mulai Belajar?
            </h2>

            <p className="mt-1 text-sm leading-relaxed text-blue-100 md:text-base">
              Daftar sekarang dan mulai pelajari literasi keuangan melalui
              PDFLC.
            </p>
          </div>

          <Link
            to={user ? "/modules" : "/register"}
            className="relative inline-flex shrink-0 items-center justify-center gap-3 rounded-full bg-[#FFC21A] px-7 py-3 font-bold text-gray-900 shadow-sm transition duration-300 hover:-translate-y-1 hover:bg-yellow-400 hover:shadow-lg"
          >
            {user ? "Mulai Belajar" : "Daftar Sekarang"}
            <span className="text-lg">→</span>
          </Link>
        </div>
      </section>
    </div>
  );
}

export default About;
