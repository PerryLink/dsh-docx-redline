<div align="center">

<img src="https://raw.githubusercontent.com/PerryLink/dsh-docx-redline/main/docs/assets/dsh-docx-redline-tool-card-2026-12-13.png" width="100%" alt="dsh-docx-redline का वास्तविक टूल-परिणाम कार्ड: DeepSeek Harness Web UI में doc_inspect कॉल खुला हुआ, उसके इनपुट आर्ग्युमेंट और टूल का वास्तविक आउटपुट">

<sub>वास्तविक स्क्रीनशॉट (2026-12-13, DSH <code>dsh-v0.3.0-rc.1</code>): <code>doc_inspect</code> टूल-परिणाम का Web UI रेंडर — इनपुट में <code>samples/quickstart/input/contract-v1.docx</code> का निरपेक्ष पाथ और आउटपुट में टूल का वास्तविक पैकेज-संरचना सारांश (<code>(3760 B): p=11 tbl=1 hdr=1 ftr=1 fields=1</code>); उसी टर्न में दूसरा वास्तविक <code>doc_inspect</code> कॉल (contract-v2.docx, 3904 B, 12 पैराग्राफ़), <code>doc_change_summary</code> (3 ट्रैक्ड रिवीज़न: 2 इन्सर्शन / 1 डिलीशन) और <code>redline_diff</code> (पैराग्राफ़ अंतर +2 / -1) भी हुआ। सत्र वास्तविक टूल-आउटपुट से बनाए fixture से लोड हुआ, कोई mockup नहीं।</sub>

# dsh-docx-redline

वर्तमान संस्करण `0.2.13`।

**DOCX संरचना जाँचें, हिस्सा-दर-हिस्सा समान राउंडट्रिप सत्यापित करें, और दो संस्करणों का पैराग्राफ़-दर-पैराग्राफ़ अंतर निकालें — पूरी तरह स्थानीय, बिना नेटवर्क।**

DeepSeek Harness के लिए DOCX संरचना-निरीक्षण और टेक्स्ट-डिफ़ प्लगइन: स्थानीय `.docx` OOXML पैकेज पढ़ता है, हिस्सा-दर-हिस्सा SHA-256 और 13 संरचना गणनाएँ लौटाता है, और ज़रूरत पड़ने पर राउंडट्रिप सत्यापन, संशोधन सारांश, रिलेशनशिप जाँच और एक ही रन में टेक्स्ट रिप्लेस जोड़ता है।

अंतिम सत्यापन: DeepSeek Harness `dsh-v0.3.0-rc.4` (2026-12-18).

[इंस्टॉल](#तीन-चरणों-में-शुरुआत) · [कॉन्फ़िगरेशन](#कॉन्फ़िगरेशन) · [FAQ](#faq) · [简体中文](README.md) · [English](README-en.md) · [Español](README-es.md) · [Português](README-pt.md) · [हिन्दी](README-hi.md)

[![License](https://img.shields.io/badge/license-Apache--2.0-3366CC?style=flat-square&labelColor=2B3245)](LICENSE)
[![DSH](https://img.shields.io/badge/DSH-%3E%3D0.2.1--rc.3%20%3C0.4.0%20%7C%7C%20%3E%3D0.2.3--0%20%3C0.3.0--0-4B67B4?style=flat-square&labelColor=2B3245)](#संगतता)
[![npm](https://img.shields.io/npm/v/dsh-docx-redline?style=flat-square&labelColor=2B3245&color=CB3837)](https://www.npmjs.com/package/dsh-docx-redline)
[![CI](https://img.shields.io/github/actions/workflow/status/PerryLink/dsh-docx-redline/ci.yml?branch=main&label=CI&style=flat-square&labelColor=2B3245)](https://github.com/PerryLink/dsh-docx-redline/actions/workflows/ci.yml)
[![Node](https://img.shields.io/badge/node-%3E%3D24.9.0%20%3C25-339933?style=flat-square&labelColor=2B3245)](#संगतता)

[![Stars](https://img.shields.io/github/stars/PerryLink/dsh-docx-redline?style=flat-square&labelColor=2B3245)](https://github.com/PerryLink/dsh-docx-redline/stargazers)
[![npm downloads](https://img.shields.io/npm/dm/dsh-docx-redline?style=flat-square&labelColor=2B3245&color=CB3837)](https://www.npmjs.com/package/dsh-docx-redline)
[![dshfind](https://dshfind.com/api/badge/PerryLink/dsh-docx-redline?metric=downloads)](https://dshfind.com/plugins/PerryLink/dsh-docx-redline?ref=badge)
[![DSH Market](https://img.shields.io/badge/DSH_Market-listed-4B67B4?style=flat-square&labelColor=2B3245)](https://dsh.market/)
[![Gitee](https://img.shields.io/badge/Gitee-mirror-C71D23?style=flat-square&labelColor=2B3245&logo=gitee)](https://gitee.com/perrylink/dsh-docx-redline)

```sh
dsh plugin --profile <profile> add dsh-docx-redline
```

</div>

<sub>सामुदायिक प्लगइन, DeepSeek से असंबद्ध। कैनोनिकल रिपॉज़िटरी: <https://github.com/PerryLink/dsh-docx-redline>; अन्य खातों की समान-नाम वाली रिपॉज़िटरी संबद्ध नहीं हैं। Apache-2.0; Gitee एक मिरर है।</sub>

> **स्थिति: alpha / सार्वजनिक-सिंथेटिक / आंशिक / गिना नहीं गया / GA नहीं; 2026-11-01 से फिर सक्रिय।** ग्राहक साक्ष्य, ग्राहक डेटा या उत्पादन-तैयारी का दावा नहीं।

## यह क्या है

`dsh-docx-redline` स्थानीय `.docx` (OOXML ZIP पैकेज) पढ़ता है और हिस्सा-दर-हिस्सा SHA-256 के साथ 13 संरचना गणनाएँ लौटाता है। ज़रूरत पड़ने पर यह पैकेज की प्रति बनाकर हिस्सा-दर-हिस्सा समान राउंडट्रिप जाँचता है, दो निरीक्षित दस्तावेज़ों का पैराग्राफ़-स्तरीय टेक्स्ट डिफ़ करता है, `w:ins` / `w:del` संशोधन गिनता है, पैकेज रिलेशनशिप की अखंडता जाँचता है, और **एकल सटीक मिलान** की शर्त पर एक `w:t` टेक्स्ट रन बदलता है। छहों टूल `doc_` / `redline_` नेमस्पेस में हैं; कोई नेटवर्क, कोई मॉडल कॉल, कोई अपलोड नहीं, और मूल फ़ाइल कभी नहीं बदलती।

- **किसके लिए उपयुक्त**: अनुबंध या सरकारी दस्तावेज़ के दो संस्करणों के मुख्य पाठ की तुलना; प्राप्त `.docx` की संरचना (पैराग्राफ़, तालिकाएँ, हेडर/फ़ुटर, टिप्पणियाँ, फ़ील्ड, बुकमार्क) पूरी है या नहीं, यह पुष्टि करना; मूल को सुरक्षित रखते हुए नियंत्रित सीमा में एक टेक्स्ट बदलना।
- **किसके लिए नहीं**: ट्रैक्ड चेंज बनाना या संशोधन स्वीकार/अस्वीकार करना (यह पैकेज tracked changes नहीं लिखता); स्कैन किए PDF या चित्र; एन्क्रिप्टेड दस्तावेज़; `.doc` (97-2003 बाइनरी)।

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/PerryLink/dsh-docx-redline/main/docs/assets/dsh-docx-redline-flow-v5-dark.svg">
  <img src="https://raw.githubusercontent.com/PerryLink/dsh-docx-redline/main/docs/assets/dsh-docx-redline-flow-v5-light.svg" width="100%" alt="dsh-docx-redline संरचना: स्थानीय DOCX पाथ गेट और ZIP सीमाओं से गुज़रता है; doc_inspect हिस्सा-दर-हिस्सा SHA-256 और 13 गणनाएँ लौटाता है; doc_roundtrip वही हिस्से तुलना कर zero_diff पर पहुँचता है">
</picture>

## तीन चरणों में शुरुआत

1. **इंस्टॉल करें** (एक चैनल चुनें):

   ```sh
   # npm चैनल (अनुशंसित, प्रकाशित रिलीज़)
   dsh plugin --profile <profile> add dsh-docx-redline
   # git चैनल (नवीनतम main; lib/ वर्शन नहीं होता, पहले pnpm install && pnpm build चलाएँ)
   dsh plugin --profile <profile> add github:PerryLink/dsh-docx-redline
   # tarball चैनल: इस रेपो में pnpm pack करके
   dsh plugin --profile <profile> add ./dsh-docx-redline-<version>.tgz
   ```

   npm पैकेज में बना हुआ `lib/` शामिल है; git चैनल सोर्स स्नैपशॉट है जिसमें `lib/` gitignore में है — इंस्टॉल से पहले बिल्ड करें।

2. **न्यूनतम कॉन्फ़िग**: डिफ़ॉल्ट से ही चलता है — `cordis.patch.yml` केवल एक पंक्ति (`id: dsh-docx-redline`) डालता है और कोई Schemastery कॉन्फ़िग कुंजी नहीं है; एकमात्र समायोजन पर्यावरण चर हैं (कॉन्फ़िगरेशन देखें)।

   ```yaml
   - insert:
       - id: dsh-docx-redline
         name: 'dsh-docx-redline'
   ```

3. **माउंट सत्यापित करें**:

   ```sh
   dsh --profile <profile> --dump-config | grep dsh-docx-redline
   pnpm build && node samples/quickstart/run.mjs
   ```

   ```
   $ node samples/quickstart/run.mjs
   doc_inspect            DOC-1 parts=9 p=11 tbl=1 hdr=1 ftr=1 comments=1 fields=1 bookmarks=1 warnings=0
   doc_relationship_check relationships=6 referenced=3 external=1 issues=0
   doc_roundtrip          DOC-1 zero_diff=true parts_compared=9
   redline_diff           DOC-1 → DOC-2 added=2 removed=1 hunks=3
   ok: quickstart finished (6 tool calls, roundtrip byte-identical per part)
   ```

   `node samples/quickstart/run.mjs` साथ भेजे गए सिंथेटिक अनुबंध को inspect → relationship_check → roundtrip → change_summary → diff से चलाता है और परिणाम की तुलना गोल्डन `samples/quickstart/expected/result.json` से करता है।

**अनइंस्टॉल**: `dsh plugin --profile <profile> remove dsh-docx-redline` (या profile patch से वह पंक्ति हटाएँ)।

<details>
<summary>DSH Desktop मार्केटप्लेस से इंस्टॉल</summary>

सभी PerryLink प्लगइन DSH Desktop के अंतर्निहित मार्केटप्लेस में देखे जा सकते हैं: **Marketplace → Sources → Add source → चिपकाएँ** `https://perrylink-dsh-catalog.perrylink.workers.dev/catalog-source.json` **→ चुनें**। इंस्टॉल अब भी मार्केटप्लेस की npm पहचान जाँच और आपकी पुष्टि से होता है।

</details>

## मुख्य क्षमताएँ

- **संरचना निरीक्षण** — `doc_inspect` स्थानीय `.docx` ZIP/XML पढ़ता है, मूल प्रति संग्रहीत करता है, और हिस्सा-दर-हिस्सा SHA-256 के साथ 13 गणनाएँ लौटाता है: पैराग्राफ़, तालिकाएँ, तालिका पंक्तियाँ/सेल, हेडर/फ़ुटर, फ़ुटनोट, टिप्पणियाँ, फ़ील्ड, बुकमार्क, क्रमांकित पैराग्राफ़, सेक्शन और स्टाइल। एक ही फ़ाइल SHA-256 से डिडुप्लिकेट होती है, इसलिए दोबारा निरीक्षण `existing: true` लौटाता है।
- **हिस्सा-दर-हिस्सा राउंडट्रिप** — `doc_roundtrip` पैकेज की प्रति बनाता है, इनपुट और आउटपुट को अलग-अलग अनपैक करता है और हर हिस्से का हैश तुलना करता है; `zero_diff`, `parts_compared`, अनुपस्थित/अतिरिक्त हिस्से और हैश अंतर लौटाता है। यह किसी फ़ाइल की तुलना स्वयं से नहीं करता।
- **पैराग्राफ़-स्तरीय डिफ़** — `redline_diff` दो निरीक्षित दस्तावेज़ों पर LCS पैराग्राफ़ तुलना करता है और जोड़े/हटाए गए पैराग्राफ़ की संख्या तथा क्रमबद्ध hunks लौटाता है; केवल पढ़ने योग्य, कोई OOXML लेखन नहीं और कोई Word tracked changes नहीं।
- **संशोधन सारांश** — `doc_change_summary` `w:ins` / `w:del` और प्रति-लेखक वितरण गिनता है; केवल गिनता है, कभी स्वीकार/अस्वीकार नहीं करता।
- **रिलेशनशिप अखंडता** — `doc_relationship_check` जाँचता है कि `document.xml` का हर `r:id` / `r:embed` / `r:link` `document.xml.rels` में घोषित है और आंतरिक लक्ष्य हिस्से मौजूद हैं; बाहरी लक्ष्य अलग गिने जाते हैं। केवल रिपोर्ट करता है, कभी मरम्मत नहीं।
- **सीमित रिप्लेस** — `doc_replace_text` `word/document.xml` में ठीक एक `w:t` रन बदलता है और `outputs/` में नई फ़ाइल लिखता है; शून्य या कई मिलान और कई रन में फैला टेक्स्ट fail closed होते हैं, और लिखने से पहले बना WML मान्य किया जाता है।
- **केवल स्थानीय** — सोर्स में कोई HTTP / DNS / WebSocket कॉल नहीं; कोई नेटवर्क, मॉडल कॉल या अपलोड नहीं, और मूल प्रतियाँ कभी नहीं बदलतीं।

### टूल सतह

टूल नाम स्थिर API हैं (रनटाइम आउटपुट से मेल के लिए अंग्रेज़ी में रखे गए); विवरण स्थानीयकृत हैं।

| टूल | उद्देश्य | जोखिम |
|---|---|---|
| `doc_inspect` | स्थानीय `.docx` ZIP/XML पढ़ें, मूल प्रति संग्रहीत करें और हिस्सा-दर-हिस्सा SHA-256 तथा संरचना गणनाएँ लौटाएँ (पैराग्राफ़, तालिकाएँ, तालिका पंक्तियाँ/सेल, हेडर/फ़ुटर, फ़ुटनोट, टिप्पणियाँ, फ़ील्ड, बुकमार्क, क्रमांकित पैराग्राफ़, सेक्शन, स्टाइल) | R1 स्थानीय लेखन (मूल संग्रहीत) |
| `doc_roundtrip` | पैकेज की प्रति बनाएँ, दोनों पक्ष अनपैक करें और हर हिस्से का हैश तुलना करें; हिस्सा-दर-हिस्सा समान रिपोर्ट लौटाएँ (`zero_diff` / `parts_compared` / अनुपस्थित / अतिरिक्त / हैश अंतर) | R1 स्थानीय लेखन |
| `redline_diff` | दो निरीक्षित दस्तावेज़ों के बीच टेक्स्ट-स्तरीय पैराग्राफ़ डिफ़ (LCS): जोड़े/हटाए गए पैराग्राफ़ और क्रमबद्ध hunks; कोई OOXML लेखन नहीं | R0 केवल पढ़ना |
| `doc_replace_text` | `word/document.xml` में एक सटीक `w:t` रन बदलें और `outputs/` में नई फ़ाइल लिखें; टेक्स्ट अद्वितीय न हो या कई रन में फैला हो तो fail closed | R1 स्थानीय लेखन |
| `doc_change_summary` | `w:ins` / `w:del` संशोधन और लेखक गिनें; कोई स्वीकार/अस्वीकार नहीं | R0 केवल पढ़ना |
| `doc_relationship_check` | जाँचें कि `r:id` / `r:embed` / `r:link` `document.xml.rels` में घोषित हैं और आंतरिक लक्ष्य हिस्से मौजूद हैं; केवल रिपोर्ट, कोई मरम्मत नहीं | R0 केवल पढ़ना |

### इनपुट और आउटपुट

**इनपुट**:

- स्थानीय `.docx` (OOXML ZIP पैकेज; Word / WPS से सहेजा गया)।
- इनपुट रूट `DSH_DOCX_INPUT_ROOTS` से नियंत्रित होते हैं (कई प्रविष्टियाँ प्लेटफ़ॉर्म पाथ डिलिमिटर से अलग; डिफ़ॉल्ट होस्ट प्रोसेस cwd)। पाथ `realpath` से हल होते हैं और किसी कॉन्फ़िगर किए गए रूट के भीतर रहना चाहिए।
- ZIP सुरक्षा सीमाएँ: ≤1000 प्रविष्टियाँ, अनपैक के बाद प्रति प्रविष्टि ≤4 MB, कुल अनकंप्रेस्ड ≤32 MB, कंप्रेशन अनुपात ≤100 (1 MB से बड़ी प्रविष्टियों के लिए); इसलिए एक फ़ाइल अनपैक होने पर 32 MB से स्पष्ट रूप से कम होनी चाहिए।
- साथ भेजे गए नमूने: `samples/quickstart/input/contract-v1.docx` और `contract-v2.docx` (लगभग 4 KB प्रत्येक; काल्पनिक पक्षों और राशियों वाला सिंथेटिक अनुबंध, कोई ग्राहक दस्तावेज़ नहीं)।

**आउटपुट**:

- संरचना गणनाएँ और हिस्सा-दर-हिस्सा SHA-256, राउंडट्रिप रिपोर्ट, संशोधन सारांश, पैराग्राफ़-स्तरीय डिफ़ और रिप्लेस के लिए नई `.docx`।
- `$DSH_HOME/storages/dsh-docx-redline` (या `DSH_DOCX_HOME`) के अंतर्गत लिखे जाते हैं: `originals/` (sha256 से नामित मूल प्रतियाँ), `roundtrip/` (राउंडट्रिप प्रतियाँ) और `outputs/` (रिप्लेस आर्टिफ़ैक्ट)।
- मूल फ़ाइल कभी नहीं बदलती।

### उदाहरण

यह प्रॉम्प्ट सहायक को दें (`package.json` में शामिल डेमो प्रॉम्प्ट का हिन्दी अनुवाद):

```text
इस रेपो में शामिल नमूना अनुबंध की संरचना जाँचें, इसे अंतिम संस्करण से तुलना करें, और बताएँ कि कौन से पैराग्राफ़ बदले और कितने संशोधन हैं।
```

आप स्वयं भी चला सकते हैं (वास्तविक रन; स्क्रीनशॉट इसी कमांड से है):

```sh
pnpm build && node samples/quickstart/run.mjs
```

![dsh-docx-redline quickstart का वास्तविक टर्मिनल रन](https://raw.githubusercontent.com/PerryLink/dsh-docx-redline/main/docs/assets/quickstart.png)

*वास्तविक कमांड `node samples/quickstart/run.mjs` साथ भेजे गए दो सिंथेटिक DOCX पर: 6 टूल कॉल। चित्र `samples/quickstart/expected/console.txt` का 1:1 रेंडर है; कुछ भी दोबारा टाइप नहीं किया गया।*

![dsh-docx-redline quickstart का वास्तविक टर्मिनल रन](https://raw.githubusercontent.com/PerryLink/dsh-docx-redline/main/docs/assets/dsh-docx-redline-demo.gif)

*उसी इलस्ट्रेटिव मॉकअप का एनिमेटेड संस्करण।*

fixture उदाहरण: इनपुट [`fixtures/public/python-docx/blk-containing-table.docx`](https://github.com/PerryLink/dsh-docx-redline/blob/main/fixtures/public/python-docx/blk-containing-table.docx) (सार्वजनिक MIT नमूना); कमांड `pnpm test`।

स्वीकृति: `node scripts/acceptance.mjs` `ACCEPTANCE.csv` बनाता है (6 पंक्तियाँ; SKU पंक्तियाँ `counted=false`, साथ भेजी गई नमूना पंक्ति `PS1-QS01` `counted=true`):

```csv
req_id,metric,threshold,actual,script,evidence_sha256,pass,source,counted
SKU-01-A01,无改动往返通过率（20 合成）,100%,1,scripts/acceptance.mjs,2140bb443d8d3b36790ba67eec101ca86f2754f530b428758a5ed7890a1b44cd,true,public/synthetic,false
SKU-01-A02,结构覆盖（6 类）,6/6,6,scripts/acceptance.mjs,2140bb443d8d3b36790ba67eec101ca86f2754f530b428758a5ed7890a1b44cd,true,public/synthetic,false
SKU-01-A03,畸形拒绝率（5 份）,100%,1,scripts/acceptance.mjs,2140bb443d8d3b36790ba67eec101ca86f2754f530b428758a5ed7890a1b44cd,true,public/synthetic,false
SKU-01-A04,修订统计（w:ins/w:del）,2/1,2/1,scripts/acceptance.mjs,2140bb443d8d3b36790ba67eec101ca86f2754f530b428758a5ed7890a1b44cd,true,public/synthetic,false
SKU-01-A05,OOXML 关系完整性,0 issues,0,scripts/acceptance.mjs,2140bb443d8d3b36790ba67eec101ca86f2754f530b428758a5ed7890a1b44cd,true,public/synthetic,false
PS1-QS01,quickstart 样例与金标一致,1/1,1,scripts/acceptance.mjs,1271d470260bec05ea4e2bf2916fb07305e9e4b540ebf65af17a9c9924dcda30,true,synthetic/quickstart,true
```

*सिंथेटिक सेट में 20 वैध DOCX (पैराग्राफ़, तालिकाएँ, हेडर/फ़ुटर, फ़ुटनोट, टिप्पणियाँ, फ़ील्ड, बुकमार्क, नंबरिंग, सेक्शन, स्टाइल) और 5 विकृत पैकेज हैं; ग्राहक साक्ष्य 0 जोड़े हैं। देखें [`EVIDENCE.md`](EVIDENCE.md) और [`APPROVAL-AND-EVIDENCE.md`](APPROVAL-AND-EVIDENCE.md)।*

## कॉन्फ़िगरेशन

इस प्लगइन में कोई Schemastery कॉन्फ़िग कुंजी नहीं है: `cordis.patch.yml` एक ही पंक्ति डालता है और डिफ़ॉल्ट से चलता है। समायोजन पर्यावरण चर हैं:

| कुंजी | डिफ़ॉल्ट | अर्थ |
|---|---|---|
| `DSH_DOCX_HOME` | `$DSH_HOME/storages/dsh-docx-redline` | स्टोरेज रूट: `originals/`, `roundtrip/` और `outputs/` यहीं रहते हैं; `$DSH_HOME` सेट न हो तो होस्ट प्रोसेस cwd के अंतर्गत `storages/dsh-docx-redline` पर गिरता है |
| `DSH_DOCX_INPUT_ROOTS` | होस्ट प्रोसेस cwd | अनुमत इनपुट रूट, कई प्रविष्टियाँ `path.delimiter` से अलग (Windows `;`, POSIX `:`); realpath से मान्य |
| `DSH_HOME` | होस्ट प्रोसेस cwd | केवल डिफ़ॉल्ट `DSH_DOCX_HOME` निकालने के लिए; `DSH_DOCX_HOME` स्पष्ट रूप से सेट हो तो अनदेखा |

<details>
<summary>पूरी माउंट सतह और डिफ़ॉल्ट</summary>

`cordis.patch.yml` (पूरा):

```yaml
- insert:
    - id: dsh-docx-redline
      name: 'dsh-docx-redline'
```

- प्लगइन `inject = ['tools', 'storageDomain']` घोषित करता है: दोनों सेवाएँ मौजूद होनी चाहिए, वरना प्लगइन माउंट नहीं होता; `storageDomain` की अनुपस्थिति कभी चुपचाप डिग्रेड नहीं होती।
- टूल `ctx.tools` पर रजिस्टर होते हैं; `doc_inspect` मूल लिखता है, `doc_roundtrip` प्रति लिखता है और `doc_replace_text` `outputs/` में लिखता है; बाकी तीन केवल पढ़ने योग्य हैं।
- `doc_id` `doc_inspect` बनाता है और सत्र के `docx` डोमेन की `documents` तालिका में रखा जाता है; नया सत्र या छोड़ा गया निरीक्षण उस रिकॉर्ड को अनुपस्थित छोड़ देता है।

</details>

## FAQ

<details>
<summary>इंस्टॉल या माउंट नहीं हो रहा। क्या करें?</summary>

देखें कि `node --version` ≥24.9 और <25 है, और `dsh --version` `>=0.2.1-rc.3 <0.4.0 || >=0.2.3-0 <0.3.0-0` के भीतर है; फिर `dsh plugin --profile <profile> add dsh-docx-redline` चलाएँ। होस्ट को `tools` और `storageDomain` दोनों देना होंगे (हार्ड डिपेंडेंसी); एक भी न हो तो प्लगइन माउंट नहीं होता। पूरी त्रुटि तालिका [`TROUBLESHOOTING.md`](TROUBLESHOOTING.md) में है।

</details>

<details>
<summary>क्या यह मेरा दस्तावेज़ खराब कर सकता है?</summary>

मूल पर कोई लेखन नहीं। `doc_inspect` केवल मूल की प्रति `originals/` में रखता है, `doc_roundtrip` केवल `roundtrip/` में प्रति लिखता है और `doc_replace_text` केवल `outputs/` में नई फ़ाइल लिखता है। रिप्लेस के लिए लक्ष्य टेक्स्ट का `word/document.xml` में **अद्वितीय** होना ज़रूरी है; शून्य या कई मिलान और कई रन में फैला टेक्स्ट fail closed होते हैं, और लिखने से पहले बना WML मान्य किया जाता है।

</details>

<details>
<summary>क्या .doc, PDF, एन्क्रिप्टेड दस्तावेज़ या स्कैन संभालता है?</summary>

नहीं। केवल मानक `.docx` (OOXML ZIP पैकेज, Word/WPS से सहेजा) समर्थित है; `.doc` (97-2003 बाइनरी), PDF, एन्क्रिप्टेड दस्तावेज़ और केवल-चित्र स्कैन दायरे से बाहर हैं। पहले पासवर्ड हटाएँ या अन्य फ़ॉर्मैट को `.docx` के रूप में सहेजें।

</details>

<details>
<summary>परिणाम गलत लगता है, या हेडर/फ़ुटर अनुपस्थित होने की चेतावनी आती है। क्यों?</summary>

पहले `warnings` देखें: हेडर/फ़ुटर हिस्सा, फ़ील्ड, बुकमार्क, नंबरिंग या टिप्पणियाँ न होने की सूचना अलग-अलग दी जाती है। डिफ़ **पैराग्राफ़-स्तरीय टेक्स्ट** है, अक्षर-स्तरीय संशोधन नहीं; हटाया गया टेक्स्ट (`w:delText`) वर्तमान मुख्य भाग में नहीं आता। `doc_relationship_check` केवल `E_DOC_REL_UNRESOLVED` / `E_DOC_REL_MISSING_PART` बताता है और मरम्मत नहीं करता — Word में खोलकर दोबारा सहेजना अक्सर रिलेशनशिप ठीक कर देता है।

</details>

<details>
<summary>मेरा डेटा कहाँ रहता है? कुछ अपलोड होता है?</summary>

केवल `$DSH_HOME/storages/dsh-docx-redline` (या `DSH_DOCX_HOME`) में: मूल प्रतियाँ, राउंडट्रिप प्रतियाँ और `outputs/*.docx`। सोर्स में कोई नेटवर्क कॉल नहीं; कुछ अपलोड नहीं होता और कोई मॉडल नहीं बुलाया जाता। रेपो में केवल सार्वजनिक/सिंथेटिक fixtures हैं, ग्राहक डेटा नहीं।

</details>

## सुरक्षा सीमाएँ

- **पढ़ने का दायरा**: केवल वे `.docx` जो आप `DSH_DOCX_INPUT_ROOTS` (डिफ़ॉल्ट cwd) के भीतर स्पष्ट रूप से देते हैं; पाथ `realpath` से हल और जाँचे जाते हैं, और सीमा से बाहर निकलने पर `E_DOC_PATH_NOT_ALLOWED` मिलता है।
- **लिखने का दायरा**: केवल `dsh-docx-redline` का स्टोरेज रूट (`originals/`, `roundtrip/`, `outputs/`); मूल प्रतियाँ कभी नहीं बदलतीं।
- **कोई नेटवर्क नहीं**: सोर्स में कोई HTTP / DNS / WebSocket कॉल नहीं; कोई बाहरी सिस्टम नहीं और कोई अपलोड नहीं।
- **ZIP-बम सुरक्षा**: हर पढ़ाई `safeUnzip()` से होती है जिसमें अनपैक से पहले सीमाएँ हैं (>1000 प्रविष्टियाँ, >4 MB प्रति प्रविष्टि, >32 MB अनकंप्रेस्ड, अनुपात >100 → `E_DOC_ZIP_LIMIT`), और inflate के बाद वास्तविक आकार फिर जाँचे जाते हैं।
- **fail-closed रिप्लेस**: `doc_replace_text` केवल एक सटीक मिलान स्वीकार करता है; फ़ंक्शन-रूप रिप्लेस `$&`, `$1` जैसे पैटर्न को शाब्दिक रखता है; बना WML `XMLValidator` / `XMLParser` से मान्य होता है और अमान्य होने पर लिखने से पहले अस्वीकार होता है।
- **राउंडट्रिप प्रमाण**: `doc_roundtrip` इनपुट और आउटपुट दोनों अनपैक करके हर हिस्से का हैश तुलना करता है, पैकेज की तुलना स्वयं से नहीं।
- **साक्ष्य हैश**: मूल SHA-256, हिस्सा-दर-हिस्सा SHA-256 और रिकॉर्ड-स्तरीय `evidence_sha256` सभी दोबारा जाँचे जा सकते हैं।
- **जोखिम स्तर**: लिखने वाले टूल R1 (स्थानीय लेखन), केवल-पढ़ने वाले R0; टूल तालिका मुख्य क्षमताएँ में देखें।
- **रिलेशनशिप जाँच केवल पढ़ना**: `doc_relationship_check` issues लौटाता है और पैकेज कभी नहीं बदलता।

## अनुमतियाँ और डेटा

```text
पढ़ना: इनपुट रूट के भीतर आपके द्वारा बताई गई .docx फ़ाइलें ही; अन्य डायरेक्टरी नहीं
लिखना: $DSH_HOME/storages/dsh-docx-redline (originals, roundtrip प्रतियाँ, outputs/*.docx); मूल अपरिवर्तित
नेटवर्क: नहीं
बाहरी सिस्टम: कोई नहीं
```

- स्थानीय रूप से चलता है; नेटवर्क, मॉडल कॉल या अपलोड नहीं।
- केवल सार्वजनिक/सिंथेटिक fixtures; ग्राहक डेटा या साक्ष्य नहीं।
- alpha / आंशिक; गिना नहीं गया, GA या उत्पादन-तैयारी का दावा नहीं।
- सक्रिय रखरखाव: 2026-11-01 से काम फिर शुरू; नई सुविधाएँ और हार्डनिंग alpha रिलीज़ में आती हैं।

## ज्ञात सीमाएँ

- **केवल सार्वजनिक/सिंथेटिक सत्यापन।** alpha / आंशिक / गिना नहीं गया / GA नहीं; ग्राहक साक्ष्य 0 वास्तविक दो-संस्करण DOCX जोड़े और 0 विकृत DOCX हैं, और E2 doc-core नहीं भेजा गया। यह ग्राहक सटीकता, Word/LibreOffice निष्ठा, संशोधन-स्थिति सटीकता या GA तैयारी सिद्ध नहीं करता।
- **टेक्स्ट-स्तर, अक्षर-स्तर नहीं।** `redline_diff` पैराग्राफ़ों की टेक्स्ट के रूप में तुलना करता है, अक्षर-स्तरीय संशोधन नहीं; हटाया गया टेक्स्ट (`w:delText`) वर्तमान मुख्य भाग में नहीं आता।
- **कोई tracked changes नहीं।** Word tracked changes नहीं बनाता और संशोधन स्वीकार/अस्वीकार नहीं करता; `doc_change_summary` केवल `w:ins` / `w:del` गिनता है।
- **रिप्लेस की सतह संकीर्ण।** `doc_replace_text` एक सटीक `w:t` रन पर काम करता है; गैर-अद्वितीय टेक्स्ट, शून्य मिलान और कई रन में फैला टेक्स्ट विफल होते हैं; मिले टेक्स्ट के बाहर की टिप्पणियाँ और फ़ील्ड जैसे हैं वैसे रहते हैं।
- **रिलेशनशिप जाँच मरम्मत नहीं करती।** `doc_relationship_check` केवल अनघोषित संदर्भ और अनुपस्थित लक्ष्य बताता है; मरम्मत के लिए Word में दोबारा सहेजना या पैकेज संपादित करना पड़ता है।
- **फ़ॉर्मैट सीमाएँ।** `.doc` (97-2003 बाइनरी), PDF, एन्क्रिप्टेड दस्तावेज़, स्कैन या चित्र नहीं; एन्क्रिप्टेड फ़ाइलों से पहले पासवर्ड हटाएँ।
- **ZIP सीमाएँ।** ≤1000 प्रविष्टियाँ, अनपैक के बाद प्रति प्रविष्टि ≤4 MB, अनकंप्रेस्ड ≤32 MB, अनुपात ≤100 (1 MB से बड़ी प्रविष्टियों के लिए); बहुत बड़े दस्तावेज़ पहले विभाजित करें।
- **इनपुट-रूट सीमा।** टूल केवल `DSH_DOCX_INPUT_ROOTS` (डिफ़ॉल्ट cwd) के अंतर्गत फ़ाइलें पढ़ते हैं; रूट से बाहर का पाथ अस्वीकार होता है।
- **कोई UI/क्लाइंट आधा नहीं।** शुद्ध host प्लगइन, कोई ब्राउज़र UI, प्रीव्यू या टिप्पणी पैनल नहीं; सभी परिणाम टूल आउटपुट से लौटते हैं।

## संगतता

| सतह | स्थिति |
|---|---|
| Harness | `dsh >=0.2.1-rc.3 <0.4.0 \|\| >=0.2.3-0 <0.3.0-0` |
| Node | `>=24.9.0 <25` |
| प्लेटफ़ॉर्म | जहाँ DSH चले; केवल स्थानीय फ़ाइलें |
| डेटा | कोई नेटवर्क नहीं, कोई मॉडल कॉल नहीं, कोई अपलोड नहीं |

## इकोसिस्टम और गुणवत्ता

- [Gitee मिरर](https://gitee.com/perrylink/dsh-docx-redline) (सिंक किया गया मिरर; GitHub कैनोनिकल है)
- [dshfind प्लगइन पेज](https://dshfind.com/plugins/PerryLink/dsh-docx-redline) (इंस्टॉल और रैंकिंग)
- [DSH Market](https://dsh.market/) (सूचीबद्ध)
- **1024 स्टोर चैनल**: `npm i -g dsh1024` चलाएँ, फिर `dsh1024 plugin --profile <profile> add dsh-docx-redline` (यह [deepseek1024.com](https://deepseek1024.com) इंस्टॉल रैंकिंग में गिना जाता है)
- दस्तावेज़: [`TROUBLESHOOTING.md`](TROUBLESHOOTING.md) · [`PRIVACY.md`](PRIVACY.md) · [`SECURITY.md`](SECURITY.md) · [`ACCEPTANCE.csv`](ACCEPTANCE.csv) · [`EVIDENCE.md`](EVIDENCE.md) · [`APPROVAL-AND-EVIDENCE.md`](APPROVAL-AND-EVIDENCE.md)
- फ़ैमिली इंडेक्स: [डोमेन इंडेक्स](https://perrylink.github.io/dsh-plugins/) · [चेकर फ़ैमिली](https://perrylink.github.io/zh/checkers/) · [मुख्य फ़ैमिली](https://github.com/PerryLink/dsh-kit)
- सहोदर पैकेज: [dsh-ifc-qto](https://github.com/PerryLink/dsh-ifc-qto) · [dsh-legal-clause](https://github.com/PerryLink/dsh-legal-clause) · [dsh-contract-suite](https://github.com/PerryLink/dsh-contract-suite)

संबंधित चेकर (हर एक अलग पैकेज है, अपने rule pack और वर्शन के साथ; केवल ज़रूरी वाले इंस्टॉल करें):

| पैकेज | क्यों प्रासंगिक है |
|---|---|
| [`dsh-gongwen-word-check`](https://github.com/PerryLink/dsh-gongwen-word-check) | सरकारी दस्तावेज़ के फ़ॉर्मैटिंग तत्व। |
| [`dsh-archive-check`](https://github.com/PerryLink/dsh-archive-check) | आर्काइव पंजीकरण और संरक्षण अवधि। |
| [`dsh-paper-doc-adapter`](https://github.com/PerryLink/dsh-paper-doc-adapter) | पार्स किए गए प्रश्नपत्र की संरचनात्मक संगति। |

## डेवलपमेंट

```sh
pnpm install --frozen-lockfile
pnpm build && pnpm lint && pnpm typecheck && pnpm test
pnpm run gate:sku01
node scripts/acceptance.mjs
pnpm run pack:check
node samples/quickstart/run.mjs
```

`pnpm test` पहले `tsc` से बिल्ड करता है और फिर `node --test test/*.test.mjs` चलाता है (docx / public-docx / change-summary / relationships / security / plugin-smoke)। `pnpm run gate:sku01` और `scripts/acceptance.mjs` स्वीकृति पंक्तियाँ बनाते/जाँचते हैं।

| पाथ | सामग्री |
|---|---|
| `src/core/docx.ts` | टाइप, त्रुटि कोड और ZIP सुरक्षा सीमा स्थिरांक |
| `src/adapters/docx-zip.ts` | OOXML ZIP पढ़ाई, संरचना पार्सिंग, हिस्सा-दर-हिस्सा हैश, रिप्लेस, संशोधन सारांश, रिलेशनशिप जाँच |
| `src/plugin/index.ts` | Host प्रवेश: पर्यावरण चर पढ़ता है, `docx` डोमेन खोलता है, छह टूल रजिस्टर करता है |
| `src/plugin/storage.ts` | `docx` स्टोरेज डोमेन (`documents` तालिका) और मूल फ़ाइल संग्रहण |
| `src/plugin/tools.ts` | छह टूल की परिभाषाएँ |
| `test/` | `node --test` केस |
| `fixtures/public/python-docx/` | 8 सार्वजनिक MIT-लाइसेंस DOCX नमूने (LICENSE / SOURCE के साथ) |
| `samples/quickstart/` | सिंथेटिक अनुबंध v1/v2, रन स्क्रिप्ट और गोल्डन आउटपुट |
| `scripts/` | lint, स्वीकृति, gate, pack जाँच, नमूना निर्माण और चित्र जनरेटर |
| `docs/assets/` | hero WebP, संरचना SVG और वास्तविक रन कैप्चर |

README का hero अब **वास्तविक टूल-परिणाम स्क्रीनशॉट** है, `docs/assets/dsh-docx-redline-tool-card-2026-12-13.png`: शामिल `samples/quickstart` नमूने पर टूल का वास्तविक आउटपुट `make-session.mjs` से होस्ट द्वारा सत्यापित v4 सत्र fixture बनाया गया, अलग `DSH_HOME` में DSH v0.3.0-rc.1 Web UI ने उसे रेंडर किया और Playwright से स्क्रीनशॉट लिया गया (2026-12-13; कैप्चर पाइपलाइन: [`00-live/fleet-2026-12-13/assets/toolview-capture/README.md`](https://github.com/PerryLink/deepseek-community-hub/blob/main/00-live/fleet-2026-12-13/assets/toolview-capture/README.md))। पुराने प्रोग्रामेटिक hero, फ़्लो डायग्राम और डेमो चित्र बाहरी लिंक के लिए `docs/assets/` में बने रहते हैं।

हेडर hero और संरचना डायग्राम [`scripts/gen-readme-assets.py`](scripts/gen-readme-assets.py) से बनते हैं (Python + Pillow से hero WebP, संरचना डायग्राम के लिए हाथ से लिखा SVG) और दोबारा चलाए जा सकते हैं; `quickstart.png` `samples/quickstart/expected/console.txt` का 1:1 रेंडर है।

Topics: `deepseek-harness`, `dsh`, `dsh-plugin`, `docx`, `redline`, `docx-inspect`, `perrylink`, `ooxml`, `document`

## परिवार और आभार

यह परियोजना [PerryLink](https://github.com/PerryLink) द्वारा अनुरक्षित DeepSeek Harness प्लगइन परिवार की सदस्य है (सभी Apache-2.0)। अगर यह प्लगइन आपकी मदद करे, तो **एक स्टार दें** — इससे कोई सुविधा अनलॉक नहीं होती, पर अगला व्यक्ति इसे आसानी से खोज पाता है।

- [@PerryLink](https://github.com/PerryLink) — निर्माता और अनुरक्षक: OOXML संरचना पढ़ाई, हिस्सा-दर-हिस्सा हैश राउंडट्रिप, पैराग्राफ़-स्तरीय डिफ़, सीमित `w:t` रिप्लेस, संशोधन सारांश, पैकेज रिलेशनशिप जाँच और पाँच-भाषा दस्तावेज़।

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

[LICENSE](LICENSE) (Apache License 2.0) © 2026 PerryLink; `NOTICE` और `THIRD-PARTY-NOTICES` भी देखें।

<p align="center"><sub>Apache-2.0 · सामुदायिक प्लगइन, DeepSeek से असंबद्ध।</sub></p>
