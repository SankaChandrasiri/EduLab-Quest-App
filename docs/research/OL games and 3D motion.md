# OL games and 3D motion

Research for EduLab Quest, 22 December 2026. Questions: which learning games suit Sri Lankan GCE O/L Maths and Science students, how to make the 3D motion smoother, and which avatars to add.

## Short answer

1. **Build geometry next.** Students lose the most marks on geometry reasoning, loci, gradient and quadratic graphs in Maths, and on circuits, electrochemical cells, energy diagrams and inheritance in Science. The app has no locus, compass-construction or geometry-proof game yet.
2. **Two game types have the best evidence:** shapes that students drag to see what stays the same (g ≈ 0.96) and virtual experiments (g ≈ 0.94 in physics).
3. **Smooth 3D is for enjoyment and clarity, not marks.** Realism made no measurable difference to learning, and unrelated decoration lowers it. Motion should show the idea, then stay quiet while the student thinks.
4. **Avatars build ownership, not proven learning.** Facial expression is the feature most linked to motivation.

No controlled trial of a digital game with Sri Lankan O/L students was found. The effect sizes below come from other countries, and many of the studies were short and small.

## Where O/L students lose marks

In 2025, 70.11% of first-time school candidates passed Mathematics and 72.03% passed Science, before re-scrutiny ([1teachmore, reporting Department data](https://1teachmore.lk/gce-o-l-examination-2025-performance-report/)). Areas differ widely: in Vavuniya North, 48.84% passed Maths in the 2024 exam ([Zonal Education Office](https://vnzone.lk/a/First_Copy%2028082025_2.pdf)).

The latest question-by-question reports that could be read are old, so treat them as a guide.

| Subject | Weakest items (approximate success) | Source |
|---|---|---|
| Maths, 2011 | Algebra word problems 7%, gradient 12%, loci 14%, congruence 17%, circle measures 18%, quadratic graphs 27%, circle theorems 37% | [Department of Examinations](https://www.doenets.lk/documents/evaluation-reports/ol/2011/english/Mathematics.pdf) |
| Science, 2015 | Sex-linked inheritance 17%, energy-level diagrams 31%, series and parallel voltage 31%, simple machines 36%, electrochemical cell 37% | [Department of Examinations](https://www.doenets.lk/documents/evaluation-reports/ol/2015/english/evol15E_Science.pdf) |

A later study of 300 Grade 11 students in the Northern Province supports the geometry finding: half answered a straight-line angle question correctly but gave no reason, and over 75% got the circle-theorem question wrong ([Juman et al. 2022](https://files.eric.ed.gov/fulltext/EJ1328699.pdf)). A good geometry game should therefore mark the reason as well as the answer.

## Which games fit

| Evidence | Effect | Source |
|---|---|---|
| Dynamic geometry (GeoGebra), 29 studies | g = 0.96 | [Meta-analysis 2021](https://pmc.ncbi.nlm.nih.gov/articles/PMC8113830/) |
| Virtual simulations in secondary physics, 15 studies | g = 0.94 | [Antonio & Castro 2023](https://e-iji.net/ats/index.php/pub/article/view/155) |
| Digital STEM games, 86 studies | g = 0.62; science 0.67, maths 0.18 | [Gui et al. 2023](https://link.springer.com/doi/10.1186/s40594-023-00424-9) |
| Adding learning features to a game, against adding game-experience features | 0.43 against 0.18 | [Gui et al. 2023](https://link.springer.com/doi/10.1186/s40594-023-00424-9) |

Suggested order. This ranking is a judgement that combines the weak topics with the evidence; no study tested these exact games.

1. **Drag and discover:** move points on a circle or triangle, see what stays equal, then choose the theorem. Circle theorems, midpoint theorem, similarity, loci.
2. **Proof builder:** put statement and reason cards in order. The app's ordering engine can carry this.
3. **Predict, run, explain labs:** circuits, cells, energy diagrams, moments. The app already has 3D prediction labs to extend.
4. **Graph control:** change the gradient, intercept or a, b, c to steer. This would upgrade the present line game.
5. **Planning games:** water tanks, shop, electricity use. Word problems, percentages, volume, kWh.
6. **Timed races:** only for fluency (units, valency, log laws), with the timer optional.

**Local fit.** Only 21.3% of households own a computer, and 5.2% on estates ([Daily Mirror, Census Department data](https://www.dailymirror.lk/breaking-news/Only-one-in-five-Sri-Lankan-households-owns-a-computer-Census-Dept/108-350768)), so phone-first and offline are the right defaults. Familiar settings such as irrigation tanks, the hill railway, cricket, markets and harbours suit the weak topics. These themes are design suggestions, not findings, and should be reviewed by Sinhala, Tamil and Muslim teachers and students.

## Motion that helps

- Animation beats still pictures by a small amount (g = 0.23, 61 studies) ([Berney & Bétrancourt 2016](https://archive-ouverte.unige.ch/unige:92234)). Pointing at the important part also helps.
- Interesting but unrelated details reduce learning (g = −0.33) ([ACU summary](https://inspire.acu.edu.au/articles/seductive-details)).
- Springs that keep their speed when interrupted look smoother than fixed-length moves. A simple spring calculation breaks down at low frame rates, so an exact formula is needed. This was checked by calculation.
- For weak phones: about 100 draw calls, painted shadows, a resolution that adapts while playing, and one shared pool of confetti.
- Motion must stop when the phone asks for reduced motion ([W3C](https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions.html)).

## Avatars for ages 14 to 17

- Choosing an avatar raised identification, a sense of control and play time in a study of 1,526 adults ([CHI 2022](https://arxiv.org/pdf/2202.05315)). Learning effects were not shown, and the players were not teenagers.
- On-screen characters with facial expressions raised motivation (g = 0.33); those without showed no significant effect ([Gladstone et al.](https://link.springer.com/article/10.1007/s10648-025-10050-2)).
- **Animals:** the blue magpie, leopard, sea turtle and langur suit the cast. The elephant and peacock are current party symbols ([Election Commission, August 2026](https://elections.gov.lk/web/wp-content/uploads/2026/08/Party_List_2026_08_19_E.pdf)). Lions and tigers carry ethnic meaning ([Jurist, opinion](https://www.jurist.org/commentary/2021/04/pasha-kandiah-sri-lanka-animal-emblems/)). All four are left out.
- **Wrong answers:** the character should look curious, never sad or disappointed. This is reasoned design; no experiment was found.
- Keep every person, skin tone, headscarf and aid free, with no random boxes.

## What version 1.8.0 already uses

| Finding | Change |
|---|---|
| Springs, arcs, squash and stretch | New motion system for characters and scenes |
| Faces matter most | Moving brows, three mouths, blinking and glances |
| Curious reaction to mistakes | New thinking pose with a nod, no sad face |
| Suitable animals | Blue magpie, leopard, sea turtle, langur; also palm squirrel and space rover |
| Aids in their own slot | Hearing aids, white cane, running blade, wheelchair |
| Weak phones | Merged parts, one confetti pool, quality that adapts |
| Reduced motion | Body stays still, only the face changes |

Not built yet: the geometry games in items 1 and 2 above.

## Limits

- The Department's 2025 results file and the current Google Play and Apple rule pages could not be opened. Check the store rules before release.
- Most papers were read as summaries, so check a number against its source before quoting it in formal work.
- The squirrel is listed as an election symbol not given to any party in January 2026 ([Gazette 2471/24](https://elections.gov.lk/web/wp-content/uploads/2026/01/2471-24_E.pdf)). Symbols can be reassigned.
- Nothing was tested on a physical phone or with students. Show the characters and their Sinhala and Tamil names to 15 to 20 O/L students before launch.
