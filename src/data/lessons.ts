import type { Lesson, TopicId } from '../types';

const r = String.raw;

/** Lesson content, loaded lazily only on the lesson page. */
export const LESSONS: Record<TopicId, Lesson> = {
  algebra: {
    intro: r`Imtihonning eng ko'p uchraydigan bo'limi. Qavslarni ochish, ko'paytuvchilarga ajratish, to'liq kvadrat ajratish va ko'phadning ildizlari bo'yicha savollar deyarli har yili tushadi.`,
    sections: [
      {
        title: 'Qavslarni ochish (Expanding)',
        body: r`Har bir hadni har biriga ko'paytiring, keyin o'xshash hadlarni jamlang.
$$(x+2)(x-5) = x^2 - 5x + 2x - 10 = x^2 - 3x - 10$$
Oldida son bo'lsa, avval qavsni oching, keyin songa ko'paytiring: $3(x+2)(x-5) = 3x^2 - 9x - 30$.`,
      },
      {
        title: "Ko'paytuvchilarga ajratish (Factorising)",
        body: r`- **Umumiy ko'paytuvchi:** $x^3 - 9x = x(x^2-9)$
- **Kvadratlar ayirmasi:** $a^2 - b^2 = (a-b)(a+b)$
- **Kvadrat uchhad:** $x^2 + bx + c$ uchun ko'paytmasi $c$, yig'indisi $b$ bo'lgan ikki son toping: $x^2-2x-3 = (x-3)(x+1)$
- **To'liq kvadrat:** $x^2 - 10x + 25 = (x-5)^2$`,
      },
      {
        title: "To'liq kvadrat ajratish (Completing the square)",
        body: r`$$x^2 + bx + c = \left(x + \tfrac{b}{2}\right)^2 - \left(\tfrac{b}{2}\right)^2 + c$$
Misol: $x^2 + 8x + 3 = (x+4)^2 - 16 + 3 = (x+4)^2 - 13$. Demak $a=4$, $b=-13$.`,
      },
      {
        title: "Ko'phad ildizlari va Factor theorem",
        body: r`Agar $x = k$ ko'phadning ildizi bo'lsa, $(x - k)$ uning ko'paytuvchisi bo'ladi. Ildiz $-3$ bo'lsa, ko'paytuvchi $(x+3)$ bo'ladi, **ishorasi teskari**.
Qoldiq teoremasi: $p(x)$ ni $(x-a)$ ga bo'lgandagi qoldiq $p(a)$ ga teng.`,
      },
    ],
    formulas: [
      r`(a+b)^2 = a^2 + 2ab + b^2`,
      r`(a-b)^2 = a^2 - 2ab + b^2`,
      r`a^2 - b^2 = (a-b)(a+b)`,
      r`a^3 - b^3 = (a-b)(a^2+ab+b^2)`,
      r`x^2+bx+c = (x+\tfrac b2)^2 - \tfrac{b^2}{4} + c`,
    ],
    example: {
      q: r`$\dfrac{x^3-9x}{x^2-2x-3}$ ni soddalashtiring ($x>3$).`,
      steps: r`- Surat: $x^3 - 9x = x(x-3)(x+3)$
- Maxraj: $x^2-2x-3 = (x-3)(x+1)$
- $(x-3)$ qisqaradi: $\dfrac{x(x+3)}{x+1}$`,
    },
    mistakes: [
      r`$(x-3)^2$ ni $x^2 - 9$ deb yozish. To'g'risi: $x^2 - 6x + 9$.`,
      r`Qavs oldidagi minusni ikkinchi hadga o'tkazishni unutish: $-(x-1)^2 = -x^2 + 2x - 1$.`,
      r`Ildiz $-3$ bo'lsa, ko'paytuvchini $(x-3)$ deb yozish.`,
    ],
    examTip: r`Test savolida javob variantlarini tekshirish tez bo'ladi: $x=1$ yoki $x=2$ ni qo'yib, ifoda va variant qiymatini solishtiring.`,
  },
  rational: {
    intro: r`Algebraik kasrlarni qo'shish, ayirish, soddalashtirish va kasrli tenglamalarni yechish. Eng katta tuzoq: maxrajni nolga aylantiradigan "chet" yechimlar.`,
    sections: [
      {
        title: "Kasrlarni qo'shish/ayirish",
        body: r`Umumiy maxrajga keltiring (EKUK). Sonli kasrlarda bo'lgani kabi:
$$\frac{x-1}{5} + \frac{6x+14}{45} - \frac{4+3x}{9} = \frac{9(x-1) + (6x+14) - 5(4+3x)}{45}$$
Surat: $9x - 9 + 6x + 14 - 20 - 15x = -15$, natija $-\tfrac{1}{3}$.`,
      },
      {
        title: 'Algebraik kasrlar',
        body: r`$$\frac{x}{x-4} - \frac{2}{x+6} = \frac{x(x+6) - 2(x-4)}{(x-4)(x+6)} = \frac{x^2+4x+8}{x^2+2x-24}$$
Minusdan keyin qavs qo'yishni unutmang!`,
      },
      {
        title: 'Kasrli tenglamalar',
        body: r`- Maxrajlarni ko'paytuvchilarga ajrating ($x^2-9 = (x-3)(x+3)$).
- **Ruxsat etilgan qiymatlarni** yozing: $x \ne 3,\ x \ne -3$.
- Ikkala tomonni umumiy maxrajga ko'paytiring.
- Topilgan javob ruxsat etilmagan bo'lsa, uni tashlang. Hamma javob tashlansa: **No solution**.`,
      },
    ],
    formulas: [
      r`\frac{a}{b} + \frac{c}{d} = \frac{ad + bc}{bd}`,
      r`\frac{a}{b} \cdot \frac{c}{d} = \frac{ac}{bd}`,
      r`\frac{a}{b} \div \frac{c}{d} = \frac{a}{b}\cdot\frac{d}{c}`,
    ],
    example: {
      q: r`Yeching: $\dfrac{6}{x^2-9} = \dfrac{2}{x-3} - \dfrac{1}{x+3}$`,
      steps: r`- Umumiy maxraj $(x-3)(x+3)$; $x \ne \pm 3$
- $6 = 2(x+3) - (x-3) = x + 9$, bundan $x = -3$
- Lekin $x = -3$ taqiqlangan, shuning uchun **yechim yo'q**.`,
    },
    mistakes: [
      r`Taqiqlangan qiymatni tekshirmaslik.`,
      r`Minus oldidagi kasr suratini qavsga olmaslik: $-\frac{4+3x}{9}$ ichidagi ikkala had ham ishorasini o'zgartiradi.`,
      r`Yig'indidagi hadni qisqartirish: $\frac{x+3}{x}$ da $x$ ni qisqartirib bo'lmaydi.`,
    ],
    examTip: r`Variantlardagi "No solution" javobi ko'pincha to'g'ri bo'ladi. Topgan yechimingizni maxrajga qo'yib tekshiring.`,
  },
  equations: {
    intro: r`Kvadrat tenglamalarni ko'paytuvchilarga ajratish, diskriminant va irratsional tenglamalar. Qo'shimcha shartlarga ($t<0$, $x>0$) e'tibor bering.`,
    sections: [
      {
        title: 'Kvadrat tenglama',
        body: r`$ax^2+bx+c=0$ uchun:
$$x = \frac{-b \pm \sqrt{D}}{2a}, \quad D = b^2 - 4ac$$
- $D>0$: ikki ildiz; $D=0$: bitta ildiz; $D<0$: haqiqiy ildiz yo'q.
- Kalkulyator yo'q, shuning uchun avval ko'paytuvchilarga ajratib ko'ring: $t^2-2t-35 = (t-7)(t+5)$.`,
      },
      {
        title: 'Viet teoremasi',
        body: r`$x_1 + x_2 = -\dfrac{b}{a}$, $\quad x_1 x_2 = \dfrac{c}{a}$. Ildizlarni topmasdan yig'indi va ko'paytmani topish uchun qulay.`,
      },
      {
        title: "Kvadratga oshirilgan ifoda: $(ax+3)^2 = 36$",
        body: r`Ikki holat bor: $ax + 3 = 6$ **yoki** $ax+3 = -6$. Manfiy holatni unutmang!`,
      },
      {
        title: 'Irratsional tenglama',
        body: r`$x = \sqrt{4x-3}$: ikkala tomonni kvadratga oshiring, $x^2 = 4x - 3$, bundan $x = 1$ yoki $x = 3$.
**Albatta tekshiring:** ildiz manfiy bo'lmaydi, shuning uchun $x \ge 0$ bo'lishi kerak. Har bir javobni asl tenglamaga qo'yib ko'ring.`,
      },
    ],
    formulas: [r`D = b^2-4ac`, r`x_{1,2} = \frac{-b\pm\sqrt D}{2a}`, r`x_1+x_2=-\frac ba,\ x_1x_2=\frac ca`],
    example: {
      q: r`$t<0$ va $t^2-2t-35=0$ bo'lsa, $t$ ni toping.`,
      steps: r`- $(t-7)(t+5)=0$, bundan $t = 7$ yoki $t = -5$
- Shart $t<0$, demak $t = -5$`,
    },
    mistakes: [
      r`Shartni ($t<0$) e'tiborsiz qoldirib, ikkala ildizni ham yozish.`,
      r`$x^2 = 25$ dan faqat $x=5$ ni olish, $-5$ ni unutish.`,
      r`Irratsional tenglamada chet ildizni tekshirmaslik.`,
    ],
    examTip: r`Javob variantlarini tenglamaga qo'yib tekshirish ko'pincha yechishdan tezroq bo'ladi.`,
  },
  radicals: {
    intro: r`Kalkulyator ishlatib bo'lmaydi, shuning uchun ildizlarni soddalashtirish, maxrajni irratsionallikdan qutqarish va daraja qoidalarini yaxshi bilish kerak.`,
    sections: [
      {
        title: 'Ildizni soddalashtirish',
        body: r`Ildiz ostidan eng katta to'liq kvadratni chiqaring: $\sqrt{45} = \sqrt{9\cdot5} = 3\sqrt5$, $\sqrt{20} = 2\sqrt5$.
$$\frac{2\sqrt{45}+3\sqrt{20}}{6\sqrt5} = \frac{6\sqrt5 + 6\sqrt5}{6\sqrt5} = 2$$`,
      },
      {
        title: 'Maxrajni irratsionallikdan qutqarish',
        body: r`Qo'shma ifodaga ko'paytiring: $\dfrac{1}{\sqrt5+2} = \dfrac{\sqrt5-2}{(\sqrt5+2)(\sqrt5-2)} = \dfrac{\sqrt5-2}{5-4} = \sqrt5 - 2$.
Keyin $x^2 + 4x - 1$ kabi ifodalarni hisoblash oson: $x + 2 = \sqrt5$, ikkala tomonni kvadratga oshirsak $x^2+4x+4 = 5$.`,
      },
      {
        title: 'Daraja qoidalari',
        body: r`- $a^m \cdot a^n = a^{m+n}$, $\quad a^m / a^n = a^{m-n}$, $\quad (a^m)^n = a^{mn}$
- $a^{-n} = \dfrac{1}{a^n}$, $\quad a^{m/n} = \sqrt[n]{a^m}$
- Katta sonlarning ildizini topish uchun sonni tub ko'paytuvchilarga ajrating: $59049 = 3^{10}$, demak $\sqrt[10]{59049} = 3$.`,
      },
    ],
    formulas: [r`\sqrt{ab}=\sqrt a\sqrt b`, r`(\sqrt a+\sqrt b)(\sqrt a-\sqrt b) = a-b`, r`a^{m/n}=\sqrt[n]{a^m}`, r`a^0 = 1`],
    example: {
      q: r`$x = \dfrac{1}{\sqrt5+2}$ bo'lsa, $x^2+4x-1$ ni toping.`,
      steps: r`- $x = \sqrt5 - 2$, demak $x+2 = \sqrt5$
- $(x+2)^2 = 5$, ya'ni $x^2 + 4x + 4 = 5$
- $x^2 + 4x - 1 = 0$`,
    },
    mistakes: [r`$\sqrt{a+b} = \sqrt a + \sqrt b$ deb yozish. Bu noto'g'ri!`, r`$2^{-3}$ ni $-8$ deb hisoblash. To'g'risi: $\frac18$.`],
    examTip: r`Ildizli ifodani to'g'ridan-to'g'ri qo'yishdan oldin "$x$ + son = ildiz" ko'rinishiga keltirib, kvadratga oshiring. Ancha tez bo'ladi.`,
  },
  absineq: {
    intro: r`Modulli tenglamalar, chiziqli va kvadrat tengsizliklar, tengsizliklar sistemasini qanoatlantiradigan nuqtalar.`,
    sections: [
      {
        title: 'Modul',
        body: r`$|a| \ge 0$ har doim. $|A| = k$ ($k>0$) bo'lsa: $A = k$ yoki $A = -k$.
- $|\tfrac12 x + 4| = 2$: $\tfrac12x+4 = 2$ yoki $\tfrac12x+4=-2$, bundan $x=-4$ yoki $x=-12$.
- $-|n+3| = 0$ faqat $n+3=0$ bo'lganda, ya'ni $n=-3$.`,
      },
      {
        title: 'Tengsizliklar',
        body: r`- Manfiy songa ko'paytirsangiz yoki bo'lsangiz, **belgi teskari aylanadi**: $-2x > 6$ dan $x < -3$.
- $|A| < k$ bo'lsa $-k < A < k$; $|A| > k$ bo'lsa $A < -k$ yoki $A > k$.
- Kvadrat tengsizlik: avval ildizlarni toping, keyin parabolani chizing (yoki intervallarni tekshiring).`,
      },
      {
        title: 'Tengsizliklar sistemasi va nuqtalar',
        body: r`Nuqta $(x,y)$ sistemani qanoatlantirishi uchun **barcha** tengsizliklar bajarilishi kerak. Har bir variantni ikkala tengsizlikka qo'yib tekshiring.`,
      },
    ],
    formulas: [r`|A| = k \Rightarrow A = \pm k`, r`|A|<k \Leftrightarrow -k<A<k`, r`-2x>6 \Rightarrow x<-3`],
    example: {
      q: r`$y \le 3x + 1$ va $x - y > 1$ ni qaysi nuqta qanoatlantiradi: $(2,-1)$?`,
      steps: r`- $-1 \le 3\cdot2+1 = 7$ ✓
- $2 - (-1) = 3 > 1$ ✓
- Ikkala shart ham bajarildi, demak $(2,-1)$ javob.`,
    },
    mistakes: [r`Manfiy songa bo'lganda belgini aylantirmaslik.`, r`$|A| = k$ da faqat bitta holatni ko'rish.`],
    examTip: r`Nuqtalar haqidagi savollarda faqat qo'yib tekshiring, sistemani yechishga vaqt sarflamang.`,
  },
  systems: {
    intro: r`Ikki noma'lumli sistemalar: o'rniga qo'yish va qo'shish usullari, yechimlar soni (bitta, yo'q, cheksiz ko'p).`,
    sections: [
      {
        title: 'Yechish usullari',
        body: r`- **O'rniga qo'yish:** bitta tenglamadan $y$ ni ifodalab, ikkinchisiga qo'ying.
- **Qo'shish:** koeffitsiyentlarni tenglashtirib, tenglamalarni qo'shing yoki ayiring.`,
      },
      {
        title: 'Yechimlar soni',
        body: r`$y = m_1x + c_1$ va $y = m_2x + c_2$ uchun:
- $m_1 \ne m_2$: **bitta** yechim (chiziqlar kesishadi)
- $m_1 = m_2,\ c_1 \ne c_2$: **yechim yo'q** (parallel chiziqlar)
- $m_1 = m_2,\ c_1 = c_2$: **cheksiz ko'p** (bir xil chiziq)`,
      },
      {
        title: 'Kesishish nuqtasi berilganda',
        body: r`Agar chiziqlar $P(-3,-2)$ da kesishsa, bu nuqta **ikkala** tenglamani ham qanoatlantiradi. Shu nuqtani qo'yib, noma'lum konstantalarni toping.`,
      },
    ],
    formulas: [r`m_1 = m_2,\ c_1\neq c_2 \Rightarrow \text{no solution}`],
    example: {
      q: r`$y = 3x + c$ va $4y - 3x = 11 - d$ chiziqlari $P(-3,-2)$ da kesishadi. $c + d$ ni toping.`,
      steps: r`- $-2 = -9 + c$, bundan $c = 7$
- $4(-2) - 3(-3) = 11 - d$, ya'ni $1 = 11 - d$, bundan $d = 10$
- $c + d = 17$`,
    },
    mistakes: [r`"No solution" ni "cheksiz ko'p" bilan adashtirish.`, r`Manfiy sonni qo'yganda ishoralarni yo'qotish.`],
    examTip: r`Matnli masalalarni sistemaga aylantiring: ikki noma'lum bo'lsa, ikki tenglama kerak.`,
  },
  lines: {
    intro: r`Burchak koeffitsiyenti (slope), to'g'ri chiziq tenglamasi, ikki nuqta orasidagi masofa, o'rta nuqta, parallel va perpendikulyar chiziqlar.`,
    sections: [
      {
        title: 'Asosiy formulalar',
        body: r`- Slope: $m = \dfrac{y_2-y_1}{x_2-x_1}$
- Tenglama: $y = mx + c$ ($c$ bu $y$ o'qi bilan kesishish nuqtasi)
- Nuqta va slope berilsa: $y - y_1 = m(x - x_1)$
- Masofa: $d = \sqrt{(x_2-x_1)^2 + (y_2-y_1)^2}$
- O'rta nuqta: $\left(\dfrac{x_1+x_2}{2}, \dfrac{y_1+y_2}{2}\right)$`,
      },
      {
        title: 'Parallel va perpendikulyar',
        body: r`- Parallel: $m_1 = m_2$
- Perpendikulyar: $m_1 \cdot m_2 = -1$, ya'ni $m_2 = -\dfrac{1}{m_1}$`,
      },
      {
        title: "Grafikdan tenglamani o'qish",
        body: r`Panjarada aniq nuqtalarni toping (masalan, $(0,-5)$ va $(2,0)$). Slope $= \dfrac{0-(-5)}{2-0} = \dfrac52$, demak $y = \tfrac52 x - 5$.`,
      },
    ],
    formulas: [r`m=\frac{y_2-y_1}{x_2-x_1}`, r`d=\sqrt{(\Delta x)^2+(\Delta y)^2}`, r`m_1 m_2 = -1`],
    example: {
      q: r`Koordinata boshidan o'tuvchi va slope'i $\frac25$ bo'lgan chiziqda qaysi nuqta yotadi: $(2,5)$, $(10,4)$?`,
      steps: r`- Tenglama $y = \tfrac25x$
- $x=10$ da $y = 4$, demak $(10, 4)$ ✓`,
    },
    mistakes: [r`Slope'ni $\frac{\Delta x}{\Delta y}$ deb teskari hisoblash.`, r`Masofa formulasida ildizni unutish (25 emas, 5).`],
    examTip: r`Masofa uchun Pifagor uchliklarini eslab qoling: (3,4,5), (5,12,13), (6,8,10), (8,15,17).`,
  },
  functions: {
    intro: r`Funksiya qiymatini hisoblash, noma'lum konstantani topish, kompozitsiya, teskari funksiya va grafikdan o'sish/kamayish oraliqlarini aniqlash.`,
    sections: [
      {
        title: 'Funksiya qiymati va konstanta',
        body: r`$f(x) = 2x^2 - 14x + k$ va $f(11) = 50$ bo'lsin: $242 - 154 + k = 50$, bundan $k = -38$. Keyin $f(13) = 338 - 182 - 38 = 118$.`,
      },
      {
        title: "O'sish va kamayish",
        body: r`Grafik chapdan o'ngga **pastga** tushayotgan bo'lsa, funksiya kamayadi. Oraliq **$x$ qiymatlari** bilan yoziladi, $y$ bilan emas!
Kubik grafikda max va min nuqtalar orasida funksiya odatda kamayadi.`,
      },
      {
        title: 'Kompozitsiya va teskari funksiya',
        body: r`- $f(g(x))$: avval $g$ ni hisoblang, natijani $f$ ga qo'ying.
- Teskari funksiya: $y = f(x)$ da $x$ va $y$ ning o'rnini almashtiring, keyin $y$ ni ifodalang.
- Kvadrat funksiya $y = ax^2+bx+c$ ning uchi: $x = -\dfrac{b}{2a}$.`,
      },
    ],
    formulas: [r`x_{\text{vertex}} = -\frac{b}{2a}`, r`f^{-1}(f(x)) = x`],
    example: {
      q: r`$f(x)=x^2-4$, $g(x)=2x+1$ bo'lsa, $f(g(1))$ ni toping.`,
      steps: r`- $g(1) = 3$
- $f(3) = 9 - 4 = 5$`,
    },
    mistakes: [r`O'sish/kamayish oralig'ini $y$ qiymatlari bilan yozish.`, r`$f(g(x))$ va $g(f(x))$ ni adashtirish.`],
    examTip: r`Grafik savollarida avval o'qlardagi bo'linish qiymatini aniqlang (1 katak = 1 yoki 2 yoki 5).`,
  },
  explog: {
    intro: r`Logarifm qoidalari, logarifmik va ko'rsatkichli tenglamalar, eksponensial o'sish modellari. Ochiq savollarda ham uchraydi.`,
    sections: [
      {
        title: 'Logarifm ta\'rifi va qoidalari',
        body: r`$\log_a b = c \iff a^c = b$
- $\log_a(xy) = \log_a x + \log_a y$
- $\log_a\frac{x}{y} = \log_a x - \log_a y$
- $\log_a x^n = n\log_a x$
- **Aniqlanish sohasi:** logarifm ostidagi ifoda $> 0$ bo'lishi shart!`,
      },
      {
        title: 'Logarifmik tenglama',
        body: r`$\log_2(x-3) + \log_2 x = 2$: $\log_2(x(x-3)) = 2$, ya'ni $x^2 - 3x = 4$, bundan $x = 4$ yoki $x=-1$.
$x = -1$ da $\log_2(-1)$ mavjud emas, shuning uchun **faqat $x = 4$**.`,
      },
      {
        title: "Ko'rsatkichli tenglama",
        body: r`Bir xil asosga keltiring: $27^x = 3^{\sqrt x}$, ya'ni $3^{3x} = 3^{\sqrt x}$, demak $3x = \sqrt x$.
Kvadratga oshirsak $9x^2 = x$, bundan $x(9x-1) = 0$, ya'ni $x = 0$ yoki $x = \tfrac19$. Ikkalasini tekshiring!
Almashtirish usuli: $4^x - 6\cdot2^x + 8 = 0$ da $t = 2^x$ deb oling.`,
      },
    ],
    formulas: [r`\log_a b = c \iff a^c=b`, r`\log_a(xy)=\log_a x+\log_a y`, r`\log_a x^n = n\log_a x`, r`a^{f(x)}=a^{g(x)} \Rightarrow f(x)=g(x)`],
    example: {
      q: r`$V = 16000\left(\frac54\right)^n$, $V = 25000$. $n$ ni toping.`,
      steps: r`- $\left(\frac54\right)^n = \frac{25000}{16000} = \frac{25}{16}$
- $\frac{25}{16} = \left(\frac54\right)^2$, demak $n = 2$`,
    },
    mistakes: [r`Logarifm tenglamasida manfiy javobni tashlamaslik.`, r`$\log(a+b) = \log a + \log b$ deb yozish.`, r`$3x = \sqrt x$ da $x=0$ ni yo'qotish (ikkala tomonni $\sqrt x$ ga bo'lib yuborish).`],
    examTip: r`Ifodani bo'lmang, ko'paytuvchilarga ajrating: $9x^2 - x = x(9x-1)$. Bo'lsangiz, ildiz yo'qoladi.`,
  },
  sequences: {
    intro: r`Arifmetik (AP) va geometrik (GP) progressiyalar. 2024-yilda 6 ballik ochiq savol sifatida chiqqan.`,
    sections: [
      {
        title: 'Arifmetik progressiya (AP)',
        body: r`Har bir had oldingisiga $d$ qo'shilib hosil bo'ladi.
- $a_n = a_1 + (n-1)d$
- $S_n = \dfrac{n}{2}\big(2a_1 + (n-1)d\big)$`,
      },
      {
        title: 'Geometrik progressiya (GP)',
        body: r`Har bir had oldingisini $r$ ga ko'paytirib hosil bo'ladi.
- $a_n = a_1 r^{n-1}$
- $S_n = \dfrac{a_1(1-r^n)}{1-r}$
- **Cheksiz yig'indi** (faqat $|r|<1$ bo'lganda, ya'ni GP "convergent" bo'lsa): $S_\infty = \dfrac{a_1}{1-r}$`,
      },
      {
        title: 'Aralash masala (AP + GP)',
        body: r`AP: $1, 1+d, 1+2d$; GP: $1, r, r^2$. Shartlardan ikki tenglama tuzing, $d$ ni chiqarib tashlang va $r$ uchun kvadrat tenglama hosil qiling. "Convergent" degani $|r|<1$, shuning uchun qolgan ildizni tashlang.`,
      },
    ],
    formulas: [r`a_n=a_1+(n-1)d`, r`S_n=\frac n2(2a_1+(n-1)d)`, r`a_n=a_1r^{n-1}`, r`S_\infty=\frac{a_1}{1-r},\ |r|<1`],
    example: {
      q: r`$12 + 6 + 3 + \dots$ cheksiz yig'indisini toping.`,
      steps: r`- $a_1 = 12$, $r = \frac12$
- $S_\infty = \dfrac{12}{1 - \frac12} = 24$`,
    },
    mistakes: [r`$a_n$ formulasida $(n-1)$ o'rniga $n$ yozish.`, r`$|r| \ge 1$ bo'lgan ildizni tashlamaslik.`],
    examTip: r`Ochiq savolda har bir tenglamani alohida qatorga yozing: tenglamalarni tuzish uchun ham ball beriladi.`,
  },
  trig: {
    intro: r`To'g'ri burchakli uchburchakda trigonometrik nisbatlar, maxsus burchaklar, ayniyatlar va trigonometrik tenglamalar.`,
    sections: [
      {
        title: 'SOH-CAH-TOA',
        body: r`$\sin\alpha = \dfrac{\text{qarshi}}{\text{gipotenuza}}$, $\cos\alpha = \dfrac{\text{yopishgan}}{\text{gipotenuza}}$, $\tan\alpha = \dfrac{\text{qarshi}}{\text{yopishgan}}$
- Qo'shimcha burchak: $\sin(90^\circ - \alpha) = \cos\alpha$, $\cos(90^\circ-\alpha) = \sin\alpha$
- $\cos\alpha = \frac35$ bo'lsa, $\sin(90^\circ-\alpha) = \frac35$.`,
      },
      {
        title: 'Maxsus burchaklar',
        body: r`| | $30^\circ$ | $45^\circ$ | $60^\circ$ |
|---|---|---|---|
| sin | $\frac12$ | $\frac{\sqrt2}2$ | $\frac{\sqrt3}2$ |
| cos | $\frac{\sqrt3}2$ | $\frac{\sqrt2}2$ | $\frac12$ |
| tan | $\frac{1}{\sqrt3}$ | $1$ | $\sqrt3$ |`,
      },
      {
        title: 'Trigonometrik tenglamalar',
        body: r`- $\sin x = k$: $x_1 = \alpha$, $x_2 = 180^\circ - \alpha$ (+$360^\circ n$)
- $\cos x = k$: $x_1 = \alpha$, $x_2 = 360^\circ - \alpha$
- $\tan x = k$: $x = \alpha + 180^\circ n$
- $\cos A = \sin B$ bo'lsa, $\cos A = \cos(90^\circ - B)$ ga o'tkazing.
- $2x$ bo'lsa, oraliqni ikki baravar kengaytiring: $0<x<360^\circ$ dan $0<2x<720^\circ$.`,
      },
      {
        title: 'Ixtiyoriy uchburchak',
        body: r`- Sinuslar teoremasi: $\dfrac{a}{\sin A} = \dfrac{b}{\sin B}$
- Kosinuslar teoremasi: $c^2 = a^2 + b^2 - 2ab\cos C$
- Yuza: $S = \tfrac12 ab\sin C$`,
      },
    ],
    formulas: [r`\sin^2x+\cos^2x=1`, r`\tan x = \frac{\sin x}{\cos x}`, r`\sin(90^\circ-x)=\cos x`, r`c^2=a^2+b^2-2ab\cos C`, r`S=\tfrac12ab\sin C`],
    example: {
      q: r`$\cos 2x = \sin(2x - 30^\circ)$, $0^\circ < x < 360^\circ$`,
      steps: r`- $\cos 2x = \cos(90^\circ - (2x - 30^\circ)) = \cos(120^\circ - 2x)$
- 1-holat: $2x = 120^\circ - 2x + 360^\circ n$, bundan $x = 30^\circ + 90^\circ n$
- 2-holat: $2x = -(120^\circ-2x) + 360^\circ n$, bu $0 = -120^\circ + 360^\circ n$ ga olib keladi, yechim yo'q
- Javob: $x = 30^\circ, 120^\circ, 210^\circ, 300^\circ$`,
    },
    mistakes: [r`$2x$ li tenglamada faqat birinchi aylanadagi javoblarni olish.`, r`Ikkinchi ($180^\circ - \alpha$) yechimni unutish.`],
    examTip: r`Ochiq savolda umumiy yechimni ($+360^\circ n$) yozing, keyin $n = 0, 1, 2, 3$ ni qo'yib, oraliqdagi javoblarni tanlang.`,
  },
  angles: {
    intro: r`Uchburchak burchaklari yig'indisi, vertikal burchaklar, parallel chiziqlar va ko'pburchak burchaklari. Odatda rasmli savollar bo'ladi.`,
    sections: [
      {
        title: 'Asosiy faktlar',
        body: r`- Uchburchak burchaklari yig'indisi $180^\circ$
- To'g'ri chiziqdagi qo'shni burchaklar $180^\circ$
- **Vertikal burchaklar** teng (ikki chiziq kesishganda qarama-qarshi burchaklar)
- Tashqi burchak qo'shni bo'lmagan ikki ichki burchak yig'indisiga teng
- Teng yonli uchburchakda asosdagi burchaklar teng`,
      },
      {
        title: 'Parallel chiziqlar',
        body: r`Kesuvchi chiziq bilan:
- Mos burchaklar (corresponding) teng
- Ichki almashinuvchi (alternate) burchaklar teng
- Ichki bir tomonli (co-interior) burchaklar yig'indisi $180^\circ$`,
      },
      {
        title: "Ko'pburchaklar",
        body: r`- $n$ burchakli ko'pburchak ichki burchaklari yig'indisi: $(n-2)\cdot180^\circ$
- Tashqi burchaklar yig'indisi har doim $360^\circ$
- Muntazam ko'pburchak: ichki burchak $\dfrac{(n-2)180^\circ}{n}$, tashqi burchak $\dfrac{360^\circ}{n}$
- Har bir uchdagi burchaklar yig'indisi $360^\circ$ (to'liq aylana)`,
      },
    ],
    formulas: [r`A+B+C=180^\circ`, r`\Sigma_{\text{int}} = (n-2)\cdot 180^\circ`, r`\text{ext} = \frac{360^\circ}{n}`],
    example: {
      q: r`Uchburchak burchaklari $5x$, $4x$, $3x$. Burchaklarni toping.`,
      steps: r`- $12x = 180$, bundan $x = 15$
- Burchaklar: $75^\circ, 60^\circ, 45^\circ$`,
    },
    mistakes: [r`$x$ ni topib, burchaklarning o'zini hisoblashni unutish.`, r`Ichki va tashqi burchak formulalarini adashtirish.`],
    examTip: r`Rasmdagi kesishgan chiziqlarda avval vertikal burchaklarni belgilab chiqing, odatda bu yechimning kaliti bo'ladi.`,
  },
  measure: {
    intro: r`Eng ko'p ball beradigan bo'lim: Pifagor teoremasi, o'xshash uchburchaklar, aylana va vatarlar, murakkab shakllarning yuzasi, muntazam ko'pburchak yuzasi. Ochiq savollarda ham deyarli har doim bor.`,
    sections: [
      {
        title: 'Pifagor va balandlik',
        body: r`$a^2 + b^2 = c^2$. To'g'ri burchakli uchburchakda gipotenuzaga tushirilgan balandlik:
$$h = \frac{ab}{c}$$
Masalan, $5, 12, 13$ uchun: $h = \frac{60}{13}$. Bu yuzani ikki usulda yozishdan chiqadi: $\tfrac12 ab = \tfrac12 c h$.`,
      },
      {
        title: 'Aylana',
        body: r`- Yuza $\pi r^2$, uzunlik $2\pi r$
- Sektor: $\dfrac{\theta}{360^\circ}\pi r^2$, yoy: $\dfrac{\theta}{360^\circ}2\pi r$
- Markazdan vatarga tushirilgan perpendikulyar vatarni teng ikkiga bo'ladi. Bundan to'g'ri burchakli uchburchak hosil bo'ladi: $r^2 = d^2 + \left(\tfrac{l}{2}\right)^2$
- Doiraga ichki chizilgan to'rtburchakning diagonali radiusga teng (agar bir uchi markazda bo'lsa).`,
      },
      {
        title: "Muntazam ko'pburchak yuzasi",
        body: r`Markazdan $n$ ta teng uchburchakka bo'ling. Radius $R$ bo'lsa:
$$S = n \cdot \tfrac12 R^2 \sin\frac{360^\circ}{n}$$
- Oltiburchak: $S = 6\cdot\frac{\sqrt3}{4}R^2$; $R=4$ da $24\sqrt3$
- O'n ikki burchak ($R=5$): $S = 12\cdot\tfrac12\cdot25\cdot\sin30^\circ = 75$`,
      },
      {
        title: "O'xshash shakllar va kvadrat",
        body: r`To'g'ri burchakli uchburchakka kvadrat ichki chizilgan bo'lsa (bir uchi to'g'ri burchakda): kvadrat tomoni $s = \dfrac{ab}{a+b}$. Bu o'xshash uchburchaklardan kelib chiqadi.`,
      },
    ],
    formulas: [r`a^2+b^2=c^2`, r`h=\frac{ab}{c}`, r`S_{\text{sector}}=\frac{\theta}{360}\pi r^2`, r`S_{\text{n-gon}} = \frac n2 R^2\sin\frac{360^\circ}{n}`, r`S_\triangle = \tfrac12 ab\sin C`],
    example: {
      q: r`Radiusi 4 bo'lgan aylanaga muntazam oltiburchak ichki chizilgan. Oltiburchakdan tashqaridagi (bo'yalgan) yuzani toping.`,
      steps: r`- Doira yuzasi: $16\pi$
- Oltiburchak: 6 ta teng tomonli uchburchak, har biri $\frac{\sqrt3}{4}\cdot16 = 4\sqrt3$, jami $24\sqrt3$
- Javob: $16\pi - 24\sqrt3$`,
    },
    mistakes: [r`Teng tomonli uchburchak yuzasini $\frac12 a^2$ deb hisoblash. To'g'risi: $\frac{\sqrt3}{4}a^2$.`, r`Diametr va radiusni adashtirish.`],
    examTip: r`Murakkab shaklni "katta shakl minus kichik shakl" ko'rinishida ko'ring.`,
  },
  word: {
    intro: r`Real hayotiy vaziyatlar: foyda funksiyasi, xarajatlarni bo'lish, foizlar, harakat, ish va aralash masalalar. Asosiy ko'nikma: matnni tenglamaga aylantirish.`,
    sections: [
      {
        title: 'Strategiya',
        body: r`- Nimani topish kerakligini $x$ deb belgilang.
- Har bir jumlani tenglamaga aylantiring.
- Javobni matnga qo'yib tekshiring (odamlar soni butun va musbat bo'lishi kerak!).`,
      },
      {
        title: 'Foyda modeli',
        body: r`$\text{Profit} = \text{Revenue} - \text{Cost}$. Bitta narx $\$200$, bitta xarajat $\$80$, doimiy xarajat $\$800\,000$ bo'lsa: $P(n) = 200n - 80n - 800000 = 120n - 800000$.`,
      },
      {
        title: "Xarajatni bo'lish",
        body: r`$\$800$ ni $n$ kishi bo'ladi. 2 kishi ketsa, har birining ulushi $\$20$ ga oshadi:
$$\frac{800}{n-2} - \frac{800}{n} = 20$$
Bundan $1600 = 20n(n-2)$, ya'ni $n^2-2n-80=0$, $n = 10$.`,
      },
      {
        title: "Foiz bilan to'ldirilgan idish",
        body: r`40% to'la: 29000, 60% to'la: 41000. Demak 20% = 12000, 100% = 60000 (faqat suyuqlik). Bo'sh idish $= 29000 - 0.4\cdot60000 = 5000$.`,
      },
    ],
    formulas: [r`P = R - C`, r`\text{speed}=\frac{\text{distance}}{\text{time}}`, r`\text{work rate}=\frac{1}{\text{time}}`],
    example: {
      q: r`Subway $\$2.75$, taxi $\$18.50$ (bir tomonga). 5 kunda borib-keldi (10 ta safar), jami $\$74.75$. Necha marta taxi?`,
      steps: r`- $2.75(10-t) + 18.50t = 74.75$
- $27.5 + 15.75t = 74.75$
- $15.75t = 47.25$, bundan $t = 3$`,
    },
    mistakes: [r`Borib-kelishni 1 safar deb hisoblash (aslida 2 ta safar).`, r`Manfiy yoki kasr javobni (odamlar soni) qoldirish.`],
    examTip: r`Variantlarni orqaga qo'yib tekshiring: masalan, $n = 10$ bo'lsa $800/10 = 80$, $800/8 = 100$, farq 20 ✓.`,
  },
  stats: {
    intro: r`Diagramma o'qish, o'rtacha, mediana, moda va oddiy ehtimollik.`,
    sections: [
      {
        title: "O'rta qiymatlar",
        body: r`- **Mean:** yig'indi / soni
- **Median:** tartiblangan qatorning o'rtasi (juft bo'lsa, o'rtadagi ikkitasining o'rtachasi)
- **Mode:** eng ko'p takrorlangan
- **Range:** max - min`,
      },
      {
        title: 'Ehtimollik',
        body: r`$P(A) = \dfrac{\text{qulay holatlar}}{\text{barcha holatlar}}$
- Tajribaviy (experimental) ehtimollik $= \dfrac{\text{javoblar soni}}{\text{jami}}$: $\dfrac{155}{500} = 0.31$
- Mustaqil hodisalar: $P(A \text{ va } B) = P(A)P(B)$
- Qaytarmasdan olish: ikkinchi kasrda surat ham, maxraj ham 1 ga kamayadi.`,
      },
    ],
    formulas: [r`\bar x = \frac{\Sigma x}{n}`, r`P(A)=\frac{n(A)}{n(S)}`, r`P(A')=1-P(A)`],
    example: {
      q: r`500 ta o'smirdan 155 tasi "large city" ni tanladi. Ehtimollik qancha?`,
      steps: r`- $\dfrac{155}{500} = \dfrac{31}{100} = 0.31$`,
    },
    mistakes: [r`Medianani tartiblamasdan olish.`, r`Ehtimollikni 1 dan katta chiqarish (1.55 kabi variantlar tuzoq).`],
    examTip: r`Ehtimollik har doim 0 va 1 orasida bo'ladi. 1 dan katta variantlarni darhol chiqarib tashlang.`,
  },
  calculus: {
    intro: r`Oxirgi 8 ballik savol odatda optimizatsiya masalasi bo'ladi (eng kuchli to'sin, eng katta yuza). Asosiy hosila qoidalari yetarli.`,
    sections: [
      {
        title: 'Hosila qoidalari',
        body: r`- $(x^n)' = nx^{n-1}$
- $(c)' = 0$, $(cf)' = cf'$, $(f+g)' = f' + g'$
- $f'(a)$ bu $x = a$ nuqtadagi urinma slope'i (gradient).`,
      },
      {
        title: 'Statsionar nuqtalar',
        body: r`$f'(x) = 0$ ni yeching. $f''(x) < 0$ bo'lsa **max**, $f''(x) > 0$ bo'lsa **min**.
$f'(x) < 0$ bo'lgan oraliqda funksiya kamayadi.`,
      },
      {
        title: 'Optimizatsiya rejasi',
        body: r`- Kattaliklarni belgilang va maqsad funksiyasini yozing ($S = kwd^2$).
- Cheklovdan bitta o'zgaruvchini chiqarib tashlang (aylanada $w^2 + d^2 = D^2$).
- Hosilani nolga tenglang.
- Max ekanini tekshiring va **so'ralgan kattaliklarni** yozing.`,
      },
    ],
    formulas: [r`(x^n)'=nx^{n-1}`, r`f'(x)=0 \Rightarrow \text{stationary}`, r`f''<0 \Rightarrow \max`],
    example: {
      q: r`Perimetri 40 bo'lgan to'rtburchakning eng katta yuzasi qancha?`,
      steps: r`- $2x + 2y = 40$, bundan $y = 20 - x$
- $A = x(20-x) = 20x - x^2$
- $A' = 20 - 2x = 0$, bundan $x = 10$
- $A_{\max} = 100$ (kvadrat)`,
    },
    mistakes: [r`Faqat $x$ ni topib, ikkinchi o'lchamni yoki max qiymatni yozmaslik.`, r`$S = kwd^2$ da $d^2$ o'rniga $d$ yozish.`],
    examTip: r`8 ballik savolda har bir qadam baholanadi: formula, cheklov, hosila, yechim, tekshirish. Bo'sh qoldirmang. Boshlab qo'ysangiz ham qisman ball olasiz.`,
  },
};
