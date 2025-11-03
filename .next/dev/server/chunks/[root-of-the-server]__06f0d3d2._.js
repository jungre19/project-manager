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
"[project]/src/app/api/settings/appearance/presets/route.ts [app-route] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "GET",
    ()=>GET
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/server.js [app-route] (ecmascript)");
;
// 预设主题配置
const appearancePresets = [
    {
        id: 'default',
        name: '默认主题',
        description: '系统默认的外观配置',
        settings: {
            theme: 'light',
            accentColor: '#3B82F6',
            borderRadius: 'medium',
            fontSize: 'medium',
            density: 'comfortable',
            sidebarCollapsed: false,
            showPageHeaders: true,
            showBreadcrumb: true,
            animationsEnabled: true,
            reducedMotion: false,
            customCSS: ''
        },
        preview: {
            primary: '#3B82F6',
            background: '#FFFFFF',
            surface: '#F9FAFB',
            text: '#111827'
        }
    },
    {
        id: 'dark',
        name: '深色主题',
        description: '适合夜间使用的深色主题',
        settings: {
            theme: 'dark',
            accentColor: '#60A5FA',
            borderRadius: 'medium',
            fontSize: 'medium',
            density: 'comfortable',
            sidebarCollapsed: false,
            showPageHeaders: true,
            showBreadcrumb: true,
            animationsEnabled: true,
            reducedMotion: false,
            customCSS: ''
        },
        preview: {
            primary: '#60A5FA',
            background: '#111827',
            surface: '#1F2937',
            text: '#F9FAFB'
        }
    },
    {
        id: 'blue',
        name: '商务蓝',
        description: '专业的商务风格主题',
        settings: {
            theme: 'light',
            accentColor: '#1E40AF',
            borderRadius: 'small',
            fontSize: 'medium',
            density: 'compact',
            sidebarCollapsed: false,
            showPageHeaders: true,
            showBreadcrumb: true,
            animationsEnabled: true,
            reducedMotion: false,
            customCSS: ''
        },
        preview: {
            primary: '#1E40AF',
            background: '#FFFFFF',
            surface: '#F0F9FF',
            text: '#1E293B'
        }
    },
    {
        id: 'green',
        name: '自然绿',
        description: '清新自然的绿色主题',
        settings: {
            theme: 'light',
            accentColor: '#059669',
            borderRadius: 'medium',
            fontSize: 'medium',
            density: 'comfortable',
            sidebarCollapsed: false,
            showPageHeaders: true,
            showBreadcrumb: true,
            animationsEnabled: true,
            reducedMotion: false,
            customCSS: ''
        },
        preview: {
            primary: '#059669',
            background: '#FFFFFF',
            surface: '#F0FDF4',
            text: '#1F2937'
        }
    },
    {
        id: 'purple',
        name: '优雅紫',
        description: '现代优雅的紫色主题',
        settings: {
            theme: 'light',
            accentColor: '#7C3AED',
            borderRadius: 'large',
            fontSize: 'medium',
            density: 'spacious',
            sidebarCollapsed: false,
            showPageHeaders: true,
            showBreadcrumb: true,
            animationsEnabled: true,
            reducedMotion: false,
            customCSS: ''
        },
        preview: {
            primary: '#7C3AED',
            background: '#FFFFFF',
            surface: '#FAFAFF',
            text: '#374151'
        }
    },
    {
        id: 'minimal',
        name: '极简风格',
        description: '简洁清爽的极简主题',
        settings: {
            theme: 'light',
            accentColor: '#6B7280',
            borderRadius: 'none',
            fontSize: 'small',
            density: 'compact',
            sidebarCollapsed: false,
            showPageHeaders: false,
            showBreadcrumb: false,
            animationsEnabled: false,
            reducedMotion: true,
            customCSS: ''
        },
        preview: {
            primary: '#6B7280',
            background: '#FFFFFF',
            surface: '#F9FAFB',
            text: '#374151'
        }
    },
    {
        id: 'large',
        name: '大字体模式',
        description: '适合视力不佳的用户',
        settings: {
            theme: 'light',
            accentColor: '#3B82F6',
            borderRadius: 'medium',
            fontSize: 'extra-large',
            density: 'spacious',
            sidebarCollapsed: false,
            showPageHeaders: true,
            showBreadcrumb: true,
            animationsEnabled: true,
            reducedMotion: false,
            customCSS: ''
        },
        preview: {
            primary: '#3B82F6',
            background: '#FFFFFF',
            surface: '#F9FAFB',
            text: '#111827'
        }
    }
];
async function GET() {
    try {
        return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json(appearancePresets);
    } catch (error) {
        console.error('Error fetching appearance presets:', error);
        return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
            error: 'Failed to fetch appearance presets'
        }, {
            status: 500
        });
    }
}
}),
];

//# sourceMappingURL=%5Broot-of-the-server%5D__06f0d3d2._.js.map