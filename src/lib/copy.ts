import type { OrgRole } from '@/lib/permissions'
import type { LeadStatus, Priority } from '@/types'

export type Language = 'en' | 'am'

export interface TeamCopy {
  title: string
  subtitle: string
  members: string
  pending: string
  noPending: string
  inviteTitle: string
  emailLabel: string
  roleLabel: string
  sendInvite: string
  copyLink: string
  linkReady: string
  emailSentNote: string
  emailNotSentNote: string
  resend: string
  cancelInvite: string
  expires: string
  expired: string
  you: string
  active: string
  inactive: string
  deactivate: string
  reactivate: string
  deactivateTitle: string
  deactivateBody: (name: string) => string
  roles: Record<OrgRole, string>
  acceptTitle: string
  acceptBody: (org: string, role: string) => string
  nameLabel: string
  passwordLabel: string
  acceptButton: string
  invalidInvite: string
  loading: string
  toast: { linkCopied: string; roleChanged: string; cancelled: string; deactivated: string; reactivated: string }
}

export interface Copy {
  team: TeamCopy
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
  team: {
    title: 'Team',
    subtitle: 'Invite people and choose what each person can do.',
    members: 'People on your team',
    pending: 'Pending invitations',
    noPending: 'No pending invitations.',
    inviteTitle: 'Invite someone',
    emailLabel: 'Email address',
    roleLabel: 'Role',
    sendInvite: 'Create invitation',
    copyLink: 'Copy link',
    linkReady: 'Invitation ready. Share this link with them:',
    emailSentNote: 'We also emailed it to them.',
    emailNotSentNote: 'Email is not set up, so please share this link yourself.',
    resend: 'New link',
    cancelInvite: 'Cancel',
    expires: 'Expires',
    expired: 'Expired',
    you: 'You',
    active: 'Active',
    inactive: 'Deactivated',
    deactivate: 'Deactivate',
    reactivate: 'Reactivate',
    deactivateTitle: 'Deactivate this person?',
    deactivateBody: (name: string) => `${name} will be signed out and canâ€™t sign in again until you reactivate them.`,
    roles: { owner: 'Owner', admin: 'Admin', manager: 'Sales manager', rep: 'Sales rep' },
    acceptTitle: 'Join your team',
    acceptBody: (org: string, role: string) => `${org} invited you to join as ${role}. Create your account to get started.`,
    nameLabel: 'Your name',
    passwordLabel: 'Choose a password',
    acceptButton: 'Join team',
    invalidInvite: 'This invitation link is not valid or has expired. Ask your team for a new one.',
    loading: 'Loading...',
    toast: { linkCopied: 'Link copied.', roleChanged: 'Role updated.', cancelled: 'Invitation cancelled.', deactivated: 'Access turned off.', reactivated: 'Access restored.' },
  },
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
  team: {
    title: 'á‰¡á‹µáŠ•',
    subtitle: 'áˆ°á‹Žá‰½áŠ• á‹­áŒ‹á‰¥á‹™ áŠ¥áŠ“ áŠ¥á‹«áŠ•á‹³áŠ•á‹± áˆ°á‹ áˆáŠ• áˆ›á‹µáˆ¨áŒ áŠ¥áŠ•á‹°áˆšá‰½áˆ á‹­á‹ˆáˆµáŠ‘á¢',
    members: 'á‹¨á‰¡á‹µáŠ•á‹Ž áŠ á‰£áˆ‹á‰µ',
    pending: 'á‰ áˆ˜áŒ á‰£á‰ á‰… áˆ‹á‹­ á‹«áˆ‰ áŒá‰¥á‹£á‹Žá‰½',
    noPending: 'á‰ áˆ˜áŒ á‰£á‰ á‰… áˆ‹á‹­ á‹«áˆˆ áŒá‰¥á‹£ á‹¨áˆˆáˆá¢',
    inviteTitle: 'áˆ°á‹ á‹­áŒ‹á‰¥á‹™',
    emailLabel: 'á‹¨áŠ¢áˆœá‹­áˆ áŠ á‹µáˆ«áˆ»',
    roleLabel: 'áˆšáŠ“',
    sendInvite: 'áŒá‰¥á‹£ ááŒ áˆ­',
    copyLink: 'áŠ áŒˆáŠ“áŠ™áŠ• á‰…á‹³',
    linkReady: 'áŒá‰¥á‹£á‹ á‹áŒáŒ áŠá‹á¢ á‹­áˆ…áŠ• áŠ áŒˆáŠ“áŠ áˆˆáˆ°á‹á‹¨á‹ á‹«áŒ‹áˆ©á¦',
    emailSentNote: 'á‰ áŠ¢áˆœá‹­áˆáˆ áˆáŠ¨áŠ•áˆ‹á‰¸á‹‹áˆá¢',
    emailNotSentNote: 'áŠ¢áˆœá‹­áˆ áŠ áˆá‰°á‹˜áŒ‹áŒ€áˆá¤ áˆµáˆˆá‹šáˆ… áŠ áŒˆáŠ“áŠ™áŠ• áŠ¥áˆ­áˆµá‹Ž á‹«áŒ‹áˆ©á¢',
    resend: 'áŠ á‹²áˆµ áŠ áŒˆáŠ“áŠ',
    cancelInvite: 'áˆ°áˆ­á‹',
    expires: 'áŒŠá‹œá‹ á‹«á‰ á‰ƒáˆ',
    expired: 'áŒŠá‹œá‹ áŠ á‰¥á‰…á‰·áˆ',
    you: 'áŠ¥áˆ­áˆµá‹Ž',
    active: 'áŠ•á‰',
    inactive: 'á‹¨á‰³áŒˆá‹°',
    deactivate: 'áŠ áŒá‹µ',
    reactivate: 'áˆ˜áˆáˆ°á‹ á‹«áŠ•á‰',
    deactivateTitle: 'á‹­áˆ…áŠ• áˆ°á‹ áˆ›áŒˆá‹µ á‹­áˆáˆáŒ‹áˆ‰?',
    deactivateBody: (name: string) => `${name} áŠ¨áˆ˜áˆˆá‹«á‹ á‹­á‹ˆáŒ£áˆ‰á¤ áˆ˜áˆáˆ°á‹ áŠ¥áˆµáŠªá‹«áŠá‰ á‹µáˆ¨áˆµ áˆ˜áŒá‰£á‰µ áŠ á‹­á‰½áˆ‰áˆá¢`,
    roles: { owner: 'á‰£áˆˆá‰¤á‰µ', admin: 'áŠ áˆµá‰°á‹³á‹³áˆª', manager: 'á‹¨áˆ½á‹«áŒ­ áŠ áˆµá‰°á‹³á‹³áˆª', rep: 'á‹¨áˆ½á‹«áŒ­ á‰°á‹ˆáŠ«á‹­' },
    acceptTitle: 'á‰¡á‹µáŠ‘áŠ• á‹­á‰€áˆ‹á‰€áˆ‰',
    acceptBody: (org: string, role: string) => `${org} á‰ â€œ${role}â€ áˆšáŠ“ áŠ¥áŠ•á‹²á‰€áˆ‹á‰€áˆ‰ áŒ‹á‰¥á‹žá‹Žá‰³áˆá¢ áˆˆáˆ˜áŒ€áˆ˜áˆ­ áˆ˜áˆˆá‹« á‹­ááŒ áˆ©á¢`,
    nameLabel: 'áˆµáˆá‹Ž',
    passwordLabel: 'á‹¨á‹­áˆˆá á‰ƒáˆ á‹­áˆáˆ¨áŒ¡',
    acceptButton: 'á‰¡á‹µáŠ‘áŠ• á‰°á‰€áˆ‹á‰€áˆ',
    invalidInvite: 'á‹­áˆ… á‹¨áŒá‰¥á‹£ áŠ áŒˆáŠ“áŠ á‰µáŠ­áŠ­áˆ áŠ á‹­á‹°áˆˆáˆ á‹ˆá‹­áˆ áŒŠá‹œá‹ áŠ á‰¥á‰…á‰·áˆá¢ áŠ¨á‰¡á‹µáŠ•á‹Ž áŠ á‹²áˆµ áŠ áŒˆáŠ“áŠ á‹­áŒ á‹­á‰á¢',
    loading: 'á‰ áˆ˜áŒ«áŠ• áˆ‹á‹­...',
    toast: { linkCopied: 'áŠ áŒˆáŠ“áŠ™ á‰°á‰€á‹µá‰·áˆá¢', roleChanged: 'áˆšáŠ“ á‰°á‰€á‹­áˆ¯áˆá¢', cancelled: 'áŒá‰¥á‹£á‹ á‰°áˆ°áˆ­á‹Ÿáˆá¢', deactivated: 'áˆ˜á‹³áˆ¨áˆ» á‰³áŒá‹·áˆá¢', reactivated: 'áˆ˜á‹³áˆ¨áˆ» á‰°áˆ˜áˆáˆ·áˆá¢' },
  },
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
