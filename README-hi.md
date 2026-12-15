<div align="center">

<img src="https://raw.githubusercontent.com/PerryLink/dsh-store-replenish/main/docs/assets/dsh-store-replenish-tool-card-2026-12-13.png" width="100%" alt="dsh-store-replenish का वास्तविक टूल-परिणाम कार्ड: DeepSeek Harness Web UI में replenish_suggest कॉल खुला हुआ, उसके इनपुट आर्ग्युमेंट और पुनःपूर्ति सुझाव सारांश (30-दिन विंडो: 16 स्टोर-SKU पंक्तियाँ, 11 ऑर्डर पंक्तियाँ, 398 यूनिट, 4,768.80, 2 स्टॉकआउट जोखिम, 1 स्लो-मूविंग)">

<sub>वास्तविक स्क्रीनशॉट (2026-12-13, DSH <code>dsh-v0.3.0-rc.1</code>): <code>replenish_suggest</code> टूल-परिणाम का Web UI रेंडर — इनपुट रेपो में शामिल नमूना <code>samples/quickstart/input/store-replenish.csv</code> है और आउटपुट पुनःपूर्ति सुझाव सारांश (30-दिन विंडो: 16 स्टोर-SKU पंक्तियाँ, 11 ऑर्डर पंक्तियाँ, 398 यूनिट, 4,768.80, 2 स्टॉकआउट जोखिम, 1 स्लो-मूविंग)। सत्र वास्तविक टूल-आउटपुट से बनाए fixture से लोड हुआ, कोई mockup नहीं।</sub>

# dsh-store-replenish

**स्टोर-SKU बिक्री और इन्वेंटरी CSV को प्रति-SKU पुनःपूर्ति सुझावों, प्रति-स्टोर पुनःपूर्ति ऑर्डर और पुनःपूर्ति CSV में बदलता है।**

DeepSeek Harness के लिए पुनःपूर्ति गणना प्लगइन: `दैनिक औसत × (साइकल दिन + सेफ्टी दिन) − स्टॉक − ट्रांज़िट में`, जिसे MOQ तक ऊपर की ओर पूर्णांकित किया जाता है, साथ में धीमी गति और स्टॉकआउट जोखिम के चिह्न। पूरी तरह लोकल, कोई रनटाइम निर्भरता नहीं, कोई नेटवर्क नहीं और कोई खरीद ऑर्डर नहीं।

अंतिम सत्यापन: DeepSeek Harness `dsh-v0.3.0-rc.1` (2026-12-12).

[इंस्टॉल](#तीन-चरणों-में-शुरुआत) · [कॉन्फ़िगरेशन](#कॉन्फ़िगरेशन) · [FAQ](#faq) · [简体中文](README.md) · [English](README-en.md) · [Español](README-es.md) · [Português](README-pt.md) · [हिन्दी](README-hi.md)

[![License](https://img.shields.io/badge/license-Apache--2.0-3366CC?style=flat-square&labelColor=2B3245)](LICENSE)
[![DSH](https://img.shields.io/badge/DSH-%3E%3D0.2.1--rc.3%20%3C0.4.0%20%7C%7C%20%3E%3D0.2.3--0%20%3C0.3.0--0-4B67B4?style=flat-square&labelColor=2B3245)](#संगतता)
[![npm](https://img.shields.io/npm/v/dsh-store-replenish?style=flat-square&labelColor=2B3245&color=CB3837)](https://www.npmjs.com/package/dsh-store-replenish)
[![CI](https://img.shields.io/github/actions/workflow/status/PerryLink/dsh-store-replenish/ci.yml?branch=main&label=CI&style=flat-square&labelColor=2B3245)](https://github.com/PerryLink/dsh-store-replenish/actions/workflows/ci.yml)
[![Node](https://img.shields.io/badge/node-%3E%3D24.9.0%20%3C25-339933?style=flat-square&labelColor=2B3245)](#संगतता)

[![Stars](https://img.shields.io/github/stars/PerryLink/dsh-store-replenish?style=flat-square&labelColor=2B3245)](https://github.com/PerryLink/dsh-store-replenish/stargazers)
[![npm downloads](https://img.shields.io/npm/dm/dsh-store-replenish?style=flat-square&labelColor=2B3245&color=CB3837)](https://www.npmjs.com/package/dsh-store-replenish)
[![dshfind](https://dshfind.com/api/badge/PerryLink/dsh-store-replenish?metric=downloads)](https://dshfind.com/plugins/PerryLink/dsh-store-replenish?ref=badge)

```sh
dsh plugin --profile <profile> add dsh-store-replenish
```

</div>

<sub>समुदाय प्लगइन, DeepSeek से संबद्ध नहीं। एकमात्र रेपो: <https://github.com/PerryLink/dsh-store-replenish>। स्थिति: alpha · केवल सार्वजनिक/कृत्रिम डेटा · GA नहीं — कोई स्टोर डेटा, उत्पाद डेटा या बिक्री साक्ष्य नहीं, और उत्पादन-उपयोग, खरीद या वित्तीय दावा नहीं।</sub>

## यह क्या है

उपयोगकर्ता द्वारा बताई गई स्टोर-SKU बिक्री/इन्वेंटरी CSV पढ़ता है और एक ही ऑडिट-योग्य नियम से प्रत्येक स्टोर-SKU के लिए सुझाई गई मात्रा निकालता है: दैनिक औसत × (साइकल दिन + सेफ्टी दिन) से लक्ष्य स्टॉक बनता है, उसमें से स्टॉक और ट्रांज़िट घटाया जाता है, और बची खाई को MOQ तक ऊपर की ओर पूर्णांकित किया जाता है। फिर परिणाम को प्रति-स्टोर ऑर्डर में समेटता है और ज़रूरत पड़ने पर लोकल पुनःपूर्ति CSV लिखता है। 60 दिन से अधिक टर्नओवर वाले SKU धीमी गति के रूप में चिह्नित होते हैं, और जिन SKU का उपलब्ध स्टॉक अगला साइकल नहीं काट पाता वे स्टॉकआउट जोखिम के रूप में; लेकिन ऑर्डर देना, ट्रांसफ़र करना और ERP/POS/WMS से जुड़ना इसके दायरे से बाहर है। यह केवल सुझाव और समीक्षा-योग्य तालिका देता है।

- **उपयुक्त:** दसियों से हज़ारों स्टोर-SKU संयोजन; दैनिक औसत, स्टॉक, ट्रांज़िट, सेफ्टी दिन, साइकल दिन और MOQ को एक ऑडिट-योग्य नियम में बाँधना; प्रति-स्टोर SKU संख्या, कुल इकाई और अनुमानित राशि; स्टॉकआउट जोखिम के आधार पर पुनःपूर्ति क्रम तय करना; स्टोर प्रबंधक, खरीदार या वेयरहाउस के समीक्षा हेतु सूची।
- **उपयुक्त नहीं:** खरीद ऑर्डर जारी करना, ट्रांसफ़र या ERP/POS/WMS एकीकरण; मल्टी-वेयरहाउस, मल्टी-करेंसी, कर या कर-सहित मूल्य; प्रमोशन, मौसम, शेल्फ लाइफ़, बैच या एक्सपायरी; EOQ, कैरिंग कॉस्ट, सर्विस लेवल या सेफ्टी-स्टॉक ऑप्टिमाइज़ेशन (सेफ्टी दिन इनपुट हैं); सीधे Excel/PDF/इमेज पढ़ना (पहले CSV निर्यात करें); सुझाव को खरीद प्रतिबद्धता मानना।

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/PerryLink/dsh-store-replenish/main/docs/assets/dsh-store-replenish-flow-v5-dark.svg">
  <img src="https://raw.githubusercontent.com/PerryLink/dsh-store-replenish/main/docs/assets/dsh-store-replenish-flow-v5-light.svg" width="100%" alt="dsh-store-replenish संरचना: 10 कॉलम वाली स्टोर-SKU बिक्री/इन्वेंटरी CSV (16 पंक्तियाँ) → replenish_suggest हर पंक्ति का लक्ष्य, उपलब्ध और खाई स्टॉक-लेवल गेज पर नापकर MOQ सीढ़ी से सुझाई मात्रा निकालता है (R0) → replenish_plan पंक्तियों को स्टॉकआउट जोखिम क्रम में प्रति-स्टोर योजना में समेटता है (R0) → replenish_export $DSH_HOME/dsh-store-replenish/exports/ में 13 कॉलम वाली पुनःपूर्ति CSV लिखता है (R1); स्रोत CSV केवल पढ़ने योग्य रहती है और कुछ भी बाहर नहीं जाता">
</picture>

## तीन चरणों में शुरुआत

1. **इंस्टॉल** (कोई एक चैनल चुनें):

   ```sh
   # npm चैनल (अनुशंसित, प्रकाशित संस्करण)
   dsh plugin --profile <profile> add dsh-store-replenish
   # git चैनल (नवीनतम main; git+https://github.com/PerryLink/dsh-store-replenish.git के बराबर)
   dsh plugin --profile <profile> add github:PerryLink/dsh-store-replenish
   # tarball चैनल: इस रेपो में pnpm pack के बाद
   dsh plugin --profile <profile> add ./dsh-store-replenish-<version>.tgz
   ```

2. **न्यूनतम कॉन्फ़िगरेशन**: प्लगइन-स्तरीय कोई कॉन्फ़िग कुंजी नहीं है — `cordis.patch.yml` केवल एक पंक्ति `insert` करता है और डिफ़ॉल्ट चल जाते हैं। बदलने योग्य दो एनवायरनमेंट वेरिएबल और टूल आर्ग्युमेंट हैं (देखें «कॉन्फ़िगरेशन»)।

   ```yaml
   - insert:
       - id: dsh-store-replenish
         name: dsh-store-replenish
   ```

3. **जाँचें कि माउंट हुआ**:

   ```sh
   dsh --profile <profile> --dump-config | grep dsh-store-replenish
   node samples/quickstart/run.mjs --check
   ```

   quickstart साथ आए कृत्रिम नमूने (2 स्टोर × 8 SKU) को पूरी श्रृंखला से चलाता है और अंत में यह छापना चाहिए:

   ```text
   dsh-store-replenish quickstart - synthetic 2 stores x 8 SKUs (not store data)
   30-day window: 16 store-SKU rows, 11 order line(s), 398 unit(s), 4,768.80; 2 stockout risk(s), 1 slow-moving
   golden samples/quickstart/expected/result.json matches
   quickstart ok
   ```

**अनइंस्टॉल**: `dsh plugin --profile <profile> remove dsh-store-replenish` (या प्रोफ़ाइल पैच से वह पंक्ति हटा दें)।

<details>
<summary>DSH Desktop मार्केट से इंस्टॉल करें</summary>

सभी PerryLink प्लगइन DSH Desktop के अंतर्निहित मार्केट में उपलब्ध हैं: **मार्केट → स्रोत → स्रोत जोड़ें → पेस्ट करें** `https://perrylink-dsh-catalog.perrylink.workers.dev/catalog-source.json` **→ चुनें**। इंस्टॉल के लिए मार्केट की npm पहचान जाँच और आपकी पुष्टि अब भी ज़रूरी है।

</details>

## मुख्य क्षमताएँ

- **प्रति-SKU सुझाव** — `replenish_suggest` स्टोर-SKU CSV पढ़कर दैनिक औसत, साइकल दिन, सेफ्टी दिन, स्टॉक, ट्रांज़िट और MOQ से प्रत्येक SKU की सुझाई गई मात्रा निकालता है, और दैनिक औसत, कवर दिन, टर्नओवर दिन, लक्ष्य मात्रा, खाई, अनुमानित राशि तथा तीन चिह्न लौटाता है।
- **प्रति-स्टोर ऑर्डर** — `replenish_plan` सुझावों को प्रति-स्टोर एक ऑर्डर में समेटता है: SKU संख्या, ऑर्डर पंक्तियाँ, कुल इकाई, अनुमानित राशि, स्टॉकआउट जोखिम और धीमी गति की संख्या, स्टॉकआउट जोखिम के क्रम में, हर SKU का विवरण बनाए रखते हुए।
- **समीक्षा-योग्य लोकल CSV** — `replenish_export` ऑर्डर को 13 निश्चित स्तंभों वाली CSV के रूप में `$DSH_HOME/dsh-store-replenish/exports/` में लिखता है और पथ, `sha256`, बाइट तथा पंक्ति संख्या लौटाता है; डिफ़ॉल्ट में केवल धनात्मक सुझाव वाले SKU लिखे जाते हैं।
- **धीमी गति और स्टॉकआउट चिह्न** — 60 दिन से अधिक टर्नओवर `slow_moving` सेट करता है; स्टॉक + ट्रांज़िट जो अगला साइकल न काटे `stockout_risk` सेट करता है; स्टॉक पहले से 0 और माँग धनात्मक हो तो `stockout_now`।
- **नियतात्मक क्रम** — स्टोर और SKU का क्रम पूरी तरह नियमों से तय है (जोखिम → राशि → नाम / SKU), इसलिए एक ही इनपुट हमेशा एक ही आउटपुट देता है और समीक्षा या संग्रह संभव है।
- **पूर्णांक गणना** — इकाइयाँ पूर्णांक हैं और धन पूर्णांक पैसे में; MOQ पूर्णांकन पूर्णांक अंश/हर से होता है, ताकि फ़्लोटिंग-पॉइंट त्रुटि से सटीक गुणक अगली श्रेणी में न चला जाए।
- **केवल लोकल** — सोर्स में कोई `fetch` / HTTP / DNS / WebSocket कॉल नहीं; `package.json` का डेमो मेटाडेटा `network: false` और `external: []` घोषित करता है।

### टूल सतह

टूल नाम स्थिर API हैं (रनटाइम आउटपुट से मेल के लिए अंग्रेज़ी में रखे गए हैं)। केवल-पढ़ने वाले **R0** हैं; लोकल-लेखन वाला **R1** है।

| टूल | उपयोग | जोखिम |
|---|---|---|
| `replenish_suggest` | स्टोर-SKU CSV पढ़कर दैनिक औसत, साइकल दिन, सेफ्टी दिन, स्टॉक, ट्रांज़िट और MOQ से प्रति SKU सुझाई गई मात्रा निकालता है; धीमी गति और स्टॉकआउट जोखिम चिह्नित करता है | R0 केवल पढ़ना |
| `replenish_plan` | प्रति-स्टोर पुनःपूर्ति ऑर्डर (SKU संख्या, पंक्तियाँ, इकाइयाँ, अनुमानित राशि, जोखिम संख्या) स्टॉकआउट जोखिम के क्रम में समेटता है | R0 केवल पढ़ना |
| `replenish_export` | पुनःपूर्ति CSV (स्टोर/SKU/नाम/स्टॉक/ट्रांज़िट/दैनिक/साइकल/सेफ्टी/सुझाव/राशि/जोखिम/धीमी गति/टर्नओवर) लिखकर पथ + sha256 लौटाता है | R1 लोकल लेखन |

### इनपुट

- **प्रारूप**: UTF-8 CSV, हेडर पंक्ति और कॉमा विभाजक; RFC 4180 कोट्स, अंदरूनी नई पंक्तियाँ, CRLF और UTF-8 BOM समर्थित हैं।
- **हेडर**: `store,sku,name,sales_qty,stock_qty,in_transit,safety_days,cycle_days,moq,unit_price_cents`। चीनी हेडर उपनाम भी स्वीकार हैं; `name` वैकल्पिक है और छूटने पर SKU से भर जाता है; अतिरिक्त स्तंभ अनदेखे रहते हैं।

```text
store,sku,name,sales_qty,stock_qty,in_transit,safety_days,cycle_days,moq,unit_price_cents
门店,SKU,品名,销量,当前库存,在途,安全天数,补货周期天数,起订量,单价分
```

- **बिक्री विंडो**: `sales_qty` **घोषित विंडो के भीतर** की संचयी माँग है, उसी इकाई में जिसमें स्टॉक है। विंडो टूल का `window_days` आर्ग्युमेंट है, डिफ़ॉल्ट 30।
- **संख्याएँ**: बिक्री, स्टॉक, ट्रांज़िट, सेफ्टी दिन, साइकल दिन, MOQ और इकाई मूल्य गैर-ऋणात्मक पूर्णांक हैं; MOQ कम से कम 1; सेफ्टी और साइकल दिन 3650 तक सीमित; मूल्य पूर्णांक **पैसे** में। ऋणात्मक, भिन्नात्मक, खाली या सीमा-बाहर मान `E_REPL_QTY` हैं।
- **स्टोर-SKU**: एक `(स्टोर, SKU)` जोड़ी प्रति फ़ाइल एक बार आ सकती है; अलग स्टोर एक ही SKU बेच सकते हैं।
- **आकार और स्रोत**: प्रति फ़ाइल अधिकतम 20 MB — इससे बड़ा हो तो स्टोर या श्रेणी से बाँटें। स्रोत उपयोगकर्ता द्वारा बताई गई लोकल CSV है; वह केवल-पढ़ने योग्य है और कभी बदली नहीं जाती।

### आउटपुट

- **`replenish_suggest`**: `{ window_days, source_sha256, totals, items }`। प्रत्येक SKU में दैनिक औसत, कवर दिन, टर्नओवर दिन, लक्ष्य मात्रा, कच्ची खाई, सुझाई गई मात्रा, अनुमानित राशि और `slow_moving`, `stockout_risk`, `stockout_now` चिह्न होते हैं। आइटम स्टोर, जोखिम, मात्रा और SKU से नियतात्मक रूप से क्रमबद्ध होते हैं।
- **`replenish_plan`**: `{ window_days, source_sha256, totals, stores }`। प्रति स्टोर: `sku_count`, `order_lines`, `total_units`, `estimated_value_cents`, जोखिम और धीमी गति की संख्या, तथा `risk_level` (high/medium/low)। स्टोर स्टॉकआउट जोखिम के क्रम में रहते हैं और हर SKU का विवरण बनाए रखते हैं।
- **`replenish_export`**: पुनःपूर्ति ऑर्डर को 13 स्तंभों वाली निश्चित हेडर के साथ `$DSH_HOME/dsh-store-replenish/exports/` में CSV के रूप में लिखता है, और पथ, `sha256`, बाइट तथा पंक्ति संख्या लौटाता है। डिफ़ॉल्ट में केवल धनात्मक सुझाव वाले SKU लिखे जाते हैं; `include_zero=true` बाकी SKU भी समीक्षा हेतु जोड़ देता है।

```text
门店,SKU,品名,当前库存,在途,日均销量,补货周期天数,安全天数,建议补货量,预估金额,缺货风险,滞销,周转天数
```

### नियम

1. दैनिक औसत = `sales_qty / window_days`; `window_days` डिफ़ॉल्ट 30 है और 1–3650 स्वीकार करता है। यह घोषित करता है कि बिक्री स्तंभ का क्या अर्थ है; टूल इतिहास नहीं खींचता।
2. लक्ष्य स्टॉक = `दैनिक औसत × (cycle_days + safety_days)`.
3. खाई = `लक्ष्य − स्टॉक − ट्रांज़िट में`; ट्रांज़िट उपलब्ध स्टॉक में गिना जाता है।
4. सुझाई गई मात्रा = खाई ≤ 0 हो तो 0; अन्यथा `ceil(खाई / moq) × moq`। MOQ पूर्णांकन पूर्णांक अंश/हर से होता है, इसलिए सटीक गुणक फ़्लोटिंग-पॉइंट से अगली श्रेणी में नहीं जाता।
5. टर्नओवर दिन = `स्टॉक / दैनिक औसत`; स्टॉक > 0 और टर्नओवर > 60 दिन तो धीमी गति। बिक्री नहीं पर स्टॉक हो तो `turnover_days: null` (अनंत माना जाता है) और धीमी गति का चिह्न; बिक्री नहीं और स्टॉक नहीं तो चिह्न नहीं।
6. स्टॉकआउट जोखिम = `स्टॉक + ट्रांज़िट में < दैनिक औसत × cycle_days`, यानी उपलब्ध स्टॉक एक साइकल नहीं काटता। `stockout_now=true` अलग से बताता है कि स्टॉक 0 है और माँग धनात्मक है।
7. स्टोर क्रम: `stockout_now` संख्या अवरोही → स्टॉकआउट जोखिम संख्या अवरोही → अनुमानित राशि अवरोही → स्टोर नाम आरोही। जोखिम का वज़न राशि से अधिक है, इसलिए छोटा स्टोर भी पहले आ सकता है।
8. स्टोर के भीतर क्रम: `stockout_now` → स्टॉकआउट जोखिम → पुनःपूर्ति आवश्यक → धीमी गति → अन्य; एक ही श्रेणी में मात्रा अवरोही, फिर SKU आरोही।
9. अनुमानित राशि = `सुझाई गई मात्रा × इकाई मूल्य पैसे में`; API पूर्णांक पैसे लौटाता है और CSV दो दशमलव दिखाता है।
10. `replenish_export` केवल धनात्मक सुझाई गई मात्राएँ लिखता है; ऐसी कोई पंक्ति न हो तो `E_REPL_EMPTY` उठता है। `include_zero=true` के साथ हर SKU लिखा जाता है, जबकि `order_lines` फिर भी केवल धनात्मक पंक्तियाँ गिनता है।

### उदाहरण

यह पंक्ति पेस्ट करें (`package.json` में दिया `dsh.demo.prompt`):

```text
用这份 2 门店 × 8 SKU 的销售库存表，按 30 天窗口算补货建议，汇总成门店补货单并导出补货 CSV。
```

या साथ आया नमूना दोबारा चलाकर गोल्डन फ़ाइल से मिलाएँ (वास्तविक रन — स्क्रीनशॉट इसी कमांड से है):

```sh
node samples/quickstart/run.mjs --check
```

![dsh-store-replenish quickstart का वास्तविक आउटपुट](https://raw.githubusercontent.com/PerryLink/dsh-store-replenish/main/docs/assets/quickstart.png)

नमूना 16 कृत्रिम पंक्तियाँ हैं (2 स्टोर × 8 SKU)। इसमें एक धीमी गति वाला SKU (Chengdu, हैंड सैनिटाइज़र 500 ml, टर्नओवर 100 दिन) और दो स्टॉकआउट-जोखिम वाले SKU (Shanghai, सोडा क्रैकर 400 g और ताज़ा दूध 950 ml) हैं। इसमें सटीक MOQ गुणक (12 → 12), गैर-गुणक (70 → 72), बिल्कुल शून्य खाई (Shanghai, सूखा बिल्ली भोजन) और बिना बिक्री वाला SKU (Chengdu, हैंड सैनिटाइज़र) भी शामिल हैं। गोल्डन फ़ाइल `samples/quickstart/expected/result.json` असल में `node samples/quickstart/run.mjs --json` का आउटपुट है, हाथ से लिखा नहीं; स्क्रीनशॉट `--check` का वास्तविक टर्मिनल आउटपुट है और कमांड तथा आउटपुट हैश `screenshots.json` में दर्ज हैं।

*Observed from `src/plugin/tools.ts:159-168` (`replenish_suggest` की रेंडर पंक्ति) तथा `docs/assets/quickstart.log`*

![dsh-store-replenish quickstart का वास्तविक आउटपुट](https://raw.githubusercontent.com/PerryLink/dsh-store-replenish/main/docs/assets/dsh-store-replenish-demo.gif)

*उसी इलस्ट्रेटिव मॉकअप का एनिमेटेड संस्करण।*

## मापे गए आँकड़े

सार्वजनिक/कृत्रिम स्वीकृति सूट `node scripts/gate.mjs` से दोबारा चलती है (`scripts/lint.mjs` + `scripts/acceptance.mjs` + `ACCEPTANCE.csv` की हर पंक्ति `pass=true`); विवरण `ACCEPTANCE.csv` में है। मौजूदा रिकॉर्ड:

- **टेस्ट**: `node --test test/*.test.mjs` → 121 पास, 0 फेल (15 टेस्ट फ़ाइलें)।
- **गेट**: `node scripts/lint.mjs` → 9 सोर्स फ़ाइलें / 15 टेस्ट फ़ाइलें / 121 टेस्ट / 16 प्रकाशित प्रविष्टियाँ; `node scripts/gate.mjs` → `gate ok: 16 acceptance rows`।
- **गोल्डन**: `node samples/quickstart/run.mjs --check` → `golden samples/quickstart/expected/result.json matches`।
- **नमूने का आकार**: 30-दिन की विंडो में 16 स्टोर-SKU पंक्तियाँ → 11 ऑर्डर पंक्तियाँ, 398 इकाइयाँ, 4,768.80 अनुमानित; Shanghai 6 पंक्तियाँ / 282 इकाइयाँ / 2 स्टॉकआउट जोखिम (medium), Chengdu 5 पंक्तियाँ / 116 इकाइयाँ / 0 जोखिम (low)।

`ACCEPTANCE.csv` की 16 पंक्तियाँ, शब्दशः उद्धृत (पूरी फ़ाइल में `script` और `evidence_sha256` भी हैं):

```csv
req_id,metric,threshold,actual,pass,source,counted
AC-R01,suggest totals,rows=16 stores=2 unique_skus=8 order_lines=11 units=398 value=476880 risk=2 slow=1,rows=16 stores=2 unique_skus=8 order_lines=11 units=398 value=476880 risk=2 slow=1,true,public/synthetic,false
AC-R02,MOQ rounding,苏打=72 牛奶=60 乌龙=30 坚果=12,苏打=72 牛奶=60 乌龙=30 坚果=12,true,public/synthetic,false
AC-R03,stockout and slow flags,risk=上海静安店/SKU-DA-001|上海静安店/SKU-SN-001 slow=成都高新店/SKU-HH-002 now=0,risk=上海静安店/SKU-DA-001|上海静安店/SKU-SN-001 slow=成都高新店/SKU-HH-002 now=0,true,public/synthetic,false
AC-R04,store aggregation,上海=8/6/282/290820/2/medium 成都=8/5/116/186060/0/low,上海=8/6/282/290820/2/medium 成都=8/5/116/186060/0/low,true,public/synthetic,false
AC-R05,store risk order,order=上海静安店/成都高新店,order=上海静安店/成都高新店,true,public/synthetic,false
AC-R06,plan equals suggest totals,totals=same source=same,totals=same source=same,true,public/synthetic,false
AC-R07,replenishment CSV,rows=11 lines=12 stores=2 units=398 value=476880 header=ok hash=ok,rows=11 lines=12 stores=2 units=398 value=476880 header=ok hash=ok,true,public/synthetic,false
AC-R08,include zero,rows=16 slow=1,rows=16 slow=1,true,public/synthetic,false
AC-R09,15-day window,order_lines=14 units=1774 risk=13,order_lines=14 units=1774 risk=13,true,public/synthetic,false
AC-R10,bad quantity,E_REPL_QTY,E_REPL_QTY,true,public/synthetic,false
AC-R11,missing column,E_REPL_CSV_ROW,E_REPL_CSV_ROW,true,public/synthetic,false
AC-R12,empty table,E_REPL_EMPTY,E_REPL_EMPTY,true,public/synthetic,false
AC-R13,export path safety,E_REPL_PATH_INVALID,E_REPL_PATH_INVALID,true,public/synthetic,false
AC-R14,no order to export,E_REPL_EMPTY then rows=1,E_REPL_EMPTY then rows=1,true,public/synthetic,false
AC-R15,first CSV row,上海静安店|SKU-SN-001|苏打饼干 400g|20|10|10.00|7|3|72|928.80|是|否|2.0,上海静安店|SKU-SN-001|苏打饼干 400g|20|10|10.00|7|3|72|928.80|是|否|2.0,true,public/synthetic,false
PS1-QS01,quickstart golden,1/1,1,true,synthetic/quickstart,true
```

`PS1-QS01` (साथ आए नमूने का लोकल पुनरुत्पादन, `counted=true`) को छोड़कर बाकी सभी पंक्तियाँ सार्वजनिक/कृत्रिम fixture जाँचें हैं (`counted=false`); इनमें कोई स्टोर रन नहीं है और कोई आउटपुट गढ़ा नहीं गया। पर्यावरण और हैश [`EVIDENCE.md`](EVIDENCE.md) में हैं।

## कॉन्फ़िगरेशन

इस प्लगइन में कोई Schemastery कॉन्फ़िग कुंजी नहीं है: `cordis.patch.yml` केवल एक पंक्ति (`id: dsh-store-replenish`) `insert` करता है और डिफ़ॉल्ट चल जाते हैं। बदलने योग्य दो एनवायरनमेंट वेरिएबल और चार टूल आर्ग्युमेंट हैं।

| वेरिएबल | डिफ़ॉल्ट | अर्थ |
|---|---|---|
| `DSH_HOME` | होस्ट प्रोसेस का cwd | लोकल लेखन-रूट का आधार; निर्यात `<DSH_HOME>/dsh-store-replenish/exports/` में जाते हैं, अनसेट होने पर `cwd/dsh-store-replenish/exports/` |
| `DSH_STORE_REPLENISH_HOME` | अनसेट | लोकल लेखन-रूट को सीधे बदलता है (टेस्ट के लिए); तब `exports/` बिना अतिरिक्त `dsh-store-replenish` खंड के उसी के नीचे रहता है |

सबसे अधिक उपयोग होने वाले टूल आर्ग्युमेंट:

| आर्ग्युमेंट | डिफ़ॉल्ट | किस पर लागू | अर्थ |
|---|---|---|---|
| `path` | अनिवार्य | तीनों टूल | उपयोगकर्ता द्वारा बताई स्टोर-SKU CSV का पथ; केवल पढ़ा जाता है, कभी फिर से नहीं लिखा जाता |
| `window_days` | `30` | तीनों टूल | `sales_qty` कितने दिनों की संचयी माँग है, 1–3650; सीमा से बाहर `E_REPL_QTY` |
| `filename` | `replenish-<window_days>d.csv` | `replenish_export` | निर्यात फ़ाइल नाम; `^[A-Za-z0-9._-]{1,120}$` से मेल खाना चाहिए और `exports/` के भीतर हल होना चाहिए |
| `include_zero` | `false` | `replenish_export` | `true` पर शून्य सुझाव वाले SKU भी लिखे जाते हैं, ताकि समीक्षक देख सके कि कुछ क्यों नहीं मँगाया गया |

<details>
<summary>त्रुटि कोड और समस्या-निवारण</summary>

| कोड | कब | अगला कदम |
|---|---|---|
| `E_REPL_QTY` | बिक्री/स्टॉक/ट्रांज़िट/सेफ्टी दिन/साइकल दिन/MOQ/मूल्य ऋणात्मक, भिन्नात्मक, खाली या सीमा-बाहर; MOQ 0; `window_days` 1–3650 से बाहर | गैर-ऋणात्मक पूर्णांक दें, MOQ ≥ 1, विंडो 1–3650 |
| `E_REPL_CSV_ROW` | स्तंभ संख्या गलत, हेडर अनुपस्थित या दोहराया गया, स्टोर/SKU खाली, दोहराया स्टोर-SKU जोड़ा, फ़ाइल > 20 MB | उसी पंक्ति को ठीक करें; `(स्टोर, SKU)` अद्वितीय होना चाहिए |
| `E_REPL_EMPTY` | खाली या केवल-हेडर CSV; निर्यात में कोई धनात्मक सुझाव नहीं | जाँचें कि डेटा पंक्तियाँ हैं; `include_zero=true` दें तो सभी SKU दिखेंगे |
| `E_REPL_PATH_INVALID` | इनपुट अनुपस्थित, निर्देशिका, अपठनीय; असुरक्षित निर्यात नाम; लेखन विफल | मौजूद CSV दें; निर्यात में केवल `[A-Za-z0-9._-]` नाम दें |

संदेश का प्रारूप: एक सरल वाक्य, फिर कोड, फिर एक अगला कदम:

```text
<one sentence>（E_REPL_XXX）｜下一步：<one action>｜细节：<optional>
```

लक्षण / कारण / क्रिया के आधार पर निवारण [`TROUBLESHOOTING.md`](TROUBLESHOOTING.md) में है।

</details>

## FAQ

<details>
<summary>मेरी हाथ की गणना से सुझाव एक केस क्यों अलग है?</summary>

क्योंकि यह MOQ तक ऊपर की ओर पूर्णांकित करता है। 70 की खाई और 24 का MOQ हो तो `ceil(70/24)=3`, यानी 70 के बजाय 72। `raw_qty` और `moq` देखें; `suggested_qty` हमेशा MOQ का गुणक होता है।

</details>

<details>
<summary>क्या धीमी गति वाले SKU पुनःपूर्ति से बाहर रहते हैं?</summary>

नहीं। सूत्र पहले है: धनात्मक खाई पर सुझाव फिर भी मिलता है, साथ में `slow_moving=true` चेतावनी के रूप में। व्यवहार में पहले यह देखें कि स्टॉक क्यों रुका है; यह पैकेज केवल चिह्न लगाता है, सुझाव शून्य नहीं करता और खरीद रोकने का निर्णय नहीं लेता।

</details>

<details>
<summary>क्या `window_days` अपने आप पिछले N दिन ले आता है?</summary>

नहीं। यह घोषित करता है कि `sales_qty` स्तंभ कितने दिनों को कवर करता है। 15 देने का मतलब है उसी स्तंभ को 15 दिन की माँग मानना, जिससे दैनिक औसत बढ़ जाता है। टूल न इतिहास पढ़ता है, न किसी बाहरी सिस्टम को कॉल करता है।

</details>

<details>
<summary>ट्रांज़िट स्टॉक में गिना जाता है या टर्नओवर में?</summary>

ट्रांज़िट उपलब्ध स्टॉक में गिना जाता है (खाई घटाता है और स्टॉकआउट जोखिम को प्रभावित करता है), पर **टर्नओवर में नहीं**। टर्नओवर केवल मौजूदा स्टॉक और दैनिक औसत देखता है।

</details>

<details>
<summary>`stockout_risk` और `stockout_now` में क्या अंतर है?</summary>

`stockout_now` का अर्थ है स्टॉक पहले से 0 है और माँग धनात्मक है। `stockout_risk` का अर्थ है स्टॉक + ट्रांज़िट अगली पुनःपूर्ति तक नहीं चलता (`< दैनिक औसत × cycle_days`)। अधिक ट्रांज़िट होने पर `stockout_now=true` और `stockout_risk=false` दोनों हो सकते हैं।

</details>

<details>
<summary>क्या यह मेरी फ़ाइल बदलता या अपलोड करता है?</summary>

नहीं। बताई गई CSV पढ़ता है, केवल `$DSH_HOME/dsh-store-replenish/exports/` में लिखता है, और कभी नेटवर्क, मॉडल कॉल या अपलोड नहीं करता। स्रोत CSV नहीं बदलती।

</details>

<details>
<summary>क्या यह सीधे Excel पढ़ सकता है या खरीद सिस्टम से जुड़ सकता है?</summary>

नहीं। केवल CSV; खरीद ऑर्डर नहीं बनाता, ERP/POS/WMS को कॉल नहीं करता और कोई संदेश नहीं भेजता। निर्यात की गई CSV अपनी मौजूदा प्रक्रिया को दें और समीक्षा करें।

</details>

## सुरक्षा सीमाएँ

- **कोई नेटवर्क नहीं, कोई मॉडल कॉल नहीं।** सोर्स में कोई `fetch` / HTTP / DNS / WebSocket कॉल नहीं; `package.json` का डेमो मेटाडेटा `network: false` और `external: []` घोषित करता है। इनपुट और आउटपुट लोकल ही रहते हैं।
- **स्रोत फ़ाइल केवल-पढ़ने योग्य।** केवल बताई गई CSV पढ़ी जाती है, कभी फिर से नहीं लिखी जाती; लेखन केवल `<DSH_HOME>/dsh-store-replenish/exports/` के तहत पुनःपूर्ति CSV में होता है।
- **निर्यात पथ सीमित।** नाम `^[A-Za-z0-9._-]{1,120}$` से मेल खाना चाहिए और हल किया गया पथ `exports/` के `realpath` के नीचे रहना चाहिए; traversal, symlink रीडायरेक्ट और निरपेक्ष पथ सभी `E_REPL_PATH_INVALID` हैं।
- **इनपुट सीमित।** प्रति फ़ाइल अधिकतम 20 MB; खाली फ़ाइल `E_REPL_EMPTY`; निर्देशिका या अपठनीय पथ `E_REPL_PATH_INVALID`; गलत स्तंभ, हेडर या दोहराया स्टोर-SKU `E_REPL_CSV_ROW`।
- **पूर्णांक गणना।** इकाइयाँ और धन पूर्णांक हैं (धन पैसे में) और MOQ पूर्णांकन पूर्णांक अंश/हर से होता है, ताकि सटीक गुणक फ़्लोटिंग-पॉइंट से अगली श्रेणी में न जाए।
- **ज़ोर से विफल, कोई छिपी सतह नहीं।** चारों कोड एक सरल वाक्य और एक अगले कदम में बदल जाते हैं; कुछ भी चुपचाप कम नहीं होता और कोई आउटपुट गढ़ा नहीं जाता। यह कोई कमांड, क्लाइंट स्लॉट, `webServer` रूट या सर्विस कुंजी पंजीकृत नहीं करता — होस्ट केवल `tools` इंजेक्ट करता है।

## अनुमतियाँ और डेटा

- **पढ़ता है**: उपयोगकर्ता द्वारा बताई स्टोर-SKU बिक्री/इन्वेंटरी CSV (नमूना: `samples/quickstart/input/store-replenish.csv`); और कुछ नहीं।
- **लिखता है**: केवल `$DSH_HOME/dsh-store-replenish/exports/` (पुनःपूर्ति CSV); स्रोत CSV नहीं बदलती।
- **नेटवर्क**: नहीं।
- **बाहरी सिस्टम**: कोई नहीं।
- **जोखिम स्तर**: `replenish_suggest` और `replenish_plan` **R0** (केवल पढ़ना) हैं; `replenish_export` **R1** (लोकल लेखन, केवल `exports/`) है। टेस्ट में `DSH_STORE_REPLENISH_HOME` लोकल लेखन-रूट बदल सकता है; डिफ़ॉल्ट ठीक `$DSH_HOME/dsh-store-replenish` है।
- **डेटा सीमा**: केवल सार्वजनिक/कृत्रिम नमूने; कोई स्टोर डेटा, उत्पाद डेटा या बिक्री साक्ष्य नहीं।

## ज्ञात सीमाएँ

- **कोई ऑर्डर या ट्रांसफ़र नहीं:** केवल सुझाव और लोकल CSV; खरीद, ERP/POS/WMS एकीकरण या संदेश नहीं।
- **एक वेयरहाउस/एक करेंसी:** इनपुट में वेयरहाउस, करेंसी या कर स्तंभ नहीं; फ़ाइलें बाँटें या स्रोत सिस्टम में बदलें।
- **सेफ्टी दिन इनपुट हैं:** कोई माँग पूर्वानुमान, मौसम, प्रमोशन, सर्विस लेवल या EOQ ऑप्टिमाइज़ेशन नहीं।
- **कोई शेल्फ लाइफ़/बैच नहीं:** एक्सपायरी, बैच, सीरियल, FIFO या शॉर्टेज मॉडलिंग नहीं।
- **विंडो घोषित है:** `sales_qty` `window_days` दिनों को कवर करता है; टूल इतिहास नहीं खींचता।
- **टर्नओवर एक चिह्न है:** धीमी गति केवल 60-दिन की सीमा से; खरीद रोकना, क्लीयरेंस या वापसी आपका निर्णय है।
- **केवल CSV:** Excel/PDF/इमेज नहीं और OCR नहीं।
- निर्यातित CSV RFC 4180 उद्धरण करता है और Excel सूत्र उपसर्गों को प्रारंभिक `'` से न्यूट्रल करता है (सादे अंक वैसे ही रहते हैं)।
- **पूर्णांक माप:** केवल पूर्णांक इकाइयाँ और पूर्णांक पैसे; खंडित केस, तौल वाला माल या दशमलव माप नहीं।
- **केवल सार्वजनिक/कृत्रिम:** alpha/partial, not counted, GA या उत्पादन-उपयोग का दावा नहीं; `ACCEPTANCE.csv` में केवल `PS1-QS01` `counted=true` है।

## अन्य DSH प्लगइनों के साथ इंटरऑपरेबिलिटी

यह प्लगइन अन्य प्लगइनों में **दखल नहीं देता**:

- **टूल नाम नेमस्पेस में।** तीनों टूल `replenish_*` के नीचे हैं; किसी अंतर्निहित टूल या अन्य प्लगइन का नंगा नाम पंजीकृत नहीं होता।
- **होस्ट सतह नहीं लेता।** कोई कमांड, क्लाइंट स्लॉट, `webServer` रूट या सर्विस कुंजी पंजीकृत नहीं; `inject` केवल `tools` है और टूल की उपस्थिति होस्ट अनुबंध से तय होती है।
- **पैच परत केवल `insert` करती है।** `cordis.patch.yml` अपनी ही पंक्ति डालता है और किसी अंतर्निहित पंक्ति का `config` कभी नहीं लिखता।
- **कोई ग्लोबल बदलाव नहीं।** प्रोटोटाइप नहीं बदलता, ग्लोबल fetch dispatcher नहीं हटाता; केवल `DSH_HOME` और `DSH_STORE_REPLENISH_HOME` पढ़ता है।
- **पूरक भूमिकाएँ।** उत्पाद मास्टर-डेटा सत्यापन [`dsh-pim-lint`](https://github.com/PerryLink/dsh-pim-lint) का और लिस्टिंग जाँच [`dsh-pim-listing`](https://github.com/PerryLink/dsh-pim-listing) का काम है; दोनों स्वतंत्र पैकेज हैं, ज़रूरत पर इंस्टॉल करें।

## संगतता

| सतह | स्थिति |
|---|---|
| Harness | DeepSeek Harness `>=0.2.1-rc.3 <0.4.0 \|\| >=0.2.3-0 <0.3.0-0` (`package.json` का `engines.dsh`) |
| Node | `>=24.9.0 <25` (`.nvmrc`: 24) |
| प्लेटफ़ॉर्म | जहाँ DSH चले; केवल लोकल फ़ाइलें |
| डेटा | कोई नेटवर्क नहीं, कोई मॉडल कॉल नहीं, कोई अपलोड नहीं |

## इकोसिस्टम और गुणवत्ता

- [dshfind प्लगइन पेज](https://dshfind.com/plugins/PerryLink/dsh-store-replenish) (इंस्टॉल और रैंकिंग)
- दस्तावेज़: [`TROUBLESHOOTING.md`](TROUBLESHOOTING.md) (लक्षण / कारण / क्रिया) · [`EVIDENCE.md`](EVIDENCE.md) (पर्यावरण, कमांड परिणाम और हैश)
- सूचकांक: [डोमेन सूचकांक](https://perrylink.github.io/dsh-plugins/) · [इकोसिस्टम ज्ञान-कोश](https://perrylink.github.io/dsh-plugin-guide/) (प्लगइन विकास गाइड · चयन डेटा · रखरखाव मानदंड)

### संबंधित कार्य

- [dsh-pim-lint](https://github.com/PerryLink/dsh-pim-lint) (उत्पाद मास्टर-डेटा सत्यापन) · [dsh-pim-listing](https://github.com/PerryLink/dsh-pim-listing) (उत्पाद लिस्टिंग जाँच)

## डेवलपमेंट

```sh
pnpm install --frozen-lockfile
pnpm build && pnpm lint && pnpm typecheck
node --test test/*.test.mjs
node scripts/gate.mjs                    # lint + स्वीकृति + ACCEPTANCE.csv की हर पंक्ति pass में
node samples/quickstart/run.mjs --check  # कृत्रिम नमूना, quickstart ok छापना चाहिए
```

TypeScript सोर्स `src/` में है (`src/core/` में CSV पार्सिंग, पुनःपूर्ति गणना, MOQ पूर्णांकन, पूर्णांक-पैसे धन, निर्यात और पथ सुरक्षा; `src/plugin/` में होस्ट सतह और टूल पंजीकरण), बिल्ड आउटपुट `lib/` में; साथ आया नमूना `samples/quickstart/` में। वर्तमान संस्करण `0.2.10` (`package.json` के अनुरूप)। टेस्ट `node --test test/*.test.mjs` से चलते हैं; सार्वजनिक नमूना न होने पर skip सामान्य है, विफलता नहीं।

README का hero अब **वास्तविक टूल-परिणाम कार्ड स्क्रीनशॉट** है, `docs/assets/dsh-store-replenish-tool-card-2026-12-13.png`: `replenish_suggest` रेपो में शामिल नमूने `samples/quickstart/input/store-replenish.csv` पर वास्तव में चलाया गया (`tool.execute()` + `tool.output.render()` का स्थानीय निष्पादन, `samples/quickstart/run.mjs` वाला ही निर्माण-पथ); इसका आउटपुट `make-session.mjs` से होस्ट-सत्यापित v4 सत्र fixture बना, अलग `DSH_HOME` में DSH dsh-v0.3.0-rc.1 Web UI ने रेंडर किया और Playwright से स्क्रीनशॉट लिया गया (2026-12-13; कैप्चर पाइपलाइन: [`00-live/fleet-2026-12-13/assets/toolview-capture/README.md`](https://github.com/PerryLink/deepseek-community-hub/blob/main/00-live/fleet-2026-12-13/assets/toolview-capture/README.md))। संरचना आरेख अब भी [`scripts/gen-readme-assets.py`](scripts/gen-readme-assets.py) से बनता है (हाथ से लिखा SVG, हल्का/गहरा, दोबारा चलाया जा सकता है); पुराने प्रोग्रामेटिक hero, फ़्लो डायग्राम और डेमो चित्र बाहरी लिंक के लिए `docs/assets/` में बने रहते हैं और इलस्ट्रेटिव mockups ही हैं।

Topics: `deepseek-harness`, `dsh`, `dsh-plugin`, `retail`, `replenishment`, `inventory`, `stockout`, `store-ops`, `csv`, `perrylink`

## परिवार और आभार

यह परियोजना [PerryLink](https://github.com/PerryLink) द्वारा अनुरक्षित DeepSeek Harness प्लगइन परिवार का हिस्सा है (सभी Apache-2.0)। अगर यह उपयोगी लगे तो **एक स्टार अगले व्यक्ति को इसे खोजने में मदद करता है** — इससे कोई सुविधा अनलॉक नहीं होती।

- [@PerryLink](https://github.com/PerryLink) — निर्माता और अनुरक्षक: पुनःपूर्ति सूत्र और पूर्णांक MOQ पूर्णांकन, स्टोर क्रम और जोखिम चिह्न, निश्चित 13-स्तंभ पुनःपूर्ति CSV, quickstart और स्वीकृति सूट, तथा पाँच-भाषा दस्तावेज़।

<details>
<summary>सभी प्लगइन खोलें</summary>

| प्लगइन | स्थिति |
|---|---|
| **[dsh-aqua-input-check](https://github.com/PerryLink/dsh-aqua-input-check)** |  |
| **[dsh-archive-check](https://github.com/PerryLink/dsh-archive-check)** |  |
| **[dsh-auto-review](https://github.com/PerryLink/dsh-auto-review)** |  |
| **[dsh-autotier](https://github.com/PerryLink/dsh-autotier)** | 🧊 फ़्रोज़न — रिपॉज़िटरी README देखें |
| **[dsh-background-agents](https://github.com/PerryLink/dsh-background-agents)** | 🚫 सेवानिवृत्त — रिपॉज़िटरी README देखें |
| **[dsh-bid-ca-precheck](https://github.com/PerryLink/dsh-bid-ca-precheck)** |  |
| **[dsh-bid-qual-check](https://github.com/PerryLink/dsh-bid-qual-check)** |  |
| **[dsh-budget](https://github.com/PerryLink/dsh-budget)** | 🧊 फ़्रोज़न — रिपॉज़िटरी README देखें |
| **[dsh-cert-mcp](https://github.com/PerryLink/dsh-cert-mcp)** | 🧊 फ़्रोज़न — रिपॉज़िटरी README देखें |
| **[dsh-check-pack](https://github.com/PerryLink/dsh-check-pack)** |  |
| **[dsh-checkpoint-rewind](https://github.com/PerryLink/dsh-checkpoint-rewind)** |  |
| **[dsh-claude-move](https://github.com/PerryLink/dsh-claude-move)** | 🧊 फ़्रोज़न — रिपॉज़िटरी README देखें |
| **[dsh-click](https://github.com/PerryLink/dsh-click)** |  |
| **[dsh-clinic](https://github.com/PerryLink/dsh-clinic)** |  |
| **[dsh-codemod](https://github.com/PerryLink/dsh-codemod)** |  |
| **[dsh-community-bench](https://github.com/PerryLink/dsh-community-bench)** | 🧊 फ़्रोज़न — रिपॉज़िटरी README देखें |
| **[dsh-composer-history](https://github.com/PerryLink/dsh-composer-history)** |  |
| **[dsh-contract-stance](https://github.com/PerryLink/dsh-contract-stance)** |  |
| **[dsh-customs-doc-check](https://github.com/PerryLink/dsh-customs-doc-check)** |  |
| **[dsh-data-quality](https://github.com/PerryLink/dsh-data-quality)** | 🧊 फ़्रोज़न — रेपो README देखें |
| **[dsh-defend](https://github.com/PerryLink/dsh-defend)** | 🧊 फ़्रोज़न — रिपॉज़िटरी README देखें |
| **[dsh-demurrage-ledger](https://github.com/PerryLink/dsh-demurrage-ledger)** |  |
| **[dsh-dida](https://github.com/PerryLink/dsh-dida)** |  |
| **[dsh-doublecheck](https://github.com/PerryLink/dsh-doublecheck)** |  |
| **[dsh-draw](https://github.com/PerryLink/dsh-draw)** | 🧊 फ़्रोज़न — रिपॉज़िटरी README देखें |
| **[dsh-drill-script-check](https://github.com/PerryLink/dsh-drill-script-check)** |  |
| **[dsh-eia-guide-check](https://github.com/PerryLink/dsh-eia-guide-check)** |  |
| **[dsh-emergency-plan](https://github.com/PerryLink/dsh-emergency-plan)** |  |
| **[dsh-essay-rubric-check](https://github.com/PerryLink/dsh-essay-rubric-check)** |  |
| **[dsh-evidence-check](https://github.com/PerryLink/dsh-evidence-check)** |  |
| **[dsh-export-ctl-check](https://github.com/PerryLink/dsh-export-ctl-check)** |  |
| **[dsh-fast](https://github.com/PerryLink/dsh-fast)** |  |
| **[dsh-fmea-table-check](https://github.com/PerryLink/dsh-fmea-table-check)** |  |
| **[dsh-forecast-penalty](https://github.com/PerryLink/dsh-forecast-penalty)** |  |
| **[dsh-fund-research](https://github.com/PerryLink/dsh-fund-research)** |  |
| **[dsh-github-bot](https://github.com/PerryLink/dsh-github-bot)** |  |
| **[dsh-gongwen-flow-check](https://github.com/PerryLink/dsh-gongwen-flow-check)** |  |
| **[dsh-gongwen-word-check](https://github.com/PerryLink/dsh-gongwen-word-check)** |  |
| **[dsh-guard-plan-qc](https://github.com/PerryLink/dsh-guard-plan-qc)** |  |
| **[dsh-hazchem-check](https://github.com/PerryLink/dsh-hazchem-check)** |  |
| **[dsh-hazplan-check](https://github.com/PerryLink/dsh-hazplan-check)** |  |
| **[dsh-hidden-risk-map](https://github.com/PerryLink/dsh-hidden-risk-map)** |  |
| **[dsh-hs-classify](https://github.com/PerryLink/dsh-hs-classify)** |  |
| **[dsh-icd-rule-check](https://github.com/PerryLink/dsh-icd-rule-check)** |  |
| **[dsh-industry-research](https://github.com/PerryLink/dsh-industry-research)** |  |
| **[dsh-lawcite-adapter](https://github.com/PerryLink/dsh-lawcite-adapter)** |  |
| **[dsh-laya](https://github.com/PerryLink/dsh-laya)** |  |
| **[dsh-lc-doc-check](https://github.com/PerryLink/dsh-lc-doc-check)** |  |
| **[dsh-learning-gap-check](https://github.com/PerryLink/dsh-learning-gap-check)** |  |
| **[dsh-library](https://github.com/PerryLink/dsh-library)** |  |
| **[dsh-local-ai](https://github.com/PerryLink/dsh-local-ai)** |  |
| **[dsh-lsp-actions](https://github.com/PerryLink/dsh-lsp-actions)** |  |
| **[dsh-mask](https://github.com/PerryLink/dsh-mask)** |  |
| **[dsh-mcp-panel](https://github.com/PerryLink/dsh-mcp-panel)** |  |
| **[dsh-medrec-qc](https://github.com/PerryLink/dsh-medrec-qc)** |  |
| **[dsh-memento](https://github.com/PerryLink/dsh-memento)** | 🧊 फ़्रोज़न — रेपो README देखें |
| **[dsh-nsfc-form-check](https://github.com/PerryLink/dsh-nsfc-form-check)** |  |
| **[dsh-nurse-record-check](https://github.com/PerryLink/dsh-nurse-record-check)** |  |
| **[dsh-observe](https://github.com/PerryLink/dsh-observe)** |  |
| **[dsh-origin-rvc-check](https://github.com/PerryLink/dsh-origin-rvc-check)** |  |
| **[dsh-ota-review-check](https://github.com/PerryLink/dsh-ota-review-check)** |  |
| **[dsh-output-styles](https://github.com/PerryLink/dsh-output-styles)** |  |
| **[dsh-paper-doc-adapter](https://github.com/PerryLink/dsh-paper-doc-adapter)** |  |
| **[dsh-param-repair](https://github.com/PerryLink/dsh-param-repair)** |  |
| **[dsh-permission-rules](https://github.com/PerryLink/dsh-permission-rules)** |  |
| **[dsh-permit-report-check](https://github.com/PerryLink/dsh-permit-report-check)** |  |
| **[dsh-phocinae](https://github.com/PerryLink/dsh-phocinae)** |  |
| **[dsh-phone-inbox](https://github.com/PerryLink/dsh-phone-inbox)** |  |
| **[dsh-pipeline-check](https://github.com/PerryLink/dsh-pipeline-check)** |  |
| **[dsh-pleading-draft](https://github.com/PerryLink/dsh-pleading-draft)** |  |
| **[dsh-policy-brief-draft](https://github.com/PerryLink/dsh-policy-brief-draft)** |  |
| **[dsh-power-loss-split](https://github.com/PerryLink/dsh-power-loss-split)** |  |
| **[dsh-power-ticket-check](https://github.com/PerryLink/dsh-power-ticket-check)** |  |
| **[dsh-ppap-check](https://github.com/PerryLink/dsh-ppap-check)** |  |
| **[dsh-primer](https://github.com/PerryLink/dsh-primer)** |  |
| **[dsh-protest-deadline](https://github.com/PerryLink/dsh-protest-deadline)** |  |
| **[dsh-railway-window](https://github.com/PerryLink/dsh-railway-window)** |  |
| **[dsh-reach](https://github.com/PerryLink/dsh-reach)** | 🧊 फ़्रोज़न — रिपॉज़िटरी README देखें |
| **[dsh-repair-order-qc](https://github.com/PerryLink/dsh-repair-order-qc)** |  |
| **[dsh-research-report](https://github.com/PerryLink/dsh-research-report)** |  |
| **[dsh-review-reply-check](https://github.com/PerryLink/dsh-review-reply-check)** |  |
| **[dsh-rulefile-check](https://github.com/PerryLink/dsh-rulefile-check)** |  |
| **[dsh-safety-brief-check](https://github.com/PerryLink/dsh-safety-brief-check)** |  |
| **[dsh-scaffold](https://github.com/PerryLink/dsh-scaffold)** |  |
| **[dsh-score](https://github.com/PerryLink/dsh-score)** | 🧊 फ़्रोज़न — रेपो README देखें |
| **[dsh-security-pack](https://github.com/PerryLink/dsh-security-pack)** |  |
| **[dsh-session-pin](https://github.com/PerryLink/dsh-session-pin)** | 🚫 सेवानिवृत्त — रिपॉज़िटरी README देखें |
| **[dsh-session-sync](https://github.com/PerryLink/dsh-session-sync)** |  |
| **[dsh-site-log-check](https://github.com/PerryLink/dsh-site-log-check)** |  |
| **[dsh-soe-decision-check](https://github.com/PerryLink/dsh-soe-decision-check)** |  |
| **[dsh-soilwater-check](https://github.com/PerryLink/dsh-soilwater-check)** |  |
| **[dsh-sop-sync-check](https://github.com/PerryLink/dsh-sop-sync-check)** |  |
| **[dsh-spc-gbt-adapter](https://github.com/PerryLink/dsh-spc-gbt-adapter)** |  |
| **[dsh-talk](https://github.com/PerryLink/dsh-talk)** |  |
| **[dsh-team-rooms](https://github.com/PerryLink/dsh-team-rooms)** | 🚫 सेवानिवृत्त — रिपॉज़िटरी README देखें |
| **[dsh-tender-extract](https://github.com/PerryLink/dsh-tender-extract)** |  |
| **[dsh-tender-matrix](https://github.com/PerryLink/dsh-tender-matrix)** |  |
| **[dsh-test-drive](https://github.com/PerryLink/dsh-test-drive)** |  |
| **[dsh-warranty-calc](https://github.com/PerryLink/dsh-warranty-calc)** |  |

</details>

## लाइसेंस

[LICENSE](LICENSE) (Apache License 2.0) © 2026 dsh-store-replenish contributors; `NOTICE` और `THIRD-PARTY-NOTICES` भी देखें।

<p align="center"><sub>Apache-2.0 · समुदाय प्लगइन, DeepSeek से संबद्ध नहीं।</sub></p>
