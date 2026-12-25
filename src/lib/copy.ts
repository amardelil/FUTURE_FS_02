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

export interface DealsCopy {
  title: string
  subtitle: string
  add: string
  editTitle: string
  tabs: { board: string; won: string; lost: string }
  stagesButton: string
  stagesTitle: string
  stagesHelp: string
  addStage: string
  stageName: string
  stageChance: string
  moveUp: string
  moveDown: string
  removeStage: string
  saveStages: string
  columnEmpty: string
  showMore: string
  dealsCount: (n: number) => string
  searchPlaceholder: string
  allOwners: string
  fields: { customer: string; title: string; value: string; currency: string; stage: string; closeDate: string; chance: string; notes: string }
  searchCustomer: string
  noCustomerFound: string
  changeCustomer: string
  moveTo: string
  markWon: string
  markLost: string
  reopen: string
  whyLost: string
  whyWon: string
  reasonSuggestions: string[]
  confirm: string
  assignedTo: string
  delete: string
  deleteTitle: string
  deleteBody: (title: string) => string
  edit: string
  save: string
  saving: string
  cancel: string
  closedOn: string
  noClosed: string
  profileTitle: string
  noDeals: string
  status: { open: string; won: string; lost: string }
  toast: { added: string; saved: string; won: string; lost: string; reopened: string; deleted: string; stagesSaved: string }
  loading: string
}

export interface ActivityCopy {
  logTitle: string
  typeLabel: string
  textLabel: string
  logButton: string
  logging: string
  types: { call: string; meeting: string; email: string; note: string }
  deleteEntry: string
  events: {
    deal_created: (title: string) => string
    deal_stage_changed: (title: string, from: string, to: string) => string
    deal_won: (title: string) => string
    deal_lost: (title: string, reason: string) => string
    deal_reopened: (title: string) => string
    task_completed: (title: string) => string
  }
  toast: { logged: string; deleted: string }
}

export interface TasksCopy {
  title: string
  subtitle: string
  section: string
  noTasks: string
  add: string
  editTitle: string
  tabs: { open: string; overdue: string; done: string }
  searchPlaceholder: string
  allPeople: string
  allPriorities: string
  fields: { title: string; notes: string; due: string; priority: string; assignee: string; customer: string }
  notLinked: string
  overdue: string
  dueLabel: string
  empty: { open: string; overdue: string; done: string }
  markDone: string
  markNotDone: string
  delete: string
  deleteTitle: string
  deleteBody: (title: string) => string
  save: string
  saving: string
  cancel: string
  toast: { added: string; saved: string; done: string; reopened: string; deleted: string }
  loading: string
}

export interface NotificationsCopy {
  title: string
  empty: string
  markAll: string
  kinds: {
    task_assigned: (actor: string, subject: string) => string
    task_overdue: (actor: string, subject: string) => string
    deal_assigned: (actor: string, subject: string) => string
    lead_assigned: (actor: string, subject: string) => string
    customer_assigned: (actor: string, subject: string) => string
    followup_overdue: (actor: string, subject: string) => string
  }
}

export interface Copy {
  activity: ActivityCopy
  tasks: TasksCopy
  notifications: NotificationsCopy
  deals: DealsCopy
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
  activity: {
    logTitle: 'Log an activity',
    typeLabel: 'Type',
    textLabel: 'What happened?',
    logButton: 'Log it',
    logging: 'Saving...',
    types: { call: 'Call', meeting: 'Meeting', email: 'Email', note: 'Note' },
    deleteEntry: 'Delete this entry',
    events: {
      deal_created: (title) => `Deal "${title}" was created`,
      deal_stage_changed: (title, from, to) => `Deal "${title}" moved from ${from} to ${to}`,
      deal_won: (title) => `Deal "${title}" was won`,
      deal_lost: (title, reason) => `Deal "${title}" was lost${reason ? `: ${reason}` : ''}`,
      deal_reopened: (title) => `Deal "${title}" was reopened`,
      task_completed: (title) => `Task done: ${title}`,
    },
    toast: { logged: 'Saved to the history.', deleted: 'Entry deleted.' },
  },
  tasks: {
    title: 'Tasks',
    subtitle: 'Keep track of what needs doing, and by when.',
    section: 'Tasks',
    noTasks: 'No open tasks.',
    add: 'Add task',
    editTitle: 'Edit task',
    tabs: { open: 'Open', overdue: 'Overdue', done: 'Done' },
    searchPlaceholder: 'Search tasks',
    allPeople: 'Everyone',
    allPriorities: 'Any priority',
    fields: { title: 'What needs to be done?', notes: 'Notes', due: 'Due date and time', priority: 'Priority', assignee: 'Assigned to', customer: 'Customer (optional)' },
    notLinked: 'Not linked to a customer',
    overdue: 'Overdue',
    dueLabel: 'Due',
    empty: { open: 'No open tasks. Nice work!', overdue: 'Nothing is overdue.', done: 'Finished tasks will show up here.' },
    markDone: 'Mark as done',
    markNotDone: 'Mark as not done',
    delete: 'Delete',
    deleteTitle: 'Delete this task?',
    deleteBody: (title) => `"${title}" will be removed.`,
    save: 'Save',
    saving: 'Saving...',
    cancel: 'Cancel',
    toast: { added: 'Task added.', saved: 'Changes saved.', done: 'Task done.', reopened: 'Task reopened.', deleted: 'Task deleted.' },
    loading: 'Loading...',
  },
  notifications: {
    title: 'Notifications',
    empty: 'You are all caught up.',
    markAll: 'Mark all as read',
    kinds: {
      task_assigned: (actor, subject) => `${actor} gave you a task: ${subject}`,
      task_overdue: (_actor, subject) => `Task is overdue: ${subject}`,
      deal_assigned: (actor, subject) => `${actor} gave you a deal: ${subject}`,
      lead_assigned: (actor, subject) => `${actor} gave you a prospect: ${subject}`,
      customer_assigned: (actor, subject) => `${actor} gave you a customer: ${subject}`,
      followup_overdue: (_actor, subject) => `Follow-up is overdue: ${subject}`,
    },
  },

  deals: {
    title: 'Deals',
    subtitle: 'Follow every sale from first contact to the final yes.',
    add: 'Add deal',
    editTitle: 'Edit deal',
    tabs: { board: 'Board', won: 'Won', lost: 'Lost' },
    stagesButton: 'Edit stages',
    stagesTitle: 'Sales stages',
    stagesHelp: 'Deals move through these stages. Change the names, the order, and the chance of winning.',
    addStage: 'Add stage',
    stageName: 'Stage name',
    stageChance: 'Chance of winning (%)',
    moveUp: 'Move up',
    moveDown: 'Move down',
    removeStage: 'Remove stage',
    saveStages: 'Save stages',
    columnEmpty: 'No deals here',
    showMore: 'Show more',
    dealsCount: (n) => (n === 1 ? '1 deal' : `${n} deals`),
    searchPlaceholder: 'Search deals',
    allOwners: 'Everyone',
    fields: { customer: 'Customer', title: 'Deal name', value: 'Value', currency: 'Currency', stage: 'Stage', closeDate: 'Expected close date', chance: 'Chance of winning (%)', notes: 'Notes' },
    searchCustomer: 'Search for a customer',
    noCustomerFound: 'No customer found',
    changeCustomer: 'Change',
    moveTo: 'Move to...',
    markWon: 'Mark as won',
    markLost: 'Mark as lost',
    reopen: 'Reopen',
    whyLost: 'Why was it lost?',
    whyWon: 'Anything to remember? (optional)',
    reasonSuggestions: ['Price was too high', 'Bad timing', 'Chose a competitor', 'No budget', 'No reply'],
    confirm: 'Confirm',
    assignedTo: 'Assigned to',
    delete: 'Delete',
    deleteTitle: 'Delete this deal?',
    deleteBody: (title) => `"${title}" will be removed.`,
    edit: 'Edit',
    save: 'Save',
    saving: 'Saving...',
    cancel: 'Cancel',
    closedOn: 'Closed on',
    noClosed: 'Nothing here yet.',
    profileTitle: 'Deals',
    noDeals: 'No deals yet.',
    status: { open: 'Open', won: 'Won', lost: 'Lost' },
    toast: { added: 'Deal added.', saved: 'Changes saved.', won: 'Deal won. Congratulations!', lost: 'Deal marked as lost.', reopened: 'Deal reopened.', deleted: 'Deal deleted.', stagesSaved: 'Stages saved.' },
    loading: 'Loading...',
  },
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
  activity: {
    logTitle: 'እንቅስቃሴ መዝግብ',
    typeLabel: 'ዓይነት',
    textLabel: 'ምን ተከሰተ?',
    logButton: 'መዝግብ',
    logging: 'በማስቀመጥ ላይ...',
    types: { call: 'ስልክ ጥሪ', meeting: 'ስብሰባ', email: 'ኢሜይል', note: 'ማስታወሻ' },
    deleteEntry: 'ይህን መዝገብ ሰርዝ',
    events: {
      deal_created: (title) => `“${title}” ስምምነት ተፈጠረ`,
      deal_stage_changed: (title, from, to) => `“${title}” ስምምነት ከ“${from}” ወደ “${to}” ተዛወረ`,
      deal_won: (title) => `“${title}” ስምምነት ተሳክቷል`,
      deal_lost: (title, reason) => `“${title}” ስምምነት ጠፍቷል${reason ? `፦ ${reason}` : ''}`,
      deal_reopened: (title) => `“${title}” ስምምነት እንደገና ተከፍቷል`,
      task_completed: (title) => `ተግባር ተጠናቋል፦ ${title}`,
    },
    toast: { logged: 'ወደ ታሪኩ ተመዝግቧል።', deleted: 'መዝገቡ ተሰርዟል።' },
  },
  tasks: {
    title: 'ተግባራት',
    subtitle: 'ምን መደረግ እንዳለበት እና መቼ እንደሆነ ይከታተሉ።',
    section: 'ተግባራት',
    noTasks: 'ክፍት ተግባር የለም።',
    add: 'ተግባር ጨምር',
    editTitle: 'ተግባር አርትዕ',
    tabs: { open: 'ክፍት', overdue: 'ያለፈባቸው', done: 'የተጠናቀቁ' },
    searchPlaceholder: 'ተግባራትን ፈልግ',
    allPeople: 'ሁሉም ሰው',
    allPriorities: 'ማንኛውም ቅድሚያ',
    fields: { title: 'ምን መደረግ አለበት?', notes: 'ማስታወሻ', due: 'የሚጠናቀቅበት ቀን እና ሰዓት', priority: 'ቅድሚያ', assignee: 'የተመደበለት', customer: 'ደንበኛ (አማራጭ)' },
    notLinked: 'ከደንበኛ ጋር አልተያያዘም',
    overdue: 'ጊዜው አልፏል',
    dueLabel: 'ቀነ ገደብ',
    empty: { open: 'ክፍት ተግባር የለም። ጥሩ ሥራ!', overdue: 'ጊዜው ያለፈበት ምንም ነገር የለም።', done: 'የተጠናቀቁ ተግባራት እዚህ ይታያሉ።' },
    markDone: 'እንደተጠናቀቀ ምልክት አድርግ',
    markNotDone: 'የተጠናቀቀ ምልክቱን አንሳ',
    delete: 'ሰርዝ',
    deleteTitle: 'ይህን ተግባር መሰረዝ ይፈልጋሉ?',
    deleteBody: (title) => `“${title}” ይወገዳል።`,
    save: 'አስቀምጥ',
    saving: 'በማስቀመጥ ላይ...',
    cancel: 'ተወው',
    toast: { added: 'ተግባር ተጨምሯል።', saved: 'ለውጦች ተቀምጠዋል።', done: 'ተግባሩ ተጠናቋል።', reopened: 'ተግባሩ እንደገና ተከፍቷል።', deleted: 'ተግባር ተሰርዟል።' },
    loading: 'በመጫን ላይ...',
  },
  notifications: {
    title: 'ማሳወቂያዎች',
    empty: 'ሁሉንም ጨርሰዋል።',
    markAll: 'ሁሉንም እንደተነበበ ምልክት አድርግ',
    kinds: {
      task_assigned: (actor, subject) => `${actor} ተግባር መድቦልዎታል፦ ${subject}`,
      task_overdue: (_actor, subject) => `የተግባሩ ጊዜ አልፏል፦ ${subject}`,
      deal_assigned: (actor, subject) => `${actor} ስምምነት መድቦልዎታል፦ ${subject}`,
      lead_assigned: (actor, subject) => `${actor} ተስፋ ያለው ደንበኛ መድቦልዎታል፦ ${subject}`,
      customer_assigned: (actor, subject) => `${actor} ደንበኛ መድቦልዎታል፦ ${subject}`,
      followup_overdue: (_actor, subject) => `የክትትሉ ጊዜ አልፏል፦ ${subject}`,
    },
  },

  deals: {
    title: 'ስምምነቶች',
    subtitle: 'እያንዳንዱን ሽያጭ ከመጀመሪያ ግንኙነት እስከ መጨረሻው “አዎ” ድረስ ይከታተሉ።',
    add: 'ስምምነት ጨምር',
    editTitle: 'ስምምነት አርትዕ',
    tabs: { board: 'ሰሌዳ', won: 'የተሳኩ', lost: 'የጠፉ' },
    stagesButton: 'ደረጃዎችን አስተካክል',
    stagesTitle: 'የሽያጭ ደረጃዎች',
    stagesHelp: 'ስምምነቶች በእነዚህ ደረጃዎች ያልፋሉ። ስሞቹን፣ ቅደም ተከተሉን እና የማሸነፍ እድሉን ይቀይሩ።',
    addStage: 'ደረጃ ጨምር',
    stageName: 'የደረጃ ስም',
    stageChance: 'የማሸነፍ እድል (%)',
    moveUp: 'ወደ ላይ',
    moveDown: 'ወደ ታች',
    removeStage: 'ደረጃ አስወግድ',
    saveStages: 'ደረጃዎችን አስቀምጥ',
    columnEmpty: 'እዚህ ምንም ስምምነት የለም',
    showMore: 'ተጨማሪ አሳይ',
    dealsCount: (n) => `${n} ስምምነቶች`,
    searchPlaceholder: 'ስምምነቶችን ፈልግ',
    allOwners: 'ሁሉም',
    fields: { customer: 'ደንበኛ', title: 'የስምምነቱ ስም', value: 'ዋጋ', currency: 'ምንዛሬ', stage: 'ደረጃ', closeDate: 'የሚጠበቀው የመዝጊያ ቀን', chance: 'የማሸነፍ እድል (%)', notes: 'ማስታወሻ' },
    searchCustomer: 'ደንበኛ ይፈልጉ',
    noCustomerFound: 'ደንበኛ አልተገኘም',
    changeCustomer: 'ቀይር',
    moveTo: 'ወደ ይውሰዱ...',
    markWon: 'እንደተሳካ ምልክት አድርግ',
    markLost: 'እንደጠፋ ምልክት አድርግ',
    reopen: 'እንደገና ክፈት',
    whyLost: 'ለምን ጠፋ?',
    whyWon: 'ማስታወስ የሚፈልጉት ነገር አለ? (አማራጭ)',
    reasonSuggestions: ['ዋጋው ከፍተኛ ነበር', 'ጊዜው አልደረሰም', 'ወደ ተወዳዳሪ ሄደ', 'በጀት የለም', 'ምላሽ አልሰጡም'],
    confirm: 'አረጋግጥ',
    assignedTo: 'የተመደበለት',
    delete: 'ሰርዝ',
    deleteTitle: 'ይህን ስምምነት መሰረዝ ይፈልጋሉ?',
    deleteBody: (title) => `“${title}” ይወገዳል።`,
    edit: 'አርትዕ',
    save: 'አስቀምጥ',
    saving: 'በማስቀመጥ ላይ...',
    cancel: 'ተወው',
    closedOn: 'የተዘጋበት ቀን',
    noClosed: 'እስካሁን ምንም የለም።',
    profileTitle: 'ስምምነቶች',
    noDeals: 'እስካሁን ስምምነት የለም።',
    status: { open: 'ክፍት', won: 'ተሳክቷል', lost: 'ጠፍቷል' },
    toast: { added: 'ስምምነት ተጨምሯል።', saved: 'ለውጦች ተቀምጠዋል።', won: 'ስምምነቱ ተሳክቷል። እንኳን ደስ አለዎት!', lost: 'ስምምነቱ እንደጠፋ ተመዝግቧል።', reopened: 'ስምምነቱ እንደገና ተከፍቷል።', deleted: 'ስምምነት ተሰርዟል።', stagesSaved: 'ደረጃዎች ተቀምጠዋል።' },
    loading: 'በመጫን ላይ...',
  },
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
