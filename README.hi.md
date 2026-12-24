# dsh-cert-mcp

**एक केवल-पठन MCP एंडपॉइंट जो एजेंट को DeepSeek Harness प्लगइन प्रमाणन ग्रेड, स्नैपशॉट तिथियाँ और पाँच-आयामी साक्ष्य प्रदान करता है।**

[简体中文](README.md) · [English](README.en.md) · [Español](README.es.md) · [Português](README.pt.md) · [हिन्दी](README.hi.md)

[![License](https://img.shields.io/badge/license-Apache--2.0-3366CC?style=flat-square&labelColor=2B3245)](LICENSE) [![npm](https://img.shields.io/npm/v/dsh-cert-mcp?style=flat-square&labelColor=2B3245&color=CB3837)](https://www.npmjs.com/package/dsh-cert-mcp) [![CI](https://img.shields.io/github/actions/workflow/status/PerryLink/dsh-cert-mcp/smoke.yml?branch=main&label=CI&style=flat-square&labelColor=2B3245)](https://github.com/PerryLink/dsh-cert-mcp/actions/workflows/smoke.yml) [![dshfind](https://dshfind.com/api/badge/PerryLink/dsh-cert-mcp?metric=downloads&lang=zh)](https://dshfind.com/zh/plugins/PerryLink/dsh-cert-mcp?ref=badge) [![Gitee](https://img.shields.io/badge/Gitee-mirror-C71D23?style=flat-square&labelColor=2B3245&logo=gitee)](https://gitee.com/perrylink/dsh-cert-mcp)

> रखरखाव स्थिति: 2026-10-31 से संदर्भ एकीकरण के रूप में फ़्रीज़; एम्बेडेड स्नैपशॉट और केवल-पठन एंडपॉइंट उपलब्ध बने रहते हैं।

## परिचय

`dsh-cert-mcp` शून्य-निर्भरता वाला केवल-पठन MCP सर्वर और DSH प्लगइन बंडल है जो तीन टूल्स (`get_certification`, `list_certified`, `certification_spec`) के माध्यम से `dsh-plugin-attestation` रजिस्ट्री उपलब्ध कराता है। यह एम्बेडेड स्नैपशॉट के साथ आता है, न्यूलाइन-सीमित JSON-RPC stdio पर संवाद करता है, कोई फ़ाइल नहीं लिखता, कोई तृतीय-पक्ष कोड नहीं चलाता और किसी क्रेडेंशियल की आवश्यकता नहीं रखता।

## त्वरित शुरुआत

1. DSH प्रोफ़ाइल बंडल के रूप में इंस्टॉल करें या सीधे stdio MCP सर्वर के रूप में चलाएँ:

```sh
dsh plugin --profile web add dsh-cert-mcp
```

2. किसी भी stdio MCP क्लाइंट में पंजीकृत करें (या [dsh-mcp-panel](https://github.com/PerryLink/dsh-mcp-panel) से जोड़ें):

```sh
npx dsh-cert-mcp
```

3. stdio पर `initialize` सत्यापित करें:

```sh
printf '%s\n' '{"jsonrpc":"2.0","id":1,"method":"initialize","params":{}}' | node src/index.js
```

## मुख्य क्षमताएँ

- **तीन आइडेम्पोटेंट केवल-पठन टूल्स**: `readOnlyHint: true`, `destructiveHint: false`, `idempotentHint: true`, और `openWorldHint: false` से एनोटेट।
- **दो सतहें, एक कोर**: स्टैंडअलोन stdio सर्वर (`src/index.js`) और DSH बंडल (`src/plugin.js`) दोनों एक ही `handleRequest` इंजन को कॉल करते हैं बिना एक-दूसरे को स्पॉन किए।
- **सौम्य रिफ़्रेश के साथ एम्बेडेड स्नैपशॉट**: 5-मिनट विंडो के भीतर कैश्ड स्नैपशॉट का पुनः उपयोग करता है और ऑफ़लाइन या 10-सेकंड टाइमआउट पर बंडल `data/attestations.json` पर फ़ॉलबैक करता है।

## यह कैसे काम करता है

![dsh-cert-mcp architecture sharing handleRequest and embedded snapshot](docs/assets/dsh-cert-mcp-flow-v5-light.svg)

stdio JSON-RPC या Cordis `ctx.tools` (`inject = ['tools']`) से आने वाले अनुरोध `handleRequest` और `loadRegistry` से गुजरकर एम्बेडेड या ताज़ा स्नैपशॉट से संरचित प्रमाणन रिकॉर्ड देते हैं।

## कमांड, टूल्स और UI

| प्रविष्टि | प्रकार | विवरण |
| :--- | :--- | :--- |
| `get_certification` | केवल-पठन टूल | ग्रेड, स्नैपशॉट तिथि, पाँच-आयामी साक्ष्य और वीटो फ़्लैग के लिए `owner` / `repo` (केस-इनसेंसिटिव) खोजें |
| `list_certified` | केवल-पठन टूल | सभी रजिस्ट्री प्रविष्टियाँ, संख्या, विनिर्देश संस्करण और कवरेज नोट्स लौटाएँ |
| `certification_spec` | केवल-पठन टूल | पूर्ण विनिर्देश v1 (आयाम A–E, ग्रेडिंग स्केल और साक्ष्य नियम) लौटाएँ |
| `dsh-cert-mcp` | CLI / MCP stdio | स्टैंडअलोन न्यूलाइन-सीमित JSON-RPC stdio सर्वर बाइनरी |

## कॉन्फ़िगरेशन

MCP क्लाइंट स्निपेट्स के लिए [docs/configuration.md](docs/configuration.md) देखें। यह पैकेज कोई प्लगइन-स्तरीय कॉन्फ़िगरेशन कुंजी घोषित नहीं करता, कोई क्रेडेंशियल नहीं माँगता और लोड समय पर कोई नेटवर्क अनुरोध नहीं करता।

## सुरक्षा सीमाएँ, अनुमतियाँ और ज्ञात सीमाएँ

- **सख्ती से केवल-पठन और क्रेडेंशियल-रहित**: कोई फ़ाइल नहीं लिखता, जाँचे गए प्लगइन्स को निष्पादित नहीं करता और किसी API टोकन की आवश्यकता नहीं।
- **व्याख्या सीमा**: अनुपस्थित प्रविष्टि का अर्थ यह नहीं कि प्लगइन असुरक्षित है (रजिस्ट्री स्वैच्छिक है), और A ग्रेड सुरक्षा गारंटी के बजाय साक्ष्य रिकॉर्ड है।
- **कठोर `tools` निर्भरता**: बिना `tools` वाले प्रोफ़ाइल टूल्स को चुपचाप छोड़ने के बजाय बंडल पंक्ति को स्पष्ट रूप से `PENDING` रखते हैं।

## संगतता

<!-- automd:compat -->
DSH `>=0.4.0-alpha.1 <0.5.0-0` · Node `>=24.9.0 <25` · शून्य रनटाइम निर्भरताएँ · अंतिम सत्यापन `dsh-v0.4.0-alpha.1` पर (2026-12-24)
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> npm कुल डाउनलोड: **10,514** (2026-09-19 से 2026-12-21, [आधिकारिक API](https://api.npmjs.org/downloads/point/2026-09-19:2026-12-21/dsh-cert-mcp); npm आधिकारिक गणना, CI/मिरर/बॉट सहित)
<!-- /automd:npm-downloads -->

## एक्सटेंशन और उन्नत उपयोग

- प्लगइन इंस्टॉल करने से पहले एजेंट्स को प्रमाणन स्नैपशॉट जाँचने देने के लिए Claude Code, Claude Desktop, या `dsh-mcp-panel` में `npx dsh-cert-mcp` पंजीकृत करें।

## FAQ

- **क्या DSH बंडल इंस्टॉल करने से अलग stdio सर्वर चलता है?** नहीं; बंडल तीनों टूल्स को सीधे `ctx.tools` पर पंजीकृत करता है।
- **क्या यह ऑफ़लाइन काम करता है?** हाँ; कोई भी फ़ेच त्रुटि या 10-सेकंड टाइमआउट बंडल `data/attestations.json` पर फ़ॉलबैक करता है।
- **क्या फ़्रीज़ होने पर भी यह उपयोगी है?** हाँ; मौजूदा संस्करण और एम्बेडेड स्नैपशॉट कार्यशील रहते हैं।

## इकोसिस्टम और इंटरऑपरेबिलिटी

`dsh-cert-mcp` PerryLink DSH प्लगइन परिवार का हिस्सा है और `dsh-mcp-panel` व `dsh-clinic` के साथ जुड़ता है। पूरे 99-प्लगइन कैटलॉग के लिए [docs/family.md](docs/family.md) देखें।

## विकास और लाइसेंस

```sh
pnpm install
pnpm run check
```

लाइसेंस: [Apache-2.0](LICENSE)।

<!-- automd:footer -->
© PerryLink · [GitHub](https://github.com/PerryLink/dsh-cert-mcp) · [Gitee](https://gitee.com/perrylink/dsh-cert-mcp) · [npm](https://www.npmjs.com/package/dsh-cert-mcp)
<!-- /automd:footer -->
