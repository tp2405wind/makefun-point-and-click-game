export function seeded(seed) {
  let value = seed >>> 0;
  return () => {
    value = (Math.imul(1664525, value) + 1013904223) >>> 0;
    return value / 4294967296;
  };
}

export function paint(ctx, state, seed) {
  const random = seeded(seed);
  const dawn = state.flame === 2;
  const path = (shape, fill, stroke, width = 1) => {
    const outline = new Path2D(shape);
    if (fill) {
      ctx.fillStyle = fill;
      ctx.fill(outline);
    }
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = width;
      ctx.stroke(outline);
    }
  };
  const line = (x1, y1, x2, y2, stops) => {
    const gradient = ctx.createLinearGradient(x1, y1, x2, y2);
    for (const [offset, color] of stops) gradient.addColorStop(offset, color);
    return gradient;
  };
  const radial = (x, y, radius, stops) => {
    const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius);
    for (const [offset, color] of stops) gradient.addColorStop(offset, color);
    return gradient;
  };
  const oval = (x, y, rx, ry, fill) => {
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0, 0, 2 * Math.PI);
    ctx.fillStyle = fill;
    ctx.fill();
  };
  const wash = (fill, x = 0, y = 0, width = 1280, height = 720) => {
    ctx.fillStyle = fill;
    ctx.fillRect(x, y, width, height);
  };
  const halo = (x, y, radius, color, edge) =>
    wash(radial(x, y, radius, [[0, color], [.32, edge], [1, '#0000']]), x - radius, y - radius, radius * 2, radius * 2);

  // Cold upper air, mist at the horizon, and broad broken banks of cloud.
  wash(line(0, 0, 0, 414, [[0, '#091220'], [.47, dawn ? '#284052' : '#172c40'], [.85, dawn ? '#916658' : '#35505e'], [1, dawn ? '#d3a477' : '#4d646a']]));
  halo(1021, 339, 520, dawn ? '#fbd09bba' : '#8eaaa342', dawn ? '#f9946460' : '#789f9a18');
  for (let i = 0; i < 290; i++) {
    const x = random() * 1280;
    const y = random() * 310;
    const radius = .23 + random() ** 4 * 1.7;
    ctx.globalAlpha = random() * (dawn ? .42 : .85) * (1 - y / 345);
    oval(x, y, radius, radius, i % 3 ? '#e0dfcc' : '#9bc9d9');
    if (radius > 1.55) halo(x, y, 9, '#c6dcfcb3', '#91acba30');
  }
  ctx.globalAlpha = 1;
  halo(1012, 108, 200, '#cedec558', '#abc7cb14');
  oval(1012, 108, 34, 34, radial(1003, 94, 57, [[0, '#fff3d6'], [.68, '#ccd4ba'], [1, '#7c9295']]));
  ctx.save();
  ctx.beginPath();
  ctx.arc(1012, 108, 33.8, 0, Math.PI * 2);
  ctx.clip();
  for (let i = 0; i < 45; i++) {
    const x = 976 + random() * 74;
    const y = 72 + random() * 72;
    const r = 1 + random() * 9;
    oval(x, y, r, r * .72, radial(x, y, r, [[0, '#637c7b45'], [1, '#637c7b00']]));
  }
  ctx.restore();
  for (let i = 0; i < 155; i++) {
    const x = random() * 1500 - 110;
    const y = 132 + random() * 267 + Math.sin(x / 150) * 23;
    const width = 28 + random() ** 2 * 235;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(1, .055 + random() * .055);
    oval(0, 0, width, width, radial(0, 0, width, [[0, i % 3 ? '#091c3032' : '#d5b49b19'], [1, '#23354800']]));
    ctx.restore();
  }
  path('M0 403 Q57 391 88 392 L131 377 L158 384 L184 370 L212 383 L255 390 L296 404 L296 416 H0Z', '#253f4d');
  path('M916 406 L953 400 L998 384 L1024 383 L1048 369 L1087 382 L1100 381 L1135 395 L1179 397 L1222 389 L1280 398 V421 H916Z', '#294653');
  wash(line(0, 394, 0, 645, [[0, '#a9bbad08'], [.12, dawn ? '#aa8a69' : '#47696f'], [.44, dawn ? '#5b615b' : '#244452'], [1, '#102432']]), 0, 394, 1280, 326);

  // Foreshortened strokes build the water and the fractured amber reflection.
  for (let i = 0; i < 1450; i++) {
    const depth = random() ** 1.9;
    const y = 400 + depth * 236;
    const x = random() * 1330 - 25;
    const length = 2 + random() ** 1.8 * (18 + depth * 97);
    const gold = dawn && Math.abs(x - 940 + Math.sin(y / 13) * 60) < 130 + depth * 210;
    ctx.globalAlpha = .08 + random() * .29;
    path(`M${x} ${y} q${length * .37} ${-1 - depth * 3} ${length} ${depth * 2}`, null,
      gold ? '#ffd18d' : i % 3 ? '#9bc3bd' : '#081e2a', .6 + depth * 1.7);
  }
  ctx.globalAlpha = 1;
  path('M0 529 Q98 506 173 529 T322 522 M960 497 Q1060 479 1152 495 T1280 482 M930 530 Q1030 521 1088 530 T1280 526', null, '#a7c9bf42', 2);

  const island = 'M95 615 L167 570 218 563 267 536 314 534 348 505 405 491 449 471 513 477 561 456 625 465 688 448 769 458 820 476 894 478 942 496 985 528 1032 533 1094 569 1169 586 1221 641 1168 720 H55Z';
  path(island, line(0, 452, 0, 640, [[0, '#51574d'], [.22, '#2e3d3f'], [.57, '#1c2c34'], [1, '#111b23']]), '#121f29', 2);
  ctx.save();
  ctx.clip(new Path2D(island));
  for (let i = 0; i < 440; i++) {
    const x = 110 + random() * 1100;
    const y = 448 + random() * 180;
    const w = 9 + random() ** 2 * 95;
    const h = 3 + random() * 17;
    path(`M${x} ${y} l${w * .28} ${-h} ${w * .42} ${h * .18} ${w * .3} ${h * .72} ${-w * .65} ${h * .66}Z`,
      i % 2 ? '#a8a08118' : '#07151d49', i % 7 === 0 ? '#b9a78240' : null);
  }
  halo(735, 479, 230, '#fed1925e', '#ffc77a16');
  ctx.restore();
  path('M1024 485 L1036 454 1060 439 1094 443 1112 462 1151 481 1126 500 1053 502Z',
    line(1050, 439, 1100, 499, [[0, '#627374'], [.27, '#374f58'], [1, '#142631']]), '#9bb1a54c');
  path('M1030 482 L1060 469 1091 470 1104 460 M1042 491 L1078 479 1135 484 M1063 446 L1093 445 1104 457', null, '#97ada369', 1.4);

  // Tower's curved masonry, modelled with warm grazing light and cold shadow.
  const tower = 'M649 197 Q700 208 751 197 L794 477 Q707 501 604 477Z';
  path(tower, line(602, 0, 794, 0, [[0, '#26333a'], [.25, '#586464'], [.49, '#8b8877'], [.64, '#6e7166'], [.84, '#38484c'], [1, '#202f39']]), '#9a9e824f', 2);
  ctx.save();
  ctx.clip(new Path2D(tower));
  for (let row = 0; row < 22; row++) {
    const y = 199 + row * 13;
    for (let col = 0; col < 9; col++) {
      const x = 582 + col * 27 + row % 2 * 12;
      const top = y + 8 - (x - 700) ** 2 / 1550;
      const width = 26 + random() * 3;
      const color = ['#c8b59229', '#10273732', '#050d151c', '#b5bb9b22'][Math.floor(random() * 4)];
      path(`M${x} ${top} l${width * .45} 1 ${width * .55} -1 -.7 10 ${-width + 1} 1Z`, color, '#14252d30');
      path(`M${x + 3} ${top + 2} l${width * (.28 + random() * .55)} 0`, null, '#f1dbad24');
    }
  }
  for (let i = 0; i < 280; i++) {
    const x = 603 + random() * 195;
    const y = 203 + random() * 278;
    oval(x, y, random() * 4, random() * 1.5, i % 2 ? '#ddd4ad2b' : '#12242c40');
  }
  halo(669, 449, 120, '#ffc7817b', '#e0934927');
  if (dawn) halo(702, 189, 275, '#ffe2a2b5', '#f1b67741');
  ctx.restore();
  path('M687 313 V280 Q701 258 714 280 V314Z', '#142531', '#b0a18a', 2);
  path('M692 309 V282 Q701 267 709 281 V309Z', line(693, 279, 708, 311, [[0, '#53696b'], [1, '#172b36']]));
  path('M700 275 V309 M691 293 H711', null, '#1a2d35', 2);
  path('M670 478 V429 Q672 398 697 394 Q726 396 733 428 V479Z', '#121c23', '#a58a6d', 5);
  path('M677 476 V431 Q678 407 698 403 Q719 406 727 430 V478Z',
    line(676, 0, 730, 0, [[0, '#74513e'], [.3, '#4f3a31'], [.61, '#624837'], [1, '#2a2829']]), '#1d242a', 2);
  path('M687 412 L687 475 M699 406 L700 478 M712 413 L714 476 M678 429 Q698 417 726 429 M678 462 Q702 454 727 462', null, '#201e22', 2);
  oval(714, 447, 4, 4, '#d4ad6e');
  path('M656 481 L734 478 745 484 735 490 654 491 644 487Z', '#6c685a', '#a09a83');

  // Glazed lamp room, its gallery and the brass wick control.
  if (dawn) {
    ctx.save();
    ctx.filter = 'blur(12px)';
    const beam = line(705, 159, 1250, 238, [[0, '#fff5bade'], [.25, '#ffd38966'], [1, '#f4b56d00']]);
    path('M700 145 L1280 39 V353 L703 172Z', beam);
    path('M705 150 L0 218 V337 L707 168Z', line(700, 155, 8, 277, [[0, '#ffdd9d82'], [1, '#ffce8900']]));
    ctx.restore();
  }
  path('M640 132 L761 132 747 193 Q700 206 653 193Z',
    line(648, 132, 754, 192, [[0, '#41606a'], [.49, '#172832'], [1, '#28353a']]), '#c4aa7d', 2);
  path('M654 139 L677 139 670 187 659 190Z M681 139 H711 V193 L674 190Z M718 139 H751 L741 190 718 194Z',
    dawn ? '#ffc477' : '#142a36', '#77908a80');
  path('M658 142 L693 142 660 177Z M716 142 L738 142 717 175Z', '#aaccd326');
  if (state.oiled) path('M682 182 Q696 178 710 182 Q697 187 681 185Z', '#ebc888aa', '#fce2af88');
  if (state.flame) {
    const r = dawn ? 380 : 52;
    halo(698, 164, r, dawn ? '#fff3cadd' : '#ffd48cbb', dawn ? '#ffbf6775' : '#ffc47835');
    path(dawn ? 'M686 177 Q679 159 700 139 Q694 154 710 165 Q716 177 704 182Z' : 'M693 177 Q691 169 699 160 Q699 168 705 173 Q707 180 697 181Z',
      line(698, 141, 698, 183, [[0, '#ffc560'], [1, '#fff5cd']]));
  }
  path('M630 135 Q655 114 693 100 L697 89 701 87 705 101 Q739 109 770 135 Q704 148 630 135Z',
    line(633, 116, 769, 139, [[0, '#273c43'], [.43, '#6f7972'], [.65, '#4a5960'], [1, '#22323c']]), '#b9ab8a', 1.4);
  path('M697 103 Q678 115 669 139 M705 103 Q725 116 733 139 M632 134 Q698 141 765 134 M700 89 V78', null, '#aaad9780', 1.5);
  path('M633 188 Q698 205 772 187 L766 205 Q696 222 636 204Z', '#26343a', '#a28d69', 2);
  path('M746 199 L785 190 806 196 797 203 748 208Z', line(746, 192, 794, 208, [[0, '#8d8871'], [1, '#34454b']]), '#a39272');
  path('M795 202 L763 225 753 225 778 204 M771 199 L787 195 804 195', null, '#8f846d', 2);
  path('M632 173 Q697 194 771 173 M640 177 V195 M661 182 V201 M686 186 V205 M712 185 V205 M736 182 V201 M762 176 V194', null, '#b1a788', 1.7);
  oval(745, 161, 11, 11, radial(742, 156, 17, [[0, '#edc37b'], [.5, '#a26b3b'], [1, '#402e28']]));
  path('M741 157 L752 165 L758 159', null, '#f5c986', 3);
  oval(758, 158, 3, 4, '#ffe0a2');

  // Oak table, logbook, chest, and the gull perched out over the surf.
  path('M445 455 L450 493 H456 L461 453 M493 452 L498 485 H505 L505 451', '#3a3029', '#a18460');
  path('M434 451 L449 438 493 435 513 449 505 458 438 459Z', line(0, 435, 0, 460, [[0, '#b6986d'], [.6, '#68503b'], [1, '#372d2c']]), '#b7986d');
  const open = state.book;
  path(open ? 'M446 435 L449 419 Q461 416 474 425 Q483 415 496 419 L504 437 Q486 435 475 443 Q463 435 446 435Z' : 'M449 426 L481 420 500 433 469 443 449 435Z',
    line(450, 417, 498, 442, [[0, '#f5dfaa'], [.5, open ? '#d5b483' : '#84674b'], [1, '#ad8350']]), '#edce98');
  path(open ? 'M474 425 L475 442 M452 424 L467 428 M452 428 L468 432 M480 428 L493 423 M481 432 L495 427' : 'M469 439 L497 431 M458 428 L481 424', null, '#5f493b', 1.3);
  path(state.chest ? 'M800 446 L795 428 802 416 847 412 865 424 863 440 818 452Z' : 'M799 444 Q799 431 812 429 L850 426 Q863 428 869 440 L856 451 808 453Z',
    line(801, 418, 867, 453, [[0, '#8b6040'], [.45, '#b18b58'], [1, '#523927']]), '#c8a678', 1.3);
  if (state.chest) path('M801 426 L807 421 848 418 858 426 856 434 809 440Z', '#282927', '#ad865b');
  path('M800 446 L813 449 859 442 869 440 864 470 817 479 802 469Z', line(797, 448, 869, 474, [[0, '#846044'], [.52, '#755139'], [1, '#4a3430']]), '#a98257');
  path('M809 450 L812 471 M854 444 L851 471 M801 455 L817 459 867 451 M802 462 L817 467 866 459', null, '#3e3030', 1.8);
  path('M829 448 L839 446 838 458 830 460Z', '#d2a664', '#ffcf87');
  oval(834, 453, 1.4, 2, '#292927');
  path('M1057 436 L1055 445 1051 446 M1063 436 L1062 445 1059 447', null, '#d8a670', 2);
  path('M1029 440 Q1040 425 1054 421 Q1062 419 1067 414 Q1068 401 1077 403 Q1084 403 1084 412 L1082 423 Q1077 435 1061 437Z',
    line(1041, 407, 1075, 441, [[0, '#fff0cb'], [.51, '#c6cec2'], [1, '#637983']]), '#132c39');
  path('M1030 440 Q1040 418 1066 421 Q1061 434 1044 437Z', '#6a7e88', '#a6b8b8');
  path('M1083 410 L1094 413 1082 416Z', '#e3ac61');
  oval(1080, 408, 1.3, 1.3, '#122530');

  if (state.atCrank) {
    ctx.save();
    ctx.translate(775, 201);
    ctx.scale(-1, 1);
    drawMara(0, 0, .49);
    ctx.restore();
  } else {
    drawMara(state.chest ? 760 : 582, 506, 1);
  }

  function drawMara(x, y, scale) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    oval(0, 0, 43, 9, radial(0, 0, 43, [[0, '#050e16dd'], [1, '#050c1300']]));
    halo(34, -43, 110, '#f9bf7977', '#f2ae502c');
    path('M-17 -32 L-5 -34 -7 -8 -12 -1 -26 -1 -26 -5 -18 -10Z M5 -35 L16 -36 19 -9 26 -3 25 1 9 1 7 -9Z', '#19202a', '#5e5f53');
    path('M-18 -85 Q-25 -75 -26 -53 L-35 -20 Q-18 -14 -5 -22 L1 -32 5 -19 Q18 -13 29 -24 L20 -60 20 -78 10 -88Z',
      line(-33, -68, 26, -46, [[0, '#182a35'], [.46, '#365054'], [.77, '#423f37'], [1, '#8d6946']]), '#172832', 1.7);
    path('M-16 -75 Q-19 -53 -26 -24 M3 -70 L1 -35 M12 -65 Q13 -45 21 -25 M-24 -25 Q-12 -23 -6 -28', null, '#9f9b755e', 1.3);
    path('M-19 -73 Q-12 -69 -9 -69 L-9 -61 Q-15 -60 -20 -64 M-23 -48 Q-17 -48 -11 -45 M-23 -41 L-13 -40 M10 -29 L18 -30', null, '#c7a07560', .9);
    path('M14 -83 Q25 -80 25 -61 L36 -64 38 -57 Q22 -44 15 -54 L7 -71Z', '#3e4b49', '#b79362');
    path('M9 -92 Q14 -86 9 -80 Q-2 -72 -15 -82 L-24 -76 -37 -80 -47 -76 -39 -86 -25 -85 -13 -91Z',
      line(-46, -89, 14, -81, [[0, '#984c43'], [.6, '#97523f'], [1, '#d38258']]), '#d28b69');
    path('M-12 -92 Q-18 -104 -11 -113 Q-3 -121 8 -114 Q13 -109 13 -103 L17 -98 12 -96 Q13 -89 7 -88 L-4 -90Z', '#bd9270', '#54433c');
    path('M-15 -94 Q-21 -105 -14 -116 Q-5 -126 8 -119 Q14 -116 15 -110 Q3 -109 -2 -104 Q-5 -101 -4 -95 L-10 -88Z', '#2e2b31', '#826552');
    path('M-17 -109 Q-14 -123 -2 -125 Q8 -125 14 -117 L19 -113 Q2 -109 -18 -107Z', '#303b41', '#8a816b');
    path('M34 -58 q5 -10 9 0 M33 -56 L44 -56 47 -31 29 -31Z', null, '#c39862', 2);
    path('M34 -52 H43 L45 -36 H32Z', radial(38, -46, 11, [[0, '#fff3ac'], [.45, '#ffca71'], [1, '#956442']]));
    path('M30 -36 H46 L46 -31 H29Z M33 -56 H43 L46 -52 H31Z', '#624931', '#f0bc72');
    halo(38, -44, 36, '#ffe79082', '#ffc1682b');
    ctx.restore();
  }

  if (dawn) halo(701, 169, 550, '#ffe6ae4d', '#ffc97f24');
  wash(radial(669, 297, 760, [[0, '#060d1600'], [.55, '#060d1600'], [.81, '#06101940'], [1, '#030910a8']]));
}
