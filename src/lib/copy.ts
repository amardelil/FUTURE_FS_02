import type { LeadStatus, Priority } from '@/types'

export type Language = 'en' | 'am'

export interface Copy {
  brand: { name: string; tagline: string }
  nav: {
    summary: string; customers: string; reminders: string; reports: string
    plan: string; help: string; settings: string; hideSidebar: string; showSidebar: string
  }
  common: { addCustomer: string; viewReports: string; searchCustomers: string }
  summary: { welcomeBadge: string; heroTitle: string; heroBody: string }
  status: Record<LeadStatus, string>
  statusHelp: Record<LeadStatus, string>
  priority: Record<Priority, string>
  fields: { name: string; email: string; phone: string; company: string; source: string; status: string; notes: string }
  empty: {
    customers: { title: string; body: string; action: string }
    search: { title: string; body: string; action: string }
    activity: string
  }
  messages: {
    customerAdded: string
    customerSaved: string
    customerRemoved: string
    customersRemoved: (n: number) => string
    statusUpdated: (n: number, label: string) => string
    reminderAdded: string
    reminderRemoved: string
  }
  language: { toggleLabel: string; switchAria: string }
}

export const en: Copy = {
  brand: { name: 'CustomerFlow', tagline: 'Every customer matters. Every opportunity grows.' },
  nav: {
    summary: 'Summary', customers: 'Customers', reminders: 'Reminders', reports: 'Reports',
    plan: 'My Plan', help: 'Help & Guide', settings: 'Settings',
    hideSidebar: 'Hide sidebar', showSidebar: 'Show sidebar',
  },
  common: { addCustomer: 'Add Customer', viewReports: 'View Reports', searchCustomers: 'Search customers' },
  summary: {
    welcomeBadge: 'Welcome to your dashboard',
    heroTitle: 'Grow your business, one customer at a time.',
    heroBody: 'Keep track of your contacts, never miss a follow-up, and watch your sales grow.',
  },
  status: { new: 'New', contacted: 'Contacted', converted: 'Customer won' },
  statusHelp: {
    new: "You haven't contacted them yet",
    contacted: "You've reached out to them",
    converted: "They became a customer",
  },
  priority: { high: 'Important', medium: 'Normal', low: 'Can wait' },
  fields: {
    name: 'Full name', email: 'Email', phone: 'Phone number', company: 'Company or business',
    source: 'Where they found you', status: 'Contact status', notes: 'Notes',
  },
  empty: {
    customers: {
      title: "You haven't added any customers yet.",
      body: 'Start building your customer list. Keep their details, conversations, and next steps all in one place.',
      action: 'Add your first customer',
    },
    search: {
      title: 'Nothing matches your search.',
      body: 'Try another search or clear your filters.',
      action: 'Clear filters',
    },
    activity: 'Nothing has happened yet. When you add or contact customers, it will show up here.',
  },
  messages: {
    customerAdded: 'Customer added successfully.',
    customerSaved: 'Your changes have been saved.',
    customerRemoved: 'Customer removed.',
    customersRemoved: (n) => `${n} customers removed.`,
    statusUpdated: (n, label) => `${n} ${n === 1 ? 'customer' : 'customers'} marked as ${label}.`,
    reminderAdded: 'Reminder created.',
    reminderRemoved: 'Reminder removed.',
  },
  language: { toggleLabel: 'አማ', switchAria: 'Switch to Amharic' },
}

export const am: Copy = {
  brand: { name: 'CustomerFlow', tagline: 'እያንዳንዱ ደንበኛ ዋጋ አለው። እያንዳንዱ ዕድል ያድጋል።' },
  nav: {
    summary: 'ማጠቃለያ', customers: 'ደንበኞች', reminders: 'ማሳሰቢያዎች', reports: 'ሪፖርቶች',
    plan: 'የእኔ እቅድ', help: 'እገዛ እና መመሪያ', settings: 'ቅንብሮች',
    hideSidebar: 'የጎን ምናሌን ደብቅ', showSidebar: 'የጎን ምናሌን አሳይ',
  },
  common: { addCustomer: 'ደንበኛ ጨምር', viewReports: 'ሪፖርቶችን ይመልከቱ', searchCustomers: 'ደንበኞችን ፈልግ' },
  summary: {
    welcomeBadge: 'ወደ ዳሽቦርድዎ እንኳን ደህና መጡ',
    heroTitle: 'ንግድዎን አንድ ደንበኛ በአንድ ጊዜ ያሳድጉ።',
    heroBody: 'የእውቂያዎችዎን መረጃ ይከታተሉ፣ ተከታታይ ግንኙነትን አይርሱ፣ እና ሽያጭዎ ሲያድግ ይመልከቱ።',
  },
  status: { new: 'አዲስ', contacted: 'ግንኙነት ተደርጓል', converted: 'ደንበኛ ሆኗል' },
  statusHelp: {
    new: 'እስካሁን አልተገናኛችሁም',
    contacted: 'አነጋግራችሁታል',
    converted: 'ደንበኛችሁ ሆኗል',
  },
  priority: { high: 'አስፈላጊ', medium: 'መደበኛ', low: 'መጠበቅ ይችላል' },
  fields: {
    name: 'ሙሉ ስም', email: 'ኢሜይል', phone: 'ስልክ ቁጥር', company: 'ድርጅት ወይም ንግድ',
    source: 'እርስዎን ያገኙበት መንገድ', status: 'የግንኙነት ሁኔታ', notes: 'ማስታወሻ',
  },
  empty: {
    customers: {
      title: 'እስካሁን ምንም ደንበኛ አልጨመሩም።',
      body: 'የደንበኞች ዝርዝርዎን መገንባት ይጀምሩ። ዝርዝር መረጃቸውን፣ ንግግሮቻቸውን እና ቀጣይ እርምጃዎችን በአንድ ቦታ ያስቀምጡ።',
      action: 'የመጀመሪያ ደንበኛዎን ያክሉ',
    },
    search: {
      title: 'ከፍለጋዎ ጋር የሚዛመድ ምንም ነገር የለም።',
      body: 'ሌላ ቃል ይሞክሩ ወይም ማጣሪያዎችን ያጽዱ።',
      action: 'ማጣሪያዎችን አጽዳ',
    },
    activity: 'እስካሁን ምንም አልተደረገም። ደንበኞችን ሲጨምሩ ወይም ሲያነጋግሩ እዚህ ይታያል።',
  },
  messages: {
    customerAdded: 'ደንበኛ በተሳካ ሁኔታ ተጨምሯል።',
    customerSaved: 'ለውጦችዎ ተቀምጠዋል።',
    customerRemoved: 'ደንበኛ ተወግዷል።',
    customersRemoved: (n) => `${n} ደንበኞች ተወግደዋል።`,
    statusUpdated: (n, label) => `${n} ደንበኞች ወደ “${label}” ተቀይረዋል።`,
    reminderAdded: 'ማሳሰቢያ ተፈጥሯል።',
    reminderRemoved: 'ማሳሰቢያ ተወግዷል።',
  },
  language: { toggleLabel: 'EN', switchAria: 'ወደ እንግሊዝኛ ቀይር' },
}

export const BRAND = en.brand
export const STATUS_LABEL: Record<LeadStatus, string> = en.status
export const STATUS_HELP: Record<LeadStatus, string> = en.statusHelp
export const PRIORITY_LABEL: Record<Priority, string> = en.priority
export const FIELD = en.fields
export const EMPTY = en.empty
export const MESSAGES = {
  ...en.messages,
  statusUpdated: (n: number, status: LeadStatus) => en.messages.statusUpdated(n, en.status[status].toLowerCase()),
}
