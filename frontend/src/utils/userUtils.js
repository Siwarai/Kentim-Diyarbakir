export const KNOWN_USER_MAP = {
  'alisanytmz21@gmail.com': { firstName: 'Alişan', lastName: 'Yatmaz', fullName: 'Alişan Yatmaz', publicDisplayName: 'A.Y.' },
  'ahmet.yilmaz21@gmail.com': { firstName: 'Ahmet', lastName: 'Yılmaz', fullName: 'Ahmet Yılmaz', publicDisplayName: 'A.Y.' },
  'mehmet.demir21@gmail.com': { firstName: 'Mehmet', lastName: 'Demir', fullName: 'Mehmet Demir', publicDisplayName: 'M.D.' },
  'zeynep.kaya21@gmail.com': { firstName: 'Zeynep', lastName: 'Kaya', fullName: 'Zeynep Kaya', publicDisplayName: 'Z.K.' },
  'fatma.celik21@gmail.com': { firstName: 'Fatma', lastName: 'Çelik', fullName: 'Fatma Çelik', publicDisplayName: 'F.Ç.' },
  'berfin.aslan21@gmail.com': { firstName: 'Berfin', lastName: 'Aslan', fullName: 'Berfin Aslan', publicDisplayName: 'B.A.' },
  'devrim.ozturk21@gmail.com': { firstName: 'Devrim', lastName: 'Öztürk', fullName: 'Devrim Öztürk', publicDisplayName: 'D.Ö.' },
  'emrah.yildirim21@gmail.com': { firstName: 'Emrah', lastName: 'Yıldırım', fullName: 'Emrah Yıldırım', publicDisplayName: 'E.Y.' },
  'mizgin.gunes21@gmail.com': { firstName: 'Mizgin', lastName: 'Güneş', fullName: 'Mizgin Güneş', publicDisplayName: 'M.G.' },
  'veysel.bozkurt21@gmail.com': { firstName: 'Veysel', lastName: 'Bozkurt', fullName: 'Veysel Bozkurt', publicDisplayName: 'V.B.' },
  'dilan.sahin21@gmail.com': { firstName: 'Dilan', lastName: 'Şahin', fullName: 'Dilan Şahin', publicDisplayName: 'D.Ş.' }
};

export function parseEmailToName(emailStr) {
  if (!emailStr) return { firstName: 'Vatandaş', lastName: '', fullName: 'Vatandaş' };
  const cleanEmail = emailStr.toLowerCase().trim();

  if (KNOWN_USER_MAP[cleanEmail]) {
    return KNOWN_USER_MAP[cleanEmail];
  }

  const prefix = cleanEmail.split('@')[0].replace(/[0-9]/g, '');
  const parts = prefix.split(/[\._\-]/).filter(Boolean);
  if (parts.length >= 2) {
    const f = parts[0].charAt(0).toUpperCase() + parts[0].slice(1);
    const l = parts[1].charAt(0).toUpperCase() + parts[1].slice(1);
    return { firstName: f, lastName: l, fullName: `${f} ${l}` };
  } else if (parts.length === 1) {
    const f = parts[0].charAt(0).toUpperCase() + parts[0].slice(1);
    return { firstName: f, lastName: '', fullName: f };
  }
  return { firstName: 'Vatandaş', lastName: '', fullName: 'Vatandaş' };
}

export function getUserFullName(user) {
  if (!user) return 'Vatandaş';

  const cleanEmail = (user.email || '').toLowerCase().trim();

  if (KNOWN_USER_MAP[cleanEmail]) {
    return KNOWN_USER_MAP[cleanEmail].fullName;
  }

  if (user.firstName && user.lastName && user.firstName !== cleanEmail.split('@')[0]) {
    return `${user.firstName} ${user.lastName}`;
  }

  if (user.displayName && !user.displayName.includes('@') && !user.displayName.includes('.') && !user.displayName.match(/^[a-z0-9_\-]+$/i)) {
    return user.displayName;
  }

  const parsed = parseEmailToName(cleanEmail);
  return parsed.fullName;
}
