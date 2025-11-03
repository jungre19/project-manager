'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';

interface LanguageContextType {
  language: string;
  setLanguage: (language: string) => void;
  timeFormat: '12h' | '24h';
  setTimeFormat: (format: '12h' | '24h') => void;
  dateFormat: string;
  setDateFormat: (format: string) => void;
  timezone: string;
  setTimezone: (timezone: string) => void;
  currency: string;
  setCurrency: (currency: string) => void;
  currencySymbol: string;
  setCurrencySymbol: (symbol: string) => void;
  t: (key: string) => string;
  formatDate: (date: Date) => string;
  formatTime: (date: Date) => string;
  formatCurrency: (amount: number) => string;
  saveSettings: () => Promise<void>;
  isLoading: boolean;
}

const LanguageContext = createContext<LanguageContextType | undefined>(
  undefined
);

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};

// 简单的翻译字典
const translations: Record<string, Record<string, string>> = {
  'zh-CN': {
    'app.title': '企业项目管理系统',
    dashboard: '仪表板',
    projects: '项目',
    requirements: '需求',
    schedule: '排期',
    team: '团队',
    settings: '设置',
    logout: '退出登录',
    login: '登录',
    register: '注册',
    save: '保存',
    cancel: '取消',
    delete: '删除',
    edit: '编辑',
    create: '创建',
    update: '更新',
    search: '搜索',
    filter: '筛选',
    export: '导出',
    import: '导入',
    loading: '加载中...',
    error: '错误',
    success: '成功',
    warning: '警告',
    info: '信息',
    yes: '是',
    no: '否',
    ok: '确定',
    back: '返回',
    next: '下一步',
    previous: '上一步',
    submit: '提交',
    reset: '重置',
    clear: '清空',
    select: '选择',
    all: '全部',
    none: '无',
    name: '名称',
    description: '描述',
    status: '状态',
    priority: '优先级',
    start_date: '开始日期',
    end_date: '结束日期',
    created_at: '创建时间',
    updated_at: '更新时间',
    created_by: '创建者',
    assigned_to: '指派给',
    low: '低',
    medium: '中',
    high: '高',
    urgent: '紧急',
    pending: '待处理',
    in_progress: '进行中',
    completed: '已完成',
    cancelled: '已取消',
  },
  'en-US': {
    'app.title': 'Enterprise Project Management System',
    dashboard: 'Dashboard',
    projects: 'Projects',
    requirements: 'Requirements',
    schedule: 'Schedule',
    team: 'Team',
    settings: 'Settings',
    logout: 'Logout',
    login: 'Login',
    register: 'Register',
    save: 'Save',
    cancel: 'Cancel',
    delete: 'Delete',
    edit: 'Edit',
    create: 'Create',
    update: 'Update',
    search: 'Search',
    filter: 'Filter',
    export: 'Export',
    import: 'Import',
    loading: 'Loading...',
    error: 'Error',
    success: 'Success',
    warning: 'Warning',
    info: 'Info',
    yes: 'Yes',
    no: 'No',
    ok: 'OK',
    back: 'Back',
    next: 'Next',
    previous: 'Previous',
    submit: 'Submit',
    reset: 'Reset',
    clear: 'Clear',
    select: 'Select',
    all: 'All',
    none: 'None',
    name: 'Name',
    description: 'Description',
    status: 'Status',
    priority: 'Priority',
    start_date: 'Start Date',
    end_date: 'End Date',
    created_at: 'Created At',
    updated_at: 'Updated At',
    created_by: 'Created By',
    assigned_to: 'Assigned To',
    low: 'Low',
    medium: 'Medium',
    high: 'High',
    urgent: 'Urgent',
    pending: 'Pending',
    in_progress: 'In Progress',
    completed: 'Completed',
    cancelled: 'Cancelled',
  },
};

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguageState] = useState('zh-CN');
  const [timeFormat, setTimeFormatState] = useState<'12h' | '24h'>('24h');
  const [dateFormat, setDateFormatState] = useState('YYYY-MM-DD');
  const [timezone, setTimezoneState] = useState('Asia/Shanghai');
  const [currency, setCurrencyState] = useState('CNY');
  const [currencySymbol, setCurrencySymbolState] = useState('¥');
  const [isLoading, setIsLoading] = useState(true);

  // 从localStorage加载设置
  useEffect(() => {
    const loadSettings = () => {
      try {
        const savedSettings = localStorage.getItem('languageSettings');
        let settings = null;

        if (savedSettings) {
          settings = JSON.parse(savedSettings);
          setLanguageState(settings.defaultLanguage || 'zh-CN');
          setTimeFormatState(settings.timeFormat || '24h');
          setDateFormatState(settings.dateFormat || 'YYYY-MM-DD');
          setTimezoneState(settings.timezone || 'Asia/Shanghai');
          setCurrencyState(settings.currency || 'CNY');
          setCurrencySymbolState(settings.currencySymbol || '¥');
        }

        // 检测浏览器语言
        if (settings?.enableAutoDetection) {
          const browserLang = navigator.language || navigator.languages?.[0];
          if (browserLang && translations[browserLang]) {
            setLanguageState(browserLang);
          }
        }
      } catch (error) {
        console.error('Error loading language settings:', error);
      } finally {
        setIsLoading(false);
      }
    };

    loadSettings();
  }, []);

  // 更新HTML lang属性
  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  const setLanguage = (newLanguage: string) => {
    setLanguageState(newLanguage);
  };

  const setTimeFormat = (format: '12h' | '24h') => {
    setTimeFormatState(format);
  };

  const setDateFormat = (format: string) => {
    setDateFormatState(format);
  };

  const setTimezone = (newTimezone: string) => {
    setTimezoneState(newTimezone);
  };

  const setCurrency = (newCurrency: string) => {
    setCurrencyState(newCurrency);
  };

  const setCurrencySymbol = (symbol: string) => {
    setCurrencySymbolState(symbol);
  };

  // 翻译函数
  const t = (key: string): string => {
    const langTranslations = translations[language] || translations['zh-CN'];
    return langTranslations[key] || key;
  };

  // 日期格式化
  const formatDate = (date: Date): string => {
    try {
      const options: Intl.DateTimeFormatOptions = {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        timeZone: timezone,
      };

      if (language === 'en-US') {
        return date.toLocaleDateString('en-US', options);
      } else {
        return date.toLocaleDateString('zh-CN', options);
      }
    } catch (error) {
      return date.toISOString().split('T')[0];
    }
  };

  // 时间格式化
  const formatTime = (date: Date): string => {
    try {
      const options: Intl.DateTimeFormatOptions = {
        hour: '2-digit',
        minute: '2-digit',
        hour12: timeFormat === '12h',
        timeZone: timezone,
      };

      return date.toLocaleTimeString(
        language === 'zh-CN' ? 'zh-CN' : 'en-US',
        options
      );
    } catch (error) {
      return date.toTimeString().split(' ')[0];
    }
  };

  // 货币格式化
  const formatCurrency = (amount: number): string => {
    try {
      const options: Intl.NumberFormatOptions = {
        style: 'currency',
        currency: currency,
        currencyDisplay: 'symbol',
      };

      const locale = language === 'zh-CN' ? 'zh-CN' : 'en-US';
      return amount.toLocaleString(locale, options);
    } catch (error) {
      return `${currencySymbol}${amount.toFixed(2)}`;
    }
  };

  const saveSettings = async () => {
    try {
      const settings = {
        defaultLanguage: language,
        timeFormat,
        dateFormat,
        timezone,
        currency,
        currencySymbol,
      };

      localStorage.setItem('languageSettings', JSON.stringify(settings));

      // 可选：同步到服务器
      // await fetch('/api/settings/language/config', {
      //   method: 'PUT',
      //   headers: { 'Content-Type': 'application/json' },
      //   body: JSON.stringify(settings)
      // })
    } catch (error) {
      console.error('Error saving language settings:', error);
    }
  };

  const value: LanguageContextType = {
    language,
    setLanguage,
    timeFormat,
    setTimeFormat,
    dateFormat,
    setDateFormat,
    timezone,
    setTimezone,
    currency,
    setCurrency,
    currencySymbol,
    setCurrencySymbol,
    t,
    formatDate,
    formatTime,
    formatCurrency,
    saveSettings,
    isLoading,
  };

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
}
