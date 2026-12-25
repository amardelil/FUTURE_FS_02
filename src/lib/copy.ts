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

export interface CustomersCopy {
  title: string
  subtitle: string
  add: string
  editTitle: string
  searchPlaceholder: string
  allTags: string
  allOwners: string
  emptyTitle: string
  emptyBody: string
  noMatch: string
  columns: { name: string; company: string; tags: string; owner: string }
  fields: { name: string; company: string; email: string; phone: string; tags: string; tagsHelp: string; notes: string }
  contacts: string
  addContact: string
  removeContact: string
  contactName: string
  contactTitle: string
  timeline: string
  noTimeline: string
  fromProspect: string
  assignedTo: string
  edit: string
  delete: string
  save: string
  saving: string
  cancel: string
  deleteTitle: string
  deleteBody: (name: string) => string
  convertButton: string
  convertedDone: (name: string) => string
  assignDone: string
  toast: { added: string; saved: string; deleted: string }
  loading: string
}

export interface Copy {
  customers: CustomersCopy,
  team: TeamCopy
  brand: { name: string; tagline: string }
  nav: {
    prospects: string
    summary: string; customers: string; reminders: string; reports: string
    plan: string; help: string; settings: string; hideSidebar: string; showSidebar: string
  }
  common: {
    addProspect: string; addCustomer: string; viewReports: string; searchCustomers: string }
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
  customers: {
    title: 'Customers',
    subtitle: 'People and businesses you work with.',
    add: 'Add customer',
    editTitle: 'Edit customer',
    searchPlaceholder: 'Name, email, company, or tag',
    allTags: 'All tags',
    allOwners: 'Everyone',
    emptyTitle: 'No customers yet',
    emptyBody: 'Add a customer, or turn a prospect into a customer when they say yes.',
    noMatch: 'No customers match your search.',
    columns: { name: 'Name', company: 'Company', tags: 'Tags', owner: 'Assigned to' },
    fields: {
      name: 'Full name', company: 'Company or business', email: 'Email', phone: 'Phone number',
      tags: 'Tags', tagsHelp: 'Separate tags with commas, for example: vip, wholesale', notes: 'Notes',
    },
    contacts: 'Other contacts',
    addContact: 'Add contact',
    removeContact: 'Remove contact',
    contactName: 'Name',
    contactTitle: 'Job title',
    timeline: 'History',
    noTimeline: 'Nothing here yet. Calls, meetings, and notes will appear here.',
    fromProspect: 'Became a customer from a prospect',
    assignedTo: 'Assigned to',
    edit: 'Edit',
    delete: 'Delete',
    save: 'Save',
    saving: 'Saving...',
    cancel: 'Cancel',
    deleteTitle: 'Delete this customer?',
    deleteBody: (name) => `${name} will be removed from your customer list.`,
    convertButton: 'Make customer',
    convertedDone: (name) => `${name} is now a customer.`,
    assignDone: 'Assignment saved.',
    toast: { added: 'Customer added.', saved: 'Changes saved.', deleted: 'Customer deleted.' },
    loading: 'Loading...',
  },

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
    prospects: 'Prospects',
    summary: 'Summary', customers: 'Customers', reminders: 'Reminders', reports: 'Reports',
    plan: 'My Plan', help: 'Help & Guide', settings: 'Settings',
    hideSidebar: 'Hide sidebar', showSidebar: 'Show sidebar',
  },
  common: {
    addProspect: 'Add prospect', addCustomer: 'Add Customer', viewReports: 'View Reports', searchCustomers: 'Search customers' },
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
  customers: {
    title: 'ደንበኞች',
    subtitle: 'አብረው የሚሰሩዋቸው ሰዎች እና ንግዶች።',
    add: 'ደንበኛ ጨምር',
    editTitle: 'ደንበኛ አርትዕ',
    searchPlaceholder: 'ስም፣ ኢሜይል፣ ድርጅት ወይም መለያ',
    allTags: 'ሁሉም መለያዎች',
    allOwners: 'ሁሉም',
    emptyTitle: 'እስካሁን ደንበኛ የለም',
    emptyBody: 'ደንበኛ ያክሉ፣ ወይም ተስፋ ያለው ሰው “አዎ” ሲል ወደ ደንበኛ ይቀይሩት።',
    noMatch: 'ከፍለጋዎ ጋር የሚዛመድ ደንበኛ የለም።',
    columns: { name: 'ስም', company: 'ድርጅት', tags: 'መለያዎች', owner: 'የተመደበለት' },
    fields: {
      name: 'ሙሉ ስም', company: 'ድርጅት ወይም ንግድ', email: 'ኢሜይል', phone: 'ስልክ ቁጥር',
      tags: 'መለያዎች', tagsHelp: 'መለያዎችን በኮማ ይለዩ፣ ለምሳሌ፦ vip, wholesale', notes: 'ማስታወሻ',
    },
    contacts: 'ሌሎች እውቂያዎች',
    addContact: 'እውቂያ ጨምር',
    removeContact: 'እውቂያ አስወግድ',
    contactName: 'ስም',
    contactTitle: 'የሥራ ማዕረግ',
    timeline: 'ታሪክ',
    noTimeline: 'እስካሁን ምንም የለም። ጥሪዎች፣ ስብሰባዎች እና ማስታወሻዎች እዚህ ይታያሉ።',
    fromProspect: 'ከተስፋ ያለው ደንበኛነት ወደ ደንበኛነት ተቀይሯል',
    assignedTo: 'የተመደበለት',
    edit: 'አርትዕ',
    delete: 'ሰርዝ',
    save: 'አስቀምጥ',
    saving: 'በማስቀመጥ ላይ...',
    cancel: 'ተወው',
    deleteTitle: 'ይህን ደንበኛ መሰረዝ ይፈልጋሉ?',
    deleteBody: (name) => `${name} ከደንበኞች ዝርዝርዎ ይወገዳል።`,
    convertButton: 'ደንበኛ አድርግ',
    convertedDone: (name) => `${name} አሁን ደንበኛ ነው።`,
    assignDone: 'ምደባው ተቀምጧል።',
    toast: { added: 'ደንበኛ ተጨምሯል።', saved: 'ለውጦች ተቀምጠዋል።', deleted: 'ደንበኛ ተሰርዟል።' },
    loading: 'በመጫን ላይ...',
  },
  team: {
    title: 'ቡድን',
    subtitle: 'ሰዎችን ይጋብዙ እና እያንዳንዱ ሰው ምን ማድረግ እንደሚችል ይወስኑ።',
    members: 'የቡድንዎ አባላት',
    pending: 'በመጠባበቅ ላይ ያሉ ግብዣዎች',
    noPending: 'በመጠባበቅ ላይ ያለ ግብዣ የለም።',
    inviteTitle: 'ሰው ይጋብዙ',
    emailLabel: 'የኢሜይል አድራሻ',
    roleLabel: 'ሚና',
    sendInvite: 'ግብዣ ፍጠር',
    copyLink: 'አገናኙን ቅዳ',
    linkReady: 'ግብዣው ዝግጁ ነው። ይህን አገናኝ ለሰውየው ያጋሩ፦',
    emailSentNote: 'በኢሜይልም ልከንላቸዋል።',
    emailNotSentNote: 'ኢሜይል አልተዘጋጀም፤ ስለዚህ አገናኙን እርስዎ ያጋሩ።',
    resend: 'አዲስ አገናኝ',
    cancelInvite: 'ሰርዝ',
    expires: 'ጊዜው ያበቃል',
    expired: 'ጊዜው አብቅቷል',
    you: 'እርስዎ',
    active: 'ንቁ',
    inactive: 'የታገደ',
    deactivate: 'አግድ',
    reactivate: 'መልሰው ያንቁ',
    deactivateTitle: 'ይህን ሰው ማገድ ይፈልጋሉ?',
    deactivateBody: (name) => `${name} ከመለያው ይወጣሉ፤ መልሰው እስኪያነቁ ድረስ መግባት አይችሉም።`,
    roles: { owner: 'ባለቤት', admin: 'አስተዳዳሪ', manager: 'የሽያጭ አስተዳዳሪ', rep: 'የሽያጭ ተወካይ' },
    acceptTitle: 'ቡድኑን ይቀላቀሉ',
    acceptBody: (org, role) => `${org} በ“${role}” ሚና እንዲቀላቀሉ ጋብዞዎታል። ለመጀመር መለያ ይፍጠሩ።`,
    nameLabel: 'ስምዎ',
    passwordLabel: 'የይለፍ ቃል ይምረጡ',
    acceptButton: 'ቡድኑን ተቀላቀል',
    invalidInvite: 'ይህ የግብዣ አገናኝ ትክክል አይደለም ወይም ጊዜው አብቅቷል። ከቡድንዎ አዲስ አገናኝ ይጠይቁ።',
    loading: 'በመጫን ላይ...',
    toast: { linkCopied: 'አገናኙ ተቀድቷል።', roleChanged: 'ሚና ተቀይሯል።', cancelled: 'ግብዣው ተሰርዟል።', deactivated: 'መዳረሻ ታግዷል።', reactivated: 'መዳረሻ ተመልሷል።' },
  },
  brand: { name: 'CustomerFlow', tagline: 'እያንዳንዱ ደንበኛ ዋጋ አለው። እያንዳንዱ ዕድል ያድጋል።' },
  nav: {
    prospects: 'ተስፋ ያለው ደንበኞች',
    summary: 'ማጠቃለያ', customers: 'ደንበኞች', reminders: 'ማሳሰቢያዎች', reports: 'ሪፖርቶች',
    plan: 'የእኔ እቅድ', help: 'እገዛ እና መመሪያ', settings: 'ቅንብሮች',
    hideSidebar: 'የጎን ምናሌን ደብቅ', showSidebar: 'የጎን ምናሌን አሳይ',
  },
  common: {
    addProspect: 'ተስፋ ያለው ደንበኛ ጨምር', addCustomer: 'ደንበኛ ጨምር', viewReports: 'ሪፖርቶችን ይመልከቱ', searchCustomers: 'ደንበኞችን ፈልግ' },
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
