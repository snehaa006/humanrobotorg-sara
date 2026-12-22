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
const LINE = "#c4583f"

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
        <linearGradient id="hh-jacket" {...user} x1="560" y1="820" x2="1200" y2="1500">
          <stop offset="0" stopColor="#f7b9a7" />
          <stop offset=".5" stopColor="#f1957d" />
          <stop offset="1" stopColor="#e87d65" />
        </linearGradient>
        <linearGradient id="hh-sleeve" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f6b09c" />
          <stop offset=".6" stopColor="#ef917a" />
          <stop offset="1" stopColor="#e57961" />
        </linearGradient>
        <linearGradient id="hh-tee" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff1ec" />
          <stop offset="1" stopColor="#fbd7cc" />
        </linearGradient>
        <linearGradient id="hh-skin" {...user} x1="880" y1="320" x2="1100" y2="760">
          <stop offset="0" stopColor="#fcd5c7" />
          <stop offset="1" stopColor="#f5ac95" />
        </linearGradient>
        <linearGradient id="hh-hand" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fbc8b7" />
          <stop offset="1" stopColor="#f2a088" />
        </linearGradient>
        <linearGradient id="hh-hair" {...user} x1="940" y1="270" x2="900" y2="680">
          <stop offset="0" stopColor="#e57d66" />
          <stop offset=".55" stopColor="#de735c" />
          <stop offset="1" stopColor="#f1a690" />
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
  "M872 712 C836 660 806 580 808 490 C812 380 890 300 990 296 C1050 294 1068 340 1070 392 C1072 420 1068 440 1074 456 C1080 472 1086 482 1092 494 C1100 512 1110 526 1112 540 C1114 552 1102 558 1090 558 C1088 566 1092 572 1094 578 C1096 586 1088 590 1086 594 C1092 600 1092 610 1086 616 C1080 622 1078 630 1082 642 C1086 662 1076 686 1050 692 C1032 696 1016 698 1008 700 C1010 740 1016 772 1026 806 L856 806 C866 776 874 744 872 712 Z"
const HAIR =
  "M834 616 C814 572 806 530 808 470 C812 372 878 298 966 280 C1010 270 1060 268 1090 288 C1110 300 1108 324 1092 334 C1084 352 1074 370 1062 378 C1036 380 1010 388 996 404 C984 420 978 450 976 490 C975 512 972 528 968 542 L958 542 C956 504 946 480 926 478 C906 476 896 488 892 506 C886 548 866 590 834 616 Z"

export function ManBody() {
  return (
    <Part box={PART.manBody}>
      <g>
        {/* Head and neck. */}
        <path d={FACE} fill="url(#hh-skin)" />
        <path d="M1008 700 C1010 740 1014 770 1022 806 L996 806 C994 768 994 730 996 702 Z" fill="#ef9a83" opacity=".55" />
        <path d="M968 536 C960 600 972 656 1004 690 C1030 698 1060 694 1076 686 C1086 664 1084 644 1082 636 C1084 624 1088 618 1086 614 C1066 616 1048 604 1030 586 C1008 566 990 548 968 536 Z" fill="#e07a63" opacity=".32" />
        <path d="M1062 566 C1072 562 1082 562 1090 566 C1088 572 1078 576 1066 574 Z" fill="#e07a63" opacity=".4" />
        {/* Ear. */}
        <ellipse cx="920" cy="530" rx="30" ry="46" fill="#f6b19c" />
        <path d="M926 502 C910 510 908 542 922 558" stroke="#e3866f" strokeWidth="6" fill="none" strokeLinecap="round" />
        {/* Brow, eye, lips. */}
        <path d="M1028 446 C1044 438 1060 438 1070 444" stroke={LINE} strokeWidth="9" fill="none" strokeLinecap="round" />
        <path d="M1038 472 C1048 464 1060 464 1068 470 C1060 478 1048 480 1038 476 Z" fill="#9c4433" />
        <path d="M1036 470 C1046 460 1060 458 1070 466" stroke={LINE} strokeWidth="4" fill="none" strokeLinecap="round" />
        <path d="M1074 594 C1080 596 1084 596 1088 594" stroke="#d9735c" strokeWidth="4" fill="none" strokeLinecap="round" />
        <path d="M1090 556 C1084 548 1080 538 1084 528" stroke="#e48a73" strokeWidth="4" fill="none" strokeLinecap="round" opacity=".8" />
        {/* Hair: a short quiff with a faded back. */}
        <path d={HAIR} fill="url(#hh-hair)" />
        <path d="M900 316 C944 292 1004 284 1056 294 M856 380 C900 346 960 330 1020 334 M830 452 C862 416 912 396 964 394" stroke="#f3a28b" strokeWidth="7" fill="none" strokeLinecap="round" opacity=".7" />
        <path d="M1086 300 C1066 290 1036 288 1004 296" stroke="#fbc6b6" strokeWidth="8" fill="none" strokeLinecap="round" opacity=".85" />

        {/* Tee at the open front of the jacket. */}
        <path d="M996 796 C1040 818 1078 868 1094 940 C1110 1020 1114 1200 1112 1400 L1110 1786 L1020 1786 L1010 820 Z" fill="url(#hh-tee)" />
        <path d="M1000 800 C1030 830 1046 860 1052 900" stroke="#f6c2b3" strokeWidth="8" fill="none" strokeLinecap="round" />

        {/* The jacket, open over the tee, with a ribbed collar. */}
        <path
          d="M876 794 C810 800 754 818 730 856 C712 886 706 936 705 1010 C702 1160 704 1450 710 1786 L1052 1786 C1056 1560 1060 1300 1056 1080 C1054 980 1046 900 1030 850 C1016 816 990 796 950 792 Z"
          fill="url(#hh-jacket)"
        />
        <path d="M1030 850 C1044 900 1054 990 1056 1080 C1060 1300 1056 1560 1052 1786 L1030 1786 C1032 1560 1036 1300 1032 1090 C1030 1000 1022 920 1006 860 Z" fill="#ec8770" opacity=".5" />
        <path d="M860 806 C888 776 950 770 1004 790 L1028 830 C980 812 920 810 878 830 Z" fill="#e9806a" />
        <path d="M884 812 C930 800 974 802 1012 816" stroke="#f6b19d" strokeWidth="5" fill="none" strokeLinecap="round" />
        <path d="M734 890 C724 970 720 1160 724 1460" stroke="#fbcfc2" strokeWidth="10" fill="none" strokeLinecap="round" opacity=".55" />

        {/* Shadow the near arm casts on the jacket. */}
        <path d="M790 962 C850 1082 922 1232 968 1350 L944 1396 C892 1270 824 1118 766 1006 Z" fill="#e47c64" opacity=".35" />
        {/* The near upper arm, down to the elbow. */}
        <path
          d="M790 962 C798 892 858 856 930 858 C1002 862 1044 912 1054 984 C1072 1084 1110 1200 1128 1300 C1138 1354 1108 1404 1060 1406 C1012 1408 984 1384 968 1350 C922 1232 850 1082 790 962 Z"
          fill="url(#hh-sleeve)"
        />
        <path d="M836 900 C890 868 960 870 1004 904" stroke="#fde3da" strokeWidth="10" fill="none" strokeLinecap="round" opacity=".85" />
        <path d="M1040 990 C1060 1090 1094 1200 1112 1290" stroke="#fbd2c5" strokeWidth="7" fill="none" strokeLinecap="round" opacity=".7" />
        <path d="M836 1030 C880 1120 920 1210 954 1300" stroke="#e7826b" strokeWidth="6" fill="none" strokeLinecap="round" opacity=".5" />
      </g>
    </Part>
  )
}

/** The man's forearm, from the elbow to the wrist; it turns about the elbow. */
export function ManArm() {
  return (
    <Part box={PART.manArm}>
      <path d="M1062 1288 C1160 1286 1270 1296 1390 1308 L1392 1412 C1270 1410 1160 1406 1062 1404 C1030 1404 1004 1378 1004 1346 C1004 1314 1030 1288 1062 1288 Z" fill="url(#hh-sleeve)" />
      <path d="M1080 1298 C1180 1298 1290 1304 1384 1314" stroke="#fde3da" strokeWidth="8" fill="none" strokeLinecap="round" opacity=".85" />
      <path d="M1180 1306 C1196 1334 1198 1372 1186 1404 M1290 1310 C1304 1336 1306 1372 1296 1406" stroke="#e7826b" strokeWidth="5" fill="none" strokeLinecap="round" opacity=".5" />
      {/* Ribbed cuff. */}
      <rect x="1384" y="1304" width="36" height="112" rx="10" fill="#ec8770" />
      {[1394, 1404, 1414].map((x) => (
        <path key={x} d={`M${x} 1312 L${x} 1408`} stroke="#f7b4a2" strokeWidth="3" />
      ))}
      <path d="M1418 1320 C1430 1320 1442 1322 1456 1326 L1456 1400 C1442 1402 1430 1404 1418 1404 Z" fill="url(#hh-hand)" />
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
  "M2330 250 C2440 250 2510 330 2512 430 C2514 520 2480 590 2420 628 C2396 690 2350 736 2280 742 L2200 742 C2158 740 2136 714 2138 676 C2142 600 2132 520 2142 440 C2154 336 2224 250 2330 250 Z"
const VISOR =
  "M2152 432 C2166 348 2218 306 2290 304 C2272 380 2264 470 2272 550 C2280 620 2300 684 2292 724 L2212 732 C2174 730 2152 706 2154 668 C2158 596 2146 506 2152 432 Z"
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
        <path d="M2290 304 C2272 380 2264 470 2272 550 C2280 620 2300 684 2292 724" stroke="#d7efeb" strokeWidth="6" fill="none" opacity=".85" />
        <path d="M2172 392 C2190 352 2222 328 2262 318" stroke="#fff" strokeWidth="9" fill="none" strokeLinecap="round" opacity=".35" />
        <ellipse cx="2206" cy="476" rx="80" ry="34" fill="url(#hh-bloom)" />
        <path d="M2170 482 L2246 472" stroke={EYE} strokeWidth="26" strokeLinecap="round" filter="url(#hh-soft)" opacity=".9" />
        <path d="M2170 482 L2246 472" stroke={EYE} strokeWidth="14" strokeLinecap="round" />
        <path d="M2240 286 C2290 262 2360 262 2420 292" stroke="#fff" strokeWidth="12" fill="none" strokeLinecap="round" opacity=".75" />
        <path d="M2318 262 C2340 340 2348 440 2340 540" stroke={SEAM} strokeWidth="4" fill="none" opacity=".4" />
        <circle cx="2412" cy="470" r="92" fill="url(#hh-plate)" />
        <circle cx="2412" cy="470" r="64" fill="url(#hh-joint)" />
        <circle cx="2412" cy="470" r="42" fill="none" stroke={EYE} strokeWidth="6" opacity=".85" />
        <circle cx="2412" cy="470" r="18" fill="#1d4541" />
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
