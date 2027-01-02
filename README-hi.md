# dsh-store-replenish

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

स्थानीय फ़ाइलों से स्टोर-SKU पुनःपूर्ति सुझाव, प्रति-स्टोर पुनःपूर्ति योजनाएँ, और फ़ॉर्मूला-सुरक्षित पुनःपूर्ति CSV एक्सपोर्ट।

![dsh-store-replenish tool card](docs/assets/dsh-store-replenish-tool-card-2026-12-13.png)

## अवलोकन

`dsh-store-replenish` खुदरा श्रृंखलाओं और मल्टी-स्टोर इन्वेंट्री टीमों के लिए एक स्थानीय DeepSeek Harness (DSH) प्लगइन है। यह 10-कॉलम वाली स्टोर-SKU बिक्री और इन्वेंट्री CSV पढ़ता है, MOQ-राउंडेड पुनःपूर्ति मात्राओं की गणना करता है, स्टॉकआउट और धीमी गति वाले जोखिमों को फ़्लैग करता है, तात्कालिकता के अनुसार प्रति-स्टोर योजनाएँ समेकित करता है, और एक मानकीकृत 13-कॉलम CSV एक्सपोर्ट करता है।

## त्वरित शुरुआत

### 1. प्लगइन इंस्टॉल करें

```bash
dsh plugin add dsh-store-replenish
```

### 2. बंडल किए गए नमूने के साथ चलाएँ

चैट में DeepSeek Harness से पूछें:

> Using the bundled 2-store × 8-SKU sales and inventory CSV, calculate 30-day replenishment suggestions, summarize per-store plans, and export the replenishment CSV.

प्लगइन `samples/quickstart/input/store-replenish.csv` पढ़ता है, स्टॉकआउट जोखिमों को फ़्लैग करता है, और पुनःपूर्ति CSV को `$DSH_HOME/dsh-store-replenish/exports/` में एक्सपोर्ट करता है।

![dsh-store-replenish quickstart example](docs/assets/quickstart.png)

## मुख्य क्षमताएँ

- **निश्चित पुनःपूर्ति गणित**: `replenish_suggest` `target = avg_daily * (cycle_days + safety_days)` की गणना करता है, `stock_qty + in_transit` घटाता है, और `moq` के पूर्णांक गुणज तक ऊपर राउंड करता है।
- **इन्वेंट्री जोखिम फ़्लैग**: स्वचालित रूप से `stockout_now`, `stockout_risk`, और `slow_moving` (>60 दिनों का स्टॉक कवर) टैग करता है।
- **प्राथमिकता-क्रमबद्ध स्टोर योजनाएँ**: `replenish_plan` प्रति स्टोर समेकित करता है और `stockout_now` → `stockout_risk` → पुनःपूर्ति मूल्य → स्टोर नाम के अनुसार क्रमबद्ध करता है।
- **फ़ॉर्मूला-सुरक्षित CSV एक्सपोर्ट**: `replenish_export` एक निश्चित 13-कॉलम CSV (`include_zero` डिफ़ॉल्ट `false`) लिखता है, स्प्रेडशीट फ़ॉर्मूला प्रीफ़िक्स को निष्क्रिय करता है, और एक `sha256` डाइजेस्ट लौटाता है।

## यह कैसे काम करता है

शून्य रनटाइम निर्भरताओं और पूर्ण ऑफ़लाइन निष्पादन के साथ, प्लगइन 10-कॉलम CSV को पार्स करता है (अंग्रेज़ी हेडर और चीनी उपनाम दोनों स्वीकार करता है), SKU-स्तरीय अंतर और जोखिम टैग की गणना करता है, स्टोर योग समेकित करता है, और स्थानीय एक्सपोर्ट डायरेक्टरी में सत्यापित CSV एक्सपोर्ट लिखता है।

![dsh-store-replenish workflow](docs/assets/dsh-store-replenish-flow-v5-light.svg)

## कमांड, टूल और UI

| टूल | जोखिम स्तर | उद्देश्य |
|---|---|---|
| `replenish_suggest` | R0 (केवल-पठन) | दिए गए `window_days` के लिए प्रति-SKU पुनःपूर्ति मात्राएँ और जोखिम फ़्लैग की गणना करता है |
| `replenish_plan` | R0 (केवल-पठन) | स्टॉकआउट तात्कालिकता और मूल्य के अनुसार क्रमबद्ध प्रति-स्टोर पुनःपूर्ति ऑर्डर समेकित करता है |
| `replenish_export` | R1 (स्थानीय लेखन) | स्थानीय एक्सपोर्ट डायरेक्टरी में निश्चित 13-कॉलम CSV एक्सपोर्ट करता है और उसका `sha256` लौटाता है |

पूर्ण CSV स्कीमा, फ़ॉर्मूले और त्रुटि कोड के लिए [docs/configuration.md](docs/configuration.md) देखें।

## कॉन्फ़िगरेशन

बिना किसी कॉन्फ़िग फ़ाइल के तुरंत काम करता है। डिफ़ॉल्ट एक्सपोर्ट रूट (`$DSH_HOME/dsh-store-replenish`) को ओवरराइड करने के लिए `DSH_STORE_REPLENISH_HOME` सेट करें। पूर्ण विवरण [docs/configuration.md](docs/configuration.md) में हैं।

## सुरक्षा सीमाएँ, अनुमतियाँ और ज्ञात सीमाएँ

- **केवल ऑफ़लाइन**: कोई नेटवर्क अनुरोध नहीं करता और किसी बाहरी ERP/POS API से नहीं जुड़ता।
- **इनपुट आकार सीमा**: **20 MB** तक की CSV फ़ाइलें समर्थित हैं।
- **पथ सीमा और CSV सुरक्षा**: एक्सपोर्ट स्प्रेडशीट फ़ॉर्मूला निष्क्रियकरण के साथ `$DSH_HOME/dsh-store-replenish/exports/` तक सीमित हैं।
- **फ़ेल-फ़ास्ट सत्यापन**: अमान्य मात्राएँ (`E_REPL_QTY`), ख़राब पंक्तियाँ (`E_REPL_CSV_ROW`), खाली फ़ाइलें (`E_REPL_EMPTY`), और अमान्य पथ (`E_REPL_PATH_INVALID`) तुरंत विफल हो जाते हैं।

## संगतता

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (`0.4.1-alpha.1` PTC डिफ़ॉल्ट मोड समर्थित) · Node.js `^24.22.3 || >=26.13.1` · शून्य रनटाइम निर्भरताएँ
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> npm कुल डाउनलोड: **2,947** (2026-11-02 से 2026-12-21, [आधिकारिक API](https://api.npmjs.org/downloads/point/2026-11-02:2026-12-21/dsh-store-replenish); npm आधिकारिक गणना, CI/मिरर/बॉट सहित)
<!-- /automd:npm-downloads -->

## एक्सटेंशन और उन्नत उपयोग

- प्रचार अवधि की मांग की तुलना स्थिर मांग से करने के लिए `window_days` (`1–3650`, डिफ़ॉल्ट `30`) समायोजित करें।
- जब आपको शून्य-ऑर्डर पंक्तियों सहित पूर्ण SKU स्नैपशॉट चाहिए, तो `replenish_export` को `include_zero: true` पास करें।
- एक्सपोर्ट किए गए CSV को सीधे डाउनस्ट्रीम ऑर्डरिंग या अनुमोदन सिस्टम में फ़ीड करें।

## अक्सर पूछे जाने वाले प्रश्न

**प्रश्न: क्या चीनी CSV कॉलम हेडर समर्थित हैं?**
उत्तर: हाँ। सभी 10 आवश्यक कॉलम मानक अंग्रेज़ी हेडर और चीनी उपनाम दोनों का समर्थन करते हैं ([docs/configuration.md](docs/configuration.md) देखें)।

**प्रश्न: इकाई मूल्य सेंट (`unit_price_cents`) में क्यों संग्रहीत होते हैं?**
उत्तर: पूर्णांक सेंट स्टोर-स्तरीय योग में फ़्लोटिंग-पॉइंट राउंडिंग त्रुटि को रोकते हैं।

**प्रश्न: एक्सपोर्ट की गई CSV से शून्य-पुनःपूर्ति SKU क्यों हटा दिए जाते हैं?**
उत्तर: `include_zero` डिफ़ॉल्ट रूप से `false` है; हर SKU को शामिल करने के लिए `include_zero: true` सेट करें।

## इकोसिस्टम और इंटरऑपरेबिलिटी

- स्टोर पुनःपूर्ति की गणना करने से पहले बहु-फ़ॉर्मेट परिचालन स्प्रेडशीट को सामान्यीकृत करने के लिए [dsh-table-ingest](https://github.com/PerryLink/dsh-table-ingest) के साथ काम करता है।
- [docs/family.md](docs/family.md) में सभी 99 PerryLink DSH प्लगइन ब्राउज़ करें।

## विकास और लाइसेंस

```bash
pnpm install
pnpm run check
```

`pnpm run check` `pnpm run lint && pnpm run typecheck && pnpm test && pnpm run check:readmes && pnpm gate` निष्पादित करता है।

[Apache-2.0](LICENSE) के तहत लाइसेंस प्राप्त।

<!-- automd:footer -->
<!-- /automd:footer -->
