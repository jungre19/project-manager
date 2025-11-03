module.exports = [
"[externals]/next/dist/compiled/next-server/app-route-turbo.runtime.dev.js [external] (next/dist/compiled/next-server/app-route-turbo.runtime.dev.js, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/compiled/next-server/app-route-turbo.runtime.dev.js", () => require("next/dist/compiled/next-server/app-route-turbo.runtime.dev.js"));

module.exports = mod;
}),
"[externals]/next/dist/compiled/@opentelemetry/api [external] (next/dist/compiled/@opentelemetry/api, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/compiled/@opentelemetry/api", () => require("next/dist/compiled/@opentelemetry/api"));

module.exports = mod;
}),
"[externals]/next/dist/compiled/next-server/app-page-turbo.runtime.dev.js [external] (next/dist/compiled/next-server/app-page-turbo.runtime.dev.js, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/compiled/next-server/app-page-turbo.runtime.dev.js", () => require("next/dist/compiled/next-server/app-page-turbo.runtime.dev.js"));

module.exports = mod;
}),
"[externals]/next/dist/server/app-render/work-unit-async-storage.external.js [external] (next/dist/server/app-render/work-unit-async-storage.external.js, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/server/app-render/work-unit-async-storage.external.js", () => require("next/dist/server/app-render/work-unit-async-storage.external.js"));

module.exports = mod;
}),
"[externals]/next/dist/server/app-render/work-async-storage.external.js [external] (next/dist/server/app-render/work-async-storage.external.js, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/server/app-render/work-async-storage.external.js", () => require("next/dist/server/app-render/work-async-storage.external.js"));

module.exports = mod;
}),
"[externals]/next/dist/shared/lib/no-fallback-error.external.js [external] (next/dist/shared/lib/no-fallback-error.external.js, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/shared/lib/no-fallback-error.external.js", () => require("next/dist/shared/lib/no-fallback-error.external.js"));

module.exports = mod;
}),
"[externals]/next/dist/server/app-render/after-task-async-storage.external.js [external] (next/dist/server/app-render/after-task-async-storage.external.js, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/server/app-render/after-task-async-storage.external.js", () => require("next/dist/server/app-render/after-task-async-storage.external.js"));

module.exports = mod;
}),
"[project]/src/app/api/settings/language/config/route.ts [app-route] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "GET",
    ()=>GET,
    "PUT",
    ()=>PUT
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/server.js [app-route] (ecmascript)");
;
// 默认语言设置
const defaultLanguageSettings = {
    defaultLanguage: 'zh-CN',
    fallbackLanguage: 'en-US',
    enableAutoDetection: true,
    showLanguageSelector: true,
    dateFormat: 'YYYY-MM-DD',
    timeFormat: '24h',
    timezone: 'Asia/Shanghai',
    numberFormat: 'zh-CN',
    currency: 'CNY',
    currencySymbol: '¥'
};
// 模拟语言设置存储（在实际应用中应该存储在数据库中）
let languageSettings = {
    ...defaultLanguageSettings
};
// 支持的语言列表
const supportedLanguages = [
    {
        code: 'zh-CN',
        name: '简体中文',
        nativeName: '简体中文',
        flag: '🇨🇳',
        rtl: false,
        dateFormat: 'YYYY-MM-DD',
        timeFormat: '24h'
    },
    {
        code: 'zh-TW',
        name: '繁体中文',
        nativeName: '繁體中文',
        flag: '🇹🇼',
        rtl: false,
        dateFormat: 'YYYY-MM-DD',
        timeFormat: '24h'
    },
    {
        code: 'en-US',
        name: 'English (US)',
        nativeName: 'English',
        flag: '🇺🇸',
        rtl: false,
        dateFormat: 'MM/DD/YYYY',
        timeFormat: '12h'
    },
    {
        code: 'en-GB',
        name: 'English (UK)',
        nativeName: 'English',
        flag: '🇬🇧',
        rtl: false,
        dateFormat: 'DD/MM/YYYY',
        timeFormat: '24h'
    },
    {
        code: 'ja-JP',
        name: 'Japanese',
        nativeName: '日本語',
        flag: '🇯🇵',
        rtl: false,
        dateFormat: 'YYYY/MM/DD',
        timeFormat: '24h'
    },
    {
        code: 'ko-KR',
        name: 'Korean',
        nativeName: '한국어',
        flag: '🇰🇷',
        rtl: false,
        dateFormat: 'YYYY. MM. DD.',
        timeFormat: '24h'
    },
    {
        code: 'fr-FR',
        name: 'French',
        nativeName: 'Français',
        flag: '🇫🇷',
        rtl: false,
        dateFormat: 'DD/MM/YYYY',
        timeFormat: '24h'
    },
    {
        code: 'de-DE',
        name: 'German',
        nativeName: 'Deutsch',
        flag: '🇩🇪',
        rtl: false,
        dateFormat: 'DD.MM.YYYY',
        timeFormat: '24h'
    },
    {
        code: 'es-ES',
        name: 'Spanish',
        nativeName: 'Español',
        flag: '🇪🇸',
        rtl: false,
        dateFormat: 'DD/MM/YYYY',
        timeFormat: '24h'
    },
    {
        code: 'ru-RU',
        name: 'Russian',
        nativeName: 'Русский',
        flag: '🇷🇺',
        rtl: false,
        dateFormat: 'DD.MM.YYYY',
        timeFormat: '24h'
    },
    {
        code: 'ar-SA',
        name: 'Arabic',
        nativeName: 'العربية',
        flag: '🇸🇦',
        rtl: true,
        dateFormat: 'DD/MM/YYYY',
        timeFormat: '12h'
    }
];
async function GET() {
    try {
        return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
            settings: languageSettings,
            supportedLanguages
        });
    } catch (error) {
        console.error('Error fetching language settings:', error);
        return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
            error: 'Failed to fetch language settings'
        }, {
            status: 500
        });
    }
}
async function PUT(request) {
    try {
        const body = await request.json();
        // 验证输入数据
        const { defaultLanguage, fallbackLanguage, enableAutoDetection, showLanguageSelector, dateFormat, timeFormat, timezone, numberFormat, currency, currencySymbol } = body;
        // 验证语言代码
        const validLanguageCodes = supportedLanguages.map((lang)=>lang.code);
        if (!validLanguageCodes.includes(defaultLanguage)) {
            return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                error: '无效的默认语言设置'
            }, {
                status: 400
            });
        }
        if (!validLanguageCodes.includes(fallbackLanguage)) {
            return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                error: '无效的回退语言设置'
            }, {
                status: 400
            });
        }
        // 验证时间格式
        const validTimeFormats = [
            '12h',
            '24h'
        ];
        if (!validTimeFormats.includes(timeFormat)) {
            return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                error: '无效的时间格式设置'
            }, {
                status: 400
            });
        }
        // 验证时区（简单验证）
        const timezoneRegex = /^[A-Za-z_]+\/[A-Za-z_]+$/;
        if (timezone && !timezoneRegex.test(timezone)) {
            return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                error: '无效的时区格式'
            }, {
                status: 400
            });
        }
        // 验证货币代码（简单验证）
        const currencyRegex = /^[A-Z]{3}$/;
        if (currency && !currencyRegex.test(currency)) {
            return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                error: '无效的货币代码格式'
            }, {
                status: 400
            });
        }
        // 更新语言设置
        languageSettings = {
            defaultLanguage: String(defaultLanguage),
            fallbackLanguage: String(fallbackLanguage),
            enableAutoDetection: Boolean(enableAutoDetection),
            showLanguageSelector: Boolean(showLanguageSelector),
            dateFormat: String(dateFormat),
            timeFormat: String(timeFormat),
            timezone: String(timezone),
            numberFormat: String(numberFormat),
            currency: String(currency),
            currencySymbol: String(currencySymbol)
        };
        // 在实际应用中，这里应该保存到数据库
        console.log('Language settings updated:', languageSettings);
        return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
            message: '语言设置已成功更新',
            settings: languageSettings
        });
    } catch (error) {
        console.error('Error updating language settings:', error);
        return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
            error: 'Failed to update language settings'
        }, {
            status: 500
        });
    }
}
}),
];

//# sourceMappingURL=%5Broot-of-the-server%5D__dc4e46af._.js.map