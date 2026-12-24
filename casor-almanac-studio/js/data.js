"use strict";
/* Default almanac text, copied from the 2026 PDF. Edit here to change the starting content. */
const DEFAULT_CONTENT = {
    "months": ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"],
    "weekdays": ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
    "icons": ["◎", "f", "♪"],
    "org": "CASOR",
    "orgFull": "Christ Ambassadors Students’ Outreach",
    "motto": "Reconciling our generation to God (2Cor 5 vs 19-20 )",
    "seasonLead": "SEASON OF",
    "seasonTitle": "TRUE WORSHIPPERS",
    "verse": "JOHN 4:23-24",
    "people": [
        {
            "name": "Mummy Nwafor Delight",
            "role": "Sister's Coordinator - 08149471957"
        },
        {
            "name": "Pastor Ikegbunam Marvelous",
            "role": "Vice President 1 - 0911533088"
        },
        {
            "name": "Pastor Ezenwa Justice",
            "role": "President - 09151813319"
        },
        {
            "name": "Pastor Emmanuel Victory",
            "role": "Vice President 2 - 09131142089"
        },
        {
            "name": "Amb. Manaka Praise Chinedu",
            "role": "General Secretary - 08169214368"
        },
        {
            "name": "Amb. Igwe Faith Chikamso",
            "role": "Assistant General Sec./EAD - 09138165271"
        },
        {
            "name": "Amb. Agwara Love Chinemerem",
            "role": "Prayer Coordinator 1 - 07081321361"
        },
        {
            "name": "Amb. Obimdi Collins",
            "role": "Prayer Coordinator 2 - 09161288673"
        },
        {
            "name": "Amb. Ozuah Kingsley Chibuike",
            "role": "Bible Study Coordinator 1 - 09164145722"
        },
        {
            "name": "Amb. Awa Miracle Oluchi",
            "role": "Bible Study Coordinator 2 - 09024229216"
        },
        {
            "name": "Amb. Kenneth Blessing Adaugo",
            "role": "SAE Dean - 07082276108"
        },
        {
            "name": "Amb. John Ruth Chioma",
            "role": "SAE Sub-Dean/Followup- 09078508289"
        },
        {
            "name": "Amb. Michael Alice Ipeh",
            "role": "Academic Director- 09038984480"
        },
        {
            "name": "Amb. Okoye Shalom",
            "role": "TKA Coordinator- 09119055746"
        },
        {
            "name": "Amb. Agbo Akachukwu",
            "role": "Band Coordinator- 08055426413"
        },
        {
            "name": "Amb. Soroibe Precious",
            "role": "Financial Secretary- 07026015934"
        },
        {
            "name": "Amb. Chukwuoha Flourish",
            "role": "Treasurer- 08184633852"
        },
        {
            "name": "Amb. Chike Helen Chinenye",
            "role": "Evangelism Coordinator- 07048174648"
        },
        {
            "name": "Amb. Chikamnele Joseph",
            "role": "TRET Coordinator- 08107743407"
        },
        {
            "name": "Amb. Uzoaru Francis",
            "role": "Technical Director- 09162872330"
        },
        {
            "name": "Amb. Emenike Chidinma Loveth",
            "role": "Charity Coordinator- 07047461017"
        },
        {
            "name": "Amb. Aniebonam Chiamaka",
            "role": "Publicity Coordinator- 08089080470"
        },
        {
            "name": "Amb. Onyeaku Duke",
            "role": "Organizing Secretary- 09077844178"
        },
        {
            "name": "Amb. Chukwu Akachukwu",
            "role": "Chief Usher/Protocol- 09161258663"
        },
        {
            "name": "Amb. Okonkwo Samuel",
            "role": "Director Of Transport- 09079924816"
        },
        {
            "name": "Rev. Amaefule Emeka Charles",
            "role": "CASOR National Director"
        },
        {
            "name": "Rev. Ifeanyi Okoli",
            "role": "Zonal Training Secretary"
        },
        {
            "name": "Rev. Imo Manfred",
            "role": "Sub-zonal TS/District coordinator"
        },
        {
            "name": "Dr. Arinze Ijezie",
            "role": "Alumni President"
        },
        {
            "name": "Prof. Mrs. Nkechi Nwokoye",
            "role": "Staff Advisor"
        },
        {
            "name": "Dr. Agatha Muoka",
            "role": "CASOR Matron"
        }
    ],
    "columns": [
        "DATE",
        "TOPIC",
        "MINISTER",
        "CHARGE",
        "MODERATOR",
        "INCENSE OF WORSHIP"
    ],
    "rows": [
        {
            "date": "2026-10-18",
            "banner": "PRAYER SERVICE",
            "topic": "",
            "minister": "",
            "charge": "",
            "moderator": "",
            "incense": ""
        },
        {
            "date": "2026-10-25",
            "banner": "",
            "topic": "GENUINE REPENTANCE",
            "minister": "PST. CHJIOKE MICHAEL",
            "charge": "AMB OBIMDI COLIINS",
            "moderator": "AMB BERNARD FAITH",
            "incense": "AMB NWACHUKWU CHUKWUEMEKA"
        },
        {
            "date": "2026-11-01",
            "banner": "",
            "topic": "NEW CREATION",
            "minister": "PST UMUKORO PRECIOUS",
            "charge": "AMB OLIVE ONYEKWELUJE",
            "moderator": "AMB CHUKWUMA PRAISE",
            "incense": "PST IKEGBUNAM MARVELOUS"
        },
        {
            "date": "2026-11-08",
            "banner": "DECLARATION SUNDAY",
            "topic": "",
            "minister": "",
            "charge": "",
            "moderator": "",
            "incense": ""
        },
        {
            "date": "2026-11-15",
            "banner": "",
            "topic": "UNITY OF THE FAITH",
            "minister": "REV. OSINACHI BARUKO",
            "charge": "AMB KENNETH BLESSING",
            "moderator": "AMB IKECHUHWU THANKGOD",
            "incense": "PST PRECIOUS UMUKORO"
        },
        {
            "date": "2026-11-22",
            "banner": "",
            "topic": "THE WORD OF GOD (OUR BLUEPRINT, MANUAL & NAVIGATOR)",
            "minister": "PST OHANME PRINCEWILL",
            "charge": "AMB JONATHAN DEBORAH",
            "moderator": "AMB DICKSON WINNER",
            "incense": "MAALE SORIBE MARVIS"
        },
        {
            "date": "2026-11-29",
            "banner": "ATMOSPHERE OF TRUE WORSHIP 1.0",
            "topic": "",
            "minister": "",
            "charge": "",
            "moderator": "",
            "incense": ""
        },
        {
            "date": "2026-12-06",
            "banner": "",
            "topic": "INTIMACY (THE ROUTE TO TRUE WORSHIP)",
            "minister": "PST. I.C MORGAN",
            "charge": "AMB CHIKE HELEN",
            "moderator": "AMB ONYEJEKWE JOY",
            "incense": "AMB MANAKA PRAISE"
        },
        {
            "date": "2026-12-13",
            "banner": "",
            "topic": "THE HEART OF A WORSHIPPER",
            "minister": "PASTOR GARUBA EMMANUEL",
            "charge": "AMB ANIEBUNAM VICTORIA",
            "moderator": "AMB NNEOMA",
            "incense": "PASTOR VICTORY EMMANUEL"
        },
        {
            "date": "2026-12-20",
            "banner": "",
            "topic": "POTENCY ON THANKSGIVING",
            "minister": "MAALE NWAFOR DELIGHT",
            "charge": "AMB OKOYE SHALOM",
            "moderator": "AMB NATHAN SIMDI",
            "incense": "PST AMARACHUKWU PROMISE"
        },
        {
            "date": "2027-01-31",
            "banner": "ATMOSPHERE OF TRUE WORSHIP 2.0",
            "topic": "",
            "minister": "",
            "charge": "",
            "moderator": "",
            "incense": ""
        },
        {
            "date": "2027-02-07",
            "banner": "",
            "topic": "OUR MANDATE II",
            "minister": "MUMMY EBCE EKWUAGANA",
            "charge": "AMB EMENIKE CHIDINMMA",
            "moderator": "AMB ALOZIE PRINCE",
            "incense": "MAALE SOROIBE MARVIS"
        },
        {
            "date": "2027-02-14",
            "banner": "FORCEFUL MEN WEEKEND",
            "topic": "",
            "minister": "",
            "charge": "",
            "moderator": "",
            "incense": ""
        },
        {
            "date": "2027-02-21",
            "banner": "",
            "topic": "OBEDIENCE (THE LOVE FOR GOD)",
            "minister": "MUMMY ONONAKU GRACE",
            "charge": "AMB UZOARU FRANCIS",
            "moderator": "AMB ISAAC ANOINTING",
            "incense": "MAALE NWAFOR DELIGHT"
        },
        {
            "date": "2027-02-28",
            "banner": "ATMOSPHERE OF TRUE WORSHIP 3.0",
            "topic": "",
            "minister": "",
            "charge": "",
            "moderator": "",
            "incense": ""
        },
        {
            "date": "2027-03-07",
            "banner": "",
            "topic": "THE POWER OF THE BLOOD",
            "minister": "PST ONYEAKU NOBLE",
            "charge": "AMB SOROIBE PRECIOUS",
            "moderator": "AMB CHUKWUMA NAOMI",
            "incense": "MAALE NWAFOR DELIGHT"
        },
        {
            "date": "2027-03-14",
            "banner": "",
            "topic": "THE ESSENTIAL OF PRAYER",
            "minister": "PST IKEGBUNAM MARVELOUS",
            "charge": "AMB SAMUEL AMARACHI",
            "moderator": "AMB UGORJI GOODNESS",
            "incense": "PST AGALA EMMANUEL"
        },
        {
            "date": "2027-03-21",
            "banner": "",
            "topic": "LIVING WITH ETERNITY IN VIEW",
            "minister": "PASTOR AMARACHUKWU PROMISE",
            "charge": "AMB OGUGUA CHISOM",
            "moderator": "AMB CHUKWUEMEKA IFUNAYA",
            "incense": "PST ONYEAKU NOBLE"
        }
    ],
    "calStart": "2026-11",
    "calMonths": 5,
    "specialTitle": "SPECIAL PROGRAMMES",
    "special": [
        "CASOR PRAYER RETREAT",
        "DECLARATION SUNDAY",
        "ACADEMIC SUMMIT",
        "MATRIC SUNDAY",
        "IT SUNDAY",
        "CHARITY SUNDAY",
        "TRAILBLAZER SUNDAY",
        "FORCEFUL MEN WEEKEND",
        "JCCF WEEK",
        "STAKEHOLDERS SUNDAY",
        "ATMOSPHERE OF TRUE WORSHIP"
    ],
    "daysTitle": "DAYS OF SERVICE",
    "days": [
        {
            "day": "Every Tuesday",
            "detail": "Light of Life Bible Study (5pm)"
        },
        {
            "day": "Every Friday",
            "detail": "House of Revival Prayer Meeting (5pm)"
        },
        {
            "day": "Every Sunday",
            "detail": "True Worshippers Service (7:30am)"
        }
    ],
    "addressTitle": "CASOR ADDRESS",
    "emailLabel": "Email address",
    "email": "casorunizik6@gmail.com",
    "addressLabel": "Casor Address",
    "address": "Casor Auditorium Behind\nDestiny Pots Ifite Awka",
    "messageTitle": "FROM THE PASTOR'S DESK",
    "message": "The totality of everything that God began to do towards man after the fall was in an attempt to restore man back to Himself through His dear Son (Colossians 1:19–20), God's desire has always been to have a people who worship Him in Spirit and in Truth [John 4:23–24].\nThe Father seeks true worshippers who will worship Him beyond outward expressions but from a heart yielded to Him. Romans 12:1 reveals that worship is a lifestyle of consecration, obedience and total devotion to God.\nThroughout this season, the Lord will bring us into a deeper revelation and expression of true worship, transforming our hearts and aligning our lives with His will, that we may become vessels through whom He receives genuine worship.\nJoin us as we journey into a deeper dimension of intimacy, surrender and devotion to God.",
    "welcome": "Welcome To Casor Unizik Chapter. Welcome the Season Of the True Worshippers",
    "handle": "@casorunizikchapter",
    "accountTitle": "CASOR ACCOUNT DETAILS",
    "account": [
        {
            "label": "Account name",
            "value": "Casor Financial Department"
        },
        {
            "label": "Bank name",
            "value": "United Bank of Africa (UBA)"
        },
        {
            "label": "Account number",
            "value": "2054579293"
        },
        {
            "label": "For more enquiries",
            "value": "+2348136209200, +2348125103461"
        }
    ]
};
