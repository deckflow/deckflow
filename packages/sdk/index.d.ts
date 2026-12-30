// Generated from the implemented Params/Result contract. Do not edit.
type SdkType3 = "file" | "folder" | "space";

type SdkType4 = "editor" | "manager" | "none" | "reader";

type SdkType2 = {
  spaceId: string;
  resourceType: SdkType3;
  resourceId: string;
  role: SdkType4;
};

type SdkType6 = undefined | "guest" | "manager" | "restricted" | "teammate";

type SdkType7 = undefined | string;

type SdkType8 = undefined | false | true;

type SdkType9 = undefined | null | string;

type SdkType5 = {
  subjectRole?: SdkType6;
  userId?: SdkType7;
  appliesToDescendants?: SdkType8;
  expiredAt?: SdkType9;
};

type SdkType1 = SdkType2 & SdkType5;

type SdkType11 = null | "guest" | "manager" | "restricted" | "teammate";

type SdkType12 = null | string;

type SdkType10 = {
  id: string;
  spaceId: string;
  resourceType: SdkType3;
  resourceId: string;
  protected: boolean;
  subjectRole: SdkType11;
  userName?: SdkType9;
  userId: SdkType12;
  role: SdkType4;
  appliesToDescendants: boolean;
  expiredAt?: SdkType9;
  creatorId: string;
  rowVersion: number;
  createdAt: string;
  updatedAt: string;
};

type SdkType15 = "file" | "folder";

type SdkType16 = "grant" | "revoke";

type SdkType14 = {
  spaceId: string;
  resourceType: SdkType15;
  resourceId: string;
  action: SdkType16;
  planId: string;
};

type SdkType18 = undefined | number;

type SdkType19 = undefined | "editor" | "manager" | "none" | "reader";

type SdkType17 = {
  expectedRowVersion?: SdkType18;
  user?: SdkType7;
  subjectRole?: SdkType6;
  role?: SdkType19;
};

type SdkType13 = SdkType14 & SdkType17;

type SdkType21 = "legacy" | "v2";

type SdkType22 = SdkType4[];

type SdkType23 = "grant" | "inspect" | "list" | "revoke";

type SdkType24 =
  | undefined
  | "guest"
  | "leader"
  | "manager"
  | "restricted"
  | "teammate";

type SdkType27 = null | "editor" | "manager" | "none" | "reader";

type SdkType28 = null | false | true;

type SdkType31 = "attachment" | "default" | "personal" | "protected" | "role";

type SdkType30 = {
  resourceType: SdkType3;
  resourceId?: SdkType7;
  kind: SdkType31;
  role: SdkType4;
  selected: boolean;
  inherited: boolean;
};

type SdkType29 = SdkType30[];

type SdkType33 = {
  preview: boolean;
  body: boolean;
  download: boolean;
  readHistory: boolean;
  copySource: boolean;
  edit: boolean;
  share: boolean;
  manage: boolean;
  createHere: boolean;
};

type SdkType32 = undefined | SdkType33;

type SdkType26 = {
  directRole: SdkType27;
  effectiveRole: SdkType27;
  expiresAt: SdkType12;
  protected: boolean;
  appliesToDescendants: boolean;
  stillHasAccess: SdkType28;
  sources: SdkType29;
  capabilities?: SdkType32;
};

type SdkType25 = undefined | SdkType26;

type SdkType35 = SdkType10[];

type SdkType34 = undefined | SdkType35;

type SdkType20 = {
  spaceId: string;
  resourceType: SdkType15;
  resourceId: string;
  rowVersion: number;
  policy: SdkType21;
  allowedRoles: SdkType22;
  planId: string;
  changed: boolean;
  action: SdkType23;
  userId?: SdkType7;
  userName?: SdkType7;
  memberRole?: SdkType24;
  subjectRole?: SdkType6;
  before?: SdkType25;
  after?: SdkType25;
  items?: SdkType34;
  count?: SdkType18;
};

type SdkType37 = {
  spaceId: string;
  resourceType: SdkType3;
  resourceId: string;
};

type SdkType38 = {
  keyword?: SdkType7;
  _startIndex?: SdkType18;
  _maxResults?: SdkType18;
};

type SdkType36 = SdkType37 & SdkType38;

type SdkType41 = { userId: string; name: string };

type SdkType40 = SdkType41[];

type SdkType39 = { count: number; rows: SdkType40 };

type SdkType45 = "default" | "direct" | "inherited" | "protected" | "role";

type SdkType46 = undefined | SdkType10;

type SdkType44 = {
  userId: string;
  name: string;
  role: SdkType4;
  source: SdkType45;
  sourceName: SdkType12;
  inheritedRole: SdkType4;
  inheritedSourceName: SdkType12;
  direct?: SdkType46;
  canAdd: boolean;
  canModify: boolean;
  canRemove: boolean;
};

type SdkType43 = SdkType44[];

type SdkType42 = { count: number; rows: SdkType43 };

type SdkType48 = {
  spaceId: string;
  resourceType: SdkType3;
  resourceId: string;
};

type SdkType49 = { _startIndex?: SdkType18; _maxResults?: SdkType18 };

type SdkType47 = SdkType48 & SdkType49;

type SdkType50 = { count: number; rows: SdkType35 };

type SdkType52 = {
  spaceId: string;
  id: string;
  role: SdkType4;
  expectedRowVersion: number;
};

type SdkType53 = { appliesToDescendants?: SdkType8; expiredAt?: SdkType9 };

type SdkType51 = SdkType52 & SdkType53;

type SdkType55 = { spaceId: string; id: string; expectedRowVersion: number };

type SdkType56 = {};

type SdkType54 = SdkType55 & SdkType56;

type SdkType58 = {
  spaceId: string;
  resourceType: SdkType15;
  resourceId: string;
};

type SdkType60 = undefined | "grant" | "revoke";

type SdkType59 = {
  expectedRowVersion?: SdkType18;
  user?: SdkType7;
  subjectRole?: SdkType6;
  action?: SdkType60;
  role?: SdkType19;
  offset?: SdkType18;
  limit?: SdkType18;
  snapshot?: SdkType7;
};

type SdkType57 = SdkType58 & SdkType59;

type SdkType62 = {};

type SdkType63 = { offset?: SdkType18; limit?: SdkType18 };

type SdkType61 = SdkType62 & SdkType63;

type SdkType67 = "pending" | "recorded" | "restored";

type SdkType66 = {
  id: string;
  albumId: string;
  title: string;
  cycle: number;
  reason: string;
  createdAt: string;
  status: SdkType67;
  restoredAt: SdkType12;
  restoredBy: SdkType12;
};

type SdkType65 = SdkType66[];

type SdkType64 = { count: number; rows: SdkType65 };

type SdkType68 = { model: string; pk: string };

type SdkType71 = {
  spaceId: string;
  cycle: number;
  status: string;
  reason: string;
  deadline: string;
  count: number;
  note: string;
};

type SdkType70 = SdkType71[];

type SdkType69 = { count: number; rows: SdkType70 };

type SdkType72 = { _startIndex: number; _maxResults: number; _sort: string };

type SdkType76 =
  | "freeNewbie"
  | "weekly"
  | "caseApprovePass"
  | "invite"
  | "beInvite"
  | "normal"
  | "credit_charge_10"
  | "credit_charge_30"
  | "credit_charge_100"
  | "credit_charge_300"
  | "credit_charge_1000"
  | "subscription_month_starter_t1"
  | "subscription_month_starter_t2"
  | "subscription_month_pro_t1"
  | "subscription_month_pro_t2"
  | "subscription_month_pro_t3"
  | "subscription_year_starter_t1"
  | "subscription_year_starter_t2"
  | "subscription_year_pro_t1"
  | "subscription_year_pro_t2"
  | "subscription_year_pro_t3";

type SdkType77 =
  | "NOT_CREATED"
  | "NOT_PAID"
  | "PAID"
  | "FINISHED"
  | "CLOSED"
  | "REFUNDED";

type SdkType78 = "ALIPAY" | "WECHAT" | "OFFLINE" | "PARTNER" | "STRIPE";

type SdkType79 = "cny" | "usd";

type SdkType82 = "admin" | "member";

type SdkType81 = {
  id: string;
  clerkUserId?: SdkType9;
  isGuest: boolean;
  name: string;
  avatar: string;
  role: SdkType82;
};

type SdkType80 = undefined | SdkType81;

type SdkType85 = "Founder" | "Free" | "Paid" | "Team";

type SdkType84 = {
  id: string;
  name: string;
  isGuest: boolean;
  type: SdkType85;
  avatar?: SdkType9;
};

type SdkType83 = undefined | SdkType84;

type SdkType75 = {
  id: string;
  spaceId: string;
  customerId?: SdkType9;
  subscriptionId?: SdkType9;
  goodsId: SdkType76;
  outTradeNo?: SdkType9;
  status: SdkType77;
  platform: SdkType78;
  amount: number;
  currency: SdkType79;
  credits: number;
  sparks: number;
  days: number;
  finishedAt?: SdkType9;
  closedAt?: SdkType9;
  refundedAt?: SdkType9;
  invoiceSubject?: SdkType9;
  generationId?: SdkType9;
  invoiced?: SdkType8;
  creatorId: string;
  createdAt: string;
  updatedAt: string;
  creator?: SdkType80;
  space?: SdkType83;
};

type SdkType74 = SdkType75[];

type SdkType73 = { rows: SdkType74; count: number };

type SdkType88 = "hold" | "resolve";

type SdkType87 = {
  spaceId: string;
  cycle: number;
  action: SdkType88;
  note: string;
};

type SdkType89 = {};

type SdkType86 = SdkType87 & SdkType89;

type SdkType91 = "held" | "resolved";

type SdkType90 = { status: SdkType91 };

type SdkType93 = { albumId: string; cycle: number };

type SdkType94 = {};

type SdkType92 = SdkType93 & SdkType94;

type SdkType95 = { restored: boolean };

type SdkType98 = {
  id: string;
  sharePageId: string;
  targetId: string;
  title: string;
  fileTitle: SdkType12;
  reason: string;
  note: string;
  createdAt: string;
};

type SdkType97 = SdkType98[];

type SdkType96 = { count: number; rows: SdkType97 };

type SdkType99 = { id: string };

type SdkType101 = undefined | null | "generation" | "translation" | "ttask";

type SdkType102 = "disabled" | "enabled";

type SdkType104 = { code: string; expiredAt: string };

type SdkType103 = undefined | null | SdkType104;

type SdkType106 = { [key: string]: unknown };

type SdkType105 = undefined | null | SdkType106;

type SdkType100 = {
  libraryAccessV2?: SdkType8;
  eventSequence: number;
  id: string;
  name: string;
  isGuest: boolean;
  type: SdkType85;
  cohort?: SdkType101;
  avatar?: SdkType9;
  ownerId: string;
  customerId?: SdkType9;
  status: SdkType102;
  userNum: number;
  boughtAt?: SdkType9;
  maxUsersNum: number;
  switchs: number;
  weeklyPackageReceivedAt?: SdkType9;
  freePackageReceivedAt?: SdkType9;
  inviteCode?: SdkType103;
  normalStorageMB: number;
  archiveStorageMB: number;
  regionId: string;
  storageProfile?: SdkType9;
  extra?: SdkType105;
  rowVersion: number;
  deletedAt?: SdkType9;
  readonly createdAt: string;
  readonly updatedAt: string;
  owner?: SdkType80;
  orderNum: number;
  orderAmount: string;
};

type SdkType107 = { _startIndex: number; _maxResults: number; _sort: string };

type SdkType110 = {
  libraryAccessV2?: SdkType8;
  eventSequence: number;
  id: string;
  name: string;
  isGuest: boolean;
  type: SdkType85;
  cohort?: SdkType101;
  avatar?: SdkType9;
  ownerId: string;
  customerId?: SdkType9;
  status: SdkType102;
  userNum: number;
  boughtAt?: SdkType9;
  maxUsersNum: number;
  switchs: number;
  weeklyPackageReceivedAt?: SdkType9;
  freePackageReceivedAt?: SdkType9;
  inviteCode?: SdkType103;
  normalStorageMB: number;
  archiveStorageMB: number;
  regionId: string;
  storageProfile?: SdkType9;
  extra?: SdkType105;
  rowVersion: number;
  deletedAt?: SdkType9;
  readonly createdAt: string;
  readonly updatedAt: string;
  owner?: SdkType80;
};

type SdkType109 = SdkType110[];

type SdkType108 = { rows: SdkType109; count: number };

type SdkType111 = { _startIndex: number; _maxResults: number; _sort: string };

type SdkType115 = string[];

type SdkType116 =
  | "de"
  | "en"
  | "es"
  | "fr"
  | "it"
  | "ja"
  | "ko"
  | "nl"
  | "pt"
  | "zh"
  | "zh-TW";

type SdkType119 = 0 | 1;

type SdkType120 =
  | "ADD_SCENE_CHANNELS"
  | "ADD_SCENE_LIVESTREAM"
  | "ADD_SCENE_OTHERS"
  | "ADD_SCENE_PAID"
  | "ADD_SCENE_PROFILE_CARD"
  | "ADD_SCENE_PROFILE_ITEM"
  | "ADD_SCENE_PROFILE_LINK"
  | "ADD_SCENE_QR_CODE"
  | "ADD_SCENE_REPRINT"
  | "ADD_SCENE_SEARCH"
  | "ADD_SCENE_WECHAT_ADVERTISEMENT"
  | "，ADD_SCENE_ACCOUNT_MIGRATION";

type SdkType121 = 0 | 1 | 2;

type SdkType118 = {
  appid?: SdkType7;
  openid: string;
  nickname: string;
  country: string;
  province: string;
  subscribe: SdkType119;
  subscribe_scene: SdkType120;
  city: string;
  sex: SdkType121;
  headimgurl?: SdkType7;
  unionid?: SdkType7;
  errcode?: SdkType18;
  errmsg?: SdkType7;
};

type SdkType117 = undefined | null | SdkType118;

type SdkType114 = {
  id: string;
  clerkUserId?: SdkType9;
  isGuest: boolean;
  spaceIds: SdkType115;
  lastBoughtAt?: SdkType9;
  expiredAt?: SdkType9;
  name: string;
  avatar: string;
  avatarURL?: SdkType9;
  renamedAt?: SdkType9;
  avatarModifiedAt?: SdkType9;
  wechatUnionId?: SdkType9;
  mobileCountryCode?: SdkType9;
  mobile?: SdkType9;
  email?: SdkType9;
  status: SdkType102;
  role: SdkType82;
  loginTimes: number;
  referrerUserId?: SdkType9;
  referrerDeviceType?: SdkType9;
  lastSignedAt?: SdkType7;
  clientIp?: SdkType9;
  country?: SdkType9;
  province?: SdkType9;
  city?: SdkType9;
  distributorId?: SdkType9;
  activeAt?: SdkType9;
  deletedAt?: SdkType9;
  deletorId?: SdkType9;
  lang: SdkType116;
  wechatAccount?: SdkType117;
  readonly createdAt: string;
  readonly updatedAt: string;
};

type SdkType113 = SdkType114[];

type SdkType112 = { rows: SdkType113; count: number };

type SdkType126 = "disabled" | "pages" | "percent";

type SdkType127 = null | number;

type SdkType128 = "disabled" | "full" | "limited";

type SdkType129 = "disabled" | "dynamic" | "static";

type SdkType130 = string[];

type SdkType134 = "CNY" | "USD";

type SdkType133 = {
  durationDays: SdkType127;
  amountMinor: number;
  currency: SdkType134;
  enabled: boolean;
};

type SdkType135 = {};

type SdkType132 = SdkType133 & SdkType135;

type SdkType131 = SdkType132[];

type SdkType125 = {
  folderId: string;
  title: string;
  description: string;
  previewMode: SdkType126;
  previewValue: SdkType127;
  downloadPolicy: SdkType128;
  watermarkMode: SdkType129;
  watermarkText: SdkType12;
  paymentEnabled: boolean;
  voucherEnabled: boolean;
  customerEnabled: boolean;
  allowedCustomerLevelIds: SdkType130;
  freeFileIds: SdkType130;
  plans: SdkType131;
};

type SdkType137 = undefined | "public" | "registered" | "subscribed";

type SdkType140 = { [key: string]: unknown };

type SdkType139 = { [key: string]: SdkType140 };

type SdkType138 = undefined | SdkType139;

type SdkType143 = { uploadId: string };

type SdkType144 = {};

type SdkType142 = SdkType143 & SdkType144;

type SdkType141 = undefined | null | string | SdkType142;

type SdkType136 = {
  directoryVisibility?: SdkType137;
  documentPolicies?: SdkType138;
  avatarFileId?: SdkType141;
  coverAssetId?: SdkType9;
  theme?: SdkType7;
  freeSubscriptionEnabled?: SdkType8;
  publicEnabled?: SdkType8;
  publicExpiresAt?: SdkType9;
  paymentAfterPublic?: SdkType8;
};

type SdkType124 = SdkType125 & SdkType136;

type SdkType123 = { spaceId: string; config: SdkType124 };

type SdkType145 = {
  offset?: SdkType18;
  limit?: SdkType18;
  idempotencyKey?: SdkType7;
};

type SdkType122 = SdkType123 & SdkType145;

type SdkType147 = {
  spaceId: string;
  albumId: string;
  subscriptionId: string;
  rowVersion: number;
  reason: string;
  expiresAt: string;
};

type SdkType148 = { offset?: SdkType18; limit?: SdkType18 };

type SdkType146 = SdkType147 & SdkType148;

type SdkType150 = {
  spaceId: string;
  albumId: string;
  durationDays: number;
  quantity: number;
};

type SdkType151 = { offset?: SdkType18; limit?: SdkType18 };

type SdkType149 = SdkType150 & SdkType151;

type SdkType153 = { spaceId: string };

type SdkType154 = { offset?: SdkType18; limit?: SdkType18 };

type SdkType152 = SdkType153 & SdkType154;

type SdkType156 = { spaceId: string; albumId: string };

type SdkType157 = { offset?: SdkType18; limit?: SdkType18 };

type SdkType155 = SdkType156 & SdkType157;

type SdkType159 = { spaceId: string; albumId: string };

type SdkType160 = { offset?: SdkType18; limit?: SdkType18 };

type SdkType158 = SdkType159 & SdkType160;

type SdkType162 = { spaceId: string; query: string };

type SdkType163 = {};

type SdkType161 = SdkType162 & SdkType163;

type SdkType165 = { spaceId: string; albumId: string; subscriptionId: string };

type SdkType166 = { offset?: SdkType18; limit?: SdkType18 };

type SdkType164 = SdkType165 & SdkType166;

type SdkType168 = { spaceId: string; folderId: string };

type SdkType169 = { offset?: SdkType18; limit?: SdkType18 };

type SdkType167 = SdkType168 & SdkType169;

type SdkType171 = { spaceId: string };

type SdkType172 = { offset?: SdkType18; limit?: SdkType18 };

type SdkType170 = SdkType171 & SdkType172;

type SdkType174 = { spaceId: string };

type SdkType175 = { offset?: SdkType18; limit?: SdkType18 };

type SdkType173 = SdkType174 & SdkType175;

type SdkType177 = {
  spaceId: string;
  albumId: string;
  start: string;
  end: string;
};

type SdkType178 = { offset?: SdkType18; limit?: SdkType18 };

type SdkType176 = SdkType177 & SdkType178;

type SdkType180 = {
  spaceId: string;
  albumId: string;
  config: SdkType124;
  rowVersion: number;
};

type SdkType181 = { offset?: SdkType18; limit?: SdkType18 };

type SdkType179 = SdkType180 & SdkType181;

type SdkType183 = { spaceId: string; albumId: string };

type SdkType184 = { offset?: SdkType18; limit?: SdkType18 };

type SdkType182 = SdkType183 & SdkType184;

type SdkType186 = { spaceId: string; albumId: string; fileId: string };

type SdkType187 = {};

type SdkType185 = SdkType186 & SdkType187;

type SdkType189 = { spaceId: string; albumId: string };

type SdkType190 = { offset?: SdkType18; limit?: SdkType18 };

type SdkType188 = SdkType189 & SdkType190;

type SdkType192 = { spaceId: string; levelId: string };

type SdkType193 = { offset?: SdkType18; limit?: SdkType18 };

type SdkType191 = SdkType192 & SdkType193;

type SdkType195 = { spaceId: string; albumId: string };

type SdkType196 = { offset?: SdkType18; limit?: SdkType18 };

type SdkType194 = SdkType195 & SdkType196;

type SdkType198 = {
  spaceId: string;
  albumId: string;
  subscriptionId: string;
  rowVersion: number;
  reason: string;
};

type SdkType199 = { offset?: SdkType18; limit?: SdkType18 };

type SdkType197 = SdkType198 & SdkType199;

type SdkType201 = { spaceId: string; albumId: string; voucherId: string };

type SdkType202 = { offset?: SdkType18; limit?: SdkType18 };

type SdkType200 = SdkType201 & SdkType202;

type SdkType205 = "active" | "disabled";

type SdkType204 = {
  spaceId: string;
  userId: string;
  levelId: string;
  status: SdkType205;
  expiresAt: SdkType12;
};

type SdkType206 = {
  offset?: SdkType18;
  limit?: SdkType18;
  rowVersion?: SdkType18;
};

type SdkType203 = SdkType204 & SdkType206;

type SdkType208 = { spaceId: string; name: string };

type SdkType209 = {
  offset?: SdkType18;
  limit?: SdkType18;
  levelId?: SdkType7;
  rowVersion?: SdkType18;
};

type SdkType207 = SdkType208 & SdkType209;

type SdkType211 = { spaceId: string; albumId: string };

type SdkType212 = { offset?: SdkType18; limit?: SdkType18 };

type SdkType210 = SdkType211 & SdkType212;

type SdkType214 = { spaceId: string; albumId: string };

type SdkType215 = { offset?: SdkType18; limit?: SdkType18; userId?: SdkType7 };

type SdkType213 = SdkType214 & SdkType215;

type SdkType221 = { expiresAt: SdkType12 };

type SdkType220 = null | SdkType221;

type SdkType222 = {
  payment: boolean;
  voucher: boolean;
  customer: boolean;
  free?: SdkType8;
};

type SdkType219 = {
  effective: boolean;
  expiresAt: SdkType12;
  customerEligible: boolean;
  type: SdkType12;
  state: string;
  rowVersion: number;
  publicAccess: SdkType220;
  allowedMethods: SdkType222;
};

type SdkType218 = {
  id: string;
  albumId: string;
  userId: string;
  type: string;
  status: string;
  rowVersion: number;
  activatedAt?: SdkType9;
  expiresAt?: SdkType9;
  revokedAt?: SdkType9;
  revokedBy?: SdkType9;
  createdAt?: SdkType9;
  updatedAt?: SdkType9;
  name?: SdkType9;
  avatar?: SdkType9;
  entitlement: SdkType219;
};

type SdkType217 = SdkType218[];

type SdkType216 = { rows: SdkType217; [key: string]: unknown };

type SdkType224 = { spaceId: string; albumId: string; voucherId: string };

type SdkType225 = {};

type SdkType223 = SdkType224 & SdkType225;

type SdkType227 = { spaceId: string; albumId: string };

type SdkType228 = { offset?: SdkType18; limit?: SdkType18 };

type SdkType226 = SdkType227 & SdkType228;

type SdkType231 = "alipay" | "stripe" | "wechat";

type SdkType230 = {
  albumId: string;
  planId: string;
  requestId: string;
  provider: SdkType231;
};

type SdkType232 = {
  offset?: SdkType18;
  limit?: SdkType18;
  _debugger?: SdkType7;
};

type SdkType229 = SdkType230 & SdkType232;

type SdkType234 = { albumId: string; orderId: string };

type SdkType235 = { offset?: SdkType18; limit?: SdkType18 };

type SdkType233 = SdkType234 & SdkType235;

type SdkType237 = { spaceId: string; albumId: string };

type SdkType238 = { offset?: SdkType18; limit?: SdkType18 };

type SdkType236 = SdkType237 & SdkType238;

type SdkType243 = { action: "none" };

type SdkType244 = {};

type SdkType242 = SdkType243 & SdkType244;

type SdkType246 = { action: "revoke" };

type SdkType247 = {};

type SdkType245 = SdkType246 & SdkType247;

type SdkType249 = { action: "adjust"; expiresAt: string };

type SdkType250 = {};

type SdkType248 = SdkType249 & SdkType250;

type SdkType241 = SdkType242 | SdkType245 | SdkType248;

type SdkType240 = {
  spaceId: string;
  albumId: string;
  orderId: string;
  requestId: string;
  rowVersion: number;
  amountMinor: number;
  reason: string;
  effect: SdkType241;
};

type SdkType251 = { offset?: SdkType18; limit?: SdkType18 };

type SdkType239 = SdkType240 & SdkType251;

type SdkType253 = { spaceId: string; albumId: string };

type SdkType254 = { offset?: SdkType18; limit?: SdkType18 };

type SdkType252 = SdkType253 & SdkType254;

type SdkType256 = { albumId: string };

type SdkType257 = {
  offset?: SdkType18;
  limit?: SdkType18;
  folderId?: SdkType7;
  code?: SdkType7;
};

type SdkType255 = SdkType256 & SdkType257;

type SdkType259 = null | "customer" | "fixed" | "free" | "permanent";

type SdkType260 =
  | "customer_ineligible"
  | "effective"
  | "expired"
  | "none"
  | "revoked";

type SdkType258 = {
  type: SdkType259;
  effective: boolean;
  state: SdkType260;
  expiresAt: SdkType12;
  rowVersion: number;
  customerEligible: boolean;
  publicAccess: SdkType220;
  allowedMethods: SdkType222;
};

type SdkType262 = { albumId: string };

type SdkType263 = {
  offset?: SdkType18;
  limit?: SdkType18;
  folderId?: SdkType7;
  code?: SdkType7;
};

type SdkType261 = SdkType262 & SdkType263;

type SdkType265 = "active" | "paused" | "stopped";

type SdkType266 = undefined | "disabled" | "pages" | "percent";

type SdkType267 = undefined | null | number;

type SdkType268 = undefined | "disabled" | "full" | "limited";

type SdkType269 = undefined | "disabled" | "dynamic" | "static";

type SdkType272 = { id: string; name: string };

type SdkType271 = SdkType272[];

type SdkType270 = undefined | SdkType271;

type SdkType276 = SdkType231[];

type SdkType275 = undefined | SdkType276;

type SdkType274 = {
  id: string;
  durationDays: SdkType127;
  amountMinor: number;
  currency: string;
  providers?: SdkType275;
};

type SdkType273 = SdkType274[];

type SdkType264 = {
  id: string;
  title: string;
  description: string;
  avatar?: SdkType9;
  coverAssetId?: SdkType9;
  theme?: SdkType7;
  status: SdkType265;
  previewMode?: SdkType266;
  previewValue?: SdkType267;
  downloadPolicy?: SdkType268;
  watermarkMode?: SdkType269;
  freeDocuments?: SdkType270;
  entitlement: SdkType258;
  plans: SdkType273;
};

type SdkType278 = { albumId: string };

type SdkType279 = {
  offset?: SdkType18;
  limit?: SdkType18;
  folderId?: SdkType7;
  code?: SdkType7;
};

type SdkType277 = SdkType278 & SdkType279;

type SdkType283 = "document" | "folder";

type SdkType282 = {
  id: string;
  name: string;
  avatar?: SdkType9;
  type: SdkType283;
};

type SdkType281 = SdkType282[];

type SdkType280 = { rows: SdkType281; hasMore: boolean };

type SdkType285 = { albumId: string; fileId: string };

type SdkType286 = {
  offset?: SdkType18;
  limit?: SdkType18;
  folderId?: SdkType7;
  code?: SdkType7;
};

type SdkType284 = SdkType285 & SdkType286;

type SdkType287 = { url: string; filename: string };

type SdkType289 = { albumId: string; code: string };

type SdkType290 = {
  offset?: SdkType18;
  limit?: SdkType18;
  folderId?: SdkType7;
};

type SdkType288 = SdkType289 & SdkType290;

type SdkType293 = "copyright" | "harmful" | "other" | "spam";

type SdkType292 = { albumId: string; reason: SdkType293 };

type SdkType294 = {};

type SdkType291 = SdkType292 & SdkType294;

type SdkType295 = { duplicate: boolean; suspended: boolean };

type SdkType297 = { albumId: string };

type SdkType298 = {
  offset?: SdkType18;
  limit?: SdkType18;
  folderId?: SdkType7;
  code?: SdkType7;
};

type SdkType296 = SdkType297 & SdkType298;

type SdkType300 = { albumId: string };

type SdkType301 = {
  offset?: SdkType18;
  limit?: SdkType18;
  folderId?: SdkType7;
  code?: SdkType7;
};

type SdkType299 = SdkType300 & SdkType301;

type SdkType303 = { albumId: string; fileId: string };

type SdkType304 = {
  offset?: SdkType18;
  limit?: SdkType18;
  folderId?: SdkType7;
  code?: SdkType7;
};

type SdkType302 = SdkType303 & SdkType304;

type SdkType306 = "full" | "locked" | "partial";

type SdkType308 = { index: number; url: string };

type SdkType307 = SdkType308[];

type SdkType310 = { pages: number; kept: number };

type SdkType309 = undefined | null | SdkType310;

type SdkType305 = {
  level: SdkType306;
  pages: SdkType307;
  totalPages: number;
  previewCut?: SdkType309;
  canDownload: boolean;
  unsupported?: SdkType8;
  preparing?: SdkType8;
  renderFailed?: SdkType8;
  body?: SdkType7;
  bodyUrl?: SdkType7;
  bodyFormat?: SdkType7;
  watermarkText?: SdkType7;
};

type SdkType313 = "read" | "write";

type SdkType312 = { name: string; scope: SdkType313 };

type SdkType314 = { expiredAt?: SdkType9 };

type SdkType311 = SdkType312 & SdkType314;

type SdkType315 = {
  id: string;
  name: string;
  scope: SdkType313;
  prefix: string;
  expiredAt?: SdkType9;
  revokedAt?: SdkType9;
  lastUsedAt?: SdkType9;
  createdAt: string;
  secret: string;
};

type SdkType317 = {};

type SdkType318 = { _startIndex?: SdkType18; _maxResults?: SdkType18 };

type SdkType316 = SdkType317 & SdkType318;

type SdkType321 = {
  id: string;
  name: string;
  scope: SdkType313;
  prefix: string;
  expiredAt?: SdkType9;
  revokedAt?: SdkType9;
  lastUsedAt?: SdkType9;
  createdAt: string;
};

type SdkType320 = SdkType321[];

type SdkType319 = { count: number; rows: SdkType320 };

type SdkType323 = { id: string };

type SdkType324 = {};

type SdkType322 = SdkType323 & SdkType324;

type SdkType326 = {
  spaceId: string;
  fileId: string;
  revisionId: string;
  artifactId: string;
};

type SdkType327 = { itemId?: SdkType7; offset?: SdkType18; limit?: SdkType18 };

type SdkType325 = SdkType326 & SdkType327;

type SdkType328 = {
  url: string;
  bytes: number;
  mediaType: string;
  sha256: string;
};

type SdkType329 = {
  id: string;
  fileId?: SdkType9;
  sourceRevisionId: string;
  operationId?: SdkType7;
  type: string;
  storageKind?: SdkType7;
  status: string;
  format?: SdkType9;
  variantKey?: SdkType9;
  regenerable?: SdkType8;
  generator?: SdkType9;
  generatorVersion?: SdkType9;
};

type SdkType332 = {
  id: string;
  artifactId: string;
  ordinal: number;
  pageIndex?: SdkType267;
  assetIndex?: SdkType267;
  format?: SdkType9;
  mediaType?: SdkType9;
  locator?: SdkType105;
  data?: unknown;
  dataLocator?: SdkType9;
};

type SdkType331 = SdkType332[];

type SdkType330 = { count: number; rows: SdkType331 };

type SdkType334 = { spaceId: string; fileId: string; revisionId: string };

type SdkType335 = {
  artifactId?: SdkType7;
  itemId?: SdkType7;
  offset?: SdkType18;
  limit?: SdkType18;
};

type SdkType333 = SdkType334 & SdkType335;

type SdkType337 = SdkType329[];

type SdkType336 = { count: number; rows: SdkType337 };

type SdkType338 = {
  id: string;
  spaceId: string;
  targetType: string;
  targetId: string;
  cause?: SdkType7;
  status: string;
  phase: string;
  attempts: number;
  nextRetryAt?: SdkType9;
  completedAt?: SdkType9;
  errorCode?: SdkType9;
  createdAt: string;
  updatedAt: string;
};

type SdkType340 = { spaceId: string; fileId: string; childFileId: string };

type SdkType341 = { role?: SdkType7 };

type SdkType339 = SdkType340 & SdkType341;

type SdkType342 = {
  id: string;
  spaceId: string;
  parentFileId: string;
  childFileId: string;
  role?: SdkType9;
  creatorId: string;
  createdAt: string;
};

type SdkType344 = { spaceId: string; fileId: string };

type SdkType345 = { _startIndex?: SdkType18; _maxResults?: SdkType18 };

type SdkType343 = SdkType344 & SdkType345;

type SdkType348 = {
  id: string;
  spaceId: string;
  parentFileId: string;
  childFileId: string;
  role?: SdkType9;
  creatorId: string;
  createdAt: string;
};

type SdkType347 = SdkType348[];

type SdkType346 = { count: number; rows: SdkType347 };

type SdkType350 = { spaceId: string; fileId: string; attachmentId: string };

type SdkType351 = {};

type SdkType349 = SdkType350 & SdkType351;

type SdkType352 = { removed: boolean };

type SdkType354 = { spaceId: string };

type SdkType355 = {
  _startIndex?: SdkType18;
  _maxResults?: SdkType18;
  targetId?: SdkType7;
};

type SdkType353 = SdkType354 & SdkType355;

type SdkType358 = {
  id: string;
  spaceId: string;
  userId: string;
  onBehalfOf?: SdkType9;
  action: string;
  targetType: string;
  targetId: string;
  requestId: string;
  operationId?: SdkType9;
  outcome: string;
  reason?: SdkType9;
  extra?: SdkType105;
  createdAt: string;
};

type SdkType357 = SdkType358[];

type SdkType356 = { count: number; rows: SdkType357 };

type SdkType360 =
  | undefined
  | "Browser"
  | "None"
  | "Partner"
  | "WechatH5"
  | "Worker";

type SdkType359 = {
  deviceId?: SdkType7;
  deviceType?: SdkType360;
  referrerUserId?: SdkType7;
};

type SdkType362 =
  | undefined
  | null
  | "Browser"
  | "None"
  | "Partner"
  | "WechatH5"
  | "Worker";

type SdkType363 = undefined | null | "Generation";

type SdkType361 = {
  token: string;
  deviceId?: SdkType9;
  deviceType?: SdkType362;
  userId: string;
  preferredSpaceId?: SdkType9;
  wechatOpenId?: SdkType9;
  expiredAt: string;
  scope?: SdkType363;
  itemId?: SdkType9;
  onlineIp: string;
  partnerId?: SdkType9;
};

type SdkType364 = {
  name?: SdkType9;
  account?: SdkType9;
  code: string;
  deviceId?: SdkType7;
  deviceType?: SdkType360;
  referrerUserId?: SdkType7;
};

type SdkType365 = {
  user: SdkType114;
  partner: null;
  token: string;
  deviceId?: SdkType9;
  deviceType?: SdkType362;
  userId: string;
  wechatOpenId?: SdkType9;
  expiredAt: string;
  scope?: SdkType363;
  itemId?: SdkType9;
  onlineIp: string;
  partnerId?: SdkType9;
};

type SdkType367 = "MApp" | "OfficialAccount";

type SdkType368 = "auth" | "sub_auth";

type SdkType366 = {
  type: SdkType367;
  code: string;
  code_type: SdkType368;
  deviceId?: SdkType7;
  deviceType?: SdkType360;
  referrerUserId?: SdkType7;
  verifier?: SdkType7;
};

type SdkType370 = { uid: string; verifier: string };

type SdkType371 = { deviceType?: SdkType360 };

type SdkType369 = SdkType370 & SdkType371;

type SdkType373 = "expired" | "pending" | "success";

type SdkType372 = { status: SdkType373; code: string };

type SdkType375 = {
  expiredAt: string;
  user: SdkType81;
  credentialType: "cli";
  scope: "workspace:write";
  preferredSpaceId: SdkType12;
};

type SdkType376 = {
  token: string;
  deviceId?: SdkType9;
  deviceType?: SdkType362;
  userId: string;
  preferredSpaceId: SdkType12;
  wechatOpenId?: SdkType9;
  expiredAt: string;
  scope?: SdkType363;
  itemId?: SdkType9;
  onlineIp: string;
  partnerId?: SdkType9;
  user: SdkType114;
  partner: null;
};

type SdkType374 = SdkType114 | SdkType375 | SdkType376;

type SdkType379 = "create" | "revamp";

type SdkType378 = {
  title: string;
  spaceId: string;
  kind: SdkType379;
  idempotencyKey: string;
};

type SdkType381 = undefined | "banana" | "html";

type SdkType382 =
  | undefined
  | "detailed"
  | "keynote"
  | "onePage"
  | "presentation"
  | "standard";

type SdkType380 = {
  inputText?: SdkType7;
  fileId?: SdkType7;
  revisionId?: SdkType7;
  layoutType?: SdkType381;
  format?: SdkType382;
  lang?: SdkType7;
};

type SdkType377 = SdkType378 & SdkType380;

type SdkType383 = { id: string; version: number };

type SdkType385 = { spaceId: string; id: string };

type SdkType386 = {};

type SdkType384 = SdkType385 & SdkType386;

type SdkType388 = "banana" | "html";

type SdkType389 =
  | "detailed"
  | "keynote"
  | "onePage"
  | "presentation"
  | "standard";

type SdkType387 = {
  id: string;
  kind: SdkType379;
  title: string;
  status: "draft";
  version: number;
  createdAt: string;
  updatedAt: string;
  inputText: string;
  fileId?: SdkType7;
  revisionId?: SdkType7;
  layoutType: SdkType388;
  format: SdkType389;
  lang?: SdkType7;
};

type SdkType391 = { spaceId: string };

type SdkType393 = undefined | "create" | "revamp";

type SdkType392 = { kind?: SdkType393; offset?: SdkType18 };

type SdkType390 = SdkType391 & SdkType392;

type SdkType396 = {
  id: string;
  kind: SdkType379;
  title: string;
  status: "draft";
  version: number;
  createdAt: string;
  updatedAt: string;
};

type SdkType395 = SdkType396[];

type SdkType394 = { rows: SdkType395; count: number };

type SdkType398 = { spaceId: string; id: string; runId: string };

type SdkType399 = {};

type SdkType397 = SdkType398 & SdkType399;

type SdkType401 =
  | "cancelled"
  | "failed"
  | "queued"
  | "running"
  | "succeeded"
  | "waitingInput";

type SdkType400 = { runId: string; status: SdkType401 };

type SdkType403 = { spaceId: string; id: string };

type SdkType404 = {};

type SdkType402 = SdkType403 & SdkType404;

type SdkType410 = { id: string; text: string };

type SdkType409 = SdkType410[];

type SdkType408 = undefined | SdkType409;

type SdkType407 = {
  runId: string;
  draftVersion: number;
  baseOutlineVersion: SdkType127;
  status: SdkType401;
  checkpointVersion?: SdkType18;
  questions?: SdkType408;
  errorCode?: SdkType7;
};

type SdkType406 = null | SdkType407;

type SdkType415 = string[];

type SdkType416 = string[];

type SdkType414 = {
  id: string;
  title: string;
  points: SdkType415;
  sourcePageIds: SdkType416;
};

type SdkType413 = SdkType414[];

type SdkType421 = "blank" | "content" | "failed" | "imageOnly" | "missing";

type SdkType420 = { id: string; pageNumber: number; state: SdkType421 };

type SdkType419 = SdkType420[];

type SdkType424 =
  | "IMAGE_PAGE_UNKNOWN"
  | "IMAGE_REF_INVALID"
  | "PAGE_BOUND_TWICE"
  | "PAGE_CONTENT_UNVERIFIED"
  | "PAGE_COUNT_MISMATCH"
  | "PAGE_OUT_OF_RANGE"
  | "PREVIEW_REJECTED"
  | "SOURCE_ORDER_UNVERIFIED";

type SdkType423 = { code: SdkType424; pageNumber?: SdkType18 };

type SdkType422 = SdkType423[];

type SdkType418 = {
  fileId: string;
  revisionId: string;
  pageCount: number;
  pages: SdkType419;
  issues: SdkType422;
};

type SdkType417 = null | SdkType418;

type SdkType412 = {
  outlineVersion: number;
  inputDraftVersion: number;
  originRunId: string;
  pages: SdkType413;
  source: SdkType417;
};

type SdkType411 = null | SdkType412;

type SdkType405 = {
  draftVersion: number;
  canStart: boolean;
  run: SdkType406;
  current: SdkType411;
  candidate: SdkType411;
};

type SdkType427 = { spaceId: string; id: string; idempotencyKey: string };

type SdkType428 = {
  action: "start";
  draftVersion: number;
  baseOutlineVersion: SdkType127;
};

type SdkType426 = SdkType427 & SdkType428;

type SdkType430 = {
  action: "resume";
  runId: string;
  checkpointVersion: number;
};

type SdkType431 = { useDefaults: true };

type SdkType429 = SdkType427 & SdkType430 & SdkType431;

type SdkType436 = { questionId: string; text: string };

type SdkType437 = {};

type SdkType435 = SdkType436 & SdkType437;

type SdkType434 = SdkType435[];

type SdkType433 = { answers: SdkType434 };

type SdkType432 = SdkType427 & SdkType430 & SdkType433;

type SdkType425 = SdkType426 | SdkType429 | SdkType432;

type SdkType440 = {
  spaceId: string;
  id: string;
  draftVersion: number;
  expectedOutlineVersion: number;
};

type SdkType445 = string[];

type SdkType446 = string[];

type SdkType444 = {
  id: string;
  title: string;
  points: SdkType445;
  sourcePageIds: SdkType446;
};

type SdkType447 = {};

type SdkType443 = SdkType444 & SdkType447;

type SdkType442 = SdkType443[];

type SdkType441 = { pages: SdkType442 };

type SdkType439 = SdkType440 & SdkType441;

type SdkType449 = { adoptCandidateVersion: number };

type SdkType448 = SdkType440 & SdkType449;

type SdkType438 = SdkType439 | SdkType448;

type SdkType450 = { outlineVersion: number };

type SdkType452 = {
  title: string;
  spaceId: string;
  id: string;
  version: number;
};

type SdkType453 = {
  inputText?: SdkType7;
  fileId?: SdkType7;
  revisionId?: SdkType7;
  layoutType?: SdkType381;
  format?: SdkType382;
  lang?: SdkType7;
};

type SdkType451 = SdkType452 & SdkType453;

type SdkType454 = {
  spaceId: string;
  key: string;
  action: string;
  reason: string;
  units?: SdkType7;
  expiresAt?: SdkType7;
  transactionId?: SdkType7;
  reservationId?: SdkType7;
  bytes?: SdkType7;
  occurredAt?: SdkType7;
};

type SdkType459 = "active" | "archived" | "deleted" | "frozen";

type SdkType460 = undefined | "archived" | "archiving" | "restoring";

type SdkType461 = undefined | "held" | "pending" | "resolved";

type SdkType458 = {
  status: SdkType459;
  inDebt: boolean;
  contentAvailable: boolean;
  canClean: boolean;
  cycle: number;
  graceUntil?: SdkType7;
  frozenAt?: SdkType7;
  archiveAt?: SdkType7;
  deleteAt?: SdkType7;
  storage?: SdkType460;
  review?: SdkType461;
  checkoutClosed: boolean;
  thresholdUnits: string;
  dailyUnits: string;
  subscribed: boolean;
};

type SdkType457 = undefined | SdkType458;

type SdkType462 = undefined | 2;

type SdkType464 = "Basic" | "Founder" | "Free" | "Max" | "Pro" | "Team";

type SdkType465 = "simple" | "vector";

type SdkType466 = "asr" | "multimodal" | "ocr" | "text";

type SdkType468 = { monthly: number; annual: number };

type SdkType467 = { CNY: SdkType468; USD: SdkType468 };

type SdkType463 = {
  id: SdkType464;
  isPublic: boolean;
  isSelfServe: boolean;
  isPurchasable: boolean;
  isAdminAssignable: boolean;
  storageGB: number;
  egressGB: number;
  monthlyUnits: string;
  pages: number;
  uploadMB: number;
  mediaUploadBytes?: SdkType18;
  members: number;
  guests: number;
  sharePages: SdkType127;
  albumSubscriptions: SdkType127;
  search: SdkType465;
  indexing: SdkType466;
  prices: SdkType467;
};

type SdkType471 = "prepaid" | "recurring" | "special";

type SdkType475 = undefined | "annual" | "monthly";

type SdkType476 = "CNY" | "USD";

type SdkType474 = {
  interval?: SdkType475;
  start: string;
  end: string;
  valueMinor: string;
  currency: SdkType476;
};

type SdkType473 = SdkType474[];

type SdkType472 = undefined | SdkType473;

type SdkType478 = {
  id: SdkType464;
  isPublic: boolean;
  isSelfServe: boolean;
  isPurchasable: boolean;
  isAdminAssignable: boolean;
  storageGB: number;
  egressGB: number;
  monthlyUnits: string;
  pages: number;
  uploadMB: number;
  mediaUploadBytes?: SdkType18;
  members: number;
  sharePages: SdkType127;
  albumSubscriptions: SdkType127;
  search: SdkType465;
  indexing: SdkType466;
  prices: SdkType467;
  guests?: SdkType18;
};

type SdkType477 = undefined | SdkType478;

type SdkType479 = "annual" | "monthly";

type SdkType480 =
  | undefined
  | "Basic"
  | "Founder"
  | "Free"
  | "Max"
  | "Pro"
  | "Team";

type SdkType481 = undefined | "annual" | "monthly";

type SdkType470 = {
  billingMode: SdkType471;
  id: string;
  paidPeriods?: SdkType472;
  grantCycle?: SdkType7;
  catalogVersion?: SdkType7;
  planSnapshot?: SdkType477;
  priceMinor?: SdkType7;
  plan: SdkType464;
  interval: SdkType479;
  currency: SdkType134;
  start: string;
  end: string;
  cancel: boolean;
  nextPlan?: SdkType480;
  nextInterval?: SdkType481;
};

type SdkType469 = null | SdkType470;

type SdkType482 = { start: string; end: string };

type SdkType456 = {
  lifecycle?: SdkType457;
  metering_version: SdkType462;
  metering_changed_at: SdkType7;
  egress_pending_bytes: string;
  egress_excess_bytes: string;
  billing_suspended: boolean;
  egress_frozen_units: string;
  storage_excess_bytes: string;
  storage_write_restricted: boolean;
  plan: SdkType463;
  subscription: SdkType469;
  period: SdkType482;
  available_units: string;
  frozen_units: string;
  balance_units: string;
  balance: string;
  storage_bytes: string;
  storage_debt_units: string;
  storage_grace_ends: SdkType12;
  egress_used_bytes: string;
  egress_remainder_bytes: string;
};

type SdkType483 = {
  consistent: boolean;
  wallet_units: string;
  lot_units: string;
};

type SdkType455 = SdkType456 | SdkType483;

type SdkType485 = undefined | "alipay" | "stripe" | "wechat";

type SdkType484 = {
  spaceId: string;
  key: string;
  action: string;
  plan?: SdkType480;
  provider?: SdkType485;
  interval?: SdkType481;
};

type SdkType488 = "annual" | "monthly";

type SdkType489 = "alipay" | "stripe" | "wechat";

type SdkType490 = {
  product: string;
  grantUnits: string;
  repaidUnits: string;
  remainingUnits: string;
  availableUnits: string;
  status: string;
  dailyUnits: string;
  version: string;
};

type SdkType487 = {
  plan: SdkType464;
  interval: SdkType488;
  provider: SdkType489;
  currency: SdkType476;
  price_minor: string;
  remaining_value_minor: string;
  amount_minor: string;
  extension_minor: string;
  extension_ms: number;
  estimated_end: string;
  credit_units: string;
  quoted_at: string;
  id: string;
  workspaceId: string;
  contractId: string;
  fromPlan: SdkType464;
  fromStart: string;
  fromEnd: string;
  expires_at: string;
  recovery: SdkType490;
};

type SdkType486 = SdkType456 | SdkType487;

type SdkType491 = { spaceId: string };

type SdkType493 = undefined | "alipay" | "stripe" | "wechat";

type SdkType494 = undefined | "desktop" | "mobile";

type SdkType495 = undefined | "T0" | "T1" | "T2" | "T3";

type SdkType492 = {
  spaceId: string;
  key: string;
  kind: string;
  _debugger?: SdkType7;
  provider?: SdkType493;
  plan?: SdkType480;
  interval?: SdkType481;
  client?: SdkType494;
  orderId?: SdkType7;
  previewVersion?: SdkType7;
  quoteId?: SdkType7;
  rechargeTier?: SdkType495;
  expectedAmountMinor?: SdkType18;
};

type SdkType497 = undefined | "expired" | "paid";

type SdkType496 = {
  id: string;
  amount_minor: string;
  currency: string;
  status?: SdkType497;
  payment_url?: SdkType9;
  payment_qr_url?: SdkType7;
  payment_frame_url?: SdkType7;
};

type SdkType498 = { spaceId: string };

type SdkType501 = {
  id: string;
  source: string;
  granted: string;
  remaining: string;
  expires: string;
  starts?: SdkType7;
  created: string;
};

type SdkType500 = SdkType501[];

type SdkType502 = SdkType490[];

type SdkType504 = { stage: string; createdAt: string; title: string };

type SdkType503 = SdkType504[];

type SdkType506 = SdkType231[];

type SdkType505 = {
  currency: SdkType134;
  providers: SdkType506;
  recharge: boolean;
};

type SdkType509 = "T0" | "T1" | "T2" | "T3";

type SdkType511 = { regular: number; first: number };

type SdkType510 = { CNY: SdkType511; USD: SdkType511 };

type SdkType512 = "available" | "pending" | "used";

type SdkType508 = {
  tier: SdkType509;
  baseCredits: number;
  bonusCredits: number;
  totalCredits: number;
  bonusPercent: number;
  discountPercent: number;
  prices: SdkType510;
  validityMonths: number;
  firstPurchase: SdkType512;
  pendingProvider?: SdkType485;
  pendingOrderId?: SdkType7;
  pendingUntil?: SdkType7;
};

type SdkType507 = SdkType508[];

type SdkType499 = {
  lifecycle?: SdkType457;
  metering_version: SdkType462;
  metering_changed_at: SdkType7;
  egress_pending_bytes: string;
  egress_excess_bytes: string;
  billing_suspended: boolean;
  egress_frozen_units: string;
  storage_excess_bytes: string;
  storage_write_restricted: boolean;
  plan: SdkType463;
  subscription: SdkType469;
  period: SdkType482;
  available_units: string;
  frozen_units: string;
  balance_units: string;
  balance: string;
  storage_bytes: string;
  storage_debt_units: string;
  storage_grace_ends: SdkType12;
  egress_used_bytes: string;
  egress_remainder_bytes: string;
  lots: SdkType500;
  recovery: SdkType502;
  notices: SdkType503;
  payment: SdkType505;
  rechargePacks: SdkType507;
};

type SdkType513 = {
  spaceId: string;
  orderId?: SdkType7;
  offset?: SdkType18;
  limit?: SdkType18;
};

type SdkType519 = {
  bytes?: SdkType7;
  period?: SdkType7;
  start?: SdkType7;
  end?: SdkType7;
  reason?: SdkType7;
};

type SdkType518 = undefined | SdkType519;

type SdkType517 = {
  units: SdkType7;
  sourceRef: SdkType7;
  status: SdkType7;
  amount_minor: SdkType7;
  currency: SdkType7;
  metadata: SdkType518;
};

type SdkType516 = {
  id: string;
  kind: string;
  createdAt: string;
  payload: SdkType517;
};

type SdkType515 = SdkType516[];

type SdkType514 = { count: number; rows: SdkType515 };

type SdkType520 = { spaceId: string };

type SdkType521 = {
  verified: boolean;
  workspaceId: SdkType12;
  claimed: boolean;
  next_claim_at: string;
  reward_units: "1000";
  restricted: boolean;
};

type SdkType523 = { spaceId: string };

type SdkType525 = undefined | "album" | "share" | "workspace";

type SdkType526 = undefined | "download" | "read";

type SdkType524 = {
  fileId?: SdkType7;
  from?: SdkType7;
  to?: SdkType7;
  source?: SdkType525;
  action?: SdkType526;
  added?: SdkType8;
  offset?: SdkType18;
  limit?: SdkType18;
};

type SdkType522 = SdkType523 & SdkType524;

type SdkType529 = {
  id: string;
  at: string;
  name: string;
  source: string;
  entryId: string;
  action: string;
  fileId: string;
  revisionId: string;
  client: string;
  bytes: string;
  addedBytes: string;
  deduplicated: boolean;
};

type SdkType528 = SdkType529[];

type SdkType527 = {
  rows: SdkType528;
  hasMore: boolean;
  count: number;
  totalAddedBytes: string;
};

type SdkType530 = { sceneId: string; verifyParam: string };

type SdkType531 = { code: string };

type SdkType533 = { deviceCode: string };

type SdkType534 = {};

type SdkType532 = SdkType533 & SdkType534;

type SdkType536 =
  | "approved"
  | "cancelled"
  | "denied"
  | "expired"
  | "pending"
  | "redeemed";

type SdkType535 = { status: SdkType536 };

type SdkType538 = { clientName: string };

type SdkType540 = undefined | "apikey" | "token";

type SdkType539 = {
  redirectUri?: SdkType7;
  state?: SdkType7;
  mode?: SdkType540;
};

type SdkType537 = SdkType538 & SdkType539;

type SdkType541 = {
  deviceCode: string;
  userCode: string;
  verificationPath: string;
  expiresIn: number;
  interval: number;
};

type SdkType544 = "approve" | "deny";

type SdkType543 = { userCode: string; decision: SdkType544 };

type SdkType546 = undefined | "read" | "write";

type SdkType545 = {
  mode?: SdkType540;
  preferredSpaceId?: SdkType9;
  name?: SdkType7;
  scope?: SdkType546;
  expiredAt?: SdkType9;
};

type SdkType542 = SdkType543 & SdkType545;

type SdkType547 = { callbackUrl?: SdkType7; status: SdkType536 };

type SdkType549 = { userCode: string };

type SdkType550 = {};

type SdkType548 = SdkType549 & SdkType550;

type SdkType551 = {
  userCode: string;
  status: SdkType536;
  mode: SdkType12;
  clientName: string;
  expiredAt: string;
  sessionExpiredAt: string;
};

type SdkType553 = { deviceCode: string };

type SdkType554 = {};

type SdkType552 = SdkType553 & SdkType554;

type SdkType557 = "cancelled" | "denied" | "expired" | "pending";

type SdkType556 = { status: SdkType557 };

type SdkType558 = {
  status: "redeemed";
  mode: "token";
  credential: string;
  expiredAt: string;
  userId: string;
  preferredSpaceId: SdkType12;
};

type SdkType559 = {
  status: "redeemed";
  mode: "apikey";
  credential: string;
  expiredAt: SdkType12;
  userId: string;
  preferredSpaceId: SdkType12;
  keyId: string;
  scope: SdkType313;
};

type SdkType555 = SdkType556 | SdkType558 | SdkType559;

type SdkType562 = "htmlPackage" | "pdf" | "previews" | "screenshots";

type SdkType561 = {
  spaceId: string;
  fileId: string;
  revisionId: string;
  target: SdkType562;
};

type SdkType566 = {};

type SdkType568 = undefined | 1280;

type SdkType567 = { resolution?: SdkType568 };

type SdkType565 = SdkType566 & SdkType567;

type SdkType564 = undefined | SdkType565;

type SdkType563 = { options?: SdkType564 };

type SdkType560 = SdkType561 & SdkType563;

type SdkType571 = undefined | 720 | 1280 | 1920 | 2560;

type SdkType570 = { resolution?: SdkType571 };

type SdkType572 =
  | "cancelRequested"
  | "cancelled"
  | "failed"
  | "queued"
  | "running"
  | "succeeded";

type SdkType573 = "completed" | "dispatch" | "import" | "remote" | "unknown";

type SdkType575 = { pages: number; kept: number };

type SdkType574 = undefined | null | SdkType575;

type SdkType578 = null | SdkType106;

type SdkType579 = null | "single" | "zipPackage";

type SdkType577 = {
  artifactId: string;
  itemId?: SdkType7;
  role: string;
  ordinal: number;
  locator: SdkType578;
  format: SdkType12;
  packaging: SdkType579;
  mediaType: string;
};

type SdkType576 = SdkType577[];

type SdkType569 = {
  operationId: string;
  revisionId: string;
  target: SdkType562;
  options: SdkType570;
  status: SdkType572;
  phase: SdkType573;
  retryCount: number;
  attemptCount: number;
  retryable: boolean;
  errorCode: SdkType12;
  truncated?: SdkType574;
  outputs: SdkType576;
};

type SdkType581 = {
  spaceId: string;
  fileId: string;
  revisionId: string;
  operationId: string;
  artifactId: string;
};

type SdkType582 = { itemId?: SdkType7; deliveryStatus?: SdkType8 };

type SdkType580 = SdkType581 & SdkType582;

type SdkType586 = undefined | "BILLING_SUSPENDED" | "EGRESS_CREDIT_EXHAUSTED";

type SdkType585 = { deliverable: boolean; code?: SdkType586 };

type SdkType584 = undefined | SdkType585;

type SdkType583 = {
  operationId: string;
  revisionId: string;
  artifactId: string;
  url: string;
  bytes: number;
  sha256: string;
  mediaType: string;
  deliveryStatus?: SdkType584;
};

type SdkType588 = {
  spaceId: string;
  fileId: string;
  revisionId: string;
  operationId: string;
};

type SdkType589 = {};

type SdkType587 = SdkType588 & SdkType589;

type SdkType591 = { spaceId: string; fileId: string; revisionId: string };

type SdkType592 = { previewResolution?: SdkType568 };

type SdkType590 = SdkType591 & SdkType592;

type SdkType594 = SdkType569[];

type SdkType598 = {
  artifactId: string;
  itemId?: SdkType7;
  ordinal: number;
  url: string;
  bytes: number;
  sha256: string;
  mediaType: string;
  deliveryStatus?: SdkType584;
};

type SdkType597 = SdkType598[];

type SdkType596 = {
  operationId: string;
  revisionId: string;
  pages: SdkType597;
};

type SdkType595 = undefined | SdkType596;

type SdkType593 = { items: SdkType594; preview?: SdkType595 };

type SdkType600 = {
  spaceId: string;
  fileId: string;
  revisionId: string;
  operationId: string;
};

type SdkType601 = { deliveryStatus?: SdkType8 };

type SdkType599 = SdkType600 & SdkType601;

type SdkType602 = { spaceId: string; operationId: string };

type SdkType603 = {
  errorCode?: SdkType7;
  sourceDeletionStatus?: SdkType7;
  fileId?: SdkType7;
  warning?: SdkType7;
  status: SdkType572;
};

type SdkType605 = { spaceId: string; id: string };

type SdkType606 = {};

type SdkType604 = SdkType605 & SdkType606;

type SdkType607 = { userId: string };

type SdkType609 =
  | "destroy"
  | "newEmail"
  | "newMobile"
  | "oldEmail"
  | "oldMobile"
  | "transferTeam"
  | "user"
  | "viewLink";

type SdkType608 = { type: SdkType609; expiredAt: string };

type SdkType610 = { email: string; userId: string };

type SdkType611 = { type: string };

type SdkType612 = { mobile: string; userId: string };

type SdkType613 = { type: string };

type SdkType614 = { userId: string };

type SdkType615 = { type: string };

type SdkType616 = { userId: string };

type SdkType617 = { type: string };

type SdkType618 = {
  mobile?: SdkType7;
  email?: SdkType7;
  deviceType?: SdkType360;
};

type SdkType619 = { type: string };

type SdkType621 = "oldEmail" | "oldMobile";

type SdkType620 = {
  mobile?: SdkType7;
  email?: SdkType7;
  code: string;
  type: SdkType621;
};

type SdkType622 = { type: string };

type SdkType627 = { type: "upload"; uploadId: string };

type SdkType628 = {};

type SdkType626 = SdkType627 & SdkType628;

type SdkType630 = { type: "revision"; sourceFileId: string };

type SdkType631 = { sourceRevisionId?: SdkType7 };

type SdkType629 = SdkType630 & SdkType631;

type SdkType633 = {
  type: "artifact";
  sourceFileId: string;
  sourceArtifactId: string;
};

type SdkType634 = { sourceRevisionId?: SdkType7; itemId?: SdkType7 };

type SdkType632 = SdkType633 & SdkType634;

type SdkType625 = SdkType626 | SdkType629 | SdkType632;

type SdkType624 = { source: SdkType625; spaceId: string; name: string };

type SdkType639 = { sourceFileId: string };

type SdkType641 =
  | undefined
  | "compose"
  | "convert"
  | "copy"
  | "edit"
  | "extract"
  | "import"
  | "other";

type SdkType640 = {
  sourceRevisionId?: SdkType7;
  sourceArtifactId?: SdkType7;
  itemId?: SdkType7;
  operation?: SdkType641;
};

type SdkType638 = SdkType639 & SdkType640;

type SdkType637 = SdkType638[];

type SdkType636 = undefined | SdkType637;

type SdkType642 = undefined | null | SdkType140;

type SdkType635 = {
  avatarFileId?: SdkType141;
  refs?: SdkType636;
  format?: SdkType7;
  folderId?: SdkType9;
  description?: SdkType9;
  idempotencyKey?: SdkType7;
  extra?: SdkType642;
};

type SdkType623 = SdkType624 & SdkType635;

type SdkType645 = undefined | "auto" | "manual";

type SdkType646 =
  | "active"
  | "archived"
  | "archiving"
  | "deleted"
  | "deleting"
  | "pending";

type SdkType647 = undefined | SdkType106;

type SdkType644 = {
  avatar?: SdkType9;
  avatarMode?: SdkType645;
  defaultEntrypoint?: SdkType18;
  id: string;
  spaceId: string;
  folderId?: SdkType9;
  name: string;
  description?: SdkType9;
  status: SdkType646;
  format?: SdkType9;
  currentRevisionId?: SdkType9;
  activatedAt?: SdkType9;
  source?: SdkType647;
  extra?: SdkType105;
  creatorId: string;
  rowVersion: number;
  createdAt: string;
  updatedAt: string;
};

type SdkType648 = { operationId: string; status: string };

type SdkType643 = SdkType644 | SdkType648;

type SdkType650 = {
  spaceId: string;
  resourceType: SdkType15;
  resourceId: string;
};

type SdkType651 = { revisionId?: SdkType7 };

type SdkType649 = SdkType650 & SdkType651;

type SdkType653 = string[];

type SdkType656 = "allowed" | "denied" | "unknown";

type SdkType655 = {
  supported: boolean;
  access: SdkType656;
  state: string;
  source?: SdkType7;
  selectors: SdkType653;
  reason?: SdkType7;
};

type SdkType654 = {
  cat: SdkType655;
  view: SdkType655;
  open: SdkType655;
  get: SdkType655;
  search: SdkType655;
  members: SdkType655;
};

type SdkType659 =
  | "allowed"
  | "denied"
  | "requires_target"
  | "unavailable"
  | "unknown"
  | "unsupported";

type SdkType658 = { state: SdkType659; reason?: SdkType7 };

type SdkType657 = {
  rename: SdkType658;
  move: SdkType658;
  copy: SdkType658;
  pack: SdkType658;
  star: SdkType658;
  tag: SdkType658;
  share: SdkType658;
  download: SdkType658;
  managePermissions: SdkType658;
  trash: SdkType658;
};

type SdkType652 = {
  resourceType: SdkType15;
  resourceId: string;
  revisionId: SdkType12;
  format: SdkType12;
  mediaType: SdkType12;
  bytes: SdkType127;
  pageCount: SdkType127;
  sheetCount: SdkType127;
  durationSeconds: SdkType127;
  subsets: SdkType653;
  defaultSubset: SdkType12;
  role: string;
  capabilities: SdkType654;
  actions: SdkType657;
};

type SdkType661 = { spaceId: string; fileId: string };

type SdkType662 = {};

type SdkType660 = SdkType661 & SdkType662;

type SdkType663 = {
  fileId: string;
  revisionId: string;
  url: string;
  bytes: number;
  mediaType: string;
  sha256: string;
};

type SdkType665 = { spaceId: string; operationId: string };

type SdkType666 = {};

type SdkType664 = SdkType665 & SdkType666;

type SdkType668 = undefined | SdkType644;

type SdkType667 = {
  operationId: string;
  status: string;
  errorCode: SdkType12;
  file?: SdkType668;
};

type SdkType670 = { spaceId: string; fileId: string };

type SdkType671 = {};

type SdkType669 = SdkType670 & SdkType671;

type SdkType674 = string[];

type SdkType673 = undefined | SdkType674;

type SdkType675 = undefined | "browserUnavailable" | "failed" | "processing";

type SdkType676 = null | "audio" | "video";

type SdkType672 = {
  avatar?: SdkType9;
  avatarMode?: SdkType645;
  tagIds?: SdkType673;
  starred?: SdkType8;
  canEdit?: SdkType8;
  locationPath?: SdkType7;
  id: string;
  spaceId: string;
  folderId?: SdkType9;
  name: string;
  bytes?: SdkType267;
  canManage?: SdkType8;
  canEnableDeckPreview?: SdkType8;
  canDisableDeckPreview?: SdkType8;
  deckPreviewStatus?: SdkType7;
  avatarStatus?: SdkType675;
  defaultEntrypoint?: SdkType18;
  description?: SdkType9;
  status: SdkType646;
  format?: SdkType9;
  mediaKind: SdkType676;
  currentRevisionId?: SdkType9;
  activatedAt?: SdkType9;
  source?: SdkType647;
  extra?: SdkType105;
  creatorId: string;
  rowVersion: number;
  createdAt: string;
  updatedAt: string;
};

type SdkType678 = { spaceId: string };

type SdkType681 = string[];

type SdkType680 = undefined | SdkType681;

type SdkType682 =
  | undefined
  | "blue"
  | "gray"
  | "green"
  | "orange"
  | "purple"
  | "red"
  | "yellow";

type SdkType683 = undefined | "name" | "updatedAt";

type SdkType684 = undefined | "<" | "<=" | "=" | ">" | ">=";

type SdkType679 = {
  lookupScope?: string;
  starred?: SdkType8;
  shared?: SdkType8;
  tags?: SdkType680;
  color?: SdkType682;
  format?: SdkType7;
  cursor?: SdkType7;
  limit?: SdkType18;
  folderId?: SdkType7;
  fileId?: SdkType7;
  recursive?: SdkType8;
  sortBy?: SdkType683;
  name?: SdkType7;
  type?: SdkType7;
  createdAfter?: SdkType7;
  createdBefore?: SdkType7;
  modifiedAfter?: SdkType7;
  modifiedBefore?: SdkType7;
  bytes?: SdkType18;
  operator?: SdkType684;
};

type SdkType677 = SdkType678 & SdkType679;

type SdkType688 = "directory" | "file";

type SdkType687 = {
  id: string;
  kind: SdkType688;
  name: string;
  path: string;
  parentId: SdkType12;
  createdAt: string;
  updatedAt: string;
  rowVersion: number;
  currentRevisionId?: SdkType9;
  bytes?: SdkType18;
  format?: SdkType7;
  mediaType?: SdkType7;
  extension?: SdkType7;
};

type SdkType686 = SdkType687[];

type SdkType685 = {
  batchVersion?: 1;
  discoveryVersion?: 1;
  nextCursor: SdkType12;
  snapshot: string;
  sortBy?: SdkType683;
  items: SdkType686;
};

type SdkType690 = { spaceId: string; fileId: string; requestId: string };

type SdkType691 = { revisionId?: SdkType7; artifactId?: SdkType7 };

type SdkType689 = SdkType690 & SdkType691;

type SdkType692 = {
  downloadId: string;
  revisionId: string;
  url: string;
  filename?: SdkType7;
  expiresAt: string;
};

type SdkType694 = { spaceId: string; fileId: string; idempotencyKey: string };

type SdkType695 = {};

type SdkType693 = SdkType694 & SdkType695;

type SdkType696 = {
  fileId: string;
  name: string;
  folderId: SdkType12;
  sourceRevisionId: string;
};

type SdkType698 = { spaceId: string };

type SdkType700 = undefined | "folder" | "space";

type SdkType701 = undefined | "createdAt" | "name" | "updatedAt";

type SdkType702 = undefined | "asc" | "desc";

type SdkType699 = {
  _startIndex?: SdkType18;
  _maxResults?: SdkType18;
  folderId?: SdkType9;
  scope?: SdkType700;
  name?: SdkType7;
  format?: SdkType7;
  sortBy?: SdkType701;
  sortDirection?: SdkType702;
  updatedAfter?: SdkType7;
  updatedBefore?: SdkType7;
  createdAfter?: SdkType7;
  createdBefore?: SdkType7;
};

type SdkType697 = SdkType698 & SdkType699;

type SdkType705 = {
  avatar?: SdkType9;
  avatarMode?: SdkType645;
  tagIds?: SdkType673;
  starred?: SdkType8;
  canEdit?: SdkType8;
  locationPath?: SdkType7;
  id: string;
  spaceId: string;
  folderId?: SdkType9;
  name: string;
  defaultEntrypoint?: SdkType18;
  description?: SdkType9;
  status: SdkType646;
  bytes?: SdkType267;
  format?: SdkType9;
  canManage?: SdkType8;
  canDisableDeckPreview?: SdkType8;
  canEnableDeckPreview?: SdkType8;
  deckPreviewStatus?: SdkType7;
  mediaKind: SdkType676;
  currentRevisionId?: SdkType9;
  activatedAt?: SdkType9;
  source?: SdkType647;
  extra?: SdkType105;
  creatorId: string;
  rowVersion: number;
  createdAt: string;
  updatedAt: string;
};

type SdkType704 = SdkType705[];

type SdkType703 = { count: number; rows: SdkType704 };

type SdkType707 = {
  spaceId: string;
  fileId: string;
  expectedRowVersion: number;
};

type SdkType709 = undefined | true;

type SdkType712 = { revisionId: string; artifactId: string };

type SdkType713 = { itemId?: SdkType7 };

type SdkType711 = SdkType712 & SdkType713;

type SdkType710 = undefined | SdkType711;

type SdkType708 = {
  zipPreviewDisabled?: SdkType709;
  avatarFileId?: SdkType141;
  previewCover?: SdkType710;
  name?: SdkType7;
  defaultEntrypoint?: SdkType18;
  description?: SdkType9;
  extra?: SdkType642;
};

type SdkType706 = SdkType707 & SdkType708;

type SdkType714 = {
  avatar?: SdkType9;
  avatarMode?: SdkType645;
  id: string;
  spaceId: string;
  folderId?: SdkType9;
  name: string;
  defaultEntrypoint?: SdkType18;
  description?: SdkType9;
  status: SdkType646;
  format?: SdkType9;
  currentRevisionId?: SdkType9;
  activatedAt?: SdkType9;
  source?: SdkType647;
  extra?: SdkType105;
  creatorId: string;
  rowVersion: number;
  createdAt: string;
  updatedAt: string;
};

type SdkType716 = {
  spaceId: string;
  fileId: string;
  expectedRowVersion: number;
  folderId: SdkType12;
};

type SdkType717 = {};

type SdkType715 = SdkType716 & SdkType717;

type SdkType718 = {
  avatar?: SdkType9;
  avatarMode?: SdkType645;
  defaultEntrypoint?: SdkType18;
  id: string;
  spaceId: string;
  folderId?: SdkType9;
  name: string;
  description?: SdkType9;
  status: SdkType646;
  format?: SdkType9;
  currentRevisionId?: SdkType9;
  activatedAt?: SdkType9;
  source?: SdkType647;
  extra?: SdkType105;
  creatorId: string;
  rowVersion: number;
  createdAt: string;
  updatedAt: string;
};

type SdkType721 = "cover" | "detail" | "hover";

type SdkType720 = {
  spaceId: string;
  fileId: string;
  revisionId: string;
  mode: SdkType721;
};

type SdkType722 = { offset?: SdkType18; limit?: SdkType18 };

type SdkType719 = SdkType720 & SdkType722;

type SdkType724 =
  | "empty"
  | "encrypted"
  | "failed"
  | "processing"
  | "ready"
  | "storageRestricted"
  | "unavailable"
  | "unsupported";

type SdkType726 = {
  artifactId: string;
  itemId?: SdkType7;
  ordinal: number;
  mediaType?: SdkType7;
  bytes?: SdkType18;
  sha256?: SdkType7;
  url: string;
  selected: boolean;
  locator: SdkType106;
};

type SdkType725 = SdkType726[];

type SdkType723 = {
  revisionId: string;
  operationId?: SdkType7;
  entry?: SdkType7;
  status: SdkType724;
  count: number;
  sourcePageCount?: SdkType18;
  fileCount?: SdkType18;
  partial: boolean;
  items: SdkType725;
};

type SdkType728 = {
  spaceId: string;
  fileId: string;
  expectedRowVersion: number;
};

type SdkType729 = {};

type SdkType727 = SdkType728 & SdkType729;

type SdkType730 = {
  id: string;
  spaceId: string;
  targetType: SdkType15;
  targetId: string;
  name: string;
  originalParentId: SdkType12;
  originalPath: string;
  trashedAt: string;
  rowVersion: number;
};

type SdkType732 = { spaceId: string; fileId: string; sourceFileId: string };

type SdkType733 = {
  sourceRevisionId?: SdkType7;
  targetRevisionId?: SdkType7;
  locator?: SdkType642;
};

type SdkType731 = SdkType732 & SdkType733;

type SdkType735 = "fork" | "quote";

type SdkType734 = {
  id: string;
  spaceId: string;
  type: SdkType735;
  sourceFileId: string;
  sourceRevisionId?: SdkType9;
  sourceStatus: string;
  targetFileId: string;
  targetRevisionId?: SdkType9;
  locator?: SdkType105;
  creatorId: string;
  createdAt: string;
};

type SdkType737 = { spaceId: string; fileId: string };

type SdkType739 = undefined | "both" | "sources";

type SdkType738 = {
  direction?: SdkType739;
  targetRevisionId?: SdkType7;
  snapshot?: SdkType7;
  _startIndex?: SdkType18;
  _maxResults?: SdkType18;
};

type SdkType736 = SdkType737 & SdkType738;

type SdkType742 = {
  id: string;
  spaceId: string;
  type: "quote";
  sourceFileId: string;
  sourceRevisionId?: SdkType9;
  sourceStatus: string;
  targetFileId: string;
  targetRevisionId?: SdkType9;
  locator?: SdkType105;
  creatorId: string;
  createdAt: string;
};

type SdkType741 = SdkType742[];

type SdkType740 = { snapshot?: SdkType7; count: number; rows: SdkType741 };

type SdkType744 = { spaceId: string; fileId: string; linkId: string };

type SdkType745 = {};

type SdkType743 = SdkType744 & SdkType745;

type SdkType747 = { sourceFileId: string; spaceId: string; fileId: string };

type SdkType748 = {
  sourceRevisionId?: SdkType7;
  sourceArtifactId?: SdkType7;
  itemId?: SdkType7;
  operation?: SdkType641;
};

type SdkType746 = SdkType747 & SdkType748;

type SdkType750 = "available" | "unavailable";

type SdkType749 = {
  id: string;
  fileId: string;
  sourceFileId?: SdkType9;
  sourceSpaceId?: SdkType9;
  sourceName?: SdkType9;
  sourceRevisionId?: SdkType9;
  sourceArtifactId?: SdkType9;
  sourceItemId?: SdkType9;
  operation: string;
  availability: SdkType750;
  createdAt: string;
};

type SdkType752 = { spaceId: string; fileId: string };

type SdkType753 = { offset?: SdkType18; limit?: SdkType18 };

type SdkType751 = SdkType752 & SdkType753;

type SdkType755 = SdkType749[];

type SdkType754 = { count: number; rows: SdkType755 };

type SdkType757 = { spaceId: string; fileId: string; refId: string };

type SdkType758 = {};

type SdkType756 = SdkType757 & SdkType758;

type SdkType759 = { removed: boolean };

type SdkType761 = { spaceId: string; name: string };

type SdkType762 = { parentId?: SdkType9; description?: SdkType9 };

type SdkType760 = SdkType761 & SdkType762;

type SdkType763 = {
  color?: SdkType9;
  id: string;
  spaceId: string;
  parentId?: SdkType9;
  name: string;
  description?: SdkType9;
  status: string;
  creatorId: string;
  rowVersion: number;
  createdAt: string;
  updatedAt: string;
};

type SdkType765 = { spaceId: string; folderId: string };

type SdkType766 = {};

type SdkType764 = SdkType765 & SdkType766;

type SdkType767 = {
  tagIds?: SdkType673;
  starred?: SdkType8;
  canEdit?: SdkType8;
  locationPath?: SdkType7;
  color?: SdkType9;
  id: string;
  spaceId: string;
  parentId?: SdkType9;
  name: string;
  description?: SdkType9;
  status: string;
  creatorId: string;
  rowVersion: number;
  createdAt: string;
  updatedAt: string;
};

type SdkType769 = { spaceId: string };

type SdkType770 = {
  _startIndex?: SdkType18;
  _maxResults?: SdkType18;
  name?: SdkType7;
  parentId?: SdkType9;
};

type SdkType768 = SdkType769 & SdkType770;

type SdkType773 = {
  tagIds?: SdkType673;
  starred?: SdkType8;
  canEdit?: SdkType8;
  locationPath?: SdkType7;
  color?: SdkType9;
  id: string;
  spaceId: string;
  parentId?: SdkType9;
  name: string;
  description?: SdkType9;
  status: string;
  creatorId: string;
  rowVersion: number;
  createdAt: string;
  updatedAt: string;
};

type SdkType772 = SdkType773[];

type SdkType771 = { count: number; rows: SdkType772 };

type SdkType775 = {
  spaceId: string;
  folderId: string;
  expectedRowVersion: number;
};

type SdkType776 = { name?: SdkType7; color?: SdkType9; description?: SdkType9 };

type SdkType774 = SdkType775 & SdkType776;

type SdkType777 = {
  color?: SdkType9;
  id: string;
  spaceId: string;
  parentId?: SdkType9;
  name: string;
  description?: SdkType9;
  status: string;
  creatorId: string;
  rowVersion: number;
  createdAt: string;
  updatedAt: string;
};

type SdkType779 = {
  spaceId: string;
  folderId: string;
  expectedRowVersion: number;
  parentId: SdkType12;
};

type SdkType780 = {};

type SdkType778 = SdkType779 & SdkType780;

type SdkType781 = {
  color?: SdkType9;
  id: string;
  spaceId: string;
  parentId?: SdkType9;
  name: string;
  description?: SdkType9;
  status: string;
  creatorId: string;
  rowVersion: number;
  createdAt: string;
  updatedAt: string;
};

type SdkType782 = {
  spaceId: string;
  folderId: string;
  name: string;
  sourceRevision: string;
  keepSource: boolean;
  idempotencyKey: string;
};

type SdkType783 = { spaceId: string; folderId: string };

type SdkType785 = {
  eligible: boolean;
  entrypoints: SdkType115;
  canDelete: boolean;
  sourceRevision: string;
  fileCount: number;
  totalBytes: number;
  reason?: undefined;
};

type SdkType787 = never[];

type SdkType786 = {
  eligible: boolean;
  entrypoints: SdkType787;
  reason: string;
  canDelete?: undefined;
  sourceRevision?: undefined;
  fileCount?: undefined;
  totalBytes?: undefined;
};

type SdkType784 = SdkType785 | SdkType786;

type SdkType789 = {
  spaceId: string;
  folderId: string;
  expectedRowVersion: number;
};

type SdkType790 = { recursive?: SdkType8 };

type SdkType788 = SdkType789 & SdkType790;

type SdkType793 =
  | "ar"
  | "cs"
  | "da"
  | "de"
  | "el"
  | "en"
  | "es"
  | "fi"
  | "fr"
  | "he"
  | "hu"
  | "it"
  | "ja"
  | "ko"
  | "nl"
  | "pl"
  | "pt-br"
  | "ro"
  | "ru"
  | "sv"
  | "th"
  | "tr"
  | "uk"
  | "vi"
  | "zh"
  | "zh-hant";

type SdkType792 = {
  from: SdkType793;
  to: SdkType793;
  source: string;
  target: string;
  spaceId: string;
};

type SdkType794 = {};

type SdkType791 = SdkType792 & SdkType794;

type SdkType795 = {
  source: string;
  target: string;
  id: string;
  from: string;
  to: string;
};

type SdkType797 = { spaceId: string; id: string };

type SdkType798 = {};

type SdkType796 = SdkType797 & SdkType798;

type SdkType800 = { spaceId: string };

type SdkType801 = {};

type SdkType799 = SdkType800 & SdkType801;

type SdkType803 = SdkType795[];

type SdkType802 = { rows: SdkType803; pairs: number; terms: number };

type SdkType805 = {
  from: SdkType793;
  to: SdkType793;
  source: string;
  target: string;
  spaceId: string;
  id: string;
};

type SdkType806 = {};

type SdkType804 = SdkType805 & SdkType806;

type SdkType808 = { spaceId: string; id: string };

type SdkType809 = {};

type SdkType807 = SdkType808 & SdkType809;

type SdkType810 = { ok: boolean };

type SdkType812 = { spaceId: string; targetLang: SdkType793 };

type SdkType813 = {};

type SdkType811 = SdkType812 & SdkType813;

type SdkType814 = { sleepMS?: SdkType18 };

type SdkType817 = SdkType463[];

type SdkType819 = {
  tier: SdkType509;
  baseCredits: number;
  bonusCredits: number;
  totalCredits: number;
  bonusPercent: number;
  discountPercent: number;
  prices: SdkType510;
  validityMonths: number;
};

type SdkType818 = SdkType819[];

type SdkType820 = {
  unitsPerCredit: "100";
  signupUnits: "3000";
  signupDays: 30;
  rechargeMonths: 36;
  weeklyUnits: "1000";
  weeklyDays: 7;
  weekTimezone: "UTC";
  storageByteSecondsPerUnit: string;
  bytesPerGB: string;
  egressBytesPerCredit: string;
  searchAnswerUnits: "100";
};

type SdkType816 = {
  version: string;
  plans: SdkType817;
  rechargePacks: SdkType818;
  policy: SdkType820;
};

type SdkType822 =
  | undefined
  | "de"
  | "en"
  | "es"
  | "fr"
  | "it"
  | "ja"
  | "ko"
  | "nl"
  | "pt"
  | "zh"
  | "zh-TW";

type SdkType821 = {
  clientIp: string;
  uuid: SdkType7;
  lang: SdkType822;
  region: string;
};

type SdkType823 = { sleepMS?: SdkType18 };

type SdkType825 = {
  de?: SdkType7;
  en?: SdkType7;
  es?: SdkType7;
  fr?: SdkType7;
  it?: SdkType7;
  ja?: SdkType7;
  ko?: SdkType7;
  nl?: SdkType7;
  pt?: SdkType7;
  zh?: SdkType7;
  "zh-TW"?: SdkType7;
};

type SdkType824 = {
  logo: SdkType7;
  name: SdkType825;
  slogan: SdkType825;
  description: SdkType825;
  gtmId: SdkType7;
};

type SdkType827 = { key: SdkType7; accountURL: SdkType7 };

type SdkType826 = undefined | SdkType827;

type SdkType831 =
  | "credit_charge_10"
  | "credit_charge_30"
  | "credit_charge_100"
  | "credit_charge_300"
  | "credit_charge_1000"
  | "subscription_month_starter_t1"
  | "subscription_month_starter_t2"
  | "subscription_month_pro_t1"
  | "subscription_month_pro_t2"
  | "subscription_month_pro_t3"
  | "subscription_year_starter_t1"
  | "subscription_year_starter_t2"
  | "subscription_year_pro_t1"
  | "subscription_year_pro_t2"
  | "subscription_year_pro_t3";

type SdkType832 = "payment" | "subscription";

type SdkType834 = "day" | "month" | "week" | "year";

type SdkType833 = { type: SdkType834; value: number; inThisCycle?: SdkType8 };

type SdkType830 = {
  id: SdkType831;
  type: SdkType85;
  mode: SdkType832;
  name: string;
  nameEn: string;
  nameZh?: SdkType7;
  forbidBuy?: SdkType8;
  displayAmount: number;
  amount: number;
  firstDiscountAmount?: SdkType18;
  discountRatio?: SdkType18;
  discountAmount?: SdkType18;
  currency: SdkType79;
  credits: number;
  totalCredits: number;
  interval: SdkType833;
  maxUsersNum?: SdkType18;
  maxThemesNum?: SdkType18;
  maxMaterialTokenNum?: SdkType18;
  switchs: number;
};

type SdkType829 = undefined | SdkType830;

type SdkType828 = {
  credit_charge_10?: SdkType829;
  credit_charge_100?: SdkType829;
  credit_charge_1000?: SdkType829;
  credit_charge_30?: SdkType829;
  credit_charge_300?: SdkType829;
};

type SdkType835 =
  | "credit_charge_10"
  | "credit_charge_30"
  | "credit_charge_100"
  | "credit_charge_300"
  | "credit_charge_1000";

type SdkType838 = "individual" | "team";

type SdkType839 = "dedicated" | "premium" | "standard";

type SdkType837 = {
  switchs: number;
  maxMaterialTokenKNum: number;
  maxMaterialFileMB: number;
  maxUsersNum: number;
  spaceMember: SdkType838;
  maxDecksNum: number;
  maxFileMB: number;
  maxPagesPerDoc: number;
  maxGlossaryNum: number;
  maxGlossaryItemsNum: number;
  weeklyBonusCredits: number;
  supportLevel: SdkType839;
};

type SdkType836 = { Free: SdkType837; Paid: SdkType837; Team: SdkType837 };

type SdkType842 = SdkType115[];

type SdkType841 = {
  generation: SdkType842;
  media: SdkType842;
  order: SdkType842;
  page: SdkType842;
  translation: SdkType842;
};

type SdkType843 = {
  generation: SdkType115;
  media: SdkType115;
  order: SdkType115;
  page: SdkType115;
  translation: SdkType115;
};

type SdkType844 = readonly [
  "generation",
  "translation",
  "page",
  "order",
  "media",
];

type SdkType840 = {
  presetQuestions: SdkType841;
  stages: SdkType843;
  targetTypes: SdkType844;
  actions: SdkType115;
};

type SdkType846 =
  | "freeNewbie"
  | "weekly"
  | "caseApprovePass"
  | "invite"
  | "beInvite"
  | "normal";

type SdkType845 = {
  id: SdkType846;
  name: string;
  amount: number;
  discountAmount?: SdkType18;
  currency: SdkType79;
  totalCredits: number;
  interval: SdkType833;
};

type SdkType815 = {
  billingCatalog: SdkType816;
  name: string;
  startAt: string;
  now: string;
  profile: SdkType821;
  params: SdkType823;
  domain: string;
  joinDomain: string;
  apiRoot: string;
  brand: string;
  switches: number;
  meta: SdkType824;
  defaultLanguage: SdkType116;
  currency: SdkType7;
  clerk: SdkType826;
  paymentGoods: SdkType828;
  recommendGoodsId: SdkType835;
  spaceTypeLimit: SdkType836;
  spaceLimits: SdkType836;
  feedback: SdkType840;
  weeklyGiftPackage: SdkType845;
  freeNewbieGiftPackage: SdkType845;
  freeMonthlyGiftPackage: SdkType845;
};

type SdkType847 = { code: string };

type SdkType848 = { code: string };

type SdkType851 = "compress" | "extract" | "zip";

type SdkType854 = { type: SdkType15; id: string };

type SdkType855 = { revisionId?: SdkType7 };

type SdkType853 = SdkType854 & SdkType855;

type SdkType852 = SdkType853[];

type SdkType850 = {
  spaceId: string;
  action: SdkType851;
  sources: SdkType852;
  idempotencyKey: string;
};

type SdkType857 = undefined | "balanced" | "detail" | "small";

type SdkType856 = {
  folderId?: SdkType7;
  name?: SdkType7;
  recursive?: SdkType8;
  quality?: SdkType857;
  targetBytes?: SdkType18;
  planId?: SdkType7;
};

type SdkType849 = SdkType850 & SdkType856;

type SdkType858 = { operationId: string };

type SdkType860 = { spaceId: string; operationId: string };

type SdkType861 = {};

type SdkType859 = SdkType860 & SdkType861;

type SdkType864 = {
  path: string;
  directory: boolean;
  bytes: number;
  fileId?: SdkType7;
  folderId?: SdkType7;
  revisionId?: SdkType7;
};

type SdkType863 = SdkType864[];

type SdkType862 = {
  action: SdkType851;
  status: string;
  operationId: string;
  errorCode?: SdkType7;
  folderId: string;
  baseDir?: SdkType7;
  entries: SdkType863;
  chargedUnits?: SdkType7;
  inputBytes?: SdkType18;
  outputBytes?: SdkType18;
  targetBytes?: SdkType18;
  quality?: SdkType7;
  targetMet?: SdkType8;
  reason?: SdkType7;
  skipped?: SdkType8;
};

type SdkType866 = {
  spaceId: string;
  creatorId: string;
  action: SdkType851;
  requestDigest: string;
};

type SdkType867 = {};

type SdkType865 = SdkType866 & SdkType867;

type SdkType869 = "submitted" | "unconfirmed";

type SdkType870 =
  | "cancelRequested"
  | "cancelled"
  | "failed"
  | "partial_failed"
  | "queued"
  | "running"
  | "succeeded"
  | "unknown";

type SdkType871 = "charged" | "not_charged" | "unknown";

type SdkType872 =
  | "check_again"
  | "done"
  | "inspect_outputs"
  | "review_failure"
  | "verify_billing";

type SdkType868 = {
  action: SdkType851;
  operationId?: SdkType7;
  submissionStatus: SdkType869;
  status: SdkType870;
  billingStatus: SdkType871;
  chargedUnits?: SdkType7;
  nextStep: SdkType872;
};

type SdkType874 = { spaceId: string; action: SdkType851; sources: SdkType852 };

type SdkType875 = {
  folderId?: SdkType7;
  name?: SdkType7;
  recursive?: SdkType8;
  quality?: SdkType857;
  targetBytes?: SdkType18;
};

type SdkType873 = SdkType874 & SdkType875;

type SdkType876 = {
  action: SdkType851;
  folderId: string;
  name?: SdkType7;
  baseDir?: SdkType7;
  inputBytes: number;
  expandedBytes?: SdkType18;
  estimatedUnits: string;
  planId: string;
  ready: boolean;
  reason?: SdkType7;
  entries: SdkType863;
};

type SdkType878 = {
  spaceId: string;
  resourceType: SdkType15;
  resourceId: string;
  idempotencyKey: string;
};

type SdkType879 = {};

type SdkType877 = SdkType878 & SdkType879;

type SdkType880 = { operationId: string };

type SdkType882 = { spaceId: string };

type SdkType883 = {
  starred?: SdkType709;
  tagId?: SdkType7;
  _startIndex?: SdkType18;
  _maxResults?: SdkType18;
};

type SdkType881 = SdkType882 & SdkType883;

type SdkType884 = { count: number; folders: SdkType771; files: SdkType703 };

type SdkType886 = {
  spaceId: string;
  targetType: SdkType15;
  targetId: string;
  starred: boolean;
};

type SdkType887 = {
  expectedRowVersion?: SdkType18;
  expectedRevisionId?: SdkType7;
};

type BatchType896 = "move" | "star" | "tag" | "trash";

type BatchType15 = "file" | "folder";

type BatchType12 = null | string;

type BatchType895 = {
  planId: string;
  approval: string;
  idempotencyKey: string;
  id: string;
  kind: BatchType896;
  targetType: BatchType15;
  name: string;
  path: string;
  parentId: BatchType12;
  revisionId: BatchType12;
  rowVersion: number;
};

type BatchType899 = string[];

type BatchType898 = undefined | BatchType899;

type BatchType902 = { name: string; path: string; parentId: BatchType12 };

type BatchType903 = {};

type BatchType901 = BatchType902 & BatchType903;

type BatchType900 = undefined | BatchType901;

type BatchType897 = { create?: BatchType898; destination?: BatchType900 };

type BatchType894 = BatchType895 & BatchType897;

type BatchType893 = BatchType894[];

type BatchType892 = {
  confirmed: true;
  items: BatchType893;
  spaceId: string;
  tags: BatchType899;
  expiresAt: string;
};

type BatchType904 = {};

type BatchType891 = BatchType892 & BatchType904;

type BatchType8 = undefined | false | true;

type BatchType681 = string[];

type BatchType680 = undefined | BatchType681;

type BatchType7 = undefined | string;

type BatchType18 = undefined | number;

type BatchType909 = {
  starred?: BatchType8;
  tagIds?: BatchType680;
  changed?: BatchType8;
  plan_id?: BatchType7;
  target_id?: BatchType7;
  row_version?: BatchType18;
  entry_id?: BatchType7;
};

type BatchType908 = undefined | BatchType909;

type BatchType910 =
  | undefined
  | "INVALID_ARGUMENT"
  | "OBJECT_NOT_FOUND"
  | "PERMISSION_DENIED"
  | "PLAN_CHANGED"
  | "SKIPPED";

type BatchType907 = {
  receipt?: BatchType908;
  id: string;
  kind: BatchType896;
  reason?: BatchType910;
};

type BatchType906 = BatchType907[];

type BatchType905 = { rows: BatchType906 };

type BatchType915 = {
  id: string;
  kind: BatchType896;
  targetType: BatchType15;
  name: string;
  path: string;
  parentId: BatchType12;
  revisionId: BatchType12;
  rowVersion: number;
};

type BatchType916 = { destination?: BatchType900 };

type BatchType914 = BatchType915 & BatchType916;

type BatchType913 = BatchType914[];

type BatchType912 = {
  spaceId: string;
  tags: BatchType899;
  expiresAt: string;
  items: BatchType913;
};

type BatchType917 = {};

type BatchType911 = BatchType912 & BatchType917;

type BatchType923 = undefined | false | true | BatchType681;

type BatchType925 = string[];

type BatchType924 = undefined | BatchType925;

type BatchType928 = {
  gained: number;
  lost: number;
  upgraded: number;
  downgraded: number;
};

type BatchType931 = "complete" | "restricted";

type BatchType930 = { coverage: BatchType931; hiddenMembers: number };

type BatchType929 = undefined | BatchType930;

type BatchType927 = {
  files: number;
  folders: number;
  requires_confirmation: boolean;
  access: BatchType928;
  access_details?: BatchType929;
};

type BatchType926 = undefined | BatchType927;

type BatchType922 = {
  plan_id: string;
  approval: string;
  changed: boolean;
  before?: BatchType923;
  create?: BatchType924;
  reuse?: BatchType924;
  impact?: BatchType926;
};

type BatchType921 = undefined | BatchType922;

type BatchType920 = {
  id: string;
  kind: BatchType896;
  reason?: BatchType910;
  check?: BatchType921;
};

type BatchType919 = BatchType920[];

type BatchType918 = { rows: BatchType919 };

type SdkType885 = SdkType886 & SdkType887;

type SdkType888 = { changed?: SdkType8; starred: boolean };

type SdkType890 = { spaceId: string; targetType: SdkType15; targetId: string };

type SdkType893 = string[];

type SdkType892 = undefined | SdkType893;

type SdkType897 = { name: string };

type SdkType899 =
  | undefined
  | null
  | "blue"
  | "gray"
  | "green"
  | "orange"
  | "purple"
  | "red"
  | "yellow";

type SdkType898 = { color?: SdkType899 };

type SdkType896 = SdkType897 & SdkType898;

type SdkType895 = SdkType896[];

type SdkType894 = undefined | SdkType895;

type SdkType891 = {
  expectedRowVersion?: SdkType18;
  expectedRevisionId?: SdkType7;
  addTagIds?: SdkType892;
  removeTagIds?: SdkType892;
  createTags?: SdkType894;
};

type SdkType889 = SdkType890 & SdkType891;

type SdkType900 = { changed?: SdkType8; tagIds: SdkType674 };

type SdkType903 = "duplicate" | "move" | "restore" | "trash";

type SdkType902 = {
  spaceId: string;
  operation: SdkType903;
  targetType: SdkType15;
  targetId: string;
  expectedRowVersion: number;
  planId: string;
};

type SdkType904 = {
  entryId?: SdkType7;
  parentId?: SdkType9;
  name?: SdkType7;
  confirmed?: SdkType8;
  idempotencyKey?: SdkType7;
};

type SdkType901 = SdkType902 & SdkType904;

type SdkType906 = {
  gained: number;
  lost: number;
  upgraded: number;
  downgraded: number;
};

type SdkType909 = "complete" | "restricted";

type SdkType914 = "downgraded" | "gained" | "lost" | "upgraded";

type SdkType916 =
  | "attachment"
  | "default"
  | "none"
  | "personal"
  | "protected"
  | "role";

type SdkType917 = undefined | "file" | "folder" | "space";

type SdkType915 = {
  role: SdkType4;
  source: SdkType916;
  resourceType?: SdkType917;
  resourceId?: SdkType7;
};

type SdkType913 = { change: SdkType914; before: SdkType915; after: SdkType915 };

type SdkType912 = SdkType913[];

type SdkType911 = { userId: string; userName: string; changes: SdkType912 };

type SdkType910 = SdkType911[];

type SdkType908 = {
  coverage: SdkType909;
  hiddenMembers: number;
  members: SdkType910;
};

type SdkType907 = undefined | SdkType908;

type SdkType905 = {
  spaceId: string;
  operation: SdkType903;
  targetType: SdkType15;
  targetId: string;
  planId: string;
  rowVersion: number;
  revisionId?: SdkType7;
  name: string;
  changed: boolean;
  fileCount: number;
  folderCount: number;
  access: SdkType906;
  accessDetails?: SdkType907;
  destinationParentId?: SdkType9;
  requiresConfirmation: boolean;
  createdId?: SdkType7;
  entryId?: SdkType7;
};

type SdkType919 = {
  spaceId: string;
  operation: SdkType903;
  targetType: SdkType15;
  targetId: string;
  expectedRowVersion: number;
};

type SdkType920 = { entryId?: SdkType7; parentId?: SdkType9; name?: SdkType7 };

type SdkType918 = SdkType919 & SdkType920;

type SdkType921 = { name: string; regionId: string };

type SdkType922 = {
  id: string;
  name: string;
  regionId: string;
  ownerId: string;
  type: SdkType85;
  status: SdkType102;
  createdAt: string;
};

type SdkType924 = "accept" | "reject";

type SdkType923 = { id: string; decision: SdkType924 };

type SdkType926 = { status: "accepted"; spaceId: string };

type SdkType927 = { status: "rejected"; spaceId: string };

type SdkType925 = SdkType926 | SdkType927;

type SdkType929 = { preferredSpaceId: SdkType12 };

type SdkType930 = {};

type SdkType928 = SdkType929 & SdkType930;

type SdkType931 = { preferredSpaceId: SdkType12 };

type SdkType932 = { [key: string]: never };

type SdkType936 = "guest" | "leader" | "manager" | "restricted" | "teammate";

type SdkType935 = {
  id: string;
  spaceId: string;
  spaceName: string;
  creatorName: string;
  role: SdkType936;
  createdAt: string;
  expiredAt: string;
};

type SdkType934 = SdkType935[];

type SdkType933 = { rows: SdkType934; count: number };

type SdkType937 = { [key: string]: never };

type SdkType940 = "activated" | "suspended" | "left" | "invited";

type SdkType939 = {
  planId: SdkType464;
  eventSequence?: SdkType18;
  id: string;
  name: string;
  isGuest?: SdkType8;
  type: SdkType85;
  cohort?: SdkType101;
  avatar?: SdkType9;
  ownerId?: SdkType7;
  customerId?: SdkType9;
  status: SdkType102;
  userNum?: SdkType18;
  boughtAt?: SdkType9;
  maxUsersNum?: SdkType18;
  switchs?: SdkType18;
  weeklyPackageReceivedAt?: SdkType9;
  freePackageReceivedAt?: SdkType9;
  inviteCode?: SdkType103;
  normalStorageMB?: SdkType18;
  archiveStorageMB?: SdkType18;
  regionId: string;
  storageProfile?: SdkType9;
  extra?: SdkType105;
  rowVersion?: SdkType18;
  deletedAt?: SdkType9;
  createdAt?: SdkType7;
  updatedAt?: SdkType7;
  role: SdkType936;
  memberStatus: SdkType940;
};

type SdkType938 = SdkType939[];

type SdkType941 = { spaceId: string; goodsId: SdkType831 };

type SdkType942 = {
  id: string;
  amount: number;
  currency: string;
  status: SdkType77;
};

type SdkType944 =
  | "subscription_month_starter_t1"
  | "subscription_month_starter_t2"
  | "subscription_month_pro_t1"
  | "subscription_month_pro_t2"
  | "subscription_month_pro_t3"
  | "subscription_year_starter_t1"
  | "subscription_year_starter_t2"
  | "subscription_year_pro_t1"
  | "subscription_year_pro_t2"
  | "subscription_year_pro_t3";

type SdkType945 = "PAGE" | "WAP";

type SdkType946 = 0 | 1 | 2 | 3 | 4;

type SdkType943 = {
  _debugger?: SdkType7;
  goodsId: SdkType944;
  spaceId: string;
  tradeType: SdkType945;
  qrPayMode: SdkType946;
  qrcodeWidth?: SdkType18;
  generationId?: SdkType7;
  quitUrl: string;
  appId: string;
};

type SdkType947 = {
  id: string;
  amount: number;
  form?: SdkType7;
  currency: string;
};

type SdkType949 = "JSAPI" | "NATIVE" | "APP" | "MICROPAY" | "MWEB" | "FACEPAY";

type SdkType951 = { [key: string]: any };

type SdkType950 = undefined | SdkType951;

type SdkType948 = {
  _debugger?: SdkType7;
  goodsId: SdkType944;
  spaceId: string;
  tradeType: SdkType949;
  appid: string;
  openid?: SdkType7;
  sceneInfo?: SdkType950;
  generationId?: SdkType7;
};

type SdkType954 = {
  appId: string;
  timeStamp: string;
  nonceStr: string;
  package: string;
  signType: string;
  paySign: string;
};

type SdkType953 = undefined | SdkType954;

type SdkType952 = {
  id: string;
  amount: number;
  currency: string;
  h5Url?: SdkType7;
  jsapiSign?: SdkType953;
  codeUrl?: SdkType7;
};

type SdkType955 = { id: string };

type SdkType956 = { status: boolean };

type SdkType957 = { id: string };

type SdkType958 = {
  goods: any;
  user: SdkType114;
  id: string;
  spaceId: string;
  customerId?: SdkType9;
  subscriptionId?: SdkType9;
  goodsId: SdkType76;
  outTradeNo?: SdkType9;
  status: SdkType77;
  platform: SdkType78;
  platformData: string;
  amount: number;
  currency: SdkType79;
  credits: number;
  sparks: number;
  days: number;
  finishedAt?: SdkType9;
  closedAt?: SdkType9;
  refundedAt?: SdkType9;
  invoiceSubject?: SdkType9;
  generationId?: SdkType9;
  invoiced?: SdkType8;
  creatorId: string;
  createdAt: string;
  updatedAt: string;
};

type SdkType959 = { id: string; invoiceObject?: SdkType7; invoiced?: SdkType8 };

type SdkType960 = { status: boolean };

type SdkType961 = { id: string; force: boolean };

type SdkType963 = { id: string; status: SdkType77 };

type SdkType962 = null | SdkType963;

type SdkType965 =
  | "TRADE_CLOSED"
  | "TRADE_FINISHED"
  | "TRADE_SUCCESS"
  | "WAIT_BUYER_PAY";

type SdkType964 = {
  gmt_create: string;
  charset: string;
  gmt_payment: string;
  notify_time: string;
  subject: string;
  buyer_id: string;
  body: string;
  invoice_amount: string;
  version: string;
  notify_id: string;
  fund_bill_list: string;
  notify_type: string;
  out_trade_no: string;
  total_amount: string;
  trade_status: SdkType965;
  trade_no: string;
  auth_app_id: string;
  receipt_amount: string;
  point_amount: string;
  buyer_pay_amount: string;
  app_id: string;
  sign_type: string;
  seller_id: string;
  buyer_logon_id?: SdkType7;
  seller_email?: SdkType7;
  gmt_refund?: SdkType7;
  gmt_close?: SdkType7;
  refund_fee?: SdkType7;
  out_biz_no?: SdkType7;
  passback_params?: SdkType7;
  voucher_detail_list?: SdkType7;
};

type SdkType966 = null | "success";

type SdkType968 = {
  original_type: "transaction";
  algorithm: "AEAD_AES_256_GCM";
  ciphertext: string;
  nonce: string;
  associated_data: string;
};

type SdkType967 = {
  id: string;
  create_time: string;
  event_type: "TRANSACTION.SUCCESS";
  summary: string;
  resource_type: "encrypt-resource";
  resource: SdkType968;
};

type SdkType970 = {
  spaceId: string;
  resourceType: SdkType3;
  resourceId: string;
};

type SdkType971 = {};

type SdkType969 = SdkType970 & SdkType971;

type SdkType973 = {
  read: boolean;
  create: boolean;
  createSibling?: SdkType8;
  write: boolean;
  manage: boolean;
};

type SdkType972 = {
  resourceType: SdkType3;
  resourceId: string;
  role: SdkType4;
  nextChangeAt?: SdkType7;
  actions: SdkType973;
};

type SdkType976 = { name?: SdkType7; notifyURL?: SdkType7; output: "text" };

type SdkType977 = { fileURL: string; fileId?: undefined };

type SdkType975 = SdkType976 & SdkType977;

type SdkType979 = { fileURL?: undefined; fileId: string };

type SdkType978 = SdkType976 & SdkType979;

type SdkType974 = SdkType975 | SdkType978;

type SdkType980 = { id: string };

type SdkType984 = "jpg" | "mp4" | "png";

type SdkType983 = {
  name?: SdkType7;
  notifyURL?: SdkType7;
  fileName?: SdkType7;
  output: SdkType984;
  resolution?: SdkType18;
  type?: SdkType7;
  slides?: SdkType7;
};

type SdkType982 = SdkType983 & SdkType977;

type SdkType985 = SdkType983 & SdkType979;

type SdkType981 = SdkType982 | SdkType985;

type SdkType989 = undefined | string | false | true;

type SdkType988 = {
  name?: SdkType7;
  notifyURL?: SdkType7;
  from?: SdkType7;
  to: string;
  slides?: SdkType7;
  isTest?: SdkType989;
  byStep?: SdkType989;
};

type SdkType987 = SdkType988 & SdkType977;

type SdkType990 = SdkType988 & SdkType979;

type SdkType986 = SdkType987 | SdkType990;

type SdkType992 = { id: string };

type SdkType993 = {};

type SdkType991 = SdkType992 & SdkType993;

type SdkType995 = "Picking" | "done" | "error" | "pending";

type SdkType1003 = { text: string; fontSize: number };

type SdkType1002 = SdkType1003[];

type SdkType1001 = {
  phType?: SdkType7;
  hidden?: SdkType8;
  left: number;
  top: number;
  width: number;
  height: number;
  paragraphs: SdkType1002;
};

type SdkType1000 = SdkType1001[];

type SdkType1005 = string[];

type SdkType1004 = undefined | string | SdkType1005;

type SdkType999 = { elements: SdkType1000; notes?: SdkType1004 };

type SdkType998 = SdkType999[];

type SdkType997 = { width: number; height: number; slides: SdkType998 };

type SdkType996 = null | SdkType997;

type SdkType994 = {
  userId: string;
  id: string;
  name: string;
  errorCode: SdkType12;
  errorMsg: SdkType12;
  notifyURL: SdkType12;
  notifyCount: number;
  creatorId: string;
  createdAt: string;
  updatedAt: string;
  status: SdkType995;
  output: "text";
  target: SdkType996;
};

type SdkType1007 = { id: string };

type SdkType1009 = undefined | "no" | "yes";

type SdkType1008 = { internal?: SdkType1009 };

type SdkType1006 = SdkType1007 & SdkType1008;

type SdkType1011 = "doing" | "done" | "error" | "pending";

type SdkType1013 = number[];

type SdkType1012 = null | SdkType1013;

type SdkType1016 = [string, number, string];

type SdkType1015 = SdkType1016[];

type SdkType1014 = null | SdkType1015;

type SdkType1010 = {
  userId: string;
  id: string;
  name: string;
  errorCode: SdkType12;
  errorMsg: SdkType12;
  notifyURL: SdkType12;
  notifyCount: number;
  creatorId: string;
  createdAt: string;
  updatedAt: string;
  status: SdkType1011;
  mode: "normal";
  resolution: number;
  output: SdkType984;
  slides: SdkType1012;
  target: SdkType1014;
};

type SdkType1018 =
  | "Picking"
  | "done"
  | "error"
  | "modifying"
  | "pending"
  | "translated";

type SdkType1019 = null | SdkType1016;

type SdkType1017 = {
  userId: string;
  id: string;
  name: string;
  errorCode: SdkType12;
  errorMsg: SdkType12;
  notifyURL: SdkType12;
  notifyCount: number;
  creatorId: string;
  createdAt: string;
  updatedAt: string;
  taskId: null;
  byStep: true;
  status: SdkType1018;
  isTest: true;
  modifiedCount: number;
  lastUpdatedAt: SdkType12;
  lastModifiedAt: SdkType12;
  translateImageStatus: "none";
  pageNum: number;
  slides: SdkType1012;
  maxTokens: number;
  tokens: number;
  from: string;
  to: string;
  length: number;
  words: number;
  finishedAt: SdkType12;
  isCompleted: boolean;
  engine: null;
  model: null;
  useGlossaryId: null;
  imageTranslate: false;
  translatedImageNum: number;
  beforeImageNum: number;
  downloadURL?: SdkType7;
  sourceAccessURL?: SdkType7;
  source: SdkType1019;
};

type SdkType1023 = SdkType12[];

type SdkType1022 = { pageNo: number; values: SdkType1023 };

type SdkType1021 = SdkType1022[];

type SdkType1020 = { before: SdkType1021; after: SdkType1021 };

type SdkType1024 = { downloadUrl: string };

type SdkType1030 = SdkType12[];

type SdkType1029 = { pageNo: number; values: SdkType1030 };

type SdkType1031 = {};

type SdkType1028 = SdkType1029 & SdkType1031;

type SdkType1027 = SdkType1028[];

type SdkType1026 = { id: string; values: SdkType1027 };

type SdkType1032 = {};

type SdkType1025 = SdkType1026 & SdkType1032;

type SdkType1034 = {};

type SdkType1035 = { _startIndex?: SdkType18; _maxResults?: SdkType18 };

type SdkType1033 = SdkType1034 & SdkType1035;

type SdkType1038 = {
  id: string;
  code: string;
  name: string;
  status: string;
  capabilities: SdkType106;
};

type SdkType1037 = SdkType1038[];

type SdkType1036 = { count: number; rows: SdkType1037 };

type SdkType1040 = {
  spaceId: string;
  fileId: string;
  uploadId: string;
  expectedCurrentRevisionId: SdkType12;
};

type SdkType1041 = { changeSummary?: SdkType7; idempotencyKey?: SdkType7 };

type SdkType1039 = SdkType1040 & SdkType1041;

type SdkType1043 = "single" | "zipPackage";

type SdkType1042 = {
  id: string;
  spaceId: string;
  fileId: string;
  documentMetadata?: SdkType105;
  revisionNumber: number;
  name: string;
  extension: string;
  declaredMediaType?: SdkType9;
  deckPreviewStatus?: SdkType7;
  detectedMediaType: string;
  format: string;
  packaging: SdkType1043;
  changeSummary?: SdkType9;
  restoredFromRevisionId?: SdkType9;
  creatorId: string;
  status: string;
  createdAt: string;
};

type SdkType1045 = { spaceId: string; fileId: string; revisionId: string };

type SdkType1046 = {};

type SdkType1044 = SdkType1045 & SdkType1046;

type SdkType1047 = {
  fileId: string;
  revisionId: string;
  url: string;
  bytes: number;
  mediaType: string;
  sha256: string;
};

type SdkType1049 = { spaceId: string; fileId: string; revisionId: string };

type SdkType1050 = {};

type SdkType1048 = SdkType1049 & SdkType1050;

type SdkType1051 = {
  inheritedEntry?: SdkType7;
  spaceId: string;
  fileId: string;
  revisionId: string;
  idempotencyKey: string;
};

type SdkType1053 = { spaceId: string; fileId: string };

type SdkType1054 = {
  query?: SdkType7;
  fromDate?: SdkType7;
  toDate?: SdkType7;
  _startIndex?: SdkType18;
  _maxResults?: SdkType18;
};

type SdkType1052 = SdkType1053 & SdkType1054;

type SdkType1057 = {
  id: string;
  spaceId: string;
  fileId: string;
  documentMetadata?: SdkType105;
  revisionNumber: number;
  name: string;
  extension: string;
  declaredMediaType?: SdkType9;
  detectedMediaType: string;
  format: string;
  packaging: SdkType1043;
  deckPreviewStatus?: SdkType7;
  downloadable?: SdkType8;
  sizeBytes?: SdkType267;
  changeSummary?: SdkType9;
  restoredFromRevisionId?: SdkType9;
  creatorId: string;
  status: string;
  createdAt: string;
};

type SdkType1056 = SdkType1057[];

type SdkType1055 = { count: number; rows: SdkType1056 };

type SdkType1059 = { spaceId: string; fileId: string; revisionId: string };

type SdkType1061 =
  | undefined
  | "chart"
  | "entry"
  | "image"
  | "page"
  | "sheet"
  | "slide"
  | "table";

type SdkType1060 = {
  starred?: SdkType8;
  shared?: SdkType8;
  tags?: SdkType680;
  color?: SdkType682;
  format?: SdkType7;
  cursor?: SdkType7;
  limit?: SdkType18;
  inside?: SdkType8;
  page?: SdkType18;
  sheet?: SdkType7;
  type?: SdkType1061;
  name?: SdkType7;
  createdAfter?: SdkType7;
  createdBefore?: SdkType7;
};

type SdkType1058 = SdkType1059 & SdkType1060;

type SdkType1063 = undefined | "preview";

type SdkType1064 =
  | "empty"
  | "failed"
  | "partial"
  | "processing"
  | "ready"
  | "unavailable"
  | "unsupported";

type SdkType1067 =
  | "chart"
  | "entry"
  | "image"
  | "page"
  | "sheet"
  | "slide"
  | "table";

type SdkType1066 = {
  kind: SdkType1067;
  name: string;
  ordinal: number;
  page?: SdkType18;
  sheet?: SdkType7;
  range?: SdkType7;
  path?: SdkType7;
  directory?: SdkType8;
  bytes?: SdkType18;
};

type SdkType1065 = SdkType1066[];

type SdkType1062 = {
  nextCursor: SdkType12;
  snapshot: string;
  fileId: string;
  revisionId: string;
  format: string;
  source?: SdkType1063;
  status: SdkType1064;
  items: SdkType1065;
};

type SdkType1069 = { spaceId: string; fileId: string; revisionId: string };

type SdkType1071 = undefined | "body" | "outline";

type SdkType1070 = {
  representation?: SdkType1071;
  page?: SdkType18;
  pages?: SdkType7;
  sheet?: SdkType7;
  range?: SdkType7;
  table?: SdkType18;
  chart?: SdkType18;
  at?: SdkType18;
  start?: SdkType18;
  end?: SdkType18;
  limit?: SdkType18;
  cursor?: SdkType7;
  dryRun?: SdkType8;
};

type SdkType1068 = SdkType1069 & SdkType1070;

type SdkType1073 = "ocr" | "outline" | "parse" | "transcript" | "worksheet";

type SdkType1074 =
  | "empty"
  | "failed"
  | "not_ready"
  | "partial"
  | "processing"
  | "ready"
  | "unavailable"
  | "unsupported";

type SdkType1078 = string[];

type SdkType1077 = undefined | SdkType1078;

type SdkType1076 = {
  text: string;
  page?: SdkType18;
  ordinal?: SdkType18;
  level?: SdkType18;
  sheet?: SdkType7;
  row?: SdkType18;
  values?: SdkType1077;
  start?: SdkType18;
  end?: SdkType18;
};

type SdkType1075 = SdkType1076[];

type SdkType1079 = { total: number; returned: number; offset: number };

type SdkType1081 = { page?: SdkType18; reason: string };

type SdkType1080 = SdkType1081[];

type SdkType1072 = {
  fileId: string;
  revisionId: string;
  source: SdkType1073;
  status: SdkType1074;
  snapshot: string;
  items: SdkType1075;
  coverage: SdkType1079;
  missing: SdkType1080;
  nextCursor: SdkType12;
};

type SdkType1083 = { spaceId: string; fileId: string; revisionId: string };

type SdkType1084 = { artifactId?: SdkType7 };

type SdkType1082 = SdkType1083 & SdkType1084;

type SdkType1086 = undefined | "browser" | "markdown";

type SdkType1088 = string[];

type SdkType1087 = undefined | SdkType1088;

type SdkType1090 = string[];

type SdkType1089 = undefined | SdkType1090;

type SdkType1085 = {
  status: string;
  reason?: SdkType7;
  processor?: SdkType1086;
  url?: SdkType7;
  defaultEntrypoint?: SdkType18;
  entrypoints?: SdkType1087;
  entryUrls?: SdkType1089;
  resourceRoot?: SdkType7;
  archiveBytes?: SdkType18;
  storageBytes?: SdkType18;
};

type SdkType1092 = {
  spaceId: string;
  fileId: string;
  revisionId: string;
  expectedCurrentRevisionId: SdkType12;
};

type SdkType1093 = {};

type SdkType1091 = SdkType1092 & SdkType1093;

type SdkType1094 = {
  id: string;
  spaceId: string;
  targetType: string;
  targetId: string;
  cause?: SdkType7;
  status: string;
  phase: string;
  attempts: number;
  nextRetryAt?: SdkType9;
  completedAt?: SdkType9;
  errorCode?: SdkType9;
  createdAt: string;
  updatedAt: string;
};

type SdkType1096 = {
  spaceId: string;
  fileId: string;
  revisionId: string;
  expectedCurrentRevisionId: SdkType12;
};

type SdkType1097 = { changeSummary?: SdkType7; idempotencyKey?: SdkType7 };

type SdkType1095 = SdkType1096 & SdkType1097;

type SdkType1098 = {
  id: string;
  spaceId: string;
  fileId: string;
  documentMetadata?: SdkType105;
  revisionNumber: number;
  name: string;
  extension: string;
  declaredMediaType?: SdkType9;
  detectedMediaType: string;
  format: string;
  packaging: SdkType1043;
  changeSummary?: SdkType9;
  restoredFromRevisionId?: SdkType9;
  creatorId: string;
  status: string;
  createdAt: string;
};

type SdkType1100 = { spaceId: string; fileId: string; revisionId: string };

type SdkType1101 = {};

type SdkType1099 = SdkType1100 & SdkType1101;

type SdkType1104 = {
  id: string;
  nickname: string;
  content: string;
  resolved: boolean;
  createdAt: string;
  anchor?: SdkType105;
};

type SdkType1103 = SdkType1104[];

type SdkType1102 = { rows: SdkType1103 };

type SdkType1106 = {
  spaceId: string;
  fileId: string;
  revisionId: string;
  id: string;
};

type SdkType1107 = {};

type SdkType1105 = SdkType1106 & SdkType1107;

type SdkType1109 = {
  spaceId: string;
  fileId: string;
  revisionId: string;
  id: string;
  resolved: boolean;
};

type SdkType1110 = {};

type SdkType1108 = SdkType1109 & SdkType1110;

type SdkType1112 = { spaceId: string; query: string; idempotencyKey: string };

type SdkType1116 = { type: SdkType3 };

type SdkType1117 = { folderId?: SdkType7; fileId?: SdkType7 };

type SdkType1115 = SdkType1116 & SdkType1117;

type SdkType1114 = undefined | SdkType1115;

type SdkType1121 = { fileId: string; revisionId: string };

type SdkType1122 = {
  page?: SdkType18;
  pages?: SdkType7;
  sheet?: SdkType7;
  range?: SdkType7;
  table?: SdkType18;
  chart?: SdkType18;
  at?: SdkType18;
  start?: SdkType18;
  end?: SdkType18;
  lines?: SdkType7;
};

type SdkType1120 = SdkType1121 & SdkType1122;

type SdkType1119 = SdkType1120[];

type SdkType1118 = undefined | SdkType1119;

type SdkType1123 = undefined | SdkType140;

type SdkType1124 = undefined | "allow_partial" | "require_ready";

type SdkType1125 = undefined | false | true | SdkType140;

type SdkType1113 = {
  scope?: SdkType1114;
  references?: SdkType1118;
  filters?: SdkType1123;
  indexPolicy?: SdkType1124;
  rewrite?: SdkType1125;
  options?: SdkType1123;
};

type SdkType1111 = SdkType1112 & SdkType1113;

type SdkType1131 = { hitId: string; unit: string; value: string };

type SdkType1130 = SdkType1131[];

type SdkType1132 = "calculation" | "fact" | "inference";

type SdkType1129 = {
  hitIds: SdkType115;
  inputs: SdkType1130;
  kind: SdkType1132;
  text: string;
};

type SdkType1128 = SdkType1129[];

type SdkType1127 = undefined | SdkType1128;

type SdkType1133 = null | "high" | "low" | "medium";

type SdkType1135 = {
  basis?: SdkType7;
  hitIds: SdkType115;
  period?: SdkType7;
  value: string;
};

type SdkType1134 = SdkType1135[];

type SdkType1137 = "complete" | "partial";

type SdkType1138 = { [key: string]: number };

type SdkType1136 = {
  completeness: SdkType1137;
  eligibleFiles: number;
  excludedByPlan?: SdkType18;
  excludedBySwitch?: SdkType18;
  excludedByUser: number;
  profiles: SdkType115;
  searchedFiles: number;
  unavailable: SdkType1138;
};

type SdkType1139 = {
  llmError?: SdkType7;
  llmMs: SdkType127;
  model: SdkType12;
  searchMs: number;
};

type SdkType1144 = { sentences: number; spanS: number };

type SdkType1143 = undefined | SdkType1144;

type SdkType1148 = "both" | "literal" | "semantic";

type SdkType1149 = "frame" | "screen" | "section" | "speech";

type SdkType1150 = SdkType1149[];

type SdkType1147 = {
  match: SdkType1148;
  score: number;
  segmentId: number;
  segmentKind: string;
  source: SdkType1149;
  sources: SdkType1150;
  tEnd: number;
  tStart: number;
  text: SdkType12;
};

type SdkType1146 = SdkType1147[];

type SdkType1145 = undefined | SdkType1146;

type SdkType1154 = "literal" | "semantic" | "term";

type SdkType1153 = {
  end: number;
  kind: SdkType1154;
  start: number;
  term: string;
};

type SdkType1152 = SdkType1153[];

type SdkType1151 = undefined | SdkType1152;

type SdkType1157 =
  | "figure"
  | "frame"
  | "page_image"
  | "prepared_image"
  | "slide_image"
  | "thumbnail";

type SdkType1156 = {
  height?: SdkType18;
  kind: SdkType1157;
  url: string;
  width?: SdkType18;
};

type SdkType1155 = null | SdkType1156;

type SdkType1159 = { kept: number; pages: number };

type SdkType1158 = undefined | null | SdkType1159;

type SdkType1160 = undefined | null | SdkType115;

type SdkType1142 = {
  allWords?: SdkType1143;
  items?: SdkType1145;
  marks?: SdkType1151;
  matchedText: SdkType12;
  preview: SdkType1155;
  previewCut?: SdkType1158;
  snippet: SdkType12;
  tableHeader?: SdkType1160;
  text?: SdkType7;
};

type SdkType1161 =
  | "audio"
  | "document"
  | "image"
  | "sheet"
  | "slides"
  | "text"
  | "video";

type SdkType1163 = null | "image" | "page";

type SdkType1164 = null | SdkType115;

type SdkType1167 = [number, number, number, number];

type SdkType1166 = SdkType1167[];

type SdkType1165 = null | SdkType1166;

type SdkType1169 = { kind: "shape"; name: string };

type SdkType1170 = { kind: "element"; ordinal: number; type: string };

type SdkType1171 = { col: number; kind: "cell"; row: number; table: number };

type SdkType1168 = null | SdkType1169 | SdkType1170 | SdkType1171;

type SdkType1172 = undefined | "character" | "doc1" | "doc2";

type SdkType1174 = {
  ordinal: number;
  tEnd: number;
  tStart: number;
  title: SdkType12;
};

type SdkType1173 = undefined | SdkType1174;

type SdkType1176 = { end: number; start: number };

type SdkType1175 = null | SdkType1176;

type SdkType1162 = {
  boxSpace: SdkType1163;
  headingPath: SdkType1164;
  highlightBoxes: SdkType1165;
  imagePage?: SdkType267;
  label: SdkType1168;
  level?: SdkType1172;
  locatorVersion: string;
  objectId: SdkType12;
  page: SdkType127;
  section?: SdkType1173;
  segmentId: number;
  segmentKind: string;
  span: SdkType1175;
  tEnd: SdkType127;
  tStart: SdkType127;
  textUnit: "unicode_codepoint";
};

type SdkType1180 = "fulltext" | "lexical" | "literal" | "regex" | "vector";

type SdkType1179 = SdkType1180[];

type SdkType1184 = { modality: string; z: number };

type SdkType1183 = { code: "semantic"; params: SdkType1184 };

type SdkType1186 = { modality: string; z: number };

type SdkType1185 = { code: "semantic_soft"; params: SdkType1186 };

type SdkType1188 = { matched: number; total: number };

type SdkType1187 = { code: "terms"; params: SdkType1188 };

type SdkType1190 = { [key: string]: never };

type SdkType1189 = { code: "low_confidence"; params: SdkType1190 };

type SdkType1191 = { code: "page_has_picture"; params: SdkType1190 };

type SdkType1193 = { modality: string };

type SdkType1192 = { code: "calibration_sparse"; params: SdkType1193 };

type SdkType1195 = { path: SdkType115 };

type SdkType1194 = { code: "heading"; params: SdkType1195 };

type SdkType1197 = { kind: string };

type SdkType1196 = { code: "category"; params: SdkType1197 };

type SdkType1199 = { kind: string; label: SdkType12 };

type SdkType1198 = { code: "element_type_hint"; params: SdkType1199 };

type SdkType1182 =
  | SdkType1183
  | SdkType1185
  | SdkType1187
  | SdkType1189
  | SdkType1191
  | SdkType1192
  | SdkType1194
  | SdkType1196
  | SdkType1198;

type SdkType1181 = SdkType1182[];

type SdkType1178 = {
  cosine?: SdkType267;
  coverage: SdkType127;
  hubShift?: SdkType18;
  matchedBy: SdkType1179;
  rank: number;
  rareCoverage?: SdkType18;
  reasons: SdkType1181;
  score: number;
  scoreType: string;
  weak: boolean;
  why: SdkType115;
  z: SdkType127;
};

type SdkType1177 = null | SdkType1178;

type SdkType1202 = { fileId: string; revisionId: string; title: string };

type SdkType1201 = SdkType1202[];

type SdkType1200 = undefined | SdkType1201;

type SdkType1204 = {
  evidence: SdkType1142;
  location: SdkType1162;
  ranking: SdkType1177;
};

type SdkType1203 = undefined | SdkType1204;

type SdkType1141 = {
  duplicateKey: string;
  evidence: SdkType1142;
  fileId: string;
  hitId: string;
  kind: SdkType1161;
  location: SdkType1162;
  ranking: SdkType1177;
  ref?: SdkType7;
  revisionId: string;
  sameContent?: SdkType1200;
  semanticEvidence?: SdkType1203;
  title: string;
};

type SdkType1140 = SdkType1141[];

type SdkType1208 =
  | "index_not_ready"
  | "location_not_indexed"
  | "search_disabled"
  | "vector_unavailable";

type SdkType1207 = {
  fileId: string;
  reason: SdkType1208;
  referenceIndex?: SdkType18;
  revisionId: string;
};

type SdkType1206 = SdkType1207[];

type SdkType1205 = undefined | SdkType1206;

type SdkType1209 =
  | undefined
  | "EVIDENCE_EMPTY"
  | "INSUFFICIENT_EVIDENCE"
  | "LLM_ERROR"
  | "NO_CITATION"
  | "NO_STRONG_HIT"
  | "VISUAL_VERIFICATION_REQUIRED";

type SdkType1214 = { code: "NO_MATCH_TERM"; terms: SdkType115 };

type SdkType1215 = { code: "FILTERS_EXCLUDE_ALL" };

type SdkType1216 = { code: "SCOPE_EMPTY" };

type SdkType1217 = { code: "INDEX_PARTIAL"; pendingFiles: number };

type SdkType1218 = { code: "VECTOR_NOT_USED" };

type SdkType1219 = { code: "SEMANTIC_ONLY" };

type SdkType1213 =
  | SdkType1214
  | SdkType1215
  | SdkType1216
  | SdkType1217
  | SdkType1218
  | SdkType1219;

type SdkType1212 = SdkType1213[];

type SdkType1222 =
  | "drop_filter"
  | "drop_term"
  | "replace_term"
  | "switch_mode"
  | "widen_scope";

type SdkType1223 = "search.answer" | "search.find" | "search.query";

type SdkType1224 = { [key: string]: unknown };

type SdkType1221 = {
  action: SdkType1222;
  estimatedHits?: SdkType18;
  label: string;
  method: SdkType1223;
  requestPatch: SdkType1224;
};

type SdkType1220 = SdkType1221[];

type SdkType1211 = { reasons: SdkType1212; suggestions: SdkType1220 };

type SdkType1210 = undefined | SdkType1211;

type SdkType1230 = { end: number; start: number };

type SdkType1229 = {
  field: "created_by";
  label: string;
  sourceSpan: SdkType1230;
  value: string;
};

type SdkType1231 = {
  field: "kinds";
  label: string;
  sourceSpan: SdkType1230;
  value: SdkType1161;
};

type SdkType1232 = {
  field: "negations";
  label: string;
  sourceSpan: SdkType1230;
  value: string;
};

type SdkType1234 = { createdAfter: string; createdBefore?: SdkType7 };

type SdkType1233 = {
  field: "time_range";
  label: string;
  sourceSpan: SdkType1230;
  value: SdkType1234;
};

type SdkType1228 = SdkType1229 | SdkType1231 | SdkType1232 | SdkType1233;

type SdkType1227 = SdkType1228[];

type SdkType1236 = undefined | SdkType115;

type SdkType1238 = SdkType1161[];

type SdkType1237 = undefined | SdkType1238;

type SdkType1235 = {
  color?: SdkType682;
  createdAfter?: SdkType7;
  createdBefore?: SdkType7;
  createdBy?: SdkType1236;
  excludeTerms?: SdkType1236;
  format?: SdkType7;
  kinds?: SdkType1237;
  shared?: SdkType8;
  starred?: SdkType8;
  tags?: SdkType1236;
};

type SdkType1226 = {
  chips: SdkType1227;
  confidence: number;
  filters: SdkType1235;
  negations: SdkType115;
  rewrittenQuery: string;
};

type SdkType1225 = undefined | SdkType1226;

type SdkType1241 = { hitId: string; referenceIndex: number };

type SdkType1240 = SdkType1241[];

type SdkType1239 = undefined | SdkType1240;

type SdkType1242 = "answered" | "no_answer";

type SdkType1244 =
  | "CALIBRATION_SPARSE"
  | "INDEX_PARTIAL"
  | "PROFILE_DISABLED"
  | "QUERY_BUDGET_EXCEEDED";

type SdkType1243 = SdkType1244[];

type SdkType1126 = {
  answer: SdkType12;
  chargedUnits: string;
  citations: SdkType115;
  claims?: SdkType1127;
  confidence: SdkType1133;
  conflicts: SdkType1134;
  coverage: SdkType1136;
  diagnostics: SdkType1139;
  hits: SdkType1140;
  indexPolicy?: SdkType1124;
  missing?: SdkType1205;
  reason?: SdkType1209;
  remediation?: SdkType1210;
  requestId: string;
  rewrite?: SdkType1225;
  selectionHits?: SdkType1239;
  status: SdkType1242;
  warnings: SdkType1243;
};

type SdkType1246 = { spaceId: string };

type SdkType1247 = {
  scope?: SdkType1114;
  references?: SdkType1118;
  filters?: SdkType1123;
  indexPolicy?: SdkType1124;
};

type SdkType1245 = SdkType1246 & SdkType1247;

type SdkType1249 = "allow_partial" | "require_ready";

type SdkType1248 = {
  answerEnabled: boolean;
  coverage: SdkType1136;
  estimatedUnits: "100";
  indexPolicy: SdkType1249;
  missing: SdkType1206;
  ready: boolean;
};

type SdkType1251 = { spaceId: string };

type SdkType1252 = {};

type SdkType1250 = SdkType1251 & SdkType1252;

type SdkType1254 = { min: 1; max: number };

type SdkType1257 =
  | "color"
  | "createdAfter"
  | "createdBefore"
  | "format"
  | "shared"
  | "starred"
  | "tags";

type SdkType1256 = SdkType1257[];

type SdkType1260 =
  | "audio"
  | "document"
  | "image"
  | "sheet"
  | "slides"
  | "text"
  | "video";

type SdkType1259 = SdkType1260[];

type SdkType1258 = { values: SdkType1259 };

type SdkType1261 = { maxItems: 8; maxLength: 64 };

type SdkType1255 = {
  collection: SdkType1256;
  kinds: SdkType1258;
  excludeTerms: SdkType1261;
};

type SdkType1266 = "literal" | "regex";

type SdkType1265 = SdkType1266[];

type SdkType1264 = { values: SdkType1265; default: SdkType1266 };

type SdkType1267 = { default: boolean };

type SdkType1270 = "nfkc" | "none";

type SdkType1269 = SdkType1270[];

type SdkType1268 = { values: SdkType1269; default: SdkType1270 };

type SdkType1273 = "off" | "section";

type SdkType1272 = SdkType1273[];

type SdkType1271 = { values: SdkType1272; default: SdkType1273 };

type SdkType1274 = { min: number; max: number; default: number };

type SdkType1275 = { min: number; max: number; default: number };

type SdkType1263 = {
  mode: SdkType1264;
  caseSensitive: SdkType1267;
  normalization: SdkType1268;
  allWords: SdkType1271;
  allWordsSpanS: SdkType1274;
  limit: SdkType1275;
  available: false;
  reason: "searchDisabled";
};

type SdkType1277 = { values: SdkType1265; default: SdkType1266 };

type SdkType1278 = { default: boolean };

type SdkType1279 = { values: SdkType1269; default: SdkType1270 };

type SdkType1280 = { values: SdkType1272; default: SdkType1273 };

type SdkType1281 = { min: number; max: number; default: number };

type SdkType1282 = { min: number; max: number; default: number };

type SdkType1276 = {
  mode: SdkType1277;
  caseSensitive: SdkType1278;
  normalization: SdkType1279;
  allWords: SdkType1280;
  allWordsSpanS: SdkType1281;
  limit: SdkType1282;
  available: true;
  reason?: undefined;
};

type SdkType1262 = SdkType1263 | SdkType1276;

type SdkType1286 = SdkType1249[];

type SdkType1285 = { values: SdkType1286; default: SdkType1249 };

type SdkType1288 = { min: number; max: number; default: number };

type SdkType1289 = { default: boolean };

type SdkType1290 = { default: boolean };

type SdkType1291 = { default: boolean };

type SdkType1294 = 0.5 | 1 | 2 | 10 | 100;

type SdkType1293 = { min: SdkType119; max: SdkType1294; default: number };

type SdkType1295 = { min: SdkType119; max: SdkType1294; default: number };

type SdkType1296 = { min: SdkType119; max: SdkType1294; default: number };

type SdkType1297 = { min: SdkType119; max: SdkType1294; default: number };

type SdkType1298 = { min: SdkType119; max: SdkType1294; default: number };

type SdkType1299 = { min: SdkType119; max: SdkType1294; default: number };

type SdkType1300 = { min: SdkType119; max: SdkType1294; default: number };

type SdkType1301 = { min: SdkType119; max: SdkType1294; default: number };

type SdkType1292 = {
  meaning: SdkType1293;
  words: SdkType1295;
  lookupMeaning: SdkType1296;
  lookupWords: SdkType1297;
  coverageExponent: SdkType1298;
  coverageGate: SdkType1299;
  softGate: SdkType1300;
  groupTie: SdkType1301;
};

type SdkType1303 = { default: boolean };

type SdkType1304 = { min: number; max: number; default: number };

type SdkType1305 = { min: number; max: number; default: number };

type SdkType1302 = {
  enabled: SdkType1303;
  pages: SdkType1304;
  margin: SdkType1305;
  timeoutMs: number;
  maxNewSentences: number;
};

type SdkType1308 = "off" | "on" | "only";

type SdkType1307 = SdkType1308[];

type SdkType1306 = { values: SdkType1307; default: SdkType1308 };

type SdkType1309 = { min: number; max: number; default: number };

type SdkType1312 = "byClass" | "single";

type SdkType1311 = SdkType1312[];

type SdkType1310 = { values: SdkType1311; default: SdkType1312 };

type SdkType1315 =
  | "fingerprint_mismatch"
  | "incomplete"
  | "no_profile"
  | "no_references"
  | "ready"
  | "unknown";

type SdkType1314 = { version: string; state: SdkType1315 };

type SdkType1317 = "nearest" | "off";

type SdkType1316 = SdkType1317[];

type SdkType1313 = {
  references: SdkType1314;
  values: SdkType1316;
  default: SdkType1317;
};

type SdkType1320 = "off" | "profile";

type SdkType1319 = SdkType1320[];

type SdkType1318 = {
  profileValue: number;
  values: SdkType1319;
  default: SdkType1320;
};

type SdkType1321 = { default: boolean };

type SdkType1322 = { min: number; max: number; default: number };

type SdkType1287 = {
  perFile: SdkType1288;
  prefixLast: SdkType1289;
  lexicalRescore: SdkType1290;
  elementTypeHint: SdkType1291;
  rescore: SdkType1292;
  sentenceOrder: SdkType1302;
  sectionVectors: SdkType1306;
  momentWindowS: SdkType1309;
  candidatePaths: SdkType1310;
  hubCorrection: SdkType1313;
  sigmaFloor: SdkType1318;
  literalRecall: SdkType1321;
  literalStrong: SdkType1322;
};

type SdkType1323 = { min: number; max: number; default: number };

type SdkType1324 = { default: boolean };

type SdkType1325 = "noEmbedder" | "searchDisabled";

type SdkType1284 = {
  indexPolicy: SdkType1285;
  options: SdkType1287;
  limit: SdkType1323;
  rewrite: SdkType1324;
  available: false;
  reason: SdkType1325;
};

type SdkType1327 = { values: SdkType1286; default: SdkType1249 };

type SdkType1329 = { min: number; max: number; default: number };

type SdkType1330 = { default: boolean };

type SdkType1331 = { default: boolean };

type SdkType1332 = { default: boolean };

type SdkType1334 = { min: SdkType119; max: SdkType1294; default: number };

type SdkType1335 = { min: SdkType119; max: SdkType1294; default: number };

type SdkType1336 = { min: SdkType119; max: SdkType1294; default: number };

type SdkType1337 = { min: SdkType119; max: SdkType1294; default: number };

type SdkType1338 = { min: SdkType119; max: SdkType1294; default: number };

type SdkType1339 = { min: SdkType119; max: SdkType1294; default: number };

type SdkType1340 = { min: SdkType119; max: SdkType1294; default: number };

type SdkType1341 = { min: SdkType119; max: SdkType1294; default: number };

type SdkType1333 = {
  meaning: SdkType1334;
  words: SdkType1335;
  lookupMeaning: SdkType1336;
  lookupWords: SdkType1337;
  coverageExponent: SdkType1338;
  coverageGate: SdkType1339;
  softGate: SdkType1340;
  groupTie: SdkType1341;
};

type SdkType1343 = { default: boolean };

type SdkType1344 = { min: number; max: number; default: number };

type SdkType1345 = { min: number; max: number; default: number };

type SdkType1342 = {
  enabled: SdkType1343;
  pages: SdkType1344;
  margin: SdkType1345;
  timeoutMs: number;
  maxNewSentences: number;
};

type SdkType1346 = { values: SdkType1307; default: SdkType1308 };

type SdkType1347 = { min: number; max: number; default: number };

type SdkType1348 = { values: SdkType1311; default: SdkType1312 };

type SdkType1350 = { version: string; state: SdkType1315 };

type SdkType1349 = {
  references: SdkType1350;
  values: SdkType1316;
  default: SdkType1317;
};

type SdkType1351 = {
  profileValue: number;
  values: SdkType1319;
  default: SdkType1320;
};

type SdkType1352 = { default: boolean };

type SdkType1353 = { min: number; max: number; default: number };

type SdkType1328 = {
  perFile: SdkType1329;
  prefixLast: SdkType1330;
  lexicalRescore: SdkType1331;
  elementTypeHint: SdkType1332;
  rescore: SdkType1333;
  sentenceOrder: SdkType1342;
  sectionVectors: SdkType1346;
  momentWindowS: SdkType1347;
  candidatePaths: SdkType1348;
  hubCorrection: SdkType1349;
  sigmaFloor: SdkType1351;
  literalRecall: SdkType1352;
  literalStrong: SdkType1353;
};

type SdkType1354 = { min: number; max: number; default: number };

type SdkType1355 = { default: boolean };

type SdkType1326 = {
  indexPolicy: SdkType1327;
  options: SdkType1328;
  limit: SdkType1354;
  rewrite: SdkType1355;
  available: true;
  reason?: undefined;
};

type SdkType1283 = SdkType1284 | SdkType1326;

type SdkType1358 = { values: SdkType1286; default: SdkType1249 };

type SdkType1360 = { min: number; max: number; default: number };

type SdkType1359 = { maxHits: SdkType1360 };

type SdkType1361 = { default: boolean };

type SdkType1362 = "noEmbedder" | "noModel" | "readOnlyKey" | "searchDisabled";

type SdkType1357 = {
  costUnits: "100";
  maxAttempts: number;
  indexPolicy: SdkType1358;
  options: SdkType1359;
  rewrite: SdkType1361;
  available: false;
  reason: SdkType1362;
};

type SdkType1364 = { values: SdkType1286; default: SdkType1249 };

type SdkType1366 = { min: number; max: number; default: number };

type SdkType1365 = { maxHits: SdkType1366 };

type SdkType1367 = { default: boolean };

type SdkType1363 = {
  costUnits: "100";
  maxAttempts: number;
  indexPolicy: SdkType1364;
  options: SdkType1365;
  rewrite: SdkType1367;
  available: true;
  reason?: undefined;
};

type SdkType1356 = SdkType1357 | SdkType1363;

type SdkType1370 = { min: number; max: number; default: number };

type SdkType1369 = { hits: SdkType1370; available: false; reason: SdkType1325 };

type SdkType1372 = { min: number; max: number; default: number };

type SdkType1371 = { hits: SdkType1372; available: true; reason?: undefined };

type SdkType1368 = SdkType1369 | SdkType1371;

type SdkType1374 = { min: number; max: number; default: number };

type SdkType1375 = { min: 0 };

type SdkType1373 = { window: SdkType1374; around: SdkType1375 };

type SdkType1379 = "extract" | "index";

type SdkType1378 = { kind: SdkType1379; planAllowed: boolean };

type SdkType1377 = undefined | SdkType1378;

type SdkType1376 = {
  asr?: SdkType1377;
  fullText?: SdkType1377;
  ocr?: SdkType1377;
  semanticAudio?: SdkType1377;
  semanticImage?: SdkType1377;
  semanticText?: SdkType1377;
  semanticVideo?: SdkType1377;
  text?: SdkType1377;
};

type SdkType1380 = { maxDurationS: number };

type SdkType1253 = {
  discoveryVersion?: 1;
  enabled: boolean;
  queryLength: SdkType1254;
  filters: SdkType1255;
  find: SdkType1262;
  query: SdkType1283;
  answer: SdkType1356;
  evidence: SdkType1368;
  segment: SdkType1373;
  switches: SdkType1376;
  media: SdkType1380;
  canManageSettings: boolean;
  canViewLargest: boolean;
  canViewDeployment: boolean;
};

type SdkType1382 = { spaceId: string };

type SdkType1383 = { folderId?: SdkType7; fileId?: SdkType7 };

type SdkType1381 = SdkType1382 & SdkType1383;

type SdkType1385 = {};

type SdkType1386 = {};

type SdkType1384 = SdkType1385 & SdkType1386;

type SdkType1390 = null | string | number;

type SdkType1391 = "default" | "env" | "unset";

type SdkType1389 = {
  name: string;
  value: SdkType1390;
  source: SdkType1391;
  redundant: boolean;
};

type SdkType1388 = SdkType1389[];

type SdkType1387 = { settings: SdkType1388; unknown: SdkType115 };

type SdkType1396 = { segmentId: string; fileId: string };

type SdkType1397 = {};

type SdkType1395 = SdkType1396 & SdkType1397;

type SdkType1394 = SdkType1395[];

type SdkType1393 = { spaceId: string; query: string; hits: SdkType1394 };

type SdkType1398 = { sessionId?: SdkType7 };

type SdkType1392 = SdkType1393 & SdkType1398;

type SdkType1400 = { pending: number; sentences: number; tookMs: number };

type SdkType1403 = null | SdkType1162;

type SdkType1405 = { end: number; score: number; start: number };

type SdkType1404 = null | SdkType1405;

type SdkType1406 = "none" | "pending" | "ready";

type SdkType1408 = {
  from: number;
  marks: SdkType1152;
  text: string;
  to: number;
};

type SdkType1407 = null | SdkType1408;

type SdkType1402 = {
  fileId: string;
  location: SdkType1403;
  segmentId: number;
  sentence: SdkType1404;
  status: SdkType1406;
  window: SdkType1407;
};

type SdkType1401 = SdkType1402[];

type SdkType1399 = { diagnostics: SdkType1400; results: SdkType1401 };

type SdkType1410 = { spaceId: string; query: string };

type SdkType1412 = undefined | "literal" | "regex";

type SdkType1413 = undefined | "nfkc" | "none";

type SdkType1414 = undefined | "off" | "section";

type SdkType1411 = {
  scope?: SdkType1114;
  mode?: SdkType1412;
  caseSensitive?: SdkType8;
  normalization?: SdkType1413;
  allWords?: SdkType1414;
  allWordsSpanS?: SdkType18;
  filters?: SdkType1123;
  limit?: SdkType18;
  cursor?: SdkType9;
};

type SdkType1409 = SdkType1410 & SdkType1411;

type SdkType1416 = {
  type: SdkType3;
  fileId?: SdkType7;
  folderId?: SdkType7;
  spaceId: string;
};

type SdkType1422 = { pooled: boolean; rows: number };

type SdkType1421 = { [key: string]: SdkType1422 };

type SdkType1420 = undefined | SdkType1421;

type SdkType1423 = undefined | "not_measured";

type SdkType1419 = {
  byModality?: SdkType1420;
  rows: number;
  sigmaFloor?: SdkType18;
  sigmaFloorReason?: SdkType1423;
  sparse: boolean;
};

type SdkType1418 = undefined | SdkType1419;

type SdkType1428 = "file" | "image" | "media";

type SdkType1427 = {
  exact: boolean;
  path: SdkType1428;
  rows: number;
  short?: SdkType709;
  taken: number;
};

type SdkType1426 = SdkType1427[];

type SdkType1425 = { exactRows: number; mode: "byClass"; paths: SdkType1426 };

type SdkType1424 = undefined | SdkType1425;

type SdkType1430 = {
  base: number;
  computed: number;
  missingVectors?: SdkType18;
  mode: "nearest";
  version: string;
};

type SdkType1432 =
  | "base_not_measured"
  | "fingerprint_mismatch"
  | "incomplete"
  | "no_references"
  | "read_failed";

type SdkType1431 = {
  mode: "off";
  reason: SdkType1432;
  requested: "nearest";
  version: string;
};

type SdkType1429 = undefined | SdkType1430 | SdkType1431;

type SdkType1436 = { df: number; term: string };

type SdkType1435 = SdkType1436[];

type SdkType1434 = {
  added: number;
  k: number;
  noVector: number;
  scanMs: number;
  taken: number;
  terms: SdkType1435;
  total: number;
  vectorsMs: number;
};

type SdkType1433 = undefined | SdkType1434;

type SdkType1438 = {
  coverageExponent: number;
  coverageGate: number;
  groupTie: number;
  lookupMeaning: number;
  lookupWords: number;
  meaning: number;
  softGate: number;
  words: number;
};

type SdkType1437 = undefined | SdkType1438;

type SdkType1440 = {
  groups: number;
  margin: number;
  ms: number;
  pages: number;
  reordered: number;
  scored: number;
  sentences: number;
  timedOut: boolean;
};

type SdkType1439 = undefined | SdkType1440;

type SdkType1417 = {
  calibMs?: SdkType18;
  calibration?: SdkType1418;
  candidatePaths?: SdkType1424;
  candidates?: SdkType18;
  embedMs?: SdkType18;
  encodeMs?: SdkType18;
  fuseMs?: SdkType18;
  hub?: SdkType1429;
  lexicalMs?: SdkType18;
  literal?: SdkType1433;
  locateMs?: SdkType18;
  pendingMs?: SdkType18;
  prefilterMs?: SdkType18;
  remediationMs?: SdkType18;
  rescore?: SdkType1437;
  scanBytes?: SdkType18;
  scanMs?: SdkType18;
  scopeMs?: SdkType18;
  sentenceOrder?: SdkType1439;
  tookMs: number;
  vectorMs?: SdkType18;
  warnings: SdkType1243;
};

type SdkType1441 = "find" | "search";

type SdkType1443 = { lexical: SdkType1136; semantic: SdkType1136 };

type SdkType1442 = undefined | SdkType1443;

type SdkType1415 = {
  scope: SdkType1416;
  coverage: SdkType1136;
  diagnostics: SdkType1417;
  executedModes: SdkType115;
  hits: SdkType1140;
  intent: SdkType1441;
  nextCursor: SdkType12;
  remediation?: SdkType1210;
  requestId: string;
  requestedMode: string;
  rewrite?: SdkType1225;
  sourceCoverage?: SdkType1442;
  status: SdkType1137;
  strongCount: SdkType127;
};

type SdkType1445 = { spaceId: string };

type SdkType1447 = undefined | "figure" | "parse" | "total" | "vector";

type SdkType1446 = { order?: SdkType1447; limit?: SdkType18 };

type SdkType1444 = SdkType1445 & SdkType1446;

type SdkType1450 = {
  fileId: string;
  name: SdkType12;
  parseBytes: number;
  vectorBytes: number;
  figureBytes: number;
  frameBytes: number;
  bytes: number;
  sharedWith: number;
};

type SdkType1449 = SdkType1450[];

type SdkType1448 = { rows: SdkType1449 };

type SdkType1452 = { spaceId: string; query: string };

type SdkType1454 = undefined | "hybrid" | "lexical" | "semantic";

type SdkType1453 = {
  scope?: SdkType1114;
  mode?: SdkType1454;
  filters?: SdkType1123;
  indexPolicy?: SdkType1124;
  options?: SdkType1123;
  limit?: SdkType18;
  cursor?: SdkType9;
  sessionId?: SdkType7;
  rewrite?: SdkType1125;
};

type SdkType1451 = SdkType1452 & SdkType1453;

type SdkType1456 = { spaceId: string; fileId: string };

type SdkType1457 = {};

type SdkType1455 = SdkType1456 & SdkType1457;

type SdkType1461 = "both" | "fallback" | "start" | "text" | "visual";

type SdkType1460 = {
  ordinal: number;
  preview: SdkType1155;
  reason: SdkType1461;
  tEnd: number;
  tStart: number;
  title: SdkType12;
};

type SdkType1459 = SdkType1460[];

type SdkType1458 = {
  extractionId: number;
  fileId: string;
  sections: SdkType1459;
  version: SdkType12;
};

type SdkType1463 = { spaceId: string; segmentId: string; fileId: string };

type SdkType1464 = {
  query?: SdkType7;
  window?: SdkType18;
  around?: SdkType18;
  literal?: SdkType8;
  caseSensitive?: SdkType8;
  normalization?: SdkType1413;
  elementTypeHint?: SdkType8;
};

type SdkType1462 = SdkType1463 & SdkType1464;

type SdkType1465 = {
  extractionId: number;
  fileId: string;
  from: number;
  location: SdkType1162;
  marks: SdkType1152;
  page: SdkType127;
  preview: SdkType1155;
  segmentId: number;
  segmentKind: string;
  text: string;
  textEnd: SdkType127;
  textStart: SdkType127;
  to: number;
  totalCp: number;
};

type SdkType1467 = { spaceId: string; fileId: string };

type SdkType1468 = {
  aroundS?: SdkType18;
  beforeS?: SdkType18;
  afterS?: SdkType18;
  cursor?: SdkType7;
};

type SdkType1466 = SdkType1467 & SdkType1468;

type SdkType1471 = {
  section: SdkType127;
  segmentId: number;
  tEnd: number;
  tStart: number;
  text: string;
};

type SdkType1470 = SdkType1471[];

type SdkType1469 = {
  after: SdkType12;
  before: SdkType12;
  extractionId: number;
  fileId: string;
  sentences: SdkType1470;
};

type SdkType1473 = { spaceId: string };

type SdkType1474 = {};

type SdkType1472 = SdkType1473 & SdkType1474;

type SdkType1476 = {
  text: number;
  image: number;
  audio: number;
  video: number;
};

type SdkType1477 = {
  blocked: number;
  building: number;
  disabled: number;
  failed: number;
  pending: number;
  ready: number;
  unavailable: number;
};

type SdkType1475 = {
  bytes: number;
  parseBytes: number;
  vectorBytes: SdkType1476;
  figureBytes: number;
  frameBytes: number;
  files: SdkType1477;
};

type SdkType1479 = { spaceId: string; fileId: string };

type SdkType1480 = {};

type SdkType1478 = SdkType1479 & SdkType1480;

type SdkType1482 =
  | "blocked"
  | "building"
  | "disabled"
  | "failed"
  | "pending"
  | "ready"
  | "unavailable";

type SdkType1483 = { image?: SdkType18; text?: SdkType18 };

type SdkType1486 =
  | "building"
  | "failed"
  | "notApplicable"
  | "off"
  | "pending"
  | "ready"
  | "unavailable";

type SdkType1487 = null | "lines" | "seconds" | "segments" | "vectors";

type SdkType1485 = {
  on: boolean;
  state: SdkType1486;
  count: SdkType127;
  unit: SdkType1487;
};

type SdkType1484 = {
  asr: SdkType1485;
  fullText: SdkType1485;
  ocr: SdkType1485;
  semanticAudio: SdkType1485;
  semanticImage: SdkType1485;
  semanticText: SdkType1485;
  semanticVideo: SdkType1485;
  text: SdkType1485;
};

type SdkType1490 = "failed" | "pending" | "ready" | "running" | "unavailable";

type SdkType1489 = {
  id: string;
  method: string;
  slaveMethods: SdkType115;
  status: SdkType1490;
  reason: SdkType12;
  segments: number;
  figures: number;
  pages: SdkType127;
  textCodePoints: SdkType127;
  producer: SdkType12;
  createdAt: string;
  extractedAt: SdkType12;
};

type SdkType1488 = null | SdkType1489;

type SdkType1492 =
  | null
  | "failed"
  | "fingerprintMismatch"
  | "inputError"
  | "noNodeServes"
  | "nodeBusy"
  | "nodeMemory"
  | "nodeMisconfigured"
  | "nodeUnreachable"
  | "storageAway"
  | "timeout"
  | "unsupported";

type SdkType1491 = {
  pending: number;
  failed: number;
  attempts: number;
  lastError: SdkType1492;
  nextRetryAt: SdkType12;
};

type SdkType1494 = { method: string; reason: "noNodeServes" };

type SdkType1493 = SdkType1494[];

type SdkType1497 = { profile: string; fingerprint: string };

type SdkType1496 = undefined | SdkType1497;

type SdkType1495 = { image?: SdkType1496; text?: SdkType1496 };

type SdkType1501 = { reason: string; segments: number };

type SdkType1500 = SdkType1501[];

type SdkType1499 = undefined | SdkType1500;

type SdkType1498 = { image?: SdkType1499; text?: SdkType1499 };

type SdkType1505 = { engine: string; version: SdkType12; images: number };

type SdkType1504 = SdkType1505[];

type SdkType1507 = { reason: string; images: number };

type SdkType1506 = SdkType1507[];

type SdkType1503 = {
  engines: SdkType1504;
  refused: SdkType1506;
  truncated: number;
};

type SdkType1502 = null | SdkType1503;

type SdkType1512 = "building" | "failed" | "pending" | "ready" | "unavailable";

type SdkType1511 = {
  state: SdkType1512;
  transcribedS: number;
  windows: number;
  reason: SdkType12;
  shrinks: number;
};

type SdkType1510 = null | SdkType1511;

type SdkType1513 = { audioS: number; pictureS: number };

type SdkType1509 = {
  durationS: SdkType127;
  speech: SdkType1510;
  damaged: SdkType1513;
};

type SdkType1508 = null | SdkType1509;

type SdkType1481 = {
  fileId: string;
  name: SdkType12;
  kind: SdkType12;
  currentRevisionId: SdkType12;
  indexedRevisionId: SdkType12;
  behind: boolean;
  state: SdkType1482;
  reason: SdkType12;
  segments: number;
  vectors: SdkType1483;
  bits: SdkType1484;
  extraction: SdkType1488;
  jobs: SdkType1491;
  waiting: SdkType1493;
  fingerprints: SdkType1495;
  vectorsRefused: SdkType1498;
  ocr: SdkType1502;
  media: SdkType1508;
  updatedAt: SdkType12;
};

type SdkType1515 = { spaceId: string };

type SdkType1516 = {
  folderId?: SdkType7;
  state?: SdkType7;
  limit?: SdkType18;
  cursor?: SdkType7;
};

type SdkType1514 = SdkType1515 & SdkType1516;

type SdkType1518 = SdkType1481[];

type SdkType1517 = { rows: SdkType1518; total: number; nextCursor: SdkType12 };

type SdkType1520 = { spaceId: string; fileId: string };

type SdkType1521 = {};

type SdkType1519 = SdkType1520 & SdkType1521;

type SdkType1522 = { fileId: string; queued: boolean };

type SdkType1524 = { spaceId: string };

type SdkType1525 = { fileId?: SdkType7 };

type SdkType1523 = SdkType1524 & SdkType1525;

type SdkType1528 =
  | "asr"
  | "fullText"
  | "ocr"
  | "semanticAudio"
  | "semanticImage"
  | "semanticText"
  | "semanticVideo"
  | "text";

type SdkType1527 = SdkType1528[];

type SdkType1529 = {
  text?: SdkType8;
  ocr?: SdkType8;
  asr?: SdkType8;
  fullText?: SdkType8;
  semanticText?: SdkType8;
  semanticImage?: SdkType8;
  semanticAudio?: SdkType8;
  semanticVideo?: SdkType8;
};

type SdkType1530 = null | SdkType1529;

type SdkType1533 = "default" | "file" | "space";

type SdkType1534 =
  | undefined
  | "needsText"
  | "off"
  | "planNotAllowed"
  | "unavailable";

type SdkType1532 = {
  available: boolean;
  on: boolean;
  source: SdkType1533;
  reason?: SdkType1534;
};

type SdkType1531 = { [key: string]: SdkType1532 };

type SdkType1526 = {
  spaceId: string;
  fileId: SdkType12;
  allowed: SdkType1527;
  space: SdkType1529;
  file: SdkType1530;
  bits: SdkType1531;
  effective: SdkType1529;
};

type SdkType1536 = { spaceId: string; switches: SdkType140 };

type SdkType1537 = { fileId?: SdkType7 };

type SdkType1535 = SdkType1536 & SdkType1537;

type SdkType1538 = {
  spaceId: string;
  fileId: SdkType12;
  allowed: SdkType1527;
  space: SdkType1529;
  file: SdkType1530;
  bits: SdkType1531;
  effective: SdkType1529;
  affectedFiles: number;
};

type SdkType1540 = { spaceId: string; host: string };

type SdkType1541 = { expectedId?: SdkType7; idempotencyKey?: SdkType7 };

type SdkType1539 = SdkType1540 & SdkType1541;

type SdkType1545 = "custom" | "subdomain";

type SdkType1546 = "active" | "grace" | "pending" | "protected";

type SdkType1548 = { name: string; type: string; value: string };

type SdkType1547 = SdkType1548[];

type SdkType1544 = {
  id: string;
  host: string;
  kind: SdkType1545;
  state: SdkType1546;
  expiresAt: SdkType12;
  problem: SdkType12;
  records: SdkType1547;
};

type SdkType1543 = SdkType1544[];

type SdkType1542 = {
  root: string;
  origin: string;
  allowSubdomain: boolean;
  allowCustom: boolean;
  configured: boolean;
  customEnabled: boolean;
  gatewayConfigured: boolean;
  bindings: SdkType1543;
};

type SdkType1550 = { spaceId: string };

type SdkType1551 = {};

type SdkType1549 = SdkType1550 & SdkType1551;

type SdkType1553 = { spaceId: string; id: string };

type SdkType1554 = { idempotencyKey?: SdkType7 };

type SdkType1552 = SdkType1553 & SdkType1554;

type SdkType1557 = "share" | "temporary";

type SdkType1556 = { kind: SdkType1557; identifier: string };

type SdkType1558 = {};

type SdkType1555 = SdkType1556 & SdkType1558;

type SdkType1559 = { bindingId: string };

type SdkType1561 = { spaceId: string; prefix: string };

type SdkType1562 = { expectedId?: SdkType7; idempotencyKey?: SdkType7 };

type SdkType1560 = SdkType1561 & SdkType1562;

type SdkType1564 = { spaceId: string; id: string };

type SdkType1565 = {};

type SdkType1563 = SdkType1564 & SdkType1565;

type SdkType1567 = { spaceId: string; id: string };

type SdkType1569 =
  | undefined
  | "content_access"
  | "document_open"
  | "download"
  | "page_open"
  | "unlock";

type SdkType1568 = {
  from?: SdkType7;
  to?: SdkType7;
  viewerId?: SdkType7;
  type?: SdkType1569;
  cursor?: SdkType7;
  limit?: SdkType18;
};

type SdkType1566 = SdkType1567 & SdkType1568;

type SdkType1572 = {
  id: string;
  viewerId: string;
  sessionId: SdkType12;
  type: string;
  source: string;
  ip?: SdkType9;
  ua?: SdkType9;
  data: SdkType106;
  occurredAt: string;
};

type SdkType1571 = SdkType1572[];

type SdkType1570 = { rows: SdkType1571; nextCursor: SdkType12 };

type SdkType1574 = { spaceId: string; title: string };

type SdkType1578 = {};

type SdkType1580 = undefined | "global" | "legacy" | "payment" | "quick";

type SdkType1581 = undefined | "draft" | "live" | "offline" | "paused";

type SdkType1579 = {
  kind?: SdkType1580;
  lifecycle?: SdkType1581;
  cover?: SdkType7;
  theme?: SdkType7;
  watermark?: SdkType269;
  watermarkText?: SdkType7;
  deliveryLevel?: SdkType18;
  visitorLimit?: SdkType267;
  private?: SdkType8;
};

type SdkType1577 = SdkType1578 & SdkType1579;

type SdkType1576 = undefined | SdkType1577;

type SdkType1584 = { fileId: string; hours: number };

type SdkType1585 = {};

type SdkType1583 = SdkType1584 & SdkType1585;

type SdkType1582 = undefined | SdkType1583;

type SdkType1575 = {
  avatarFileId?: SdkType141;
  presentation?: SdkType1576;
  review?: SdkType1582;
  idempotencyKey?: SdkType7;
  description?: SdkType7;
};

type SdkType1573 = SdkType1574 & SdkType1575;

type SdkType1588 = {
  kind?: SdkType1580;
  lifecycle?: SdkType1581;
  cover?: SdkType7;
  theme?: SdkType7;
  watermark?: SdkType269;
  watermarkText?: SdkType7;
  deliveryLevel?: SdkType18;
  visitorLimit?: SdkType267;
  private?: SdkType8;
};

type SdkType1587 = undefined | SdkType1588;

type SdkType1589 = "collection" | "itemized";

type SdkType1590 = "active" | "deleted" | "disabled";

type SdkType1591 = {
  publicLevel: number;
  previewPercent?: SdkType18;
  previewPages?: SdkType18;
};

type SdkType1586 = {
  id: string;
  spaceId: string;
  slug: string;
  avatar?: SdkType9;
  avatarMode?: SdkType645;
  publicUrl: SdkType12;
  presentation?: SdkType1587;
  documentCount?: SdkType18;
  title: string;
  description: string;
  mode: SdkType1589;
  epoch: number;
  rowVersion: number;
  status: SdkType1590;
  expiresAt?: SdkType9;
  defaultPolicy: SdkType1591;
  collectionPolicy: SdkType1591;
  createdAt: string;
  updatedAt: string;
};

type SdkType1594 = "document" | "section";

type SdkType1593 = {
  spaceId: string;
  id: string;
  rowVersion: number;
  type: SdkType1594;
};

type SdkType1598 = { publicLevel: number };

type SdkType1599 = { previewPercent?: SdkType18; previewPages?: SdkType18 };

type SdkType1597 = SdkType1598 & SdkType1599;

type SdkType1596 = undefined | SdkType1597;

type SdkType1595 = {
  fileId?: SdkType7;
  title?: SdkType7;
  policy?: SdkType1596;
};

type SdkType1592 = SdkType1593 & SdkType1595;

type SdkType1602 = null | SdkType1591;

type SdkType1601 = {
  id: string;
  sharePageId: string;
  type: SdkType1594;
  fileId: SdkType12;
  title: string;
  position: number;
  policy: SdkType1602;
};

type SdkType1600 = { item: SdkType1601; rowVersion: number };

type SdkType1604 = { spaceId: string; id: string };

type SdkType1605 = { offset?: SdkType18; fileIds?: SdkType7 };

type SdkType1603 = SdkType1604 & SdkType1605;

type SdkType1609 = undefined | "download" | "locked" | "unavailable" | "unlock";

type SdkType1608 = {
  id: string;
  fileId?: SdkType7;
  title: string;
  size?: SdkType18;
  state?: SdkType1609;
};

type SdkType1607 = SdkType1608[];

type SdkType1606 = { total: number; attachments: SdkType1607 };

type SdkType1611 = { spaceId: string; id: string };

type SdkType1612 = { offset?: SdkType18; limit?: SdkType18 };

type SdkType1610 = SdkType1611 & SdkType1612;

type SdkType1615 = {
  id: string;
  action: string;
  userId: string;
  outcome: string;
  createdAt: string;
  extra: SdkType578;
};

type SdkType1614 = SdkType1615[];

type SdkType1613 = { count: number; rows: SdkType1614 };

type SdkType1617 = { spaceId: string; orderId: string; requestId: string };

type SdkType1619 = undefined | "CNY" | "USD";

type SdkType1618 = {
  amountMinor?: SdkType18;
  currency?: SdkType1619;
  reverseEntryId?: SdkType7;
};

type SdkType1616 = SdkType1617 & SdkType1618;

type SdkType1620 = {
  id: string;
  kind: string;
  amountMinor: number;
  currency: string;
};

type SdkType1623 = "collection" | "default_item" | "item" | "page";

type SdkType1624 = "form" | "password" | "payment" | "public" | "whitelist";

type SdkType1622 = {
  spaceId: string;
  id: string;
  rowVersion: number;
  scope: SdkType1623;
  enabled: boolean;
  method: SdkType1624;
};

type SdkType1630 = "eq" | "in";

type SdkType1633 = string | number | false | true;

type SdkType1632 = SdkType1633[];

type SdkType1631 = string | number | false | true | SdkType1632;

type SdkType1629 = {
  column: string;
  operator: SdkType1630;
  value: SdkType1631;
};

type SdkType1634 = {};

type SdkType1628 = SdkType1629 & SdkType1634;

type SdkType1627 = SdkType1628[];

type SdkType1626 = undefined | SdkType1627;

type SdkType1635 = undefined | "email" | "none" | "sms";

type SdkType1640 =
  | "checkbox"
  | "email"
  | "number"
  | "phone"
  | "select"
  | "text";

type SdkType1639 = {
  id: string;
  label: string;
  kind: SdkType1640;
  required: boolean;
};

type SdkType1643 = string[];

type SdkType1642 = undefined | SdkType1643;

type SdkType1641 = {
  options?: SdkType1642;
  minLength?: SdkType18;
  min?: SdkType18;
  max?: SdkType18;
  maxLength?: SdkType18;
};

type SdkType1638 = SdkType1639 & SdkType1641;

type SdkType1637 = SdkType1638[];

type SdkType1636 = undefined | SdkType1637;

type SdkType1625 = {
  itemId?: SdkType7;
  amountMinor?: SdkType18;
  currency?: SdkType1619;
  eligibility?: SdkType1626;
  whitelistId?: SdkType7;
  lookupColumn?: SdkType7;
  verification?: SdkType1635;
  consentText?: SdkType7;
  verificationField?: SdkType7;
  password?: SdkType7;
  unlockedLevel?: SdkType18;
  ttlSeconds?: SdkType267;
  fields?: SdkType1636;
};

type SdkType1621 = SdkType1622 & SdkType1625;

type SdkType1644 = { gateId: string; rowVersion: number };

type SdkType1646 = { spaceId: string; id: string };

type SdkType1647 = {};

type SdkType1645 = SdkType1646 & SdkType1647;

type SdkType1654 = string[];

type SdkType1653 = undefined | SdkType1654;

type SdkType1652 = {
  id: string;
  label: string;
  kind: SdkType1640;
  required: boolean;
  options?: SdkType1653;
  minLength?: SdkType18;
  min?: SdkType18;
  max?: SdkType18;
  maxLength?: SdkType18;
};

type SdkType1651 = SdkType1652[];

type SdkType1655 = "email" | "none" | "sms";

type SdkType1659 = SdkType1633[];

type SdkType1658 = string | number | false | true | SdkType1659;

type SdkType1657 = {
  column: string;
  operator: SdkType1630;
  value: SdkType1658;
};

type SdkType1656 = SdkType1657[];

type SdkType1650 = {
  id: string;
  scope: SdkType1623;
  itemId: SdkType12;
  method: SdkType1624;
  enabled: boolean;
  unlockedLevel: SdkType127;
  ttlSeconds: SdkType127;
  passwordConfigured: boolean;
  fields: SdkType1651;
  verification: SdkType1655;
  verificationField: SdkType12;
  consentText: SdkType12;
  whitelistId: SdkType12;
  lookupColumn: SdkType12;
  eligibility: SdkType1656;
  amountMinor: SdkType127;
  currency: SdkType12;
};

type SdkType1649 = SdkType1650[];

type SdkType1660 = SdkType1601[];

type SdkType1648 = {
  hasGates: boolean;
  gates: SdkType1649;
  page: SdkType1586;
  items: SdkType1660;
};

type SdkType1662 = { spaceId: string; currency: SdkType134 };

type SdkType1663 = {};

type SdkType1661 = SdkType1662 & SdkType1663;

type SdkType1666 = {
  id: string;
  orderId: SdkType12;
  kind: string;
  amountMinor: number;
  availableAt: string;
  createdAt: string;
};

type SdkType1665 = SdkType1666[];

type SdkType1668 = {
  id: string;
  status: string;
  amountMinor: number;
  paymentProof: SdkType12;
};

type SdkType1667 = SdkType1668[];

type SdkType1664 = {
  availableMinor: number;
  currency: string;
  ledger: SdkType1665;
  settlements: SdkType1667;
};

type SdkType1671 = "add" | "down" | "remove" | "up";

type SdkType1670 = {
  id: string;
  spaceId: string;
  rowVersion: number;
  action: SdkType1671;
};

type SdkType1674 = string[];

type SdkType1673 = undefined | SdkType1674;

type SdkType1672 = { attachmentId?: SdkType7; fileIds?: SdkType1673 };

type SdkType1669 = SdkType1670 & SdkType1672;

type SdkType1675 = { rowVersion: number };

type SdkType1677 = { spaceId: string; id: string };

type SdkType1678 = { offset?: SdkType18; limit?: SdkType18 };

type SdkType1676 = SdkType1677 & SdkType1678;

type SdkType1681 = {
  id: string;
  viewerId: string;
  scope: string;
  itemId: SdkType12;
  level: SdkType127;
  expiresAt: SdkType12;
  revokedAt: SdkType12;
  sourceOrderId: SdkType12;
};

type SdkType1680 = SdkType1681[];

type SdkType1679 = { count: number; rows: SdkType1680 };

type SdkType1683 = { spaceId: string; id: string; mode: SdkType1589 };

type SdkType1684 = {};

type SdkType1682 = SdkType1683 & SdkType1684;

type SdkType1685 = {
  rowVersion: number;
  epoch: number;
  changesMode: boolean;
  affectedGrants: number;
  affectedPaidOrders: number;
};

type SdkType1687 = { spaceId: string; name: string; csv: string };

type SdkType1688 = {};

type SdkType1686 = SdkType1687 & SdkType1688;

type SdkType1690 = string[];

type SdkType1689 = { id: string; count: number; fields: SdkType1690 };

type SdkType1692 = { spaceId: string };

type SdkType1693 = {
  includeDeleted?: SdkType8;
  offset?: SdkType18;
  limit?: SdkType18;
};

type SdkType1691 = SdkType1692 & SdkType1693;

type SdkType1695 = SdkType1586[];

type SdkType1694 = { count: number; rows: SdkType1695 };

type SdkType1698 = "copy" | "create" | "remove" | "rename";

type SdkType1697 = { spaceId: string; action: SdkType1698 };

type SdkType1701 = string[];

type SdkType1700 = undefined | SdkType1701;

type SdkType1699 = {
  whitelistId?: SdkType7;
  rowVersion?: SdkType18;
  name?: SdkType7;
  contacts?: SdkType1700;
};

type SdkType1696 = SdkType1697 & SdkType1699;

type SdkType1702 = { id: string };

type SdkType1704 = { spaceId: string; id: string; rowVersion: number };

type SdkType1706 = undefined | "collection" | "itemized";

type SdkType1707 = undefined | "active" | "disabled";

type SdkType1705 = {
  avatarFileId?: SdkType141;
  presentation?: SdkType1576;
  title?: SdkType7;
  description?: SdkType7;
  mode?: SdkType1706;
  disableGates?: SdkType8;
  confirmModeChange?: SdkType8;
  status?: SdkType1707;
  defaultPolicy?: SdkType1596;
  collectionPolicy?: SdkType1596;
  expiresAt?: SdkType9;
};

type SdkType1703 = SdkType1704 & SdkType1705;

type SdkType1709 = {
  spaceId: string;
  id: string;
  itemId: string;
  rowVersion: number;
};

type SdkType1711 = undefined | null | SdkType1597;

type SdkType1710 = { title?: SdkType7; policy?: SdkType1711 };

type SdkType1708 = SdkType1709 & SdkType1710;

type SdkType1712 = { item: SdkType1601; rowVersion: number };

type SdkType1715 = "add" | "remove" | "update";

type SdkType1714 = {
  spaceId: string;
  whitelistId: string;
  rowVersion: number;
  action: SdkType1715;
};

type SdkType1718 = { [key: string]: string };

type SdkType1717 = undefined | SdkType1718;

type SdkType1716 = { rowId?: SdkType7; data?: SdkType1717 };

type SdkType1713 = SdkType1714 & SdkType1716;

type SdkType1719 = { rowVersion: number; rowId: string };

type SdkType1721 = { spaceId: string; id: string };

type SdkType1722 = { offset?: SdkType18; limit?: SdkType18 };

type SdkType1720 = SdkType1721 & SdkType1722;

type SdkType1725 = {
  id: string;
  status: string;
  viewerId: string;
  scope: string;
  amountMinor: number;
  refundedMinor: number;
  currency: string;
};

type SdkType1724 = SdkType1725[];

type SdkType1723 = { count: number; rows: SdkType1724 };

type SdkType1727 = { spaceId: string; id: string };

type SdkType1728 = {};

type SdkType1726 = SdkType1727 & SdkType1728;

type SdkType1731 = { itemId: string; status: string; operationId: SdkType12 };

type SdkType1730 = SdkType1731[];

type SdkType1729 = { jobs: SdkType1730 };

type SdkType1734 = "anonymous" | "collection" | "item" | "page";

type SdkType1733 = { spaceId: string; id: string; state: SdkType1734 };

type SdkType1735 = { itemId?: SdkType7 };

type SdkType1732 = SdkType1733 & SdkType1735;

type SdkType1739 = number[];

type SdkType1740 = number[];

type SdkType1738 = {
  id: string;
  title: string;
  effectiveLevel: number;
  availableLevels: SdkType1739;
  deliverableLevels: SdkType1740;
  available: boolean;
};

type SdkType1737 = SdkType1738[];

type SdkType1736 = { pageAdmitted: boolean; items: SdkType1737 };

type SdkType1742 = {
  spaceId: string;
  orderId: string;
  requestId: string;
  amountMinor: number;
};

type SdkType1743 = {};

type SdkType1741 = SdkType1742 & SdkType1743;

type SdkType1744 = { id: string; status: string };

type SdkType1746 = { spaceId: string; id: string; rowVersion: number };

type SdkType1747 = {};

type SdkType1745 = SdkType1746 & SdkType1747;

type SdkType1749 = {
  spaceId: string;
  id: string;
  itemId: string;
  rowVersion: number;
};

type SdkType1750 = {};

type SdkType1748 = SdkType1749 & SdkType1750;

type SdkType1751 = { rowVersion: number };

type SdkType1753 = {
  spaceId: string;
  id: string;
  rowVersion: number;
  itemIds: SdkType1674;
};

type SdkType1754 = {};

type SdkType1752 = SdkType1753 & SdkType1754;

type SdkType1755 = { rowVersion: number };

type SdkType1757 = { spaceId: string; id: string; rowVersion: number };

type SdkType1758 = {};

type SdkType1756 = SdkType1757 & SdkType1758;

type SdkType1760 = { spaceId: string; id: string; grantId: string };

type SdkType1761 = {};

type SdkType1759 = SdkType1760 & SdkType1761;

type SdkType1762 = { revoked: boolean };

type SdkType1765 = "cancel" | "paid" | "reserve";

type SdkType1764 = { spaceId: string; action: SdkType1765; requestId: string };

type SdkType1766 = {
  currency?: SdkType1619;
  settlementId?: SdkType7;
  amountMinor?: SdkType18;
  paymentProof?: SdkType7;
};

type SdkType1763 = SdkType1764 & SdkType1766;

type SdkType1767 = { id: string; status: string; amountMinor: number };

type SdkType1769 = { spaceId: string; id: string };

type SdkType1770 = { offset?: SdkType18; limit?: SdkType18 };

type SdkType1768 = SdkType1769 & SdkType1770;

type SdkType1773 = {
  id: string;
  viewerId: string;
  gateId: string;
  payload: SdkType106;
  verifiedAt: SdkType12;
  createdAt: string;
};

type SdkType1772 = SdkType1773[];

type SdkType1771 = { count: number; rows: SdkType1772 };

type SdkType1775 = { spaceId: string; id: string };

type SdkType1776 = { from?: SdkType7; to?: SdkType7 };

type SdkType1774 = SdkType1775 & SdkType1776;

type SdkType1777 = {
  pageViewCount: number;
  uniqueViewers: number;
  sessionCount: number;
  documentOpenCount: number;
  unlockSuccessCount: number;
  downloadAuthorizedCount: number;
};

type SdkType1779 = { spaceId: string; whitelistId: string };

type SdkType1780 = { offset?: SdkType18; limit?: SdkType18 };

type SdkType1778 = SdkType1779 & SdkType1780;

type SdkType1784 = { [key: string]: string };

type SdkType1783 = { id: string; data: SdkType1784 };

type SdkType1782 = SdkType1783[];

type SdkType1781 = { rowVersion: number; count: number; rows: SdkType1782 };

type SdkType1786 = { spaceId: string };

type SdkType1787 = { includeUsage?: SdkType8 };

type SdkType1785 = SdkType1786 & SdkType1787;

type SdkType1791 = string[];

type SdkType1794 = { id: string; title: string };

type SdkType1793 = SdkType1794[];

type SdkType1792 = undefined | SdkType1793;

type SdkType1790 = {
  id: string;
  name: string;
  fields: SdkType1791;
  rowVersion?: SdkType18;
  count?: SdkType18;
  references?: SdkType1792;
};

type SdkType1789 = SdkType1790[];

type SdkType1788 = { rows: SdkType1789 };

type SdkType1796 = { slug: string };

type SdkType1797 = { offset?: SdkType18 };

type SdkType1795 = SdkType1796 & SdkType1797;

type SdkType1800 = 4 | 5;

type SdkType1799 = { slug: string; level: SdkType1800; requestId: string };

type SdkType1801 = { readingId?: SdkType7; attachmentId?: SdkType7 };

type SdkType1798 = SdkType1799 & SdkType1801;

type SdkType1802 = { ticket: string; expiresAt: string };

type SdkType1804 = { slug: string; requestId: string; level: number };

type SdkType1806 =
  | undefined
  | "converted_pdf"
  | "document_view"
  | "html_package";

type SdkType1805 = {
  readingId?: SdkType7;
  attachmentId?: SdkType7;
  format?: SdkType1806;
};

type SdkType1803 = SdkType1804 & SdkType1805;

type SdkType1810 = string[];

type SdkType1811 = string[];

type SdkType1813 = { path: string; url: string };

type SdkType1812 = SdkType1813[];

type SdkType1809 = {
  defaultEntrypoint?: SdkType18;
  entrypoints: SdkType1810;
  paths: SdkType1811;
  members: SdkType1812;
};

type SdkType1808 = undefined | SdkType1809;

type SdkType1815 = {
  artifactId: SdkType12;
  url?: SdkType7;
  page: SdkType127;
  width?: SdkType18;
  height?: SdkType18;
};

type SdkType1814 = SdkType1815[];

type SdkType1807 = {
  filename?: SdkType7;
  deck?: SdkType1808;
  deliveryId: string;
  level: number;
  expiresAt: string;
  resources: SdkType1814;
};

type SdkType1817 = { slug: string; itemId: string; requestId: string };

type SdkType1818 = { describe?: SdkType8 };

type SdkType1816 = SdkType1817 & SdkType1818;

type SdkType1820 = number[];

type SdkType1821 = undefined | "audio" | "html" | "pdf" | "text" | "video";

type SdkType1825 = "document_view" | "html_package";

type SdkType1824 = {
  format: SdkType1825;
  kind: string;
  requiredLevel: 3;
  available: boolean;
  authorized: boolean;
};

type SdkType1823 = SdkType1824[];

type SdkType1822 = undefined | SdkType1823;

type SdkType1827 = number[];

type SdkType1826 = undefined | SdkType1827;

type SdkType1819 = {
  readingId: string;
  private?: SdkType8;
  revisionId: string;
  availableLevels: SdkType1820;
  publicLevel: number;
  effectiveLevel?: SdkType18;
  format?: SdkType7;
  filename?: SdkType7;
  watermark?: SdkType7;
  sizeBytes?: SdkType18;
  viewKind?: SdkType1821;
  readingCapabilities?: SdkType1822;
  screenshotLevels?: SdkType1826;
  readingLanguage?: SdkType7;
  readingKind?: SdkType7;
  hasHtmlPackage?: SdkType8;
  title: string;
};

type SdkType1829 = { slug: string };

type SdkType1830 = { itemId?: SdkType7 };

type SdkType1828 = SdkType1829 & SdkType1830;

type SdkType1835 = SdkType231[];

type SdkType1834 = undefined | SdkType1835;

type SdkType1839 = string[];

type SdkType1838 = undefined | SdkType1839;

type SdkType1837 = {
  id: string;
  label: string;
  kind: string;
  required: boolean;
  options?: SdkType1838;
  minLength?: SdkType18;
  maxLength?: SdkType18;
  min?: SdkType18;
  max?: SdkType18;
};

type SdkType1836 = SdkType1837[];

type SdkType1833 = {
  id: string;
  scope: string;
  method: string;
  unlockedLevel?: SdkType267;
  ttlSeconds?: SdkType267;
  consentText?: SdkType9;
  providers?: SdkType1834;
  amountMinor?: SdkType18;
  currency?: SdkType7;
  fields: SdkType1836;
};

type SdkType1832 = SdkType1833[];

type SdkType1831 = { gates: SdkType1832 };

type SdkType1841 = { slug: string };

type SdkType1842 = { itemId?: SdkType7 };

type SdkType1840 = SdkType1841 & SdkType1842;

type SdkType1844 = "collection" | "independent" | "open" | "page" | "payment";

type SdkType1846 = {
  id: string;
  fileId?: SdkType7;
  type: SdkType1594;
  title: string;
  available: boolean;
  format?: SdkType7;
  pages?: SdkType18;
  previewPages?: SdkType18;
  thumbnail?: SdkType7;
};

type SdkType1845 = SdkType1846[];

type SdkType1843 = {
  title: string;
  publicUrl: SdkType12;
  description: string;
  cover?: SdkType7;
  avatar?: SdkType9;
  theme?: SdkType7;
  private: boolean;
  documentCount: number;
  hasAttachments?: SdkType8;
  thumbnailExpiresAt?: SdkType18;
  expiresAt?: SdkType9;
  access: SdkType1844;
  items: SdkType1845;
};

type SdkType1848 = { slug: string; requestId: string };

type SdkType1849 = { targetFileId?: SdkType7 };

type SdkType1847 = SdkType1848 & SdkType1849;

type SdkType1852 = {
  kind?: SdkType1580;
  lifecycle?: SdkType1581;
  theme?: SdkType7;
  watermark?: SdkType269;
  watermarkText?: SdkType7;
  deliveryLevel?: SdkType18;
  visitorLimit?: SdkType267;
  private?: SdkType8;
  cover?: SdkType7;
};

type SdkType1851 = undefined | SdkType1852;

type SdkType1854 = {
  id: string;
  type: string;
  title: string;
  available: boolean;
  avatar?: SdkType9;
};

type SdkType1853 = SdkType1854[];

type SdkType1850 = {
  id: string;
  presentation?: SdkType1851;
  title: string;
  publicUrl: SdkType12;
  description: string;
  mode: string;
  viewerId: string;
  avatar?: SdkType9;
  targetItemId?: SdkType7;
  pageLocked: boolean;
  items: SdkType1853;
};

type SdkType1856 = { slug: string; orderId: string };

type SdkType1857 = {};

type SdkType1855 = SdkType1856 & SdkType1857;

type SdkType1858 = {
  id: string;
  status: string;
  amountMinor: number;
  currency: string;
  refundedMinor: number;
  checkoutUrl: SdkType12;
};

type SdkType1861 = "begin" | "verify";

type SdkType1860 = { slug: string; action: SdkType1861 };

type SdkType1862 = {
  orderId?: SdkType7;
  email?: SdkType7;
  challengeId?: SdkType7;
  code?: SdkType7;
};

type SdkType1859 = SdkType1860 & SdkType1862;

type SdkType1864 = "failed" | "pending" | "success";

type SdkType1863 = {
  status: SdkType1864;
  challengeId?: SdkType7;
  grantId?: SdkType7;
};

type SdkType1867 =
  | "copyright"
  | "fraud"
  | "harmful"
  | "other"
  | "privacy"
  | "spam";

type SdkType1866 = { slug: string; requestId: string; reason: SdkType1867 };

type SdkType1868 = { itemId?: SdkType7; note?: SdkType7 };

type SdkType1865 = SdkType1866 & SdkType1868;

type SdkType1869 = { reportId: string; duplicate: boolean };

type SdkType1871 = {};

type SdkType1872 = {};

type SdkType1870 = SdkType1871 & SdkType1872;

type SdkType1873 = { viewerId: string };

type SdkType1875 = { slug: string; gateId: string; requestId: string };

type SdkType1876 = {
  _debugger?: SdkType7;
  itemId?: SdkType7;
  consent?: SdkType8;
  provider?: SdkType493;
  password?: SdkType7;
  fields?: SdkType1123;
};

type SdkType1874 = SdkType1875 & SdkType1876;

type SdkType1878 =
  | "failed"
  | "pending_payment"
  | "pending_verification"
  | "success";

type SdkType1877 = {
  status: SdkType1878;
  orderId?: SdkType7;
  checkoutUrl?: SdkType7;
  challengeId?: SdkType7;
  grantId: SdkType12;
};

type SdkType1880 = { slug: string; challengeId: string; code: string };

type SdkType1881 = {};

type SdkType1879 = SdkType1880 & SdkType1881;

type SdkType1883 = "failed" | "pending_payment" | "success";

type SdkType1882 = {
  status: SdkType1883;
  orderId?: SdkType7;
  checkoutUrl?: SdkType7;
  grantId: SdkType12;
};

type SdkType1885 = { ticket: string };

type SdkType1886 = {};

type SdkType1884 = SdkType1885 & SdkType1886;

type SdkType1887 = {
  id: string;
  regionId: string;
  level: SdkType1800;
  name: string;
  expiresAt: string;
  spaceId?: SdkType7;
  folderId?: SdkType7;
  operationId?: SdkType7;
  fileId?: SdkType7;
};

type SdkType1889 = {
  id: string;
  spaceId: string;
  name: string;
  requestId: string;
};

type SdkType1890 = { folderId?: SdkType7 };

type SdkType1888 = SdkType1889 & SdkType1890;

type SdkType1891 = {
  fileId?: SdkType7;
  operationId?: SdkType7;
  spaceId: string;
};

type SdkType1894 = "local" | "remote";

type SdkType1893 = { name: string; region: SdkType1894 };

type SdkType1895 = { root?: SdkType9 };

type SdkType1892 = SdkType1893 & SdkType1895;

type SdkType1898 =
  | "asr.transcribe"
  | "asr.transcribeAdvanced"
  | "asr.transcribeAdvancedSpeakers"
  | "asr.transcribeSpeakers"
  | "audio.convert"
  | "audio.convertM4a"
  | "audio.convertMp3"
  | "audio.convertOgg"
  | "audio.convertWav"
  | "cert.read"
  | "cert.write"
  | "convertor.doc2pdf"
  | "convertor.html2png"
  | "convertor.html2pngAndDetect"
  | "convertor.html2pptx"
  | "convertor.keynote2html"
  | "convertor.keynote2image"
  | "convertor.keynote2pdf"
  | "convertor.markdown2png"
  | "convertor.office2html"
  | "convertor.pdf2image"
  | "convertor.pdfParse"
  | "convertor.ppt2html"
  | "convertor.ppt2image"
  | "convertor.ppt2pdf"
  | "convertor.ppt2pptx"
  | "convertor.ppt2video"
  | "convertor.pptElement2image"
  | "convertor.previewApng"
  | "convertor.previewArtwork"
  | "convertor.previewAudio"
  | "convertor.previewDelimited"
  | "convertor.previewDocumentToPdf"
  | "convertor.previewPsd"
  | "convertor.previewSheet"
  | "convertor.previewSheetToXlsx"
  | "convertor.previewSlidesToPdf"
  | "convertor.previewText"
  | "convertor.previewZip"
  | "convertor.probePreview"
  | "convertor.video2image"
  | "convertor.xlsx2html"
  | "deck.prepareZip"
  | "deploy.add"
  | "deploy.back"
  | "deploy.reload"
  | "deploy.stop"
  | "docx.getPageNum"
  | "docx.modify"
  | "docx.parseTextAndImage"
  | "embed.image"
  | "embed.query"
  | "embed.text"
  | "file.add"
  | "file.clone"
  | "file.completeUpload"
  | "file.compress"
  | "file.exists"
  | "file.meta"
  | "file.pushOss"
  | "file.remove"
  | "file.syncByURL"
  | "file.uploadPart"
  | "home.index"
  | "html.buildPlayer"
  | "html.getByURL"
  | "html.getPageNum"
  | "html.modify"
  | "html.parse"
  | "image.calcBgAndPicAvgColor"
  | "image.convert"
  | "image.convertWebp"
  | "image.isBright"
  | "image.merge"
  | "image.ocr"
  | "image.resize"
  | "image.size"
  | "image.zip"
  | "keynote.getPageNum"
  | "keynote.modify"
  | "keynote.parse"
  | "keynote.parseTextAndImage"
  | "lark.uploadImages"
  | "media.frames"
  | "media.probe"
  | "parse.convert"
  | "pdf.compress"
  | "pdf.convertMD"
  | "pdf.getPageNum"
  | "pdf.getText"
  | "pdf.join"
  | "pdf.modify"
  | "pdf.ocr"
  | "pdf.ocrAuto"
  | "pdf.parse"
  | "pdf.pdfParse"
  | "pdf.pick"
  | "pdf.render"
  | "pdf.translate"
  | "pptx.embedFonts"
  | "pptx.findOrCreateIds"
  | "pptx.getAllElements"
  | "pptx.getContactIds"
  | "pptx.getDocSpecialProps"
  | "pptx.getFontInfo"
  | "pptx.getPageNum"
  | "pptx.getShapes"
  | "pptx.getTextShapes"
  | "pptx.getVersionIds"
  | "pptx.hiddenSlideShapes"
  | "pptx.join"
  | "pptx.joinAndGetSlideNum"
  | "pptx.makeTemplate"
  | "pptx.modify"
  | "pptx.modifyNotes"
  | "pptx.parse"
  | "pptx.pick"
  | "pptx.split"
  | "pptx.writeAntiTheft"
  | "pptx.writeContactIds"
  | "simplify.addTask"
  | "video.compress"
  | "video.convert"
  | "video.convertH264"
  | "video.convertWebm"
  | "video.ocr"
  | "xlsx.modify"
  | "xlsx.parseTextAndImage"
  | "xlsx.readSheets";

type SdkType1897 = SdkType1898[];

type SdkType1896 = {
  id: string;
  region: SdkType1894;
  root: string;
  name: string;
  status: SdkType102;
  bindIps?: SdkType7;
  tag: string;
  os: string;
  bootAt: string;
  scope: SdkType1897;
  cpuFree: number;
  memoryFree: number;
  diskFree: number;
  version: string;
  startAt: string;
  now: string;
  success: number;
  running: number;
  failed: number;
  creatorId: string;
  readonly createdAt: string;
  readonly updatedAt: string;
  secret: string;
};

type SdkType1901 = SdkType1898[];

type SdkType1900 = undefined | SdkType1901;

type SdkType1904 =
  | "asr.transcribe"
  | "asr.transcribeAdvanced"
  | "asr.transcribeAdvancedSpeakers"
  | "asr.transcribeSpeakers"
  | "audio.convert"
  | "audio.convertM4a"
  | "audio.convertMp3"
  | "audio.convertOgg"
  | "audio.convertWav"
  | "cert.read"
  | "cert.write"
  | "convertor.doc2pdf"
  | "convertor.doc2pdfMac"
  | "convertor.html2png"
  | "convertor.html2pngAndDetect"
  | "convertor.html2pptx"
  | "convertor.keynote2html"
  | "convertor.keynote2image"
  | "convertor.keynote2pdf"
  | "convertor.markdown2png"
  | "convertor.office2html"
  | "convertor.pdf2image"
  | "convertor.pdf2imageMac"
  | "convertor.pdfParse"
  | "convertor.ppt2html"
  | "convertor.ppt2image"
  | "convertor.ppt2imageMac"
  | "convertor.ppt2pdf"
  | "convertor.ppt2pdfMac"
  | "convertor.ppt2pptx"
  | "convertor.ppt2video"
  | "convertor.pptElement2image"
  | "convertor.previewApng"
  | "convertor.previewArtwork"
  | "convertor.previewAudio"
  | "convertor.previewBitmap"
  | "convertor.previewDelimited"
  | "convertor.previewDocumentToPdf"
  | "convertor.previewFrames"
  | "convertor.previewMarkdown"
  | "convertor.previewPdf"
  | "convertor.previewPsd"
  | "convertor.previewSheet"
  | "convertor.previewSheetToXlsx"
  | "convertor.previewSlidesToPdf"
  | "convertor.previewText"
  | "convertor.previewVideo"
  | "convertor.previewWeb"
  | "convertor.previewZip"
  | "convertor.probeMedia"
  | "convertor.probePreview"
  | "convertor.video2image"
  | "convertor.xlsx2html"
  | "deck.prepareZip"
  | "deploy.add"
  | "deploy.back"
  | "deploy.reload"
  | "deploy.stop"
  | "docx.getPageNum"
  | "docx.modify"
  | "docx.parseTextAndImage"
  | "embed.image"
  | "embed.query"
  | "embed.text"
  | "file.add"
  | "file.clone"
  | "file.completeUpload"
  | "file.compress"
  | "file.exists"
  | "file.meta"
  | "file.pushOss"
  | "file.remove"
  | "file.syncByURL"
  | "file.uploadPart"
  | "home.index"
  | "html.buildPlayer"
  | "html.getByURL"
  | "html.getPageNum"
  | "html.modify"
  | "html.parse"
  | "image.calcBgAndPicAvgColor"
  | "image.convert"
  | "image.convertWebp"
  | "image.isBright"
  | "image.merge"
  | "image.ocr"
  | "image.resize"
  | "image.size"
  | "image.zip"
  | "keynote.getPageNum"
  | "keynote.modify"
  | "keynote.parse"
  | "keynote.parseTextAndImage"
  | "lark.uploadImages"
  | "media.frames"
  | "media.probe"
  | "parse.convert"
  | "pdf.compress"
  | "pdf.convertMD"
  | "pdf.getPageNum"
  | "pdf.getText"
  | "pdf.join"
  | "pdf.modify"
  | "pdf.ocr"
  | "pdf.ocrAuto"
  | "pdf.parse"
  | "pdf.pdfParse"
  | "pdf.pick"
  | "pdf.render"
  | "pdf.translate"
  | "pptx.embedFonts"
  | "pptx.findOrCreateIds"
  | "pptx.getAllElements"
  | "pptx.getContactIds"
  | "pptx.getDocSpecialProps"
  | "pptx.getFontInfo"
  | "pptx.getPageNum"
  | "pptx.getShapes"
  | "pptx.getTextShapes"
  | "pptx.getVersionIds"
  | "pptx.hiddenSlideShapes"
  | "pptx.join"
  | "pptx.joinAndGetSlideNum"
  | "pptx.makeTemplate"
  | "pptx.modify"
  | "pptx.modifyNotes"
  | "pptx.parse"
  | "pptx.pick"
  | "pptx.split"
  | "pptx.writeAntiTheft"
  | "pptx.writeContactIds"
  | "simplify.addTask"
  | "tools.asr"
  | "tools.asrAdvanced"
  | "tools.asrAdvancedSpeakers"
  | "tools.asrSpeakers"
  | "tools.clipWeb"
  | "tools.compressAudioM4a"
  | "tools.compressAudioMp3"
  | "tools.compressAudioOgg"
  | "tools.compressAudioWav"
  | "tools.compressDocs"
  | "tools.compressImage"
  | "tools.compressMedia"
  | "tools.compressOffice"
  | "tools.compressPdf"
  | "tools.compressVideoH264"
  | "tools.compressVideoWebm"
  | "tools.convertAudioMp3"
  | "tools.convertAudioWav"
  | "tools.convertDocs"
  | "tools.convertImage"
  | "tools.convertMedia"
  | "tools.convertVideoH264"
  | "tools.convertVideoWebm"
  | "tools.docxToHtml"
  | "tools.docxToPdf"
  | "tools.docxToPdfPpt2pic"
  | "tools.extractDocs"
  | "tools.extractDocx"
  | "tools.extractKeynote"
  | "tools.extractPdfElements"
  | "tools.extractPdfText"
  | "tools.extractPptx"
  | "tools.extractXlsx"
  | "tools.htmlToOffice"
  | "tools.keynoteToPdf"
  | "tools.mergeDocs"
  | "tools.mergePdf"
  | "tools.mergePptx"
  | "tools.ocr"
  | "tools.ocrImage"
  | "tools.ocrVideo"
  | "tools.officeToHtml"
  | "tools.pdfOcr"
  | "tools.pdfOcrAuto"
  | "tools.pptxToHtml"
  | "tools.pptxToPdf"
  | "tools.pptxToPdfPpt2pic"
  | "tools.renderDocs"
  | "tools.renderPdf"
  | "tools.renderWeb"
  | "tools.resizeImage"
  | "tools.resizeMedia"
  | "tools.resizeVideoH264"
  | "tools.resizeVideoWebm"
  | "tools.splitDocs"
  | "tools.splitPdf"
  | "tools.splitPptx"
  | "tools.xlsxToHtml"
  | "video.compress"
  | "video.convert"
  | "video.convertH264"
  | "video.convertWebm"
  | "video.ocr"
  | "xlsx.modify"
  | "xlsx.parseTextAndImage"
  | "xlsx.readSheets";

type SdkType1903 = SdkType1904[];

type SdkType1902 = undefined | SdkType1903;

type SdkType1899 = { id: string; add?: SdkType1900; remove?: SdkType1902 };

type SdkType1905 = {
  id: string;
  region: SdkType1894;
  root: string;
  name: string;
  status: SdkType102;
  bindIps?: SdkType7;
  tag: string;
  os: string;
  bootAt: string;
  scope: SdkType1897;
  cpuFree: number;
  memoryFree: number;
  diskFree: number;
  version: string;
  startAt: string;
  now: string;
  success: number;
  running: number;
  failed: number;
  creatorId: string;
  readonly createdAt: string;
  readonly updatedAt: string;
};

type SdkType1906 = { id: string; value: SdkType102 };

type SdkType1907 = { commitId: string };

type SdkType1908 = { id: string };

type SdkType1909 = {
  online: SdkType12;
  root: string;
  id: string;
  scope: SdkType1897;
  status: SdkType102;
  createdAt: string;
  updatedAt: string;
  name: string;
  creatorId: string;
  region: SdkType1894;
  bindIps?: SdkType7;
  tag: string;
  version: string;
  failed: number;
  running: number;
  now: string;
  os: string;
  bootAt: string;
  cpuFree: number;
  memoryFree: number;
  diskFree: number;
  startAt: string;
  success: number;
};

type SdkType1911 = { id: string };

type SdkType1912 = {};

type SdkType1910 = SdkType1911 & SdkType1912;

type SdkType1914 = "cancelled" | "done" | "paused" | "running";

type SdkType1917 = "applying" | "failed" | "ready" | "skipped" | "waiting";

type SdkType1919 = string[];

type SdkType1918 = undefined | SdkType1919;

type SdkType1916 = {
  id: string;
  version: number;
  status: SdkType1917;
  code?: SdkType7;
  previousCodes?: SdkType1918;
};

type SdkType1915 = SdkType1916[];

type SdkType1913 = { id: string; status: SdkType1914; items: SdkType1915 };

type SdkType1922 = "cancel" | "continue" | "retry";

type SdkType1921 = { id: string; requestId: string; action: SdkType1922 };

type SdkType1923 = {};

type SdkType1920 = SdkType1921 & SdkType1923;

type SdkType1925 =
  | "applying"
  | "failed"
  | "importing"
  | "local"
  | "ready"
  | "rollback";

type SdkType1926 = string[];

type SdkType1928 = { version: number; keys: SdkType1926; createdAt: string };

type SdkType1927 = SdkType1928[];

type SdkType1931 = "boolean" | "integer" | "number" | "string";

type SdkType1932 = undefined | string | number | false | true;

type SdkType1930 = {
  key: string;
  type: SdkType1931;
  group: string;
  description: string;
  required: boolean;
  sensitive: boolean;
  aliases: SdkType1926;
  enum?: SdkType1918;
  minimum?: SdkType18;
  maximum?: SdkType18;
  minLength?: SdkType18;
  maxLength?: SdkType18;
  default?: SdkType1932;
};

type SdkType1929 = SdkType1930[];

type SdkType1924 = {
  id: string;
  canWrite: boolean;
  phase: SdkType1925;
  version: number;
  allowedVersion: number;
  appliedVersion: number;
  matchesApplied?: SdkType8;
  code?: SdkType7;
  batchId?: SdkType7;
  values: SdkType1784;
  configured: SdkType1926;
  history: SdkType1927;
  fields: SdkType1929;
};

type SdkType1935 = "cancelImport" | "copy" | "enable" | "rollback" | "save";

type SdkType1938 = { id: string; version: number };

type SdkType1939 = {};

type SdkType1937 = SdkType1938 & SdkType1939;

type SdkType1936 = SdkType1937[];

type SdkType1934 = {
  action: SdkType1935;
  requestId: string;
  targets: SdkType1936;
};

type SdkType1942 = string[];

type SdkType1941 = undefined | SdkType1942;

type SdkType1943 = undefined | SdkType1937;

type SdkType1940 = {
  values?: SdkType1717;
  remove?: SdkType1941;
  source?: SdkType1943;
  keys?: SdkType1941;
  rollbackVersion?: SdkType18;
  preview?: SdkType8;
};

type SdkType1933 = SdkType1934 & SdkType1940;

type SdkType1946 = { id: string; keys: SdkType1926; warnings: SdkType1919 };

type SdkType1945 = SdkType1946[];

type SdkType1944 = { batchId?: SdkType7; items: SdkType1945 };

type SdkType1948 = { id: string; version: number; key: string };

type SdkType1949 = {};

type SdkType1947 = SdkType1948 & SdkType1949;

type SdkType1950 = { value: string };

type SdkType1953 =
  | "failed"
  | "import"
  | "pull"
  | "ready"
  | "starting"
  | "warning";

type SdkType1952 = { action: SdkType1953; bootId: string };

type SdkType1954 = {
  version?: SdkType18;
  attempt?: SdkType7;
  proof?: SdkType7;
  values?: SdkType1717;
  code?: SdkType7;
};

type SdkType1951 = SdkType1952 & SdkType1954;

type SdkType1956 = undefined | SdkType1784;

type SdkType1955 = {
  version: number;
  attempt: string;
  values?: SdkType1956;
  queueProbe?: SdkType7;
};

type SdkType1957 = { _startIndex: number; _maxResults: number };

type SdkType1960 = {
  online: SdkType12;
  root: string;
  id: string;
  scope: SdkType1897;
  status: SdkType102;
  createdAt: string;
  updatedAt: string;
  name: string;
  creatorId: string;
  region: SdkType1894;
  bindIps?: SdkType7;
  tag: string;
  version: string;
  failed: number;
  running: number;
  now: string;
  os: string;
  bootAt: string;
  cpuFree: number;
  memoryFree: number;
  diskFree: number;
  startAt: string;
  success: number;
};

type SdkType1959 = SdkType1960[];

type SdkType1958 = { rows: SdkType1959; count: number };

type SdkType1962 = { id: string };

type SdkType1964 = undefined | "local" | "remote";

type SdkType1963 = {
  root?: SdkType9;
  name?: SdkType7;
  region?: SdkType1964;
  bindIps?: SdkType7;
};

type SdkType1961 = SdkType1962 & SdkType1963;

type SdkType1965 = { id: string };

type SdkType1966 = { id: string };

type SdkType1969 = { sleepMS: number };

type SdkType1968 = {
  success: number;
  running: number;
  failed: number;
  startAt: string;
  bootAt: string;
  now: string;
  cpuFree: number;
  memoryFree: number;
  diskFree: number;
  version: string;
  os: string;
  name: string;
  tag: string;
  params: SdkType1969;
};

type SdkType1972 = { [key: string]: SdkType12 };

type SdkType1971 = undefined | SdkType1972;

type SdkType1970 = { readiness?: SdkType1971 };

type SdkType1967 = SdkType1968 & SdkType1970;

type SdkType1974 = string[];

type SdkType1977 = "apply" | "idle" | "import";

type SdkType1976 = { version: number; attempt: string; action: SdkType1977 };

type SdkType1975 = undefined | SdkType1976;

type SdkType1973 = {
  id: string;
  status: SdkType102;
  root: string;
  name: string;
  creatorId: string;
  region: SdkType1894;
  bindIps?: SdkType9;
  tag: string;
  version: string;
  os?: SdkType9;
  bootAt?: SdkType9;
  createdAt: string;
  updatedAt: string;
  now: string;
  startAt: string;
  cpuFree: number;
  memoryFree: number;
  diskFree: number;
  failed: number;
  running: number;
  success: number;
  scope: SdkType1974;
  jobQueueNames: SdkType1784;
  resQueueName: "slave-res";
  env?: SdkType1975;
  embedProfiles?: SdkType1956;
  deckBucket?: SdkType7;
};

type SdkType1978 = { id: string };

type SdkType1979 = {
  id: string;
  secret: string;
  root: string;
  scope: SdkType1897;
  status: SdkType102;
  createdAt: string;
  updatedAt: string;
  name: string;
  creatorId: string;
  region: SdkType1894;
  bindIps?: SdkType7;
  tag: string;
  version: string;
  failed: number;
  running: number;
  now: string;
  os: string;
  bootAt: string;
  cpuFree: number;
  memoryFree: number;
  diskFree: number;
  startAt: string;
  success: number;
};

type SdkType1980 = { id: string };

type SdkType1982 = { spaceId: string };

type SdkType1983 = {
  userId?: SdkType7;
  email?: SdkType7;
  mobile?: SdkType7;
  role?: SdkType6;
  name?: SdkType7;
};

type SdkType1981 = SdkType1982 & SdkType1983;

type SdkType1985 = "guest" | "manager" | "restricted" | "teammate";

type SdkType1984 = {
  id: string;
  spaceId: string;
  processedBy: string;
  status: "accepted";
  role: SdkType1985;
};

type SdkType1987 = { spaceId: string; requestId: string };

type SdkType1988 = {};

type SdkType1986 = SdkType1987 & SdkType1988;

type SdkType1990 = "active" | "deleted" | "deleting" | "pending_deletion";

type SdkType1992 = {
  category: string;
  code: string;
  count: number;
  advice: string;
};

type SdkType1991 = SdkType1992[];

type SdkType1989 = {
  spaceId: string;
  state: SdkType1990;
  requestId: string;
  requestedAt: string;
  deadline: string;
  nextCheckAt: string;
  phase: string;
  errorCode: string;
  rechargeUnits: string;
  planEnd: string;
  blockers: SdkType1991;
};

type SdkType1993 = { id: string; value: SdkType102 };

type SdkType1994 = {
  eventSequence: number;
  id: string;
  name: string;
  isGuest: boolean;
  type: SdkType85;
  cohort?: SdkType101;
  avatar?: SdkType9;
  ownerId: string;
  customerId?: SdkType9;
  status: SdkType102;
  userNum: number;
  boughtAt?: SdkType9;
  maxUsersNum: number;
  switchs: number;
  weeklyPackageReceivedAt?: SdkType9;
  freePackageReceivedAt?: SdkType9;
  normalStorageMB: number;
  archiveStorageMB: number;
  regionId: string;
  storageProfile?: SdkType9;
  extra?: SdkType105;
  rowVersion: number;
  deletedAt?: SdkType9;
  readonly createdAt: string;
  readonly updatedAt: string;
};

type SdkType1996 = { spaceId: string };

type SdkType1997 = {};

type SdkType1995 = SdkType1996 & SdkType1997;

type SdkType1999 = { spaceId: string };

type SdkType2000 = {};

type SdkType1998 = SdkType1999 & SdkType2000;

type SdkType2001 = { id: string };

type SdkType2004 = {
  plan: SdkType464;
  storageBytes: string;
  storageLimitBytes: string;
};

type SdkType2003 = undefined | SdkType2004;

type SdkType2006 = { amount: number; initAmount: number };

type SdkType2005 = undefined | SdkType2006;

type SdkType2007 = undefined | "individual" | "team";

type SdkType2008 = undefined | "dedicated" | "premium" | "standard";

type SdkType2002 = {
  lifecycle?: SdkType457;
  libraryAccessV2?: SdkType8;
  namedCopyReview?: SdkType8;
  ownerName?: SdkType9;
  maxUsersNum?: SdkType18;
  maxUploadBytes: number;
  maxMediaUploadBytes: number;
  usage?: SdkType2003;
  memberSeatsUsed?: SdkType18;
  guestSeatsUsed?: SdkType18;
  maxGuestsNum?: SdkType18;
  allowReceiveWeeklyPackage?: SdkType8;
  role: SdkType936;
  credits?: SdkType2005;
  inviteCode?: SdkType103;
  id: string;
  type: SdkType85;
  status: SdkType102;
  rowVersion: number;
  extra?: SdkType105;
  deletedAt?: SdkType9;
  createdAt?: SdkType7;
  updatedAt?: SdkType7;
  name: string;
  avatar?: SdkType9;
  isGuest?: SdkType8;
  ownerId?: SdkType7;
  regionId: string;
  switchs?: SdkType18;
  userNum?: SdkType18;
  eventSequence?: SdkType18;
  cohort?: SdkType101;
  customerId?: SdkType9;
  boughtAt?: SdkType9;
  weeklyPackageReceivedAt?: SdkType9;
  freePackageReceivedAt?: SdkType9;
  normalStorageMB?: SdkType18;
  archiveStorageMB?: SdkType18;
  storageProfile?: SdkType9;
  maxMaterialTokenKNum?: SdkType18;
  maxMaterialFileMB?: SdkType18;
  spaceMember?: SdkType2007;
  maxDecksNum?: SdkType18;
  maxFileMB?: SdkType18;
  maxPagesPerDoc?: SdkType18;
  maxGlossaryNum?: SdkType18;
  maxGlossaryItemsNum?: SdkType18;
  weeklyBonusCredits?: SdkType18;
  supportLevel?: SdkType2008;
};

type SdkType2011 = "creator"[];

type SdkType2010 = undefined | SdkType2011;

type SdkType2009 = {
  spaceId: string;
  _includes?: SdkType2010;
  _startIndex: number;
  _maxResults: number;
};

type SdkType2015 =
  | "accepted"
  | "failed"
  | "invited"
  | "inviting"
  | "rejected"
  | "revoked";

type SdkType2014 = {
  processedBy?: SdkType9;
  id: string;
  spaceId: string;
  status: SdkType2015;
  name?: SdkType9;
  role: SdkType936;
  email?: SdkType9;
  mobile?: SdkType9;
  lastSentAt?: SdkType9;
  expiredAt: string;
  creatorId: string;
  createdAt: string;
  updatedAt: string;
};

type SdkType2013 = SdkType2014[];

type SdkType2012 = { rows: SdkType2013; count: number };

type SdkType2016 = { code: string };

type SdkType2018 = {
  id: string;
  spaceId: string;
  status: SdkType940;
  name: string;
  avatar?: SdkType7;
  userId: string;
  role: SdkType936;
  limit: number;
  mcpWorkerId?: SdkType9;
  creatorId: SdkType12;
  deletedAt?: SdkType9;
  readonly createdAt: string;
  readonly updatedAt: string;
};

type SdkType2017 = { member: SdkType2018; user: SdkType114 };

type SdkType2019 = { _startIndex: number; _maxResults: number };

type SdkType2022 = {
  libraryAccessV2?: SdkType8;
  eventSequence: number;
  id: string;
  name: string;
  isGuest: boolean;
  type: SdkType85;
  cohort?: SdkType101;
  avatar?: SdkType9;
  ownerId: string;
  customerId?: SdkType9;
  status: SdkType102;
  userNum: number;
  boughtAt?: SdkType9;
  maxUsersNum: number;
  switchs: number;
  weeklyPackageReceivedAt?: SdkType9;
  freePackageReceivedAt?: SdkType9;
  normalStorageMB: number;
  archiveStorageMB: number;
  regionId: string;
  storageProfile?: SdkType9;
  extra?: SdkType105;
  rowVersion: number;
  deletedAt?: SdkType9;
  readonly createdAt: string;
  readonly updatedAt: string;
};

type SdkType2021 = SdkType2022[];

type SdkType2020 = { rows: SdkType2021; count: number };

type SdkType2023 = {
  spaceId: string;
  _startIndex: number;
  _maxResults: number;
};

type SdkType2027 = "credit" | "spark";

type SdkType2028 =
  | "storage"
  | "ttaskBase"
  | "ttaskMeter"
  | "ttaskConsume"
  | "translation"
  | "toolbox"
  | "layoutDeck"
  | "storyline"
  | "caseDownload"
  | "imageGeneration"
  | "materialConversion"
  | "delivery"
  | "gift"
  | "caseApprovePass"
  | "addPage"
  | "reLayoutPage"
  | "smartLayout"
  | "visualImageLayout"
  | "htmlLayout"
  | "fixHtmlSlide"
  | "addCustomTemplate";

type SdkType2033 = { packageId: string; amount: number };

type SdkType2032 = SdkType2033[];

type SdkType2031 = null | string | number | false | true | SdkType2032;

type SdkType2030 = { [key: string]: SdkType2031 };

type SdkType2029 = undefined | null | SdkType2030;

type SdkType2026 = {
  id: string;
  spaceId: string;
  packageId: string;
  type: SdkType2027;
  name?: SdkType9;
  action: SdkType2028;
  amount: number;
  targetType?: SdkType9;
  targetId?: SdkType9;
  extra?: SdkType2029;
  creatorId: string;
  createdAt: string;
};

type SdkType2025 = SdkType2026[];

type SdkType2024 = { rows: SdkType2025; count: number };

type SdkType2034 = {
  spaceId: string;
  _startIndex: number;
  _maxResults: number;
};

type SdkType2038 =
  | undefined
  | null
  | "freeNewbie"
  | "weekly"
  | "caseApprovePass"
  | "invite"
  | "beInvite"
  | "normal"
  | "credit_charge_10"
  | "credit_charge_30"
  | "credit_charge_100"
  | "credit_charge_300"
  | "credit_charge_1000"
  | "subscription_month_starter_t1"
  | "subscription_month_starter_t2"
  | "subscription_month_pro_t1"
  | "subscription_month_pro_t2"
  | "subscription_month_pro_t3"
  | "subscription_year_starter_t1"
  | "subscription_year_starter_t2"
  | "subscription_year_pro_t1"
  | "subscription_year_pro_t2"
  | "subscription_year_pro_t3";

type SdkType2037 = {
  id: string;
  spaceId: string;
  type: SdkType2027;
  goodsId?: SdkType2038;
  goodsName?: SdkType9;
  orderId?: SdkType9;
  initAmount: number;
  amount: number;
  startTime: string;
  endTime: string;
  createdAt: string;
  updatedAt: string;
};

type SdkType2036 = SdkType2037[];

type SdkType2035 = { rows: SdkType2036; count: number };

type SdkType2039 = { id: string; name: string };

type SdkType2041 = { spaceId: string; requestKey: string };

type SdkType2042 = { waiveUnits?: SdkType7; waivePlanEnd?: SdkType7 };

type SdkType2040 = SdkType2041 & SdkType2042;

type SdkType2044 = {
  name: string;
  size: number;
  path: string;
  type?: SdkType7;
};

type SdkType2043 = { id: string; avatar: SdkType2044 };

type SdkType2048 = "creator" | "user";

type SdkType2047 = SdkType2048[];

type SdkType2046 = undefined | SdkType2047;

type SdkType2045 = {
  spaceId: string;
  _includes?: SdkType2046;
  _startIndex: number;
  _maxResults: number;
};

type SdkType2050 = SdkType2018[];

type SdkType2049 = { rows: SdkType2050; count: number };

type SdkType2051 = { spaceId: string; userId: string; role: SdkType1985 };

type SdkType2053 = "activated" | "suspended";

type SdkType2052 = { spaceId: string; userId: string; status: SdkType2053 };

type SdkType2054 = { spaceId: string; userId: string };

type SdkType2055 = { spaceId: string; userId: string };

type SdkType2056 = { spaceId: string; userId: string; name: string };

type SdkType2057 = { spaceId: string; userId: string; avatar: SdkType2044 };

type SdkType2058 = {
  spaceId: string;
  goodsId: SdkType944;
  successURL: string;
  cancelURL: string;
};

type SdkType2059 = {
  paymentURL: SdkType12;
  id: string;
  spaceId: string;
  customerId?: SdkType9;
  subscriptionId?: SdkType9;
  goodsId: SdkType76;
  outTradeNo?: SdkType9;
  status: SdkType77;
  platform: SdkType78;
  platformData: string;
  amount: number;
  currency: SdkType79;
  credits: number;
  sparks: number;
  days: number;
  finishedAt?: SdkType9;
  closedAt?: SdkType9;
  refundedAt?: SdkType9;
  invoiceSubject?: SdkType9;
  generationId?: SdkType9;
  invoiced?: SdkType8;
  creatorId: string;
  createdAt: string;
  updatedAt: string;
};

type SdkType2060 = {
  id: string;
  object: string;
  api_version: string;
  created: number;
  data: object;
};

type SdkType2062 = { name: string; spaceId: string };

type SdkType2063 = { color?: SdkType899 };

type SdkType2061 = SdkType2062 & SdkType2063;

type SdkType2065 =
  | null
  | "blue"
  | "gray"
  | "green"
  | "orange"
  | "purple"
  | "red"
  | "yellow";

type SdkType2064 = {
  name: string;
  color: SdkType2065;
  id: string;
  rowVersion: number;
};

type SdkType2067 = { spaceId: string };

type SdkType2068 = {};

type SdkType2066 = SdkType2067 & SdkType2068;

type SdkType2069 = { tagIds: SdkType674; rowVersion: number };

type SdkType2071 = { spaceId: string };

type SdkType2072 = {};

type SdkType2070 = SdkType2071 & SdkType2072;

type SdkType2074 = SdkType2064[];

type SdkType2073 = { rows: SdkType2074; count: number; canManage: boolean };

type SdkType2076 = {
  name: string;
  color: SdkType2065;
  spaceId: string;
  tagId: string;
  expectedRowVersion: number;
};

type SdkType2077 = {};

type SdkType2075 = SdkType2076 & SdkType2077;

type SdkType2079 = {
  spaceId: string;
  tagId: string;
  expectedRowVersion: number;
};

type SdkType2080 = {};

type SdkType2078 = SdkType2079 & SdkType2080;

type SdkType2081 = { ok: true };

type SdkType2083 = {
  spaceId: string;
  tagIds: SdkType893;
  expectedRowVersion: number;
};

type SdkType2084 = {};

type SdkType2082 = SdkType2083 & SdkType2084;

type SdkType2087 = "create" | "disable" | "list";

type SdkType2088 = "all" | "mine";

type SdkType2086 = {
  spaceId: string;
  operation: SdkType2087;
  scope: SdkType2088;
  planId: string;
};

type SdkType2090 = undefined | 3 | 24 | 48;

type SdkType2089 = {
  fileId?: SdkType7;
  id?: SdkType7;
  label?: SdkType7;
  ttl?: SdkType2090;
  allowDownload?: SdkType8;
  allowFeedback?: SdkType8;
  confirmed?: SdkType8;
};

type SdkType2085 = SdkType2086 & SdkType2089;

type SdkType2093 = {
  id: string;
  url?: SdkType7;
  reused?: SdkType8;
  label: SdkType12;
  expiresAt: string;
  allowDownload: boolean;
  allowFeedback: boolean;
  fileId: string;
  mine: boolean;
};

type SdkType2092 = SdkType2093[];

type SdkType2091 = {
  spaceId: string;
  fileId?: SdkType7;
  operation: SdkType2087;
  scope: SdkType2088;
  planId: string;
  changed: boolean;
  requiresConfirmation: boolean;
  rows: SdkType2092;
  deletedCount?: SdkType18;
};

type SdkType2095 = { spaceId: string; fileId: string };

type SdkType2096 = {
  idempotencyKey?: SdkType7;
  ttl?: SdkType2090;
  label?: SdkType7;
  allowDownload?: SdkType8;
  allowFeedback?: SdkType8;
};

type SdkType2094 = SdkType2095 & SdkType2096;

type SdkType2097 = {
  id: string;
  url: string;
  reused?: SdkType8;
  label: SdkType12;
  expiresAt: string;
  allowDownload: boolean;
  allowFeedback: boolean;
};

type SdkType2099 = { id: string; spaceId: string; fileId: string };

type SdkType2100 = {};

type SdkType2098 = SdkType2099 & SdkType2100;

type SdkType2101 = {
  id: string;
  url: string;
  label: SdkType12;
  expiresAt: string;
  allowDownload: boolean;
  allowFeedback: boolean;
};

type SdkType2103 = {
  planId: string;
  scope: SdkType2088;
  spaceId: string;
  fileId: string;
};

type SdkType2104 = { confirmed?: SdkType8 };

type SdkType2102 = SdkType2103 & SdkType2104;

type SdkType2105 = { deletedCount: number };

type SdkType2107 = { spaceId: string; fileId: string };

type SdkType2108 = {};

type SdkType2106 = SdkType2107 & SdkType2108;

type SdkType2111 = {
  id: string;
  url: string;
  label: SdkType12;
  expiresAt: string;
  allowDownload: boolean;
  allowFeedback: boolean;
};

type SdkType2110 = SdkType2111[];

type SdkType2109 = { rows: SdkType2110 };

type SdkType2113 = { id: string; spaceId: string; fileId: string };

type SdkType2114 = {
  idempotencyKey?: SdkType7;
  ttl?: SdkType2090;
  label?: SdkType7;
  allowDownload?: SdkType8;
  allowFeedback?: SdkType8;
};

type SdkType2112 = SdkType2113 & SdkType2114;

type SdkType2115 = {
  id: string;
  url: string;
  label: SdkType12;
  expiresAt: string;
  allowDownload: boolean;
  allowFeedback: boolean;
};

type SdkType2117 = { spaceId: string; fileId: string; id: string };

type SdkType2118 = {};

type SdkType2116 = SdkType2117 & SdkType2118;

type SdkType2119 = { deletedCount: number };

type SdkType2121 = {
  spaceId: string;
  operation: SdkType2087;
  scope: SdkType2088;
};

type SdkType2122 = {
  fileId?: SdkType7;
  id?: SdkType7;
  label?: SdkType7;
  ttl?: SdkType2090;
  allowDownload?: SdkType8;
  allowFeedback?: SdkType8;
};

type SdkType2120 = SdkType2121 & SdkType2122;

type SdkType2124 = { token: string; readingId: string };

type SdkType2125 = {};

type SdkType2123 = SdkType2124 & SdkType2125;

type SdkType2126 = { url: string; filename?: SdkType7 };

type SdkType2128 = { token: string };

type SdkType2129 = { describe?: SdkType8 };

type SdkType2127 = SdkType2128 & SdkType2129;

type SdkType2132 = {
  page: number;
  url: string;
  width?: SdkType18;
  height?: SdkType18;
};

type SdkType2131 = SdkType2132[];

type SdkType2130 = {
  readingKind?: SdkType7;
  totalPages?: SdkType18;
  previewPages?: SdkType18;
  deck?: SdkType1808;
  title: string;
  readingId: string;
  unavailable: boolean;
  allowDownload: boolean;
  allowFeedback: boolean;
  pages: SdkType2131;
};

type SdkType2134 = {
  token: string;
  readingId: string;
  nickname: string;
  content: string;
};

type SdkType2138 = { page: number };

type SdkType2139 = {};

type SdkType2137 = SdkType2138 & SdkType2139;

type SdkType2136 = undefined | SdkType2137;

type SdkType2135 = { anchor?: SdkType2136 };

type SdkType2133 = SdkType2134 & SdkType2135;

type SdkType2140 = { id: string };

type SdkType2142 = { token: string; readingId: string };

type SdkType2143 = { screenshots?: SdkType8 };

type SdkType2141 = SdkType2142 & SdkType2143;

type SdkType2145 = undefined | SdkType2131;

type SdkType2144 = {
  kind: string;
  pages?: SdkType2145;
  language?: SdkType7;
  url?: SdkType7;
  deck?: SdkType1808;
};

type SdkType2155 = 0[];

type SdkType2154 = { source: SdkType2155 };

type SdkType2156 = {};

type SdkType2153 = SdkType2154 & SdkType2156;

type SdkType2152 = { input_mode: "upload_files"; inputs: SdkType2153 };

type SdkType2157 = { params?: SdkType1123 };

type SdkType2151 = SdkType2152 & SdkType2157;

type SdkType2150 = { payload: SdkType2151; file_count: 1 };

type SdkType2158 = {};

type SdkType2149 = SdkType2150 & SdkType2158;

type SdkType2148 = SdkType2149[];

type SdkType2147 = { toolId: string; jobs: SdkType2148 };

type SdkType2159 = { spaceId?: SdkType7 };

type SdkType2146 = SdkType2147 & SdkType2159;

type SdkType2162 = string[];

type SdkType2161 = { job_ids: SdkType2162 };

type SdkType2163 = { poll_after_ms: number };

type SdkType2160 = { data: SdkType2161; meta: SdkType2163 };

type SdkType2165 = { toolId: string };

type SdkType2166 = {};

type SdkType2164 = SdkType2165 & SdkType2166;

type SdkType2169 = { version: string; units: string; credits: number };

type SdkType2170 = { method: string; version: number };

type SdkType2168 = {
  tool_id: string;
  enabled: boolean;
  params: SdkType106;
  policy: SdkType106;
  policy_defaults: SdkType106;
  price: SdkType2169;
  required_slave_capability: SdkType2170;
};

type SdkType2167 = { data: SdkType2168 };

type SdkType2173 = "upload_files" | "upload_zip" | "url";

type SdkType2175 = {};

type SdkType2178 = number[];

type SdkType2177 = undefined | SdkType2178;

type SdkType2179 = undefined | 0;

type SdkType2176 = {
  source?: SdkType2177;
  package?: SdkType2179;
  url?: SdkType7;
};

type SdkType2174 = SdkType2175 & SdkType2176;

type SdkType2172 = {
  toolId: string;
  input_mode: SdkType2173;
  inputs: SdkType2174;
};

type SdkType2180 = { params?: SdkType1123; spaceId?: SdkType7 };

type SdkType2171 = SdkType2172 & SdkType2180;

type SdkType2182 = { job_id: string; status: "queued" };

type SdkType2181 = { data: SdkType2182; meta: SdkType2163 };

type SdkType2184 = { toolId: string; jobId: string };

type SdkType2185 = {};

type SdkType2183 = SdkType2184 & SdkType2185;

type SdkType2187 = { toolId: string; jobId: string };

type SdkType2188 = { billingSpaceId?: SdkType7 };

type SdkType2186 = SdkType2187 & SdkType2188;

type SdkType2192 = "full" | "partial";

type SdkType2194 = string[];

type SdkType2193 = undefined | SdkType2194;

type SdkType2196 = {
  name: string;
  filename: string;
  content_type: string;
  size_bytes: number;
  download_url: string;
  expires_at: string;
};

type SdkType2195 = SdkType2196[];

type SdkType2191 = {
  status: SdkType2192;
  warnings?: SdkType2193;
  outputs: SdkType2195;
};

type SdkType2190 = { result: SdkType2191; delivery_remaining: number };

type SdkType2189 = { data: SdkType2190 };

type SdkType2199 = "failed" | "processing" | "queued" | "succeeded";

type SdkType2201 = { code: string };

type SdkType2200 = null | SdkType2201;

type SdkType2198 = {
  job_id: string;
  status: SdkType2199;
  progress: SdkType127;
  error: SdkType2200;
  expires_at: string;
  delivery_count: number;
  delivery_limit: 5;
  delivery_remaining: number;
};

type SdkType2197 = { data: SdkType2198; meta: SdkType2163 };

type SdkType2203 = {
  toolId: string;
  event: "unsupported_format_selected";
  extension: string;
};

type SdkType2204 = {};

type SdkType2202 = SdkType2203 & SdkType2204;

type SdkType2206 = { toolId: string; spaceId: string };

type SdkType2207 = { cursor?: SdkType7 };

type SdkType2205 = SdkType2206 & SdkType2207;

type SdkType2210 = SdkType2198[];

type SdkType2209 = { items: SdkType2210; next_cursor: SdkType12 };

type SdkType2208 = { data: SdkType2209 };

type SdkType2212 = { spaceId: string; idempotencyKey: string };

type SdkType2213 = {
  name?: SdkType7;
  bytes?: SdkType18;
  fileId?: SdkType7;
  revisionId?: SdkType7;
  sampleId?: SdkType7;
};

type SdkType2211 = SdkType2212 & SdkType2213;

type SdkType2216 = { url: string; method: string; headers: SdkType106 };

type SdkType2215 = undefined | SdkType2216;

type SdkType2214 = { id: string; upload?: SdkType2215 };

type SdkType2218 = { spaceId: string; id: string };

type SdkType2219 = {};

type SdkType2217 = SdkType2218 & SdkType2219;

type SdkType2221 = { spaceId: string; id: string };

type SdkType2222 = {};

type SdkType2220 = SdkType2221 & SdkType2222;

type SdkType2224 = "Pro" | "Standard";

type SdkType2225 = string[];

type SdkType2223 = {
  id: string;
  name: string;
  status: string;
  expires: string;
  progress: number;
  from: string;
  to: string;
  version: number;
  trial: boolean;
  credits: number;
  builds: number;
  dirty: boolean;
  sample: boolean;
  error?: SdkType7;
  model: SdkType2224;
  imageTranslate: boolean;
  useGlossary: boolean;
  tokens: number;
  images: number;
  pages: number;
  translatedImages: number;
  sourceUrl?: SdkType7;
  targetUrl?: SdkType7;
  before: SdkType2225;
  after: SdkType2225;
  canFull: boolean;
  canGlossary: boolean;
  canEdit: boolean;
};

type SdkType2227 = { spaceId: string; id: string };

type SdkType2228 = {};

type SdkType2226 = SdkType2227 & SdkType2228;

type SdkType2231 = { page: number; source: string; target: string };

type SdkType2230 = SdkType2231[];

type SdkType2229 = { rows: SdkType2230; version: number };

type SdkType2234 = "source" | "target";

type SdkType2233 = { spaceId: string; id: string; kind: SdkType2234 };

type SdkType2235 = {};

type SdkType2232 = SdkType2233 & SdkType2235;

type SdkType2236 = { url?: SdkType7; name: string; processing: boolean };

type SdkType2238 = { spaceId: string; id: string };

type SdkType2239 = {};

type SdkType2237 = SdkType2238 & SdkType2239;

type SdkType2240 = { rating: string; reasons: SdkType2225; comment: string };

type SdkType2242 = { spaceId: string };

type SdkType2243 = { offset?: SdkType18 };

type SdkType2241 = SdkType2242 & SdkType2243;

type SdkType2246 = {
  id: string;
  name: string;
  status: string;
  expires: string;
  progress: number;
  from: string;
  to: string;
  version: number;
  trial: boolean;
  credits: number;
  builds: number;
  dirty: boolean;
  sample: boolean;
  error?: SdkType7;
  model: SdkType2224;
  imageTranslate: boolean;
  useGlossary: boolean;
  tokens: number;
  images: number;
  pages: number;
  translatedImages: number;
};

type SdkType2245 = SdkType2246[];

type SdkType2244 = {
  rows: SdkType2245;
  count: number;
  uploadMB: number;
  pages: number;
};

type SdkType2251 = { index: number; text: string };

type SdkType2252 = {};

type SdkType2250 = SdkType2251 & SdkType2252;

type SdkType2249 = SdkType2250[];

type SdkType2248 = {
  spaceId: string;
  id: string;
  changes: SdkType2249;
  version: number;
};

type SdkType2253 = {};

type SdkType2247 = SdkType2248 & SdkType2253;

type SdkType2255 = { spaceId: string; id: string };

type SdkType2256 = {};

type SdkType2254 = SdkType2255 & SdkType2256;

type SdkType2258 = { spaceId: string; id: string };

type SdkType2259 = {};

type SdkType2257 = SdkType2258 & SdkType2259;

type SdkType2261 = { spaceId: string };

type SdkType2262 = {};

type SdkType2260 = SdkType2261 & SdkType2262;

type SdkType2265 = { id: string; name: string };

type SdkType2264 = SdkType2265[];

type SdkType2263 = { rows: SdkType2264 };

type SdkType2267 = {
  spaceId: string;
  id: string;
  kind: SdkType2234;
  name: string;
  version: number;
  idempotencyKey: string;
};

type SdkType2268 = { folderId?: SdkType7 };

type SdkType2266 = SdkType2267 & SdkType2268;

type SdkType2269 = {
  fileId?: SdkType7;
  uploadId?: SdkType7;
  processing: boolean;
};

type SdkType2271 = {
  spaceId: string;
  id: string;
  from: SdkType793;
  to: SdkType793;
  model: SdkType2224;
  imageTranslate: boolean;
  useGlossary: boolean;
  idempotencyKey: string;
};

type SdkType2272 = {};

type SdkType2270 = SdkType2271 & SdkType2272;

type SdkType2275 = "down" | "up";

type SdkType2276 = string[];

type SdkType2274 = {
  rating: SdkType2275;
  reasons: SdkType2276;
  comment: string;
  spaceId: string;
  id: string;
};

type SdkType2277 = {};

type SdkType2273 = SdkType2274 & SdkType2277;

type SdkType2279 = {
  spaceId: string;
  targetType: SdkType15;
  targetId: string;
  expectedRowVersion: number;
};

type SdkType2280 = { recursive?: SdkType8 };

type SdkType2278 = SdkType2279 & SdkType2280;

type SdkType2282 = { spaceId: string };

type SdkType2283 = { cursor?: SdkType7; limit?: SdkType18 };

type SdkType2281 = SdkType2282 & SdkType2283;

type SdkType2285 = SdkType730[];

type SdkType2284 = { items: SdkType2285; nextCursor: SdkType12 };

type SdkType2287 = {
  spaceId: string;
  entryId: string;
  expectedRowVersion: number;
};

type SdkType2288 = {};

type SdkType2286 = SdkType2287 & SdkType2288;

type SdkType2289 = { targetType: SdkType15; targetId: string };

type SdkType2291 = {
  spaceId: string;
  name: string;
  bytes: number;
  sha256: string;
  expectedCurrentRevisionId: SdkType12;
};

type SdkType2292 = {
  fileId?: SdkType7;
  mediaType?: SdkType7;
  documentMetadata?: SdkType642;
  multipart?: SdkType8;
  idempotencyKey?: SdkType7;
};

type SdkType2290 = SdkType2291 & SdkType2292;

type SdkType2295 = { url: string; method: string; headers: SdkType106 };

type SdkType2294 = undefined | SdkType2295;

type SdkType2298 = { number: number; etag: string };

type SdkType2297 = SdkType2298[];

type SdkType2296 = undefined | SdkType2297;

type SdkType2293 = {
  id: string;
  spaceId: string;
  targetFileId: SdkType12;
  expectedCurrentRevisionId?: SdkType9;
  name: string;
  bytes: number;
  status: string;
  expectedSha256?: SdkType9;
  expiredAt?: SdkType9;
  errorCode?: SdkType9;
  committedRevisionId?: SdkType9;
  createdAt: string;
  updatedAt: string;
  multipart?: SdkType8;
  upload?: SdkType2294;
  parts?: SdkType2296;
};

type SdkType2300 = { spaceId: string; id: string };

type SdkType2305 = { number: number; etag: string };

type SdkType2306 = {};

type SdkType2304 = SdkType2305 & SdkType2306;

type SdkType2303 = SdkType2304[];

type SdkType2302 = undefined | SdkType2303;

type SdkType2301 = { parts?: SdkType2302 };

type SdkType2299 = SdkType2300 & SdkType2301;

type SdkType2308 = { spaceId: string; id: string };

type SdkType2309 = {};

type SdkType2307 = SdkType2308 & SdkType2309;

type SdkType2312 = number[];

type SdkType2311 = { spaceId: string; id: string; partNumbers: SdkType2312 };

type SdkType2313 = {};

type SdkType2310 = SdkType2311 & SdkType2313;

type SdkType2316 = {
  number: number;
  url: string;
  method: string;
  headers?: SdkType647;
};

type SdkType2315 = SdkType2316[];

type SdkType2314 = { id: string; parts: SdkType2315 };

type SdkType2318 = { spaceId: string; id: string };

type SdkType2319 = {};

type SdkType2317 = SdkType2318 & SdkType2319;

type SdkType2320 = {
  id: string;
  mobile: string;
  oldCode?: SdkType7;
  newCode: string;
};

type SdkType2321 = { id: string; value: SdkType82 };

type SdkType2322 = { id: string; value: SdkType102 };

type SdkType2323 = { id: string };

type SdkType2325 = { amount: number; initAmount: number };

type SdkType2324 = {
  credits: SdkType2325;
  id: string;
  clerkUserId?: SdkType9;
  isGuest: boolean;
  spaceIds: SdkType115;
  lastBoughtAt?: SdkType9;
  expiredAt?: SdkType9;
  name: string;
  avatar: string;
  avatarURL?: SdkType9;
  renamedAt?: SdkType9;
  avatarModifiedAt?: SdkType9;
  wechatUnionId?: SdkType9;
  mobileCountryCode?: SdkType9;
  mobile?: SdkType9;
  email?: SdkType9;
  status: SdkType102;
  role: SdkType82;
  loginTimes: number;
  referrerUserId?: SdkType9;
  referrerDeviceType?: SdkType9;
  lastSignedAt?: SdkType7;
  clientIp?: SdkType9;
  country?: SdkType9;
  province?: SdkType9;
  city?: SdkType9;
  distributorId?: SdkType9;
  activeAt?: SdkType9;
  deletedAt?: SdkType9;
  deletorId?: SdkType9;
  lang: SdkType116;
  wechatAccount?: SdkType117;
  createdAt: string;
  updatedAt: string;
};

type SdkType2326 = { _startIndex: number; _maxResults: number };

type SdkType2327 = { rows: SdkType113; count: number };

type SdkType2328 = {
  _full: string;
  deviceId?: SdkType7;
  deviceType?: SdkType360;
  referrerUserId?: SdkType7;
};

type SdkType2329 = {
  id: string;
  clerkUserId?: SdkType9;
  isGuest: boolean;
  name: string;
  avatar: string;
  role: SdkType82;
  preferredSpaceId: SdkType12;
};

type SdkType2330 = { id: string; lang: SdkType116 };

type SdkType2331 = { userId: string };

type SdkType2332 = { success: boolean };

type SdkType2333 = {
  timestamp: string;
  nonce: string;
  signature: string;
  echostr?: SdkType7;
  __raw?: SdkType7;
};

type SdkType2335 = { uid: string; verifier: string };

type SdkType2336 = {};

type SdkType2334 = SdkType2335 & SdkType2336;

type SdkType2337 = { cancelled: true };

type SdkType2338 = { url: string; deviceType?: SdkType360 };

type SdkType2339 = {
  nonceStr: string;
  timestamp: number;
  signature: string;
  appId: string;
};

type SdkType2340 = { [key: string]: never };

type SdkType2341 = { official: boolean; website: boolean };

type SdkType2343 = {};

type SdkType2344 = { _?: SdkType18; deviceType?: SdkType360 };

type SdkType2342 = SdkType2343 & SdkType2344;

type SdkType2345 = {
  uid: string;
  url: string;
  verifier: string;
  expiresAt: number;
};

type SdkType2347 = {};

type SdkType2348 = { returnTo?: SdkType7 };

type SdkType2346 = SdkType2347 & SdkType2348;

type SdkType2349 = {
  state: string;
  verifier: string;
  expiresAt: number;
  appId: string;
  redirectUri: string;
};

type SdkType2351 = { state: string; verifier: string; code: string };

type SdkType2352 = {};

type SdkType2350 = SdkType2351 & SdkType2352;

type SdkType2353 = { token: string; returnTo: string };
export type DeckflowApi = {
  "accessGrant.add": { params: SdkType1; result: SdkType10 };
  "accessGrant.apply": { params: SdkType13; result: SdkType20 };
  "accessGrant.candidates": { params: SdkType36; result: SdkType39 };
  "accessGrant.effective": { params: SdkType36; result: SdkType42 };
  "accessGrant.list": { params: SdkType47; result: SdkType50 };
  "accessGrant.modify": { params: SdkType51; result: SdkType10 };
  "accessGrant.remove": { params: SdkType54; result: null };
  "accessGrant.review": { params: SdkType57; result: SdkType20 };
  "admin.albumReports": { params: SdkType61; result: SdkType64 };
  "admin.delCache": { params: SdkType68; result: void };
  "admin.deletionReviews": { params: SdkType61; result: SdkType69 };
  "admin.orders": { params: SdkType72; result: SdkType73 };
  "admin.resolveDeletionReview": { params: SdkType86; result: SdkType90 };
  "admin.restoreAlbum": { params: SdkType92; result: SdkType95 };
  "admin.shareReports": { params: SdkType61; result: SdkType96 };
  "admin.space": { params: SdkType99; result: SdkType100 };
  "admin.spaces": { params: SdkType107; result: SdkType108 };
  "admin.users": { params: SdkType111; result: SdkType112 };
  "album.add": { params: SdkType122; result: SdkType106 };
  "album.adjust": { params: SdkType146; result: SdkType106 };
  "album.batch": { params: SdkType149; result: SdkType106 };
  "album.customers": { params: SdkType152; result: SdkType106 };
  "album.detail": { params: SdkType155; result: SdkType106 };
  "album.events": { params: SdkType158; result: SdkType106 };
  "album.findCustomerUser": { params: SdkType161; result: SdkType106 };
  "album.history": { params: SdkType164; result: SdkType106 };
  "album.impact": { params: SdkType167; result: SdkType106 };
  "album.levels": { params: SdkType170; result: SdkType106 };
  "album.list": { params: SdkType173; result: SdkType106 };
  "album.metrics": { params: SdkType176; result: SdkType106 };
  "album.modify": { params: SdkType179; result: SdkType106 };
  "album.pause": { params: SdkType182; result: SdkType106 };
  "album.prepare": { params: SdkType185; result: SdkType106 };
  "album.remove": { params: SdkType188; result: SdkType106 };
  "album.removeLevel": { params: SdkType191; result: SdkType106 };
  "album.resume": { params: SdkType194; result: SdkType106 };
  "album.revoke": { params: SdkType197; result: SdkType106 };
  "album.revokeVoucher": { params: SdkType200; result: SdkType106 };
  "album.saveCustomer": { params: SdkType203; result: SdkType106 };
  "album.saveLevel": { params: SdkType207; result: SdkType106 };
  "album.stop": { params: SdkType210; result: SdkType106 };
  "album.subscriptions": { params: SdkType213; result: SdkType216 };
  "album.voucherCode": { params: SdkType223; result: SdkType106 };
  "album.vouchers": { params: SdkType226; result: SdkType106 };
  "albumPayment.checkout": { params: SdkType229; result: SdkType106 };
  "albumPayment.order": { params: SdkType233; result: SdkType106 };
  "albumPayment.orders": { params: SdkType236; result: SdkType106 };
  "albumPayment.refund": { params: SdkType239; result: SdkType106 };
  "albumPayment.refunds": { params: SdkType252; result: SdkType106 };
  "albumPublic.claim": { params: SdkType255; result: SdkType258 };
  "albumPublic.detail": { params: SdkType261; result: SdkType264 };
  "albumPublic.directory": { params: SdkType277; result: SdkType280 };
  "albumPublic.download": { params: SdkType284; result: SdkType287 };
  "albumPublic.redeem": { params: SdkType288; result: SdkType258 };
  "albumPublic.report": { params: SdkType291; result: SdkType295 };
  "albumPublic.subscribe": { params: SdkType296; result: SdkType258 };
  "albumPublic.subscription": { params: SdkType299; result: SdkType258 };
  "albumPublic.view": { params: SdkType302; result: SdkType305 };
  "apiKey.add": { params: SdkType311; result: SdkType315 };
  "apiKey.list": { params: SdkType316; result: SdkType319 };
  "apiKey.remove": { params: SdkType322; result: null };
  "artifact.content": { params: SdkType325; result: SdkType328 };
  "artifact.detail": { params: SdkType325; result: SdkType329 };
  "artifact.items": { params: SdkType325; result: SdkType330 };
  "artifact.list": { params: SdkType333; result: SdkType336 };
  "artifact.remove": { params: SdkType325; result: SdkType338 };
  "attachment.add": { params: SdkType339; result: SdkType342 };
  "attachment.list": { params: SdkType343; result: SdkType346 };
  "attachment.remove": { params: SdkType349; result: SdkType352 };
  "auditEvent.list": { params: SdkType353; result: SdkType356 };
  "auth.addByClerk": { params: SdkType359; result: SdkType361 };
  "auth.addByVerifyCode": { params: SdkType364; result: SdkType365 };
  "auth.addByWechat": { params: SdkType366; result: SdkType361 };
  "auth.checkSceneScan": { params: SdkType369; result: SdkType372 };
  "auth.detail": { params: unknown; result: SdkType374 };
  "auth.remove": { params: undefined; result: boolean };
  "authoring.add": { params: SdkType377; result: SdkType383 };
  "authoring.detail": { params: SdkType384; result: SdkType387 };
  "authoring.list": { params: SdkType390; result: SdkType394 };
  "authoring.outlineCancel": { params: SdkType397; result: SdkType400 };
  "authoring.outlineDetail": { params: SdkType402; result: SdkType405 };
  "authoring.outlineStart": { params: SdkType425; result: SdkType400 };
  "authoring.outlineUpdate": { params: SdkType438; result: SdkType450 };
  "authoring.update": { params: SdkType451; result: SdkType383 };
  "billing.admin": { params: SdkType454; result: SdkType455 };
  "billing.change": { params: SdkType484; result: SdkType486 };
  "billing.checkin": { params: SdkType491; result: SdkType456 };
  "billing.checkout": { params: SdkType492; result: SdkType496 };
  "billing.detail": { params: SdkType498; result: SdkType499 };
  "billing.records": { params: SdkType513; result: SdkType514 };
  "billing.rewards": { params: SdkType520; result: SdkType521 };
  "billing.traffic": { params: SdkType522; result: SdkType527 };
  "captcha.add": { params: SdkType530; result: SdkType531 };
  "cliAuth.cancel": { params: SdkType532; result: SdkType535 };
  "cliAuth.create": { params: SdkType537; result: SdkType541 };
  "cliAuth.decision": { params: SdkType542; result: SdkType547 };
  "cliAuth.detail": { params: SdkType548; result: SdkType551 };
  "cliAuth.exchange": { params: SdkType552; result: SdkType555 };
  "conversion.add": { params: SdkType560; result: SdkType569 };
  "conversion.content": { params: SdkType580; result: SdkType583 };
  "conversion.detail": { params: SdkType587; result: SdkType569 };
  "conversion.list": { params: SdkType590; result: SdkType593 };
  "conversion.retry": { params: SdkType587; result: SdkType569 };
  "conversion.screenshots": { params: SdkType599; result: SdkType596 };
  "deckOperation.detail": { params: SdkType602; result: SdkType603 };
  "deletionJob.detail": { params: SdkType604; result: SdkType338 };
  "demand.destroy": { params: SdkType607; result: SdkType608 };
  "demand.newEmail": { params: SdkType610; result: SdkType611 };
  "demand.newMobile": { params: SdkType612; result: SdkType613 };
  "demand.oldEmail": { params: SdkType614; result: SdkType615 };
  "demand.oldMobile": { params: SdkType616; result: SdkType617 };
  "demand.user": { params: SdkType618; result: SdkType619 };
  "demand.verify": { params: SdkType620; result: SdkType622 };
  "file.add": { params: SdkType623; result: SdkType643 };
  "file.capabilities": { params: SdkType649; result: SdkType652 };
  "file.content": { params: SdkType660; result: SdkType663 };
  "file.creationDetail": { params: SdkType664; result: SdkType667 };
  "file.detail": { params: SdkType669; result: SdkType672 };
  "file.discover": { params: SdkType677; result: SdkType685 };
  "file.download": { params: SdkType689; result: SdkType692 };
  "file.duplicate": { params: SdkType693; result: SdkType696 };
  "file.list": { params: SdkType697; result: SdkType703 };
  "file.modify": { params: SdkType706; result: SdkType714 };
  "file.move": { params: SdkType715; result: SdkType718 };
  "file.previews": { params: SdkType719; result: SdkType723 };
  "file.remove": { params: SdkType727; result: SdkType730 };
  "fileLink.addQuote": { params: SdkType731; result: SdkType734 };
  "fileLink.list": { params: SdkType736; result: SdkType740 };
  "fileLink.removeQuote": { params: SdkType743; result: null };
  "fileRef.add": { params: SdkType746; result: SdkType749 };
  "fileRef.list": { params: SdkType751; result: SdkType754 };
  "fileRef.remove": { params: SdkType756; result: SdkType759 };
  "folder.add": { params: SdkType760; result: SdkType763 };
  "folder.detail": { params: SdkType764; result: SdkType767 };
  "folder.list": { params: SdkType768; result: SdkType771 };
  "folder.modify": { params: SdkType774; result: SdkType777 };
  "folder.move": { params: SdkType778; result: SdkType781 };
  "folder.package": { params: SdkType782; result: any };
  "folder.packageSummary": { params: SdkType783; result: SdkType784 };
  "folder.remove": { params: SdkType788; result: SdkType730 };
  "glossary.add": { params: SdkType791; result: SdkType795 };
  "glossary.detail": { params: SdkType796; result: SdkType795 };
  "glossary.list": { params: SdkType799; result: SdkType802 };
  "glossary.modify": { params: SdkType804; result: SdkType795 };
  "glossary.remove": { params: SdkType807; result: SdkType810 };
  "glossary.removeByTargetLang": { params: SdkType811; result: SdkType810 };
  "home.index": { params: SdkType814; result: SdkType815 };
  "invite.remove": { params: SdkType847; result: void };
  "invite.resendInfo": { params: SdkType848; result: void };
  "library.archive": { params: SdkType849; result: SdkType858 };
  "library.archiveJob": { params: SdkType859; result: SdkType862 };
  "library.archiveLookup": { params: SdkType865; result: SdkType868 };
  "library.archivePreview": { params: SdkType873; result: SdkType876 };
  "library.compress": { params: SdkType877; result: SdkType880 };
  "library.listMarked": { params: SdkType881; result: SdkType884 };
  "library.batchApply": { params: BatchType891; result: BatchType905 };
  "library.batchReview": { params: BatchType911; result: BatchType918 };
  "library.setStar": { params: SdkType885; result: SdkType888 };
  "library.updateTags": { params: SdkType889; result: SdkType900 };
  "lifecycle.apply": { params: SdkType901; result: SdkType905 };
  "lifecycle.review": { params: SdkType918; result: SdkType905 };
  "my.addSpace": { params: SdkType921; result: SdkType922 };
  "my.respondSpaceInvite": { params: SdkType923; result: SdkType925 };
  "my.setPreferredSpace": { params: SdkType928; result: SdkType931 };
  "my.spaceInvites": { params: SdkType932; result: SdkType933 };
  "my.spaces": { params: SdkType937; result: SdkType938 };
  "order.addByAdmin": { params: SdkType941; result: SdkType942 };
  "order.addByAlipay": { params: SdkType943; result: SdkType947 };
  "order.addByWechat": { params: SdkType948; result: SdkType952 };
  "order.deliver": { params: SdkType955; result: SdkType956 };
  "order.detail": { params: SdkType957; result: SdkType958 };
  "order.setInvoice": { params: SdkType959; result: SdkType960 };
  "order.status": { params: SdkType961; result: SdkType962 };
  "payment.notifyFromAlipay": { params: SdkType964; result: SdkType966 };
  "payment.notifyFromWechat": { params: SdkType967; result: void };
  "permission.detail": { params: SdkType969; result: SdkType972 };
  "platform.addExtract": { params: SdkType974; result: SdkType980 };
  "platform.addRender": { params: SdkType981; result: SdkType980 };
  "platform.addTranslation": { params: SdkType986; result: SdkType980 };
  "platform.extractDetail": { params: SdkType991; result: SdkType994 };
  "platform.renderDetail": { params: SdkType1006; result: SdkType1010 };
  "platform.translationDetail": { params: SdkType991; result: SdkType1017 };
  "platform.translationDiff": { params: SdkType991; result: SdkType1020 };
  "platform.translationDownload": { params: SdkType991; result: SdkType1024 };
  "platform.translationModifyAfter": { params: SdkType1025; result: void };
  "region.list": { params: SdkType1033; result: SdkType1036 };
  "revision.add": { params: SdkType1039; result: SdkType1042 };
  "revision.content": { params: SdkType1044; result: SdkType1047 };
  "revision.detail": { params: SdkType1048; result: SdkType1042 };
  "revision.enableDeckPreview": { params: SdkType1051; result: any };
  "revision.list": { params: SdkType1052; result: SdkType1055 };
  "revision.members": { params: SdkType1058; result: SdkType1062 };
  "revision.parsed": { params: SdkType1068; result: SdkType1072 };
  "revision.presentation": { params: SdkType1082; result: SdkType1085 };
  "revision.remove": { params: SdkType1091; result: SdkType1094 };
  "revision.restore": { params: SdkType1095; result: SdkType1098 };
  "revisionFeedback.list": { params: SdkType1099; result: SdkType1102 };
  "revisionFeedback.remove": { params: SdkType1105; result: SdkType106 };
  "revisionFeedback.resolve": { params: SdkType1108; result: SdkType106 };
  "search.answer": { params: SdkType1111; result: SdkType1126 };
  "search.answerCoverage": { params: SdkType1245; result: SdkType1248 };
  "search.capabilities": { params: SdkType1250; result: SdkType1253 };
  "search.coverage": { params: SdkType1381; result: SdkType1136 };
  "search.deployment": { params: SdkType1384; result: SdkType1387 };
  "search.evidence": { params: SdkType1392; result: SdkType1399 };
  "search.find": { params: SdkType1409; result: SdkType1415 };
  "search.largest": { params: SdkType1444; result: SdkType1448 };
  "search.query": {
    params: SdkType1451;
    result: SdkType1415 & {
      searchFiles?: {
        id: string;
        spaceId: string;
        currentRevisionId: string | null;
        path: string | null;
        format: string | null;
      }[];
    };
  };
  "search.sections": { params: SdkType1455; result: SdkType1458 };
  "search.segment": { params: SdkType1462; result: SdkType1465 };
  "search.transcript": { params: SdkType1466; result: SdkType1469 };
  "search.usage": { params: SdkType1472; result: SdkType1475 };
  "searchIndex.detail": { params: SdkType1478; result: SdkType1481 };
  "searchIndex.list": { params: SdkType1514; result: SdkType1517 };
  "searchIndex.rebuild": { params: SdkType1519; result: SdkType1522 };
  "searchSetting.detail": { params: SdkType1523; result: SdkType1526 };
  "searchSetting.modify": { params: SdkType1535; result: SdkType1538 };
  "shareDomain.custom": { params: SdkType1539; result: SdkType1542 };
  "shareDomain.detail": { params: SdkType1549; result: SdkType1542 };
  "shareDomain.remove": { params: SdkType1552; result: SdkType1542 };
  "shareDomain.resolve": { params: SdkType1555; result: SdkType1559 };
  "shareDomain.subdomain": { params: SdkType1560; result: SdkType1542 };
  "shareDomain.verify": { params: SdkType1563; result: SdkType1542 };
  "sharePage.activity": { params: SdkType1566; result: SdkType1570 };
  "sharePage.add": { params: SdkType1573; result: SdkType1586 };
  "sharePage.addItem": { params: SdkType1592; result: SdkType1600 };
  "sharePage.attachments": { params: SdkType1603; result: SdkType1606 };
  "sharePage.audit": { params: SdkType1610; result: SdkType1613 };
  "sharePage.channelCost": { params: SdkType1616; result: SdkType1620 };
  "sharePage.configureGate": { params: SdkType1621; result: SdkType1644 };
  "sharePage.detail": { params: SdkType1645; result: SdkType1648 };
  "sharePage.earnings": { params: SdkType1661; result: SdkType1664 };
  "sharePage.editAttachments": { params: SdkType1669; result: SdkType1675 };
  "sharePage.grants": { params: SdkType1676; result: SdkType1679 };
  "sharePage.impact": { params: SdkType1682; result: SdkType1685 };
  "sharePage.importWhitelist": { params: SdkType1686; result: SdkType1689 };
  "sharePage.list": { params: SdkType1691; result: SdkType1694 };
  "sharePage.manageWhitelist": { params: SdkType1696; result: SdkType1702 };
  "sharePage.modify": { params: SdkType1703; result: SdkType1586 };
  "sharePage.modifyItem": { params: SdkType1708; result: SdkType1712 };
  "sharePage.modifyWhitelist": { params: SdkType1713; result: SdkType1719 };
  "sharePage.orders": { params: SdkType1720; result: SdkType1723 };
  "sharePage.prepare": { params: SdkType1726; result: SdkType1729 };
  "sharePage.preview": { params: SdkType1732; result: SdkType1736 };
  "sharePage.refund": { params: SdkType1741; result: SdkType1744 };
  "sharePage.remove": { params: SdkType1745; result: SdkType1586 };
  "sharePage.removeItem": { params: SdkType1748; result: SdkType1751 };
  "sharePage.reorder": { params: SdkType1752; result: SdkType1755 };
  "sharePage.restore": { params: SdkType1756; result: SdkType1586 };
  "sharePage.revoke": { params: SdkType1759; result: SdkType1762 };
  "sharePage.settlement": { params: SdkType1763; result: SdkType1767 };
  "sharePage.submissions": { params: SdkType1768; result: SdkType1771 };
  "sharePage.summary": { params: SdkType1774; result: SdkType1777 };
  "sharePage.whitelistRows": { params: SdkType1778; result: SdkType1781 };
  "sharePage.whitelists": { params: SdkType1785; result: SdkType1788 };
  "sharePublic.attachments": { params: SdkType1795; result: SdkType1606 };
  "sharePublic.createTransferTicket": {
    params: SdkType1798;
    result: SdkType1802;
  };
  "sharePublic.delivery": { params: SdkType1803; result: SdkType1807 };
  "sharePublic.document": { params: SdkType1816; result: SdkType1819 };
  "sharePublic.gates": { params: SdkType1828; result: SdkType1831 };
  "sharePublic.metadata": { params: SdkType1840; result: SdkType1843 };
  "sharePublic.open": { params: SdkType1847; result: SdkType1850 };
  "sharePublic.order": { params: SdkType1855; result: SdkType1858 };
  "sharePublic.recover": { params: SdkType1859; result: SdkType1863 };
  "sharePublic.report": { params: SdkType1865; result: SdkType1869 };
  "sharePublic.session": { params: SdkType1870; result: SdkType1873 };
  "sharePublic.unlock": { params: SdkType1874; result: SdkType1877 };
  "sharePublic.verify": { params: SdkType1879; result: SdkType1882 };
  "shareTransfer.claim": { params: SdkType1884; result: SdkType1887 };
  "shareTransfer.confirm": { params: SdkType1888; result: SdkType1891 };
  "slave.add": { params: SdkType1892; result: SdkType1896 };
  "slave.changeScopes": { params: SdkType1899; result: SdkType1905 };
  "slave.changeStatus": { params: SdkType1906; result: SdkType1905 };
  "slave.deploy": { params: SdkType1907; result: void };
  "slave.detail": { params: SdkType1908; result: SdkType1909 };
  "slave.envBatch": { params: SdkType1910; result: SdkType1913 };
  "slave.envControl": { params: SdkType1920; result: SdkType1913 };
  "slave.envDetail": { params: SdkType1910; result: SdkType1924 };
  "slave.envPublish": { params: SdkType1933; result: SdkType1944 };
  "slave.envReveal": { params: SdkType1947; result: SdkType1950 };
  "slave.envSync": { params: SdkType1951; result: SdkType1955 };
  "slave.list": { params: SdkType1957; result: SdkType1958 };
  "slave.modify": { params: SdkType1961; result: SdkType1905 };
  "slave.reload": { params: SdkType1965; result: void };
  "slave.remove": { params: SdkType1966; result: void };
  "slave.report": { params: SdkType1967; result: SdkType1973 };
  "slave.resetSecret": { params: SdkType1978; result: SdkType1979 };
  "slave.stop": { params: SdkType1980; result: void };
  "space.addInvite": { params: SdkType1981; result: SdkType1984 };
  "space.cancelDeletion": { params: SdkType1986; result: SdkType1989 };
  "space.changeStatus": { params: SdkType1993; result: SdkType1994 };
  "space.deletionPreflight": { params: SdkType1995; result: SdkType1989 };
  "space.deletionStatus": { params: SdkType1998; result: SdkType1989 };
  "space.detail": { params: SdkType2001; result: SdkType2002 };
  "space.invites": { params: SdkType2009; result: SdkType2012 };
  "space.joinByInviteCode": { params: SdkType2016; result: SdkType2017 };
  "space.list": { params: SdkType2019; result: SdkType2020 };
  "space.packageLogs": { params: SdkType2023; result: SdkType2024 };
  "space.packages": { params: SdkType2034; result: SdkType2035 };
  "space.receiveWeeklyPackage": { params: SdkType491; result: SdkType456 };
  "space.rename": { params: SdkType2039; result: SdkType1994 };
  "space.requestDeletion": { params: SdkType2040; result: SdkType1989 };
  "space.setAvatar": { params: SdkType2043; result: SdkType1994 };
  "space.users": { params: SdkType2045; result: SdkType2049 };
  "spaceUser.changeRole": { params: SdkType2051; result: boolean };
  "spaceUser.changeStatus": { params: SdkType2052; result: boolean };
  "spaceUser.detail": { params: SdkType2054; result: SdkType2018 };
  "spaceUser.remove": { params: SdkType2055; result: boolean };
  "spaceUser.rename": { params: SdkType2056; result: boolean };
  "spaceUser.setAvatar": { params: SdkType2057; result: SdkType2018 };
  "stripe.addOrder": { params: SdkType2058; result: SdkType2059 };
  "stripe.callback": { params: SdkType2060; result: void };
  "tag.add": { params: SdkType2061; result: SdkType2064 };
  "tag.getFavorites": { params: SdkType2066; result: SdkType2069 };
  "tag.list": { params: SdkType2070; result: SdkType2073 };
  "tag.modify": { params: SdkType2075; result: SdkType2064 };
  "tag.remove": { params: SdkType2078; result: SdkType2081 };
  "tag.setFavorites": { params: SdkType2082; result: SdkType2069 };
  "temporaryLink.apply": { params: SdkType2085; result: SdkType2091 };
  "temporaryLink.create": { params: SdkType2094; result: SdkType2097 };
  "temporaryLink.detail": { params: SdkType2098; result: SdkType2101 };
  "temporaryLink.disable": { params: SdkType2102; result: SdkType2105 };
  "temporaryLink.list": { params: SdkType2106; result: SdkType2109 };
  "temporaryLink.modify": { params: SdkType2112; result: SdkType2115 };
  "temporaryLink.remove": { params: SdkType2116; result: SdkType2119 };
  "temporaryLink.review": { params: SdkType2120; result: SdkType2091 };
  "temporaryPublic.download": { params: SdkType2123; result: SdkType2126 };
  "temporaryPublic.open": { params: SdkType2127; result: SdkType2130 };
  "temporaryPublic.submit": { params: SdkType2133; result: SdkType2140 };
  "temporaryPublic.view": { params: SdkType2141; result: SdkType2144 };
  "tool.batch": { params: SdkType2146; result: SdkType2160 };
  "tool.capabilities": { params: SdkType2164; result: SdkType2167 };
  "tool.create": { params: SdkType2171; result: SdkType2181 };
  "tool.delete": { params: SdkType2183; result: null };
  "tool.delivery": { params: SdkType2186; result: SdkType2189 };
  "tool.detail": { params: SdkType2183; result: SdkType2197 };
  "tool.formatInterest": { params: SdkType2202; result: null };
  "tool.list": { params: SdkType2205; result: SdkType2208 };
  "translation.add": { params: SdkType2211; result: SdkType2214 };
  "translation.complete": { params: SdkType2217; result: SdkType810 };
  "translation.detail": { params: SdkType2220; result: SdkType2223 };
  "translation.diff": { params: SdkType2226; result: SdkType2229 };
  "translation.down": { params: SdkType2232; result: SdkType2236 };
  "translation.feedback": { params: SdkType2237; result: SdkType2240 };
  "translation.list": { params: SdkType2241; result: SdkType2244 };
  "translation.modifyAfter": { params: SdkType2247; result: SdkType810 };
  "translation.remove": { params: SdkType2254; result: SdkType810 };
  "translation.resnapImage": { params: SdkType2257; result: SdkType810 };
  "translation.samples": { params: SdkType2260; result: SdkType2263 };
  "translation.save": { params: SdkType2266; result: SdkType2269 };
  "translation.start": { params: SdkType2270; result: SdkType810 };
  "translation.submitFeedback": { params: SdkType2273; result: SdkType810 };
  "trash.add": { params: SdkType2278; result: SdkType730 };
  "trash.list": { params: SdkType2281; result: SdkType2284 };
  "trash.purge": { params: SdkType2286; result: SdkType338 };
  "trash.restore": { params: SdkType2286; result: SdkType2289 };
  "uploadSession.add": { params: SdkType2290; result: SdkType2293 };
  "uploadSession.complete": { params: SdkType2299; result: SdkType2293 };
  "uploadSession.detail": { params: SdkType2307; result: SdkType2293 };
  "uploadSession.parts": { params: SdkType2310; result: SdkType2314 };
  "uploadSession.remove": { params: SdkType2317; result: null };
  "user.changeMobile": { params: SdkType2320; result: SdkType114 };
  "user.changeRole": { params: SdkType2321; result: SdkType114 };
  "user.changeStatus": { params: SdkType2322; result: SdkType114 };
  "user.detail": { params: SdkType2323; result: SdkType2324 };
  "user.list": { params: SdkType2326; result: SdkType2327 };
  "user.self": { params: SdkType2328; result: SdkType2329 };
  "user.setLang": { params: SdkType2330; result: SdkType114 };
  "user.unlinkWechat": { params: SdkType2331; result: SdkType2332 };
  "wechat.callback": { params: SdkType2333; result: string };
  "wechat.cancelLogin": { params: SdkType2334; result: SdkType2337 };
  "wechat.jsapiSignature": { params: SdkType2338; result: SdkType2339 };
  "wechat.loginOptions": { params: SdkType2340; result: SdkType2341 };
  "wechat.sceneQrcode": { params: SdkType2342; result: SdkType2345 };
  "wechat.websiteLogin": { params: SdkType2346; result: SdkType2349 };
  "wechat.websiteSession": { params: SdkType2350; result: SdkType2353 };
};
export type DeckbaseApi = DeckflowApi;
export type Method = keyof DeckflowApi;
export type Params<M extends Method> = DeckflowApi[M]["params"];
export type Result<M extends Method> = DeckflowApi[M]["result"];
export type Wire<T> = 0 extends 1 & T
  ? any
  : T extends Date
    ? string
    : T extends { toJSON: (...args: any[]) => infer R }
      ? Wire<R>
      : T extends readonly (infer I)[]
        ? "0" extends keyof T
          ? { [K in keyof T]: Wire<T[K]> }
          : Wire<I>[]
        : T extends object
          ? { [K in keyof T]: Wire<T[K]> }
          : T;
export interface RequestOptions {
  headers?: HeadersInit;
  signal?: AbortSignal;
  credentials?: RequestCredentials;
}
export interface RealtimeEvent {
  type: "ready" | "invalidate" | "resync" | "auth-expired" | "wechat-login";
  id?: string;
  domain?: string;
  spaceId?: string;
  resourceId?: string;
  fileId?: string;
  folderId?: string | null;
  revisionId?: string;
  access?: boolean;
}
export interface SubscribeEventsOptions {
  wechatLogin?: { uid: string; verifier: string };
  signal: AbortSignal;
  onEvent: (event: RealtimeEvent) => void;
  onState?: (state: "connecting" | "ready" | "offline") => void;
}

export type PlatformUploadMethod = Extract<
  Method,
  "platform.addRender" | "platform.addExtract" | "platform.addTranslation"
>;
export type PlatformUploadParams<M extends PlatformUploadMethod> = Omit<
  Params<M>,
  "fileId" | "fileURL"
> & { file: Blob; filename?: string };
export type ToolUploadMethod = Extract<Method, "tool.create" | "tool.batch">;
export interface ToolUploadFile {
  file: Blob;
  filename?: string;
}
export type AvatarMethod = Extract<
  Method,
  "space.setAvatar" | "spaceUser.setAvatar"
>;
export type AvatarParams<M extends AvatarMethod> = Omit<Params<M>, "avatar"> & {
  avatar: Blob;
  filename?: string;
};
export declare function createClient(
  baseURL: string,
  credential: string,
  request?: typeof fetch,
  clientUUID?: string,
): {
  call<M extends Method>(
    method: M,
    params: Params<M>,
    options?: RequestOptions,
  ): Promise<Result<M>>;
  subscribeEvents(options: SubscribeEventsOptions): Promise<void>;
  uploadPlatform<M extends PlatformUploadMethod>(
    method: M,
    params: PlatformUploadParams<M>,
    options?: RequestOptions,
  ): Promise<Result<M>>;
  uploadTool<M extends ToolUploadMethod>(
    method: M,
    params: Params<M>,
    files: readonly ToolUploadFile[],
    options?: RequestOptions,
  ): Promise<Result<M>>;
  uploadAvatar<M extends AvatarMethod>(
    method: M,
    params: AvatarParams<M>,
    options?: RequestOptions,
  ): Promise<Result<M>>;
};
