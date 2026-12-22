import type { ReactNode } from "react"
import { ELBOW, PART, type Box } from "@/components/site/hero-geometry"

/*
  The two figures of the home hero, drawn in the picture's own units
  (3200 × 1786) and split into the parts the handshake moves: a man in a
  coral jacket on the left, facing right, and a teal robot on the right,
  facing left. Each part is its own small SVG so the page can move it
  without repainting the rest.
*/

const EYE = "#8ff5e6"

function Part({ box, children }: { box: Box; children: ReactNode }) {
  const [x0, y0, x1, y1] = box
  return (
    <svg viewBox={`${x0} ${y0} ${x1 - x0} ${y1 - y0}`} className="absolute inset-0 h-full w-full overflow-visible" aria-hidden="true">
      {children}
    </svg>
  )
}

/** Gradients and masks every part refers to; rendered once, out of sight. */
export function FigureDefs() {
  const user = { gradientUnits: "userSpaceOnUse" } as const
  return (
    <svg width="0" height="0" className="absolute" aria-hidden="true">
      <defs>
        {/* The man */}
        <linearGradient id="hh-blazer" {...user} x1="1100" y1="820" x2="700" y2="1600">
          <stop offset="0" stopColor="#e9876d" />
          <stop offset=".45" stopColor="#d96c53" />
          <stop offset="1" stopColor="#c25a43" />
        </linearGradient>
        <linearGradient id="hh-blazer-arm" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ea8a71" />
          <stop offset=".55" stopColor="#d76a51" />
          <stop offset="1" stopColor="#bf5741" />
        </linearGradient>
        <linearGradient id="hh-lapel" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ee977e" />
          <stop offset="1" stopColor="#d66b52" />
        </linearGradient>
        <pattern id="hh-check" width="18" height="18" patternUnits="userSpaceOnUse">
          <rect width="18" height="18" fill="#fdece6" />
          <path d="M0 9 H18 M9 0 V18" stroke="#f6d0c5" strokeWidth="1.5" />
        </pattern>
        <linearGradient id="hh-skin" {...user} x1="880" y1="320" x2="1100" y2="760">
          <stop offset="0" stopColor="#fcd5c7" />
          <stop offset="1" stopColor="#f5ac95" />
        </linearGradient>
        <linearGradient id="hh-hand" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fbc8b7" />
          <stop offset="1" stopColor="#f2a088" />
        </linearGradient>
        <linearGradient id="hh-hair" {...user} x1="1000" y1="270" x2="880" y2="620">
          <stop offset="0" stopColor="#c9583f" />
          <stop offset=".6" stopColor="#b64c36" />
          <stop offset="1" stopColor="#d27a64" />
        </linearGradient>

        {/* The robot */}
        <linearGradient id="hh-shell" {...user} x1="2120" y1="760" x2="2640" y2="1600">
          <stop offset="0" stopColor="#f6fbfa" />
          <stop offset=".5" stopColor="#d6ebe7" />
          <stop offset="1" stopColor="#a9d1ca" />
        </linearGradient>
        <linearGradient id="hh-plate" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset=".6" stopColor="#e2f1ee" />
          <stop offset="1" stopColor="#b9dcd6" />
        </linearGradient>
        <linearGradient id="hh-limb" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset=".45" stopColor="#dcefeb" />
          <stop offset="1" stopColor="#9fcac3" />
        </linearGradient>
        <linearGradient id="hh-limb-v" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset=".55" stopColor="#d8ede9" />
          <stop offset="1" stopColor="#9cc8c1" />
        </linearGradient>
        <linearGradient id="hh-joint" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#33605b" />
          <stop offset="1" stopColor="#0f2422" />
        </linearGradient>
        <radialGradient id="hh-ball" cx=".38" cy=".32" r=".75">
          <stop offset="0" stopColor="#4f827c" />
          <stop offset=".45" stopColor="#1d3c39" />
          <stop offset="1" stopColor="#0b1b19" />
        </radialGradient>
        <radialGradient id="hh-bloom">
          <stop offset="0" stopColor={EYE} stopOpacity=".75" />
          <stop offset="1" stopColor={EYE} stopOpacity="0" />
        </radialGradient>
        <filter id="hh-soft" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="8" />
        </filter>
      </defs>
    </svg>
  )
}

/* ---------- The man ---------- */

const FACE =
  "M872 712 C836 660 806 580 808 490 C812 380 890 300 990 296 C1050 294 1068 340 1070 392 C1072 420 1068 440 1074 456 C1080 472 1086 482 1092 494 C1100 512 1110 526 1112 540 C1114 552 1102 558 1090 558 C1088 566 1092 572 1094 578 C1096 586 1088 590 1086 594 C1092 600 1092 610 1086 616 C1080 622 1078 630 1082 642 C1086 662 1076 686 1050 692 C1032 696 1016 698 1008 700 C1012 740 1022 772 1036 806 L852 806 C862 776 870 744 870 712 Z"
const HAIR =
  "M842 604 C816 564 806 512 810 456 C816 368 882 296 972 278 C1022 268 1068 276 1088 302 C1098 318 1092 336 1078 344 C1074 360 1068 372 1060 380 C1034 382 1008 392 994 410 C982 428 978 456 978 494 L966 522 C958 498 944 482 926 482 C904 482 894 496 890 514 C882 550 866 582 842 604 Z"

/** The man's far upper arm, behind his chest, down to the elbow. */
const FAR_ARM =
  "M1040 858 C1092 842 1140 860 1160 900 C1180 962 1190 1100 1194 1240 C1198 1314 1180 1382 1128 1400 C1088 1410 1060 1380 1058 1340 L1048 1000 Z"
/** The blazer: a straight back and a square, natural shoulder on the near side. */
const BLAZER =
  "M886 796 C836 800 770 816 738 844 C714 864 704 896 702 940 L692 1786 L1092 1786 C1092 1600 1090 1400 1088 1200 C1088 1080 1092 980 1098 920 C1102 880 1088 850 1062 830 C1048 820 1038 806 1032 798 Z"
/** The near arm, hanging relaxed at his side. */
const NEAR_ARM =
  "M752 838 C704 846 682 886 682 948 C682 1100 686 1300 692 1500 L700 1786 L802 1786 C800 1650 798 1500 796 1350 C794 1200 798 1060 802 980 C808 900 794 842 752 838 Z"

export function ManBody() {
  return (
    <Part box={PART.manBody}>
      {/* The far arm, mostly hidden behind his chest. */}
      <path d={FAR_ARM} fill="url(#hh-blazer-arm)" />
      <path d="M1160 920 C1178 1000 1186 1120 1190 1240" stroke="#f0a088" strokeWidth="7" fill="none" strokeLinecap="round" opacity=".7" />

      {/* The back of his shirt collar, behind the neck. */}
      <path d="M864 772 C916 758 992 758 1046 772 L1052 814 L860 814 Z" fill="#fbe2da" />
      {/* Head and neck: clean shaven, a warm smile. */}
      <path d={FACE} fill="url(#hh-skin)" />
      <path d="M1008 700 C1010 740 1014 770 1022 806 L996 806 C994 768 994 730 996 702 Z" fill="#ef9a83" opacity=".55" />
      <path d="M958 630 C982 668 1014 688 1048 694" stroke="#eb9780" strokeWidth="7" fill="none" strokeLinecap="round" opacity=".28" />
      <ellipse cx="1030" cy="556" rx="34" ry="20" fill="#f29580" opacity=".3" />
      <ellipse cx="920" cy="530" rx="30" ry="46" fill="#f6b19c" />
      <path d="M926 502 C910 510 908 542 922 558" stroke="#e3866f" strokeWidth="6" fill="none" strokeLinecap="round" />
      <path d="M1026 444 C1042 434 1060 434 1072 442" stroke="#b64c36" strokeWidth="10" fill="none" strokeLinecap="round" />
      <path d="M1034 472 C1044 460 1062 458 1072 468 C1064 478 1046 480 1034 476 Z" fill="#fff7f3" />
      <circle cx="1061" cy="470" r="8" fill="#5e281f" />
      <circle cx="1063" cy="467" r="2.5" fill="#fff" />
      <path d="M1032 471 C1044 457 1062 455 1074 466" stroke="#a84a37" strokeWidth="5" fill="none" strokeLinecap="round" />
      <path d="M1040 482 C1050 488 1062 488 1070 482" stroke="#e48a73" strokeWidth="3" fill="none" strokeLinecap="round" />
      <path d="M1090 556 C1084 548 1080 538 1084 528" stroke="#e48a73" strokeWidth="4" fill="none" strokeLinecap="round" opacity=".8" />
      {/* The smile, and the crease beside it. */}
      <path d="M1088 590 C1080 600 1066 600 1056 588" stroke="#c9604b" strokeWidth="5" fill="none" strokeLinecap="round" />
      <path d="M1056 546 C1046 562 1046 580 1052 594" stroke="#e48a73" strokeWidth="4" fill="none" strokeLinecap="round" opacity=".7" />
      {/* Hair: short at the sides, swept back on top, a side part. */}
      <path d={HAIR} fill="url(#hh-hair)" />
      <path d="M1064 300 C1012 296 948 312 890 352" stroke="#8f3a28" strokeWidth="5" fill="none" strokeLinecap="round" opacity=".55" />
      <path d="M1074 318 C1020 320 952 340 900 384 M1040 286 C990 284 930 300 880 330 M970 300 C920 320 868 362 840 420" stroke="#de7a62" strokeWidth="6" fill="none" strokeLinecap="round" opacity=".7" />
      <path d="M1082 312 C1062 300 1034 294 1004 296" stroke="#ec9b84" strokeWidth="7" fill="none" strokeLinecap="round" opacity=".8" />

      {/* The blazer. */}
      <path d={BLAZER} fill="url(#hh-blazer)" />
      {/* The shirt in the open front, its collar open at the neck. */}
      <path d="M904 806 L1046 800 L996 1334 L984 1334 Z" fill="url(#hh-check)" />
      <path d="M952 808 L1022 806 L990 906 Z" fill="url(#hh-skin)" />
      <path d="M872 778 C892 800 924 820 954 832 L990 906 L918 884 C900 852 882 816 872 778 Z" fill="#fff3ef" />
      <path d="M1048 776 C1040 798 1026 816 1012 828 L990 906 L1052 874 C1058 842 1056 806 1048 776 Z" fill="#f8dcd3" />
      <path d="M918 884 L990 906 L1052 874" stroke="#efb3a3" strokeWidth="4" fill="none" strokeLinejoin="round" />
      {/* Lapels, notched, meeting at the button. */}
      <path d="M902 808 L990 1334 L968 1334 C930 1184 882 1044 846 962 L882 932 L868 880 Z" fill="url(#hh-lapel)" />
      <path d="M1046 806 L998 1334 L1014 1334 C1042 1184 1072 1044 1088 962 L1072 922 L1074 870 Z" fill="url(#hh-lapel)" />
      <path d="M968 1334 C930 1184 882 1044 846 962 M1014 1334 C1042 1184 1072 1044 1088 962" stroke="#b9533e" strokeWidth="4" fill="none" opacity=".6" />
      <circle cx="991" cy="1344" r="11" fill="#a94a36" />
      <path d="M986 1356 C978 1500 968 1650 958 1786 M996 1356 C1012 1500 1030 1650 1040 1786" stroke="#ad4d38" strokeWidth="5" fill="none" />
      <path d="M986 1356 L958 1786 L1040 1786 L996 1356 Z" fill="url(#hh-check)" opacity=".9" />
      {/* Breast pocket with a folded square. */}
      <path d="M842 1060 L846 1042 L862 1052 L870 1036 L882 1050 L886 1060 Z" fill="#fdeee8" />
      <path d="M824 1064 L912 1056" stroke="#a94a36" strokeWidth="6" strokeLinecap="round" />

      {/* The near arm, relaxed at his side. */}
      <path d={NEAR_ARM} fill="url(#hh-blazer-arm)" />
      <path d="M802 980 C798 1060 794 1200 796 1350 C798 1500 800 1650 802 1786" stroke="#a24631" strokeWidth="6" fill="none" opacity=".45" />
      <path d="M716 870 C744 850 778 852 796 880" stroke="#f3a68f" strokeWidth="8" fill="none" strokeLinecap="round" opacity=".8" />
      <path d="M692 980 C690 1150 694 1350 700 1520" stroke="#ec9178" strokeWidth="6" fill="none" strokeLinecap="round" opacity=".5" />
    </Part>
  )
}

/** The man's forearm in its sleeve, from the elbow to a crisp shirt cuff; it turns about the elbow. */
export function ManArm() {
  return (
    <Part box={PART.manArm}>
      <path d="M1128 1286 C1212 1288 1300 1298 1388 1308 L1390 1412 C1300 1410 1212 1404 1128 1400 C1096 1400 1070 1374 1070 1343 C1070 1312 1096 1286 1128 1286 Z" fill="url(#hh-blazer-arm)" />
      <path d="M1140 1296 C1220 1296 1300 1304 1382 1314" stroke="#f0a088" strokeWidth="7" fill="none" strokeLinecap="round" opacity=".8" />
      <path d="M1230 1300 C1246 1330 1248 1370 1236 1404" stroke="#b9533e" strokeWidth="4" fill="none" strokeLinecap="round" opacity=".45" />
      <rect x="1382" y="1306" width="36" height="108" rx="8" fill="#fdeee8" />
      <circle cx="1400" cy="1362" r="6" fill="#c4553f" />
      <path d="M1416 1320 C1430 1320 1442 1322 1456 1326 L1456 1400 C1442 1402 1430 1404 1416 1404 Z" fill="url(#hh-hand)" />
    </Part>
  )
}

/** The man's open hand reaching out, thumb up, the back of it to us. */
export function ManHand() {
  return (
    <Part box={PART.manHand}>
      <path
        d="M1450 1322 C1490 1314 1526 1306 1566 1306 C1606 1306 1646 1312 1684 1326 C1702 1334 1702 1354 1686 1360 C1660 1368 1628 1372 1600 1378 C1566 1386 1534 1400 1504 1406 C1484 1410 1466 1408 1450 1404 Z"
        fill="url(#hh-hand)"
      />
      <path d="M1590 1340 C1626 1342 1658 1346 1684 1350 M1578 1360 C1606 1362 1630 1364 1646 1368" stroke="#e48a73" strokeWidth="4" fill="none" strokeLinecap="round" />
      <path d="M1540 1316 C1556 1322 1566 1332 1572 1344" stroke="#f5b09c" strokeWidth="4" fill="none" strokeLinecap="round" />
      <path d="M1472 1328 C1496 1306 1526 1286 1556 1272 C1576 1264 1590 1278 1578 1292 C1560 1306 1532 1320 1510 1336 Z" fill="url(#hh-hand)" />
      <path d="M1504 1318 C1524 1300 1544 1288 1564 1280" stroke="#fde0d6" strokeWidth="5" fill="none" strokeLinecap="round" />
    </Part>
  )
}

/* ---------- The robot ---------- */

/** The back of the head: a smooth white dome. */
const CRANIUM =
  "M2330 262 C2450 250 2552 322 2564 442 C2574 542 2532 622 2452 662 C2402 686 2332 692 2282 682 L2252 470 C2242 380 2262 290 2330 262 Z"
/** The face: a white mask in profile, brow, nose and chin. */
const FACE_MASK =
  "M2330 262 C2260 272 2200 320 2176 390 C2168 414 2160 430 2150 444 L2148 470 C2142 490 2128 510 2116 530 C2110 542 2116 552 2128 556 L2140 560 C2136 580 2140 600 2150 616 C2160 640 2180 660 2210 672 L2282 684 L2298 620 C2272 560 2264 480 2274 400 C2282 340 2302 290 2330 262 Z"
/** A white chest plate over a dark frame. */
const CHEST =
  "M2190 846 C2290 822 2420 824 2520 852 C2560 900 2566 980 2556 1060 C2546 1140 2510 1200 2460 1226 C2380 1250 2250 1252 2170 1230 C2130 1160 2110 1060 2118 980 C2124 920 2148 870 2190 846 Z"

/** A soft glow behind a light. */
function Glow({ x, y, r }: { x: number; y: number; r: number }) {
  return <circle cx={x} cy={y} r={r} fill="url(#hh-bloom)" />
}

export function RobotBody() {
  return (
    <Part box={PART.robotBody}>
      {/* The reaching arm's upper half, from behind the chest to the elbow. */}
      <path d="M2150 960 L2268 1010 L2088 1352 C2068 1376 2014 1378 1996 1344 Z" fill="url(#hh-limb-v)" />
      <path d="M2236 1000 L2100 1260" stroke="#16302d" strokeWidth="10" strokeLinecap="round" opacity=".55" />

      {/* Neck: a dark core with exposed pistons. */}
      <path d="M2262 680 L2354 680 L2366 872 L2246 872 Z" fill="url(#hh-joint)" />
      <path d="M2276 700 L2262 862 M2312 690 L2306 866 M2346 700 L2354 862" stroke="#3f6f69" strokeWidth="11" strokeLinecap="round" />
      <Glow x={2306} y={786} r={22} />
      <circle cx="2306" cy="786" r="7" fill={EYE} />

      {/* Torso: a dark frame, a white chest plate, a dark segmented waist, white hips. */}
      <path d="M2160 832 C2260 800 2430 800 2570 842 L2590 920 L2150 920 Z" fill="url(#hh-joint)" />
      <path d="M2160 1240 L2200 1236 L2210 1496 L2168 1496 C2158 1400 2154 1320 2160 1240 Z" fill="url(#hh-plate)" />
      <path d="M2196 1226 C2290 1256 2420 1256 2484 1232 C2470 1320 2456 1400 2452 1490 C2380 1508 2290 1508 2226 1494 C2222 1400 2210 1310 2196 1226 Z" fill="url(#hh-joint)" />
      {[1300, 1370, 1440].map((y) => (
        <path key={y} d={`M${2212 + (y - 1300) / 6} ${y} C2290 ${y + 16} 2400 ${y + 16} ${2470 - (y - 1300) / 6} ${y - 4}`} stroke="#45756f" strokeWidth="6" fill="none" />
      ))}
      <path d="M2168 1484 C2280 1512 2424 1512 2506 1484 L2528 1786 L2156 1786 Z" fill="url(#hh-shell)" />
      <path d="M2188 1530 C2290 1552 2410 1552 2500 1530" stroke="#8fc0b8" strokeWidth="5" fill="none" opacity=".7" />
      <path d={CHEST} fill="url(#hh-plate)" />
      <path d="M2334 838 C2344 960 2334 1100 2304 1244" stroke="#9cc8c1" strokeWidth="5" fill="none" />
      <path d="M2150 950 C2142 1040 2148 1130 2172 1200" stroke="#fff" strokeWidth="12" fill="none" strokeLinecap="round" />
      {/* A light strip at the collar, and two lights on its side. */}
      <path d="M2206 884 C2246 868 2296 862 2350 864" stroke={EYE} strokeWidth="18" strokeLinecap="round" fill="none" filter="url(#hh-soft)" opacity=".8" />
      <path d="M2206 884 C2246 868 2296 862 2350 864" stroke={EYE} strokeWidth="7" strokeLinecap="round" fill="none" />
      {[2418, 2452].map((x) => (
        <rect key={x} x={x} y="1134" width="20" height="38" rx="10" fill="none" stroke={EYE} strokeWidth="6" />
      ))}

      {/* The near arm: a glossy black shoulder ball under a white plate edged with light, a glowing panel on the upper arm. */}
      <path d="M2470 1030 C2510 1010 2570 1014 2602 1040 L2632 1392 C2602 1416 2542 1416 2510 1398 Z" fill="url(#hh-limb-v)" />
      <Glow x={2556} y={1186} r={80} />
      <rect x="2528" y="1128" width="54" height="112" rx="22" fill={EYE} opacity=".9" />
      <rect x="2540" y="1142" width="18" height="70" rx="9" fill="#fff" opacity=".6" />
      <path d="M2512 1362 L2630 1362" stroke="#16302d" strokeWidth="10" opacity=".6" />
      <circle cx="2576" cy="1444" r="62" fill="url(#hh-ball)" />
      <circle cx="2556" cy="1426" r="14" fill="#fff" opacity=".25" />
      <path d="M2526 1484 C2566 1504 2622 1504 2652 1488 L2672 1786 L2546 1786 Z" fill="url(#hh-limb-v)" />
      <circle cx="2522" cy="962" r="98" fill="url(#hh-ball)" />
      <ellipse cx="2490" cy="924" rx="30" ry="18" fill="#fff" opacity=".3" />
      <path d="M2436 912 C2468 856 2540 840 2604 872 C2644 900 2656 952 2644 1000 L2602 990 C2592 948 2562 918 2522 912 C2490 908 2462 916 2440 936 Z" fill="url(#hh-plate)" />
      <path d="M2452 926 C2494 898 2566 902 2612 958" stroke={EYE} strokeWidth="8" strokeDasharray="16 12" strokeLinecap="round" fill="none" />

      {/* Head, tipped a little toward the man. */}
      <g transform="rotate(-7 2310 700)">
        <path d={CRANIUM} fill="url(#hh-shell)" />
        <path d="M2300 282 C2370 262 2452 274 2514 322" stroke="#fff" strokeWidth="12" fill="none" strokeLinecap="round" />
        <path d="M2300 640 C2360 662 2440 652 2500 602" stroke="#9cc8c1" strokeWidth="5" fill="none" />
        <rect x="2400" y="296" width="44" height="14" rx="7" fill={EYE} transform="rotate(18 2422 303)" />
        {/* The ear: rings around a glowing core. */}
        <circle cx="2432" cy="472" r="118" fill="url(#hh-ball)" />
        <circle cx="2432" cy="472" r="100" fill="url(#hh-plate)" />
        <circle cx="2432" cy="472" r="78" fill="url(#hh-ball)" />
        <Glow x={2432} y={472} r={90} />
        <circle cx="2432" cy="472" r="50" fill="none" stroke={EYE} strokeWidth="9" />
        <circle cx="2432" cy="472" r="28" fill="#0b1b19" />
        <circle cx="2420" cy="460" r="8" fill="#fff" opacity=".35" />
        {/* The face mask, its eye a glowing point in a dark slit. */}
        <path d={FACE_MASK} fill="url(#hh-plate)" stroke="#a9d1ca" strokeWidth="4" />
        <path d="M2140 560 C2136 580 2140 600 2150 616 C2160 640 2180 660 2210 672 L2282 684 L2296 622 C2256 612 2196 592 2140 560 Z" fill="#bfdfd9" opacity=".7" />
        <path d="M2184 498 C2206 540 2240 572 2292 592" stroke="#b5d8d2" strokeWidth="5" fill="none" strokeLinecap="round" />
        <path d="M2146 602 L2192 606" stroke="#16302d" strokeWidth="5" strokeLinecap="round" opacity=".55" />
        <path d="M2330 262 C2302 290 2282 340 2274 400 C2264 480 2272 560 2298 620" stroke="#16302d" strokeWidth="7" fill="none" />
        <path d="M2210 672 C2240 700 2290 712 2334 700 L2344 662 L2282 684 Z" fill="url(#hh-joint)" />
        <path d="M2150 444 L2240 452 L2236 480 L2146 472 Z" fill="url(#hh-joint)" />
        <Glow x={2176} y={463} r={34} />
        <circle cx="2176" cy="463" r="8" fill={EYE} />
        <path d="M2186 352 C2206 318 2242 294 2286 282" stroke="#fff" strokeWidth="9" fill="none" strokeLinecap="round" />
        <path d="M2128 556 L2176 560" stroke="#9cc8c1" strokeWidth="4" />
      </g>
    </Part>
  )
}

/** The robot's forearm: a smooth white sleeve from a dark elbow joint; it turns about the elbow. */
export function RobotArm() {
  return (
    <Part box={PART.robotArm}>
      <path d="M2030 1268 C1940 1270 1860 1276 1780 1282 C1768 1300 1766 1366 1776 1380 C1860 1382 1940 1384 2030 1372 Z" fill="url(#hh-limb)" />
      <path d="M2000 1282 C1940 1284 1880 1287 1800 1292" stroke="#fff" strokeWidth="9" fill="none" strokeLinecap="round" />
      <path d="M1830 1282 L1830 1380" stroke="#16302d" strokeWidth="8" opacity=".5" />
      <circle cx={ELBOW.robot[0]} cy={ELBOW.robot[1]} r="58" fill="url(#hh-ball)" />
      <circle cx={ELBOW.robot[0] - 16} cy={ELBOW.robot[1] - 18} r="12" fill="#fff" opacity=".25" />
      <circle cx={ELBOW.robot[0] + 22} cy={ELBOW.robot[1] + 20} r="6" fill={EYE} />
      <rect x="1746" y="1282" width="36" height="100" rx="14" fill="url(#hh-joint)" />
    </Part>
  )
}

/** One jointed finger, base at (x, y), pointing left. */
function Finger({ x, y, len, h = 20 }: { x: number; y: number; len: number; h?: number }) {
  const mid = x - len * 0.5
  return (
    <g>
      <rect x={mid} y={y} width={x - mid} height={h} rx={h / 2} fill="url(#hh-limb)" />
      <rect x={x - len} y={y + 1} width={len * 0.5 - 3} height={h - 2} rx={(h - 2) / 2} fill="url(#hh-limb)" />
      <circle cx={mid - 1} cy={y + h / 2} r={h * 0.3} fill="url(#hh-joint)" />
    </g>
  )
}

/** The robot's open hand reaching out, thumb up, palm to us. */
export function RobotHand() {
  return (
    <Part box={PART.robotHand}>
      {[
        [1294, 86],
        [1316, 92],
        [1338, 86],
        [1360, 72],
      ].map(([y, len]) => (
        <Finger key={y} x={1640} y={y} len={len} />
      ))}
      <path d="M1752 1288 L1660 1290 C1644 1291 1634 1302 1634 1316 L1634 1360 C1634 1374 1644 1382 1658 1382 L1752 1376 Z" fill="url(#hh-limb)" />
      <path d="M1738 1300 L1668 1302" stroke="#fff" strokeWidth="6" strokeLinecap="round" opacity=".65" />
      <g transform="translate(1708 1294) rotate(-32)">
        <rect x="-54" y="-12" width="56" height="24" rx="12" fill="url(#hh-limb)" />
        <rect x="-100" y="-11" width="46" height="22" rx="11" fill="url(#hh-limb)" />
        <circle cx="-54" cy="0" r="7" fill="url(#hh-joint)" />
      </g>
      <rect x="1746" y="1282" width="36" height="100" rx="14" fill="url(#hh-joint)" />
    </Part>
  )
}

/** The two hands closed round each other: the back of the man's hand to us, the robot's thumb over it, its fingertips curled round under it. */
export function Clasp() {
  return (
    <Part box={PART.clasp}>
      {/* The robot's palm, behind. */}
      <path d="M1752 1290 L1612 1294 C1594 1295 1584 1308 1584 1324 L1584 1366 C1584 1382 1594 1390 1612 1390 L1752 1382 Z" fill="url(#hh-limb)" />
      {/* The man's hand in front, his fingers wrapped round behind the robot's palm. */}
      <path
        d="M1450 1322 C1496 1312 1544 1304 1596 1304 C1628 1304 1652 1316 1664 1336 C1676 1358 1676 1388 1664 1408 C1654 1424 1634 1426 1620 1414 C1604 1402 1590 1394 1566 1396 C1528 1400 1490 1406 1450 1406 Z"
        fill="url(#hh-hand)"
      />
      <path d="M1618 1330 C1636 1352 1642 1382 1636 1408 M1644 1328 C1660 1350 1664 1378 1656 1402" stroke="#e48a73" strokeWidth="4" fill="none" strokeLinecap="round" />
      {/* The robot's fingertips, curled round under the man's hand near his wrist. */}
      <path d="M1462 1398 C1510 1396 1560 1392 1604 1396" stroke="#e07a63" strokeWidth="10" strokeLinecap="round" fill="none" opacity=".3" />
      {[0, 1, 2, 3].map((k) => (
        <g key={k} transform={`translate(${1480 + k * 27} ${1414 - k * 2}) rotate(${-34 + k * 5})`}>
          <rect x="-13" y="-30" width="26" height="50" rx="13" fill="url(#hh-limb)" />
          <rect x="-13" y="-6" width="26" height="5" fill="url(#hh-joint)" opacity=".75" />
          <path d="M-6 -22 C-4 -26 2 -27 6 -24" stroke="#fff" strokeWidth="3" fill="none" strokeLinecap="round" opacity=".7" />
        </g>
      ))}
      {/* The robot's thumb across the top of the man's hand. */}
      <g transform="translate(1690 1300) rotate(176)">
        <rect x="0" y="-13" width="70" height="26" rx="13" fill="url(#hh-limb)" />
        <rect x="64" y="-12" width="66" height="24" rx="12" fill="url(#hh-limb)" />
        <circle cx="66" cy="0" r="7" fill="url(#hh-joint)" />
      </g>
      <rect x="1746" y="1282" width="36" height="100" rx="14" fill="url(#hh-joint)" />
    </Part>
  )
}
