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
const SEAM = "#5f9f97"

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
        <linearGradient id="hh-shell" {...user} x1="2100" y1="760" x2="2640" y2="1600">
          <stop offset="0" stopColor="#d6eeea" />
          <stop offset=".5" stopColor="#a3d3cc" />
          <stop offset="1" stopColor="#76b4ab" />
        </linearGradient>
        <linearGradient id="hh-plate" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#f2faf8" />
          <stop offset="1" stopColor="#b5dcd6" />
        </linearGradient>
        <linearGradient id="hh-limb" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#e2f3f0" />
          <stop offset=".5" stopColor="#abd7d0" />
          <stop offset="1" stopColor="#7cb9b0" />
        </linearGradient>
        <linearGradient id="hh-limb-v" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#e2f3f0" />
          <stop offset=".55" stopColor="#a6d4cd" />
          <stop offset="1" stopColor="#78b6ad" />
        </linearGradient>
        <linearGradient id="hh-joint" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#4f8f88" />
          <stop offset="1" stopColor="#2a5d58" />
        </linearGradient>
        <linearGradient id="hh-visor" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#3d7d76" />
          <stop offset=".55" stopColor="#1c4844" />
          <stop offset="1" stopColor="#10302d" />
        </linearGradient>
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

const HELMET =
  "M2340 252 C2462 252 2550 336 2552 452 C2554 540 2518 606 2458 640 C2432 700 2378 740 2302 744 L2190 744 C2134 742 2104 712 2106 668 C2110 590 2098 510 2108 432 C2124 326 2216 252 2340 252 Z"
const VISOR =
  "M2120 430 C2136 342 2206 298 2300 296 C2328 372 2340 460 2338 548 C2336 626 2324 690 2308 732 L2192 736 C2146 734 2122 706 2124 664 C2128 590 2114 506 2120 430 Z"
const TORSO =
  "M2186 842 C2126 870 2104 940 2102 1024 C2100 1120 2118 1226 2148 1330 C2162 1402 2154 1480 2146 1560 L2138 1786 L2590 1786 C2586 1650 2578 1520 2566 1420 C2586 1300 2624 1180 2632 1060 C2640 960 2610 880 2540 846 C2440 806 2296 806 2186 842 Z"

export function RobotBody() {
  return (
    <Part box={PART.robotBody}>
      <g>
        {/* The reaching arm's upper half, from behind the chest to the elbow. */}
        <path d="M2150 960 L2268 1010 L2088 1352 C2068 1376 2014 1378 1996 1344 Z" fill="url(#hh-limb-v)" />
        <path d="M2190 1000 L2040 1300" stroke={EYE} strokeWidth="5" strokeLinecap="round" opacity=".7" />

        {/* Neck. */}
        <rect x="2232" y="720" width="108" height="140" rx="18" fill="url(#hh-joint)" />
        {[752, 786, 820].map((y) => (
          <rect key={y} x="2222" y={y} width="128" height="16" rx="8" fill="#76b0a8" />
        ))}

        {/* Torso: a chest plate with a light at its heart, a plated belly, a waist joint. */}
        <path d={TORSO} fill="url(#hh-shell)" />
        <path d="M2196 870 C2290 846 2400 848 2470 876 C2480 980 2460 1080 2420 1150 C2330 1190 2220 1196 2128 1180 C2110 1080 2116 960 2196 870 Z" fill="url(#hh-plate)" />
        <path d="M2196 870 C2290 846 2400 848 2470 876 C2480 980 2460 1080 2420 1150 C2330 1190 2220 1196 2128 1180" stroke={SEAM} strokeWidth="4" fill="none" opacity=".5" />
        <path d="M2150 930 C2128 1000 2124 1080 2130 1150" stroke="#fff" strokeWidth="12" fill="none" strokeLinecap="round" opacity=".7" />
        <circle cx="2214" cy="1004" r="76" fill="url(#hh-bloom)" />
        <circle cx="2214" cy="1004" r="32" fill="url(#hh-joint)" />
        <circle cx="2214" cy="1004" r="16" fill={EYE} />
        {[1236, 1316, 1396].map((y, i) => (
          <path
            key={y}
            d={`M${2150 + i * 4} ${y} C2250 ${y + 22} 2420 ${y + 22} ${2540 - i * 6} ${y - 6} L${2536 - i * 6} ${y + 58} C2420 ${y + 80} 2250 ${y + 80} ${2154 + i * 4} ${y + 58} Z`}
            fill="url(#hh-plate)"
            opacity=".55"
          />
        ))}
        <path d="M2148 1480 C2280 1510 2440 1510 2570 1470 L2572 1530 C2440 1570 2280 1570 2146 1540 Z" fill="url(#hh-joint)" opacity=".85" />
        <path d="M2190 1506 L2530 1500" stroke={EYE} strokeWidth="5" strokeLinecap="round" opacity=".6" />

        {/* Shoulder and the arm hanging on the near side. */}
        <path d="M2470 1000 C2510 990 2560 1000 2590 1020 L2650 1390 C2610 1416 2560 1416 2526 1396 Z" fill="url(#hh-limb-v)" />
        <path d="M2560 1040 L2612 1370" stroke="#fff" strokeWidth="9" strokeLinecap="round" opacity=".55" />
        <circle cx="2600" cy="1440" r="64" fill="url(#hh-joint)" />
        <circle cx="2600" cy="1440" r="34" fill="none" stroke={EYE} strokeWidth="5" opacity=".75" />
        <path d="M2546 1480 C2586 1500 2640 1500 2668 1484 L2690 1786 L2564 1786 Z" fill="url(#hh-limb-v)" />
        <circle cx="2512" cy="960" r="116" fill="url(#hh-plate)" />
        <circle cx="2512" cy="960" r="116" fill="none" stroke={SEAM} strokeWidth="4" opacity=".4" />
        <circle cx="2512" cy="960" r="62" fill="none" stroke={SEAM} strokeWidth="4" opacity=".35" />
        <path d="M2424 902 C2448 864 2490 846 2534 848" stroke="#fff" strokeWidth="12" fill="none" strokeLinecap="round" opacity=".85" />

        {/* Head: a glossy helmet, a dark glass face with a lit eye band, an ear disc. */}
        <path d={HELMET} fill="url(#hh-shell)" />
        <path d={VISOR} fill="url(#hh-visor)" />
        <path d="M2300 296 C2328 372 2340 460 2338 548 C2336 626 2324 690 2308 732" stroke="#d7efeb" strokeWidth="6" fill="none" opacity=".85" />
        <path d="M2146 392 C2168 346 2208 318 2262 306" stroke="#fff" strokeWidth="9" fill="none" strokeLinecap="round" opacity=".35" />
        <ellipse cx="2222" cy="476" rx="118" ry="38" fill="url(#hh-bloom)" />
        <path d="M2150 484 L2296 472" stroke={EYE} strokeWidth="26" strokeLinecap="round" filter="url(#hh-soft)" opacity=".9" />
        <path d="M2150 484 L2296 472" stroke={EYE} strokeWidth="14" strokeLinecap="round" />
        <path d="M2250 286 C2312 262 2402 264 2470 300" stroke="#fff" strokeWidth="12" fill="none" strokeLinecap="round" opacity=".75" />
        <path d="M2356 262 C2384 340 2392 440 2384 540" stroke={SEAM} strokeWidth="4" fill="none" opacity=".4" />
        <circle cx="2462" cy="474" r="92" fill="url(#hh-plate)" />
        <circle cx="2462" cy="474" r="64" fill="url(#hh-joint)" />
        <circle cx="2462" cy="474" r="42" fill="none" stroke={EYE} strokeWidth="6" opacity=".85" />
        <circle cx="2462" cy="474" r="18" fill="#1d4541" />
      </g>
    </Part>
  )
}

/** The robot's forearm, from the elbow to the wrist; it turns about the elbow. */
export function RobotArm() {
  return (
    <Part box={PART.robotArm}>
      <path d="M2030 1268 C1940 1270 1860 1276 1780 1282 C1768 1300 1766 1366 1776 1380 C1860 1382 1940 1384 2030 1372 Z" fill="url(#hh-limb)" />
      <path d="M1990 1300 L1810 1306" stroke={EYE} strokeWidth="6" strokeLinecap="round" opacity=".8" />
      <path d="M1900 1276 L1900 1378" stroke={SEAM} strokeWidth="4" opacity=".55" />
      <path d="M2000 1278 C1940 1280 1880 1283 1800 1288" stroke="#fff" strokeWidth="7" fill="none" strokeLinecap="round" opacity=".65" />
      <circle cx={ELBOW.robot[0]} cy={ELBOW.robot[1]} r="58" fill="url(#hh-joint)" />
      <circle cx={ELBOW.robot[0]} cy={ELBOW.robot[1]} r="30" fill="none" stroke={EYE} strokeWidth="5" opacity=".75" />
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
