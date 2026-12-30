
/* =====================================
   KEY'S SECURITY — PATTERN DATABASE
===================================== */

window.KEY_SECURITY_PATTERNS = {

    // Suites numériques
    numericSequences: [
        "0123",
        "1234",
        "2345",
        "3456",
        "4567",
        "5678",
        "6789",
        "9876",
        "8765",
        "7654",
        "6543",
        "5432",
        "4321",
        "3210",
        "123456",
        "654321",
        "987654",
        "112233",
        "123123",
        "121212"
    ],

    // Suites alphabétiques
    alphabeticSequences: [
        "abcd",
        "bcde",
        "cdef",
        "defg",
        "efgh",
        "fghi",
        "ghij",
        "hijk",
        "ijkl",
        "jklm",
        "klmn",
        "lmno",
        "mnop",
        "nopq",
        "opqr",
        "pqrs",
        "qrst",
        "rstu",
        "stuv",
        "tuvw",
        "uvwx",
        "vwxy",
        "wxyz",
        "zyxw",
        "fedc",
        "dcba"
    ],

    // Motifs de clavier
    keyboardSequences: [
        "azerty",
        "qwerty",
        "qwertz",
        "asdfgh",
        "qsdfgh",
        "zxcvbn",
        "poiuyt",
        "mlkjhg",
        "azertyui",
        "qwertyui",
        "asdfghjkl"
    ],

    // Répétitions
    repetitionPatterns: [
        "aaaa",
        "bbbb",
        "cccc",
        "1111",
        "2222",
        "3333",
        "4444",
        "5555",
        "6666",
        "7777",
        "8888",
        "9999",
        "0000",
        "abab",
        "1212",
        "abcdabcd"
    ],

    // Substitutions classiques
    substitutions: {
        "@": "a",
        "4": "a",
        "3": "e",
        "€": "e",
        "1": "i",
        "!": "i",
        "0": "o",
        "$": "s",
        "5": "s",
        "7": "t"
    },

    // Années fréquemment utilisées
    commonYears: [
        "1990",
        "1991",
        "1995",
        "1998",
        "1999",
        "2000",
        "2001",
        "2002",
        "2005",
        "2010",
        "2012",
        "2015",
        "2018",
        "2019",
        "2020",
        "2021",
        "2022",
        "2023",
        "2024",
        "2025",
        "2026"
    ],

    // Mots de passe courants
        // Mots de passe courants (les ajouts comme « 123 » ou « 2026! » sont déjà détectés)
    commonPasswords: [
        // Suites et chiffres
        "123456", "1234567", "12345678", "123456789", "1234567890", "000000", "111111",
        "121212", "123123", "654321", "666666", "696969", "112233", "123321", "159753",

        // Clavier
        "azerty", "azertyuiop", "qwerty", "qwertyuiop", "qwertz", "qsdfgh", "wxcvbn",
        "asdfgh", "asdfghjkl", "zxcvbn", "zxcvbnm", "1q2w3e", "1q2w3e4r", "1qaz2wsx",
        "a1b2c3", "aze123", "abc123", "abcdef",

        // Termes génériques
        "password", "passw0rd", "motdepasse", "admin", "administrator", "root", "login",
        "welcome", "letmein", "changeme", "secret", "default", "guest", "test", "master",
        "access", "trustno1", "contraseña", "passwort",

        // Français
        "bonjour", "salut", "soleil", "doudou", "loulou", "chouchou", "nounours",
        "coucou", "jetaime", "amour", "bisous", "papillon", "marseille", "toulouse",
        "chocolat", "bonheur", "liberte", "liberté", "nicolas", "julien", "camille",

        // Anglais et international
        "iloveyou", "sunshine", "princess", "dragon", "monkey", "football", "baseball",
        "basketball", "soccer", "superman", "batman", "starwars", "pokemon", "naruto",
        "shadow", "michael", "jennifer", "jordan", "hunter", "freedom", "whatever",
        "computer", "internet", "killer", "hello", "charlie", "mustang", "liverpool",
        "chelsea", "arsenal", "barcelona"
    ]

};
