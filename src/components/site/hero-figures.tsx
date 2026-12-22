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
        <linearGradient id="hh-jacket" {...user} x1="1060" y1="820" x2="720" y2="1560">
          <stop offset="0" stopColor="#f5ab96" />
          <stop offset=".5" stopColor="#ef8f77" />
          <stop offset="1" stopColor="#e3775f" />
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

const JACKET =
  "M870 798 C820 804 772 822 744 854 C718 884 708 934 708 1004 C708 1124 718 1244 730 1344 C740 1424 738 1524 732 1624 L728 1786 L1100 1786 C1100 1500 1102 1220 1104 1050 C1106 966 1092 884 1052 838 C1030 812 990 796 940 792 Z"
const UPPER_ARM =
  "M812 934 C816 866 866 828 930 828 C994 830 1036 870 1048 934 C1064 1016 1098 1150 1122 1268 C1136 1338 1110 1402 1060 1406 C1014 1410 986 1388 970 1350 C930 1240 860 1082 812 934 Z"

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
        <path d="M1034 472 C1044 460 1062 458 1072 468 C1064 480 1046 482 1034 476 Z" fill="#fff7f3" />
        <circle cx="1061" cy="470" r="8" fill="#6e3126" />
        <circle cx="1063" cy="467" r="2.5" fill="#fff" />
        <path d="M1032 471 C1044 457 1062 455 1074 466" stroke="#a84a37" strokeWidth="5" fill="none" strokeLinecap="round" />
        <path d="M1074 594 C1080 596 1084 596 1088 594" stroke="#d9735c" strokeWidth="4" fill="none" strokeLinecap="round" />
        <path d="M1090 556 C1084 548 1080 538 1084 528" stroke="#e48a73" strokeWidth="4" fill="none" strokeLinecap="round" opacity=".8" />
        {/* Hair: a short quiff with a faded back. */}
        <path d={HAIR} fill="url(#hh-hair)" />
        <path d="M900 316 C944 292 1004 284 1056 294 M856 380 C900 346 960 330 1020 334 M830 452 C862 416 912 396 964 394" stroke="#f3a28b" strokeWidth="7" fill="none" strokeLinecap="round" opacity=".7" />
        <path d="M1086 300 C1066 290 1036 288 1004 296" stroke="#fbc6b6" strokeWidth="8" fill="none" strokeLinecap="round" opacity=".85" />

        {/* Jacket: shoulders sloping down from the neck, a back with its natural gentle curve, the front draped over the chest. */}
        <path d={JACKET} fill="url(#hh-jacket)" />
        {/* The tee down the open front, and a ribbed collar. */}
        <path d="M996 798 C1040 810 1078 850 1098 920 C1108 980 1106 1100 1104 1250 L1100 1786 L1064 1786 C1066 1500 1066 1200 1060 1000 C1056 920 1040 860 1004 820 Z" fill="url(#hh-tee)" />
        <path d="M1004 820 C1040 860 1056 920 1060 1000 C1066 1200 1066 1500 1064 1786" stroke="#e3775f" strokeWidth="6" fill="none" opacity=".7" />
        <path d="M862 806 C890 780 960 774 1012 792 L1036 826 C990 806 920 806 878 826 Z" fill="#e9806a" />
        <path d="M884 812 C930 800 974 802 1012 816" stroke="#f6b19d" strokeWidth="5" fill="none" strokeLinecap="round" />
        {/* A soft shadow where the arm meets the body. */}
        <path d="M812 934 C862 1082 928 1240 970 1350 L946 1396 C896 1276 834 1116 788 984 Z" fill="#e27a62" opacity=".25" />
        {/* The near upper arm, from a rounded shoulder down to the elbow. */}
        <path d={UPPER_ARM} fill="url(#hh-sleeve)" />
        <path d="M812 934 C860 1082 930 1240 970 1350 M1048 934 C1064 1016 1098 1150 1122 1268" stroke="#df735b" strokeWidth="5" fill="none" strokeLinecap="round" opacity=".55" />
        <path d="M858 856 C904 834 972 836 1016 876" stroke="#fde3da" strokeWidth="10" fill="none" strokeLinecap="round" opacity=".8" />
        <path d="M1012 1296 C1046 1306 1080 1306 1106 1294" stroke="#e57b63" strokeWidth="5" fill="none" strokeLinecap="round" opacity=".45" />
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
