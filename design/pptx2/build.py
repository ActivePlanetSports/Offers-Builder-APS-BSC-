"""
build.py — сборщик pptx2.
Запуск:
    PYTHONDONTWRITEBYTECODE=1 python3 build.py        # все страницы
    PYTHONDONTWRITEBYTECODE=1 python3 build.py 02 03  # только указанные
"""

import sys, os, importlib.util, shutil
sys.dont_write_bytecode = True
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from pptx import Presentation
from tokens import BASE, W, H, img as img_path
from frame  import remove_slide_bg


DATA_02 = {
    "total_pages": "13",
    "nights": 4, "dates": "09.06 – 13.06", "year": "2026",
    "athletes": 18, "coaches": 3,
    "price_cards": [
        {"label": "Single Room", "price": 195},
        {"label": "Double Room", "price": 165},
    ],
    "price_notes": [
        "Tourist tax — 3 euro per person / per day",
        "Check-in fee — 3 euro, above 18 y.o.",
    ],
    "support_text": "24/7 online support and an on-site coordinator",
    "accommodation": [
        "Hotel 3* — 500m from the football field",
        "Double and Single rooms",
        "Free Wi-Fi",
    ],
    "meal_plan": [
        "Full Board (menus can be agreed with team manager / doctor)",
        "Natural water for the trainings and matches",
        "Self service buffet (soft drinks)",
    ],
}

DATA_02_triple = {
    **DATA_02,
    "price_cards": [
        {"label": "Single Room",  "price": 195},
        {"label": "Double Room",  "price": 165},
        {"label": "Triple Room",  "price": 145},
    ],
}

DATA_02_4prices = {
    **DATA_02,
    "price_cards": [
        {"label": "Single Room",    "price": 195},
        {"label": "Double Room",    "price": 165},
        {"label": "Triple Room",    "price": 145},
        {"label": "4-sharing rooms","price": 135},
    ],
    "card_label_size": 10,
    "card_unit_size":  10,
}

DATA_02_5prices = {
    **DATA_02,
    "price_cards": [
        {"label": "Single Room",    "price": 195, "label_size": 9},
        {"label": "Double Room",    "price": 165, "label_size": 9},
        {"label": "Triple Room",    "price": 145, "label_size": 9},
        {"label": "4-sharing rooms","price": 135, "label_size": 7},
        {"label": "5-sharing rooms","price": 130, "label_size": 7},
    ],
    "card_unit_size":  10,
    "card_price_size": 30,
}

DATA_03 = {
    "total_pages": "13",
    "training_main": "Two 1.5-hour training sessions per day on a professional, full-size grass field",
    "training_note": "Gym: 1 hour per day (futsal court, fitness hall, weightlifting room)",
    "services": [
        "Dressing room",
        "Laundry (sportswear – 2 times per day)",
        "Swimming pool, sauna",
        "Ice for training / 10 kg per training",
        "Meeting room with A/V equipment",
        "Room for kit manager and equipment",
    ],
    "additional": [
        {"label": "Snack", "price": "7", "note": "per person / per day"},
        {"label": "Friendly Game", "price": "1 200",
         "note": "Organization, pitch, dressing room, referees, ambulance"},
    ],
    "transfer_main": "Ljubljana Airport – Hotel – Ljubljana Airport",
    "transfer_note": "A 2-hour shuttle bus transfer on arrival and departure days",
}

DATA_04 = {
    "total_pages": "13",
    "para1": 'Professional natural grass full-size football pitch with floodlights, certified by UEFA Category 2 standards. Modern gym, indoor futsal court, athletics track and recovery zone with ice baths, sauna and massage rooms.',
    "para2": 'Video analysis room with 65" screen and projector. Meeting room with A/V equipment for tactical sessions and team briefings.',
    "captions": ["Football Pitch", "Gym & Recovery"],
}

DATA_05 = {
    "total_pages": "13",
    "section": "Football Fields",
    "captions": [
        "Aerial view — Football Training Complex",
        "Professional natural grass pitch — field level view",
    ],
}

DATA_06 = {
    "total_pages": "13",
    "stars": "3",
    "para1": "The hotel sits in the Rogla Olympic and Ski Centre in Zrece, 1,517 m above sea level, with a wellness area (indoor pool, saunas, hot tub, and kids' pool) and a large sports hall.",
    "para2": "The 2,200 m2 hall includes courts for volleyball, basketball, tennis, and squash, plus a climbing wall, fitness studio, and equipment rental.",
    "para3": "Guests can dine at two restaurants or the Stara Koca (Old Cottage), and enjoy occasional traditional music and summer terrace drinks.",
    "para4": "From late autumn to spring, the area offers 11 tow lifts, 2 chair lifts, and 10 km of cross-country tracks.",
    "captions": ["Guest room", "Indoor swimming pool"],
}

DATA_07 = {
    "total_pages": "13",
    "captions": [
        "Observation tower",
        "Hotel exterior",
        "Stara Koca restaurant",
        "Indoor swimming pool",
        "Buffet dining area",
        "Conference hall",
        "Guest room",
        "Hotel terrace in summer",
        "Private bathroom",
    ],
}

DATA_08 = {
    "total_pages": "13",
    "section": "Wellness & Gym",
    "captions": [
        "Wellness & Sauna",
        "Gym & Fitness Hall",
    ],
}

DATA_09 = {
    "total_pages": "13",
    "manager_email": "oleg@activeplanet.com",
}

DATA_10 = {
    "total_pages": "13",
    "left_sections": [
        ("Accommodation & Hospitality", [
            "Accommodation in premium 3*, 4*, or 5* hotels",
            "Single rooms for coaches and staff",
            "Twin rooms for players",
            "Triple rooms for family members (upon request)",
            "Selected suite upgrades for Head of Delegation / management",
            "Accommodation on the same floor or private hotel wing",
            "Private dining area for the team",
            "Complimentary inspection visit for team management including airport transfers",
            "Complimentary high-speed Wi-Fi access",
            "Daily housekeeping services",
        ]),
        ("Catering & Nutrition", [
            "Full Board Plus: breakfast, lunch, and dinner",
            "Athlete-focused menus according to nutritional requirements",
            "Still and sparkling mineral water during all meals",
            "Tea, coffee, fruit juices, and sports drinks",
            "Daily fresh fruits (orange, apple, banana, grapes, cherry, etc.)",
            "One or two coffee/snack breaks per day upon request",
        ]),
    ],
    "right_sections": [
        ("Team Services", [
            "Daily laundry service (once or twice per day)",
            "Laundry bags and collection service",
            "Meeting room with projector and screen",
            "Prayer room",
            "Kit and storage room",
            "24/7 team coordination and assistance",
            "VIP transportation services",
            "Luxury team bus and airport transfers",
        ]),
        ("Additional Services", [
            "Flight ticket arrangements",
            "Visa assistance services",
            "Travel insurance",
            "Sightseeing and cultural excursions",
            "Stadium and museum tours",
            "Theoretical and practical coaching workshops",
            "Training sessions with elite European football clubs",
            "Management and coaching education programs",
        ]),
    ],
}

DATA_12 = {
    "total_pages": "13",
    "paras": [
        "Founded in 2012, Active Planet Sports has become a trusted international partner for professional sports training camps worldwide.",
        "Trusted by international clubs and national teams worldwide, Active Planet Sports delivers professional training camp solutions across multiple sports and destinations.",
        "We specialize in organizing tailor-made training camps, tournaments, seminars, and sports travel experiences for clubs, academies, federations, and professional athletes. From accommodation and transportation to world-class sports facilities, recovery services, and on-site coordination, we provide complete solutions designed around the specific needs of every team.",
        "Our international experience, carefully selected partners, and 24/7 support allow athletes and coaches to focus entirely on performance, preparation, and results.",
        "Whether preparing for a preseason camp, international competition, or elite performance program, Active Planet Sports delivers professional sports experiences trusted by teams from all over the world.",
    ],
}

DATA_11_athletics = {
    "page_num": "11",
    "total_pages": "13",
    "hdr_title": "Training Facilities & Services",
    "hdr_section": "Full Package Overview",
    "columns": [
        [
            ("Athletics Facilities", [
                "World Athletics-standard athletics stadium",
                "Professional running track (400m)",
                "Sprint lanes and acceleration zones",
                "Long jump and triple jump areas",
                "High jump and pole vault facilities",
                "Shot put, discus, hammer throw, and javelin areas",
                "Cross-country and endurance running routes nearby",
                "Two or more daily training sessions",
                "Exclusive or priority access to training facilities",
                "Floodlights for evening sessions",
                "Storage area for team equipment",
                "Athlete recovery and stretching zones",
            ]),
            ("Gym & Recovery Facilities", [
                "Fully equipped gym / strength and conditioning area",
                "Sprint and power training equipment",
                "Functional training and mobility area",
                "Recovery and stretching area",
                "Ice baths and recovery equipment",
                "Sauna, steam room, jacuzzi, and wellness area",
                "Physiotherapy and sports massage rooms",
                "Medical treatment room",
            ]),
        ],
        [
            ("Athletics Training Equipment & Inventory", [
                ("Track & Field Equipment", [
                    "Starting blocks",
                    "Hurdles (training and competition standard)",
                    "Relay batons",
                    "Cones and marker discs",
                    "Measuring tapes",
                    "Speed and agility ladders",
                    "Resistance bands",
                    "Mini hurdles and plyometric boxes",
                ]),
                ("Jumping Equipment", [
                    "High jump mats and bars",
                    "Pole vault equipment",
                    "Long jump and triple jump boards",
                    "Sand pit maintenance equipment",
                ]),
                ("Throwing Equipment", [
                    "Shot puts",
                    "Discuses",
                    "Javelins",
                    "Hammers",
                    "Throwing cages and safety equipment",
                ]),
                ("Fitness & Conditioning", [
                    "Medicine balls",
                    "Kettlebells and dumbbells",
                    "Foam rollers and recovery tools",
                    "Jump ropes",
                    "Mobility and stretching mats",
                ]),
                ("Coaching Equipment", [
                    "Stopwatches and timing systems",
                    "Tactical and session planning boards",
                    "Video analysis equipment",
                    "GPS and performance tracking systems (optional)",
                ]),
                ("Medical & Recovery", [
                    "First aid kit",
                    "Ice packs and recovery supplies",
                    "Sports taping materials",
                    "Defibrillator access where available",
                ]),
            ]),
        ],
        [
            ("Competition & Event Services", [
                "Athletics competition organization",
                "Electronic timing systems",
                "Friendly test competitions",
                "Access to local and international athletics events",
                "Facility and stadium inspection tours",
                "Professional officiating services",
            ]),
            ("Media & Performance Analysis", [
                "Video recording of training sessions (optional)",
                "Sprint and technique analysis (optional)",
                "Professional photography and drone shooting (optional)",
                "Training camp highlight movie production (optional)",
            ]),
            ("Operational Standards", [
                "Athletics stadium located close to the hotel",
                "Hospital and medical services within short distance",
                "Same-day operational communication with hotel and facility management",
                "Dedicated athlete areas and privacy",
                "Professional facility maintenance standards",
                "Stable and secure training environment",
                "Professional support staff available throughout the camp",
            ]),
        ],
    ],
}

DATA_11_football = {
    "page_num": "11",
    "total_pages": "13",
    "hdr_title": "Training Facilities & Services",
    "hdr_section": "Full Package Overview",
    "columns": [
        [
            ("Training Facilities", [
                "Exclusive use of professional football pitches during training times",
                "UEFA/FIFA-standard natural grass or artificial turf fields",
                "Two training sessions per day (90 min each)",
                "Two football fields located close to each other",
                "Floodlights for evening training sessions",
                "Watering of pitches before training sessions",
                "Storage area for team equipment",
                "Gym / fitness center access",
                "Ice baths and recovery area",
                "Crushed ice (10 kg daily)",
                "Unlimited drinking water during training sessions",
            ]),
            ("Operational Standards", [
                "Training fields located within 1 km of the hotel",
                "Hospital located within 5 km",
                "Same-day operational communication with hotel management by our coordinators",
                "Dedicated team areas and privacy",
                "Excellent pitch maintenance and preparation standards",
                "Professional support staff available throughout the camp",
            ]),
        ],
        [
            ("Football Training Equipment & Inventory", [
                ("Balls & Accessories", [
                    "FIFA-quality match balls",
                    "Training balls",
                    "Ball pumps and needles",
                    "Ball bags and carry nets",
                ]),
                ("Training Equipment", [
                    "Cones and marker discs",
                    "Slalom poles and agility ladders",
                    "Mini hurdles and speed rings",
                    "Resistance bands",
                    "Coordination hoops",
                    "Rebound nets and passing walls",
                ]),
                ("Goals & Match Equipment", [
                    "Full-size goals with nets",
                    "Portable small and medium goals",
                    "Target shooting nets",
                    "Corner flags",
                    "Substitution boards",
                    "Bench seating and shelters",
                ]),
                ("Coaching Equipment", [
                    "Tactical boards",
                    "Stopwatches and timers",
                    "GPS vests / fitness trackers (optional)",
                    "Session planning materials",
                ]),
                ("Medical & Recovery", [
                    "First aid kit",
                    "Ice packs and sports tape",
                    "Medical treatment room",
                    "Massage room",
                    "Ambulance on request",
                ]),
            ]),
        ],
        [
            ("Matches & Competition", [
                "Friendly match organization",
                "Professional referees with UEFA certification",
                "Matches against local professional or youth academy teams",
                "Tournament organization",
                "Stadium visits and inspections",
                "Access to live football matches (optional)",
            ]),
            ("Media & Performance Analysis", [
                "Video recording of training sessions (optional)",
                "Drone and photo shooting (optional)",
                "Professional training camp movie production (optional)",
            ]),
        ],
    ],
}


PAGES = {
    "02":             ("02", DATA_02,         "build_slide02"),
    "02-triple-room": ("02", DATA_02_triple,  "build_slide02", "02/triple-room"),
    "02-4prices":     ("02", DATA_02_4prices, "build_slide02", "02/4prices"),
    "02-5prices":     ("02", DATA_02_5prices, "build_slide02", "02/5prices"),
    "03": ("03", DATA_03, "build_slide03"),
    "04": ("04", DATA_04, "build_slide04"),
    "05": ("05", DATA_05, "build_slide05"),
    "06": ("06", DATA_06, "build_slide06"),
    "07": ("07", DATA_07, "build_slide07"),
    "08": ("08", DATA_08, "build_slide08"),
    "09": ("09", DATA_09, "build_slide09"),
    "10": ("10", DATA_10, "build_slide10"),
    "11-athletics": ("11/athletics", DATA_11_athletics, "build_slide11"),
    "11-football":  ("11/football",  DATA_11_football,  "build_slide11"),
    "12": ("12", DATA_12, "build_slide12"),
}


def load_builder(folder, builder_name):
    import types
    short = folder.split('/')[0]
    fname = f"slide{short}.py"
    path  = os.path.join(BASE, folder, fname)
    with open(path, 'r', encoding='utf-8') as fh:
        source = fh.read()
    mod = types.ModuleType(f"slide_{folder.replace('/', '_')}")
    mod.__file__ = path
    exec(compile(source, path, 'exec'), mod.__dict__)
    return getattr(mod, builder_name)


COLLECT_DIR = os.path.join(BASE, "01-13")


def build_one(page_num):
    entry = PAGES[page_num]
    folder, data, builder_name = entry[0], entry[1], entry[2]
    out_folder = entry[3] if len(entry) > 3 else folder
    builder = load_builder(folder, builder_name)
    prs = Presentation()
    prs.slide_width  = W
    prs.slide_height = H
    slide = prs.slides.add_slide(prs.slide_layouts[6])
    remove_slide_bg(slide)
    builder(slide, data)
    out_name = out_folder.replace('/', '-')
    out_dir  = os.path.join(BASE, out_folder)
    os.makedirs(out_dir, exist_ok=True)
    out = os.path.join(out_dir, f"slide-{out_name}.pptx")
    prs.save(out)
    collect = os.path.join(COLLECT_DIR, f"slide-{out_name}.pptx")
    shutil.copy2(out, collect)
    print(f"OK  {out}  →  01-13/slide-{out_name}.pptx")
    return out


def build_all(targets=None):
    keys = targets if targets else list(PAGES.keys())
    for k in keys:
        if k in PAGES:
            build_one(k)
        else:
            print(f"  skip {k}")


# ─── добавлено 2026-05-23 ────────────────────────────────────────────────────

DATA_10_athletics = {
    "total_pages": "13",
    "left_sections": [
        ("Accommodation & Hospitality", [
            "Accommodation in premium 3*, 4*, or 5* hotels",
            "Single rooms for coaches and staff",
            "Twin rooms for athletes",
            "Triple rooms for family members (upon request)",
            "Selected suite upgrades for Head of Delegation / management",
            "Accommodation on the same floor or in a private hotel wing",
            "Complimentary inspection visit for team management including airport transfers",
            "Complimentary high-speed Wi-Fi access",
            "Daily housekeeping services",
        ]),
        ("Catering & Nutrition", [
            "Full Board Plus: breakfast, lunch, and dinner",
            "Athlete-focused menus according to nutritional requirements",
            "Still and sparkling mineral water during all meals",
            "Tea, coffee, fruit juices, and sports drinks",
            "Daily fresh fruits (orange, apple, banana, grapes, berries, etc.)",
            "One or two coffee/snack breaks per day upon request",
            "Private dining room for the team",
        ]),
    ],
    "right_sections": [
        ("Team Services", [
            "Daily laundry service (once or twice per day)",
            "Meeting room with projector and screen",
            "Prayer room",
            "Team storage room",
            "24/7 team coordination and assistance",
            "Luxury airport and local transfers",
            "VIP transportation services",
        ]),
        ("Additional Services", [
            "Flight ticket arrangements",
            "Visa assistance services",
            "Travel insurance",
            "Sightseeing and cultural excursions",
            "Mountain and endurance training activities",
            "Workshops with elite international coaches",
            "Sports science and performance testing",
        ]),
    ],
}

DATA_10_swimming = {
    "total_pages": "13",
    "left_sections": [
        ("Accommodation & Hospitality", [
            "Accommodation in premium 3*, 4*, or 5* hotels",
            "Single and twin rooms for coaches and staff",
            "Twin and triple rooms for athletes",
            "Triple and family rooms for family members (upon request)",
            "Selected suite upgrades for Head of Delegation / management (upon request)",
            "Accommodation on the same floor or in a private hotel wing",
            "Complimentary inspection visit for team management including airport transfers",
            "Complimentary high-speed Wi-Fi access",
            "Daily housekeeping services",
        ]),
        ("Catering & Nutrition", [
            "Full Board or Full Board Plus: breakfast, lunch, and dinner",
            "Athlete-focused menus according to nutritional requirements",
            "Still and sparkling mineral water during all meals",
            "Tea, coffee, fruit juices during breakfast and water during lunch and dinner",
            "Daily fresh fruits (orange, apple, banana, grapes, berries, etc.)",
            "One coffee/snack break per day upon request",
            "Private dining room for the team upon request",
        ]),
    ],
    "right_sections": [
        ("Team Services", [
            "Daily laundry service (once or twice per day)",
            "Meeting room with projector and screen",
            "Prayer room",
            "Team storage room",
            "24/7 team coordination and assistance",
            "Luxury airport and local transfers",
            "VIP transportation services",
        ]),
        ("Additional Services", [
            "Flight ticket arrangements",
            "Visa assistance services",
            "Travel insurance",
            "Sightseeing and cultural excursions",
            "Team-building activities",
            "Open water swimming activities",
            "Workshops with elite international coaches",
            "Sports science and performance testing",
        ]),
    ],
}

DATA_11_swimming = {
    "page_num": "11",
    "total_pages": "13",
    "hdr_title": "Training Facilities & Services",
    "hdr_section": "Full Package Overview",
    "columns": [
        [
            ("Swimming Facilities", [
                "Olympic-size open 50m and 25m swimming pools (heated when required)",
                "Indoor and/or outdoor pool options in the hotel",
                "Professional timing system available",
                "Dedicated lane reservations for the teams",
                "Two training sessions per day in Olympic pool",
                "One training session per day in the professional and fully equipped gym",
                "Olympic standard diving/starting blocks available",
                "Underwater line markings according to international standards",
                "Recovery pool access where available",
                "Poolside storage area for team equipment",
                "Pool deck seating and shaded recovery areas",
            ]),
            ("Gym & Recovery Facilities", [
                "Fully equipped gym / strength and conditioning area",
                "Functional training equipment",
                "Recovery and stretching area",
                "Ice baths and recovery equipment",
                "Sauna, steam room, jacuzzi, and wellness area",
                "Indoor and outdoor relaxation areas",
                "Sports massage room",
                "Physiotherapy and medical treatment room",
            ]),
        ],
        [
            ("Swimming Training Equipment & Inventory", [
                ("Pool Equipment", [
                    "Competition lane ropes",
                    "Backstroke flags",
                    "Starting blocks",
                    "Kickboards",
                    "Pull buoys",
                    "Swimming fins",
                    "Hand paddles",
                    "Snorkels",
                    "Resistance cords",
                    "Tempo trainers",
                    "Training pace clocks",
                ]),
                ("Dryland Training Equipment", [
                    "Resistance bands",
                    "Medicine balls",
                    "Foam rollers",
                    "Agility ladders",
                    "Mats for stretching and mobility",
                    "Light weights and kettlebells",
                ]),
                ("Coaching Equipment", [
                    "Stopwatches",
                    "Megaphones / communication systems",
                    "Video analysis equipment",
                    "Underwater video recording (optional)",
                    "Tactical and session planning materials",
                ]),
                ("Medical & Recovery", [
                    "First aid kit",
                    "Ice packs and recovery supplies",
                    "Medical support equipment",
                    "Defibrillator access where available",
                    "Sports taping materials",
                ]),
            ]),
        ],
        [
            ("Competition & Event Services", [
                "Swimming competition organization",
                "Timekeeping and officiating services",
                "Friendly races and test events",
                "Training camps combined with competitions",
                "Access to local or international swimming events",
                "Pool and facility inspection tours",
            ]),
            ("Media & Performance Analysis", [
                "Video recording of training sessions (optional)",
                "Underwater technique analysis (optional)",
                "Professional photography and drone shooting (optional)",
                "Training camp highlight movie production (optional)",
            ]),
            ("Operational Standards", [
                "Swimming pool located close to the hotel",
                "Hospital and medical services within short distance",
                "Same-day operational communication with hotel and facility management",
                "Dedicated athlete areas and privacy",
                "Professional maintenance and water quality standards",
                "Stable water temperature according to training requirements",
                "Professional support staff available throughout the camp",
            ]),
        ],
    ],
}


PAGES["10-athletics"] = ("10/athletics", DATA_10_athletics, "build_slide10")
PAGES["10-swimming"]  = ("10/swimming",  DATA_10_swimming,  "build_slide10")
PAGES["11-swimming"]  = ("11/swimming",  DATA_11_swimming,  "build_slide11")

# ─── стр 01 — Cover (добавлено 2026-05-23) ──────────────────────────────────

_PILLS_COMMON = [
    ("4 nights",    "Duration"),
    ("21 people",   "Group size"),
    ("09.06 – 13.06", "Camp dates"),
    ("Hotel 3★",  "Accommodation"),
]
_CONTACTS_COMMON = {
    "email":   "info@activeplanet.com",
    "website": "www.activeplanet.com",
    "phone":   "+357 (96) 78 59 22",
}
_H_MAIN_SHARED = {
    "h_main_line1": [
        ("Train where ", None),
        ("Alpine calm",  (0x5B, 0xBC, 0xE4)),
        (" meets",       None),
    ],
    "h_main_line2": [
        ("Olympic-grade",    (0xF3, 0x95, 0x40)),
        (" infrastructure",  None),
    ],
}

DATA_01_football = {
    "page_num": "1", "total_pages": "13",
    "photo": "p01-cover/p01-cover-bg-2480x3508-football.jpg",
    "offer_label": "Football Camps in Zrece, Slovenia",
    "h_cred1": "Offer built according to UEFA/FIFA standards",
    "h_cred2": "Suitable for professional training camps and international-level preparation",
    "pills": _PILLS_COMMON,
    **_CONTACTS_COMMON,
    **_H_MAIN_SHARED,
}

DATA_01_athletics = {
    "page_num": "1", "total_pages": "13",
    "photo": "p01-cover/p01-cover-bg-2480x3508-athletics.jpg",
    "offer_label": "Athletic Camps in Zrece, Slovenia",
    "h_cred1": "Offer built according to UEFA/FIFA standards",
    "h_cred2": "Suitable for professional training camps and international-level preparation",
    "pills": _PILLS_COMMON,
    **_CONTACTS_COMMON,
    **_H_MAIN_SHARED,
}

DATA_01_swimming = {
    "page_num": "1", "total_pages": "13",
    "photo": "p01-cover/p01-cover-bg-2480x3508-swimming.jpg",
    "offer_label": "Swimming Camps in Zrece, Slovenia",
    "h_cred1": "Offer built according to UEFA/FIFA standards",
    "h_cred2": "Suitable for professional training camps and international-level preparation",
    "pills": _PILLS_COMMON,
    **_CONTACTS_COMMON,
    **_H_MAIN_SHARED,
}

PAGES["00-template"] = ("00", {"section": "Page Title", "page_num": 0, "total_pages": "13"}, "build_slide00")

PAGES["01-football"]  = ("01/football",  DATA_01_football,  "build_slide01")
PAGES["01-athletics"] = ("01/athletics", DATA_01_athletics, "build_slide01")
PAGES["01-swimming"]  = ("01/swimming",  DATA_01_swimming,  "build_slide01")


# ─── стр 13 — Contact (добавлено 2026-05-23) ────────────────────────────────

_COMPANY_CONTACTS = {
    'website':    'www.activeplanet.com',
    'email':      'info@activeplanet.com',
    'address':    '64D Metochiou Str, Egkomi 2407, Nicosia, Cyprus',
    'maps_label': 'Active Planet Sports Reviews',
    'instagram':  '@active.planet',
    'youtube':    'ActivePlanet Channel',
}

DATA_13_diana = {
    'page_num': '13', 'total_pages': '13',
    'manager_name': 'Diana Handaricova',
    'manager_photo': img_path('p10-contact/p10-manager-photo-500x500-diana.png'),
    'manager_role': 'Director of Sales',
    'phones': [
        ('Slovakia', '+421 952 009 402',    2),
        ('Germany',  '+49 176 202 406 76',  2),
        ('Egypt',    '+20 100 860 3974',    2),
    ],
    'email':     'diana@activeplanet.com',
    'languages': 'English, German, Slovak, Russian',
    'company':   _COMPANY_CONTACTS,
}

DATA_13_oleg = {
    'page_num': '13', 'total_pages': '13',
    'manager_name': 'Oleg Shats',
    'manager_photo': img_path('p10-contact/p10-manager-photo-500x500-oleg.png'),
    'manager_role': 'Managing Director / CEO of Active Planet Sports',
    'phones': [
        ('Cyprus',  '+357 96 785 922',  2),
        ('Estonia', '+372 56 874 621',  2),
    ],
    'email':     'oleg@activeplanet.com',
    'languages': 'English, Estonian, Russian',
    'company':   _COMPANY_CONTACTS,
}

DATA_13_violetta = {
    'page_num': '13', 'total_pages': '13',
    'manager_name': 'Violetta Akkieva',
    'manager_photo': img_path('p10-contact/p10-manager-photo-500x500-violetta.png'),
    'manager_role': 'Sales Manager',
    'phones': [
        ('Ireland', '+353 87 959 2421', 1),
    ],
    'email':     'violetta@activeplanet.com',
    'languages': 'English, Turkish, Ukrainian, Russian',
    'company':   _COMPANY_CONTACTS,
}

PAGES['13-diana']    = ("13/diana",     DATA_13_diana,     "build_slide13")
PAGES['13-oleg']     = ("13/oleg",      DATA_13_oleg,      "build_slide13")
PAGES['13-violetta'] = ("13/violetta",  DATA_13_violetta,  "build_slide13")


PAGES['flags'] = ('flags', {'page_num': '-', 'total_pages': '13'}, 'build_slide_flags')

if __name__ == "__main__":
    build_all(sys.argv[1:])
