export interface TeamMember {
  no: number;
  nama: string;
  nim: string;
  prodi: string;
  fakultas: string;
  pin: string; // default 4 digit terakhir NIM
}

export const TEAM_MEMBERS: TeamMember[] = [
  {
    no: 1,
    nama: "Mitchel Artica",
    nim: "24051130090",
    prodi: "Teknologi Informasi",
    fakultas: "FT",
    pin: "0090",
  },
  {
    no: 2,
    nama: "Mukti Risq Syahphoan",
    nim: "24051130091",
    prodi: "Teknologi Informasi",
    fakultas: "FT",
    pin: "0091",
  },
  {
    no: 3,
    nama: "Pramudya Tien Meylandri",
    nim: "24051130088",
    prodi: "Teknologi Informasi",
    fakultas: "FT",
    pin: "0088",
  },
  {
    no: 4,
    nama: "Nurul Erlina Rahmawati",
    nim: "24020130110",
    prodi: "Pendidikan Bahasa dan Sastra Indonesia",
    fakultas: "FBSB",
    pin: "0110",
  },
  {
    no: 5,
    nama: "Anabila Putri Anindita",
    nim: "24020130102",
    prodi: "Pendidikan Bahasa dan Sastra Indonesia",
    fakultas: "FBSB",
    pin: "0102",
  },
  {
    no: 6,
    nama: "Rahayu Robiatul Adha",
    nim: "24030530102",
    prodi: "Pendidikan IPA",
    fakultas: "FMIPA",
    pin: "0102",
  },
  {
    no: 7,
    nama: "Ahmad Alim Rizqi",
    nim: "24030530066",
    prodi: "Pendidikan IPA",
    fakultas: "FMIPA",
    pin: "0066",
  },
  {
    no: 8,
    nama: "Muhammad Adib Wahyu Purnama",
    nim: "24030530085",
    prodi: "Pendidikan IPA",
    fakultas: "FMIPA",
    pin: "0085",
  },
  {
    no: 9,
    nama: "Khairunnisa 'Ul Hayati",
    nim: "24080130006",
    prodi: "Akuntansi",
    fakultas: "FEB",
    pin: "0006",
  },
  {
    no: 10,
    nama: "Ignatius Haryo Bimo Dewata Aji",
    nim: "24080130004",
    prodi: "Akuntansi",
    fakultas: "FEB",
    pin: "0004",
  },
];

export const AUTH_SESSION_KEY = "plk_bhumisamartha_auth_nim_v1";

export function authenticateMember(
  nimInput: string,
  pinInput: string
): { member?: TeamMember; error?: string } {
  const cleanNim = nimInput.trim();
  const cleanPin = pinInput.trim();

  if (!cleanNim || !cleanPin) {
    return { error: "NIM dan PIN wajib diisi." };
  }

  const found = TEAM_MEMBERS.find((m) => m.nim === cleanNim);
  if (!found) {
    return { error: "NIM tidak terdaftar sebagai anggota Tim PLK Bhūmi Samartha." };
  }

  if (found.pin !== cleanPin) {
    return { error: "PIN salah. Silakan cek kembali PIN kamu (default: 4 digit terakhir NIM)." };
  }

  return { member: found };
}

export function getLoggedInMember(): TeamMember | null {
  if (typeof window === "undefined") return null;
  try {
    const savedNim = window.localStorage.getItem(AUTH_SESSION_KEY);
    if (!savedNim) return null;
    return TEAM_MEMBERS.find((m) => m.nim === savedNim) || null;
  } catch {
    return null;
  }
}

export function setLoggedInMember(member: TeamMember) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(AUTH_SESSION_KEY, member.nim);
    window.dispatchEvent(new CustomEvent("plk-auth-changed", { detail: member.nim }));
  } catch {
    // ignore
  }
}

export function logoutMember() {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(AUTH_SESSION_KEY);
    window.dispatchEvent(new CustomEvent("plk-auth-changed", { detail: null }));
  } catch {
    // ignore
  }
}
