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
};

type SdkType559 = {
  status: "redeemed";
  mode: "apikey";
  credential: string;
  expiredAt: SdkType12;
  userId: string;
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

type SdkType683 = undefined | "<" | "<=" | "=" | ">" | ">=";

type SdkType679 = {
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
  name?: SdkType7;
  type?: SdkType7;
  createdAfter?: SdkType7;
  createdBefore?: SdkType7;
  modifiedAfter?: SdkType7;
  modifiedBefore?: SdkType7;
  bytes?: SdkType18;
  operator?: SdkType683;
};

type SdkType677 = SdkType678 & SdkType679;

type SdkType687 = "directory" | "file";

type SdkType686 = {
  id: string;
  kind: SdkType687;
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

type SdkType685 = SdkType686[];

type SdkType684 = {
  nextCursor: SdkType12;
  snapshot: string;
  items: SdkType685;
};

type SdkType689 = { spaceId: string; fileId: string; requestId: string };

type SdkType690 = { revisionId?: SdkType7; artifactId?: SdkType7 };

type SdkType688 = SdkType689 & SdkType690;

type SdkType691 = {
  downloadId: string;
  revisionId: string;
  url: string;
  filename?: SdkType7;
  expiresAt: string;
};

type SdkType693 = { spaceId: string; fileId: string; idempotencyKey: string };

type SdkType694 = {};

type SdkType692 = SdkType693 & SdkType694;

type SdkType695 = {
  fileId: string;
  name: string;
  folderId: SdkType12;
  sourceRevisionId: string;
};

type SdkType697 = { spaceId: string };

type SdkType699 = undefined | "folder" | "space";

type SdkType700 = undefined | "createdAt" | "name" | "updatedAt";

type SdkType701 = undefined | "asc" | "desc";

type SdkType698 = {
  _startIndex?: SdkType18;
  _maxResults?: SdkType18;
  folderId?: SdkType9;
  scope?: SdkType699;
  name?: SdkType7;
  format?: SdkType7;
  sortBy?: SdkType700;
  sortDirection?: SdkType701;
  updatedAfter?: SdkType7;
  updatedBefore?: SdkType7;
  createdAfter?: SdkType7;
  createdBefore?: SdkType7;
};

type SdkType696 = SdkType697 & SdkType698;

type SdkType704 = {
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

type SdkType703 = SdkType704[];

type SdkType702 = { count: number; rows: SdkType703 };

type SdkType706 = {
  spaceId: string;
  fileId: string;
  expectedRowVersion: number;
};

type SdkType708 = undefined | true;

type SdkType711 = { revisionId: string; artifactId: string };

type SdkType712 = { itemId?: SdkType7 };

type SdkType710 = SdkType711 & SdkType712;

type SdkType709 = undefined | SdkType710;

type SdkType707 = {
  zipPreviewDisabled?: SdkType708;
  avatarFileId?: SdkType141;
  previewCover?: SdkType709;
  name?: SdkType7;
  defaultEntrypoint?: SdkType18;
  description?: SdkType9;
  extra?: SdkType642;
};

type SdkType705 = SdkType706 & SdkType707;

type SdkType713 = {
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

type SdkType715 = {
  spaceId: string;
  fileId: string;
  expectedRowVersion: number;
  folderId: SdkType12;
};

type SdkType716 = {};

type SdkType714 = SdkType715 & SdkType716;

type SdkType717 = {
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

type SdkType720 = "cover" | "detail" | "hover";

type SdkType719 = {
  spaceId: string;
  fileId: string;
  revisionId: string;
  mode: SdkType720;
};

type SdkType721 = { offset?: SdkType18; limit?: SdkType18 };

type SdkType718 = SdkType719 & SdkType721;

type SdkType723 =
  | "empty"
  | "encrypted"
  | "failed"
  | "processing"
  | "ready"
  | "storageRestricted"
  | "unavailable"
  | "unsupported";

type SdkType725 = {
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

type SdkType724 = SdkType725[];

type SdkType722 = {
  revisionId: string;
  operationId?: SdkType7;
  entry?: SdkType7;
  status: SdkType723;
  count: number;
  sourcePageCount?: SdkType18;
  fileCount?: SdkType18;
  partial: boolean;
  items: SdkType724;
};

type SdkType727 = {
  spaceId: string;
  fileId: string;
  expectedRowVersion: number;
};

type SdkType728 = {};

type SdkType726 = SdkType727 & SdkType728;

type SdkType729 = {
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

type SdkType731 = { spaceId: string; fileId: string; sourceFileId: string };

type SdkType732 = {
  sourceRevisionId?: SdkType7;
  targetRevisionId?: SdkType7;
  locator?: SdkType642;
};

type SdkType730 = SdkType731 & SdkType732;

type SdkType734 = "fork" | "quote";

type SdkType733 = {
  id: string;
  spaceId: string;
  type: SdkType734;
  sourceFileId: string;
  sourceRevisionId?: SdkType9;
  sourceStatus: string;
  targetFileId: string;
  targetRevisionId?: SdkType9;
  locator?: SdkType105;
  creatorId: string;
  createdAt: string;
};

type SdkType736 = { spaceId: string; fileId: string };

type SdkType738 = undefined | "both" | "sources";

type SdkType737 = {
  direction?: SdkType738;
  targetRevisionId?: SdkType7;
  snapshot?: SdkType7;
  _startIndex?: SdkType18;
  _maxResults?: SdkType18;
};

type SdkType735 = SdkType736 & SdkType737;

type SdkType741 = {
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

type SdkType740 = SdkType741[];

type SdkType739 = { snapshot?: SdkType7; count: number; rows: SdkType740 };

type SdkType743 = { spaceId: string; fileId: string; linkId: string };

type SdkType744 = {};

type SdkType742 = SdkType743 & SdkType744;

type SdkType746 = { sourceFileId: string; spaceId: string; fileId: string };

type SdkType747 = {
  sourceRevisionId?: SdkType7;
  sourceArtifactId?: SdkType7;
  itemId?: SdkType7;
  operation?: SdkType641;
};

type SdkType745 = SdkType746 & SdkType747;

type SdkType749 = "available" | "unavailable";

type SdkType748 = {
  id: string;
  fileId: string;
  sourceFileId?: SdkType9;
  sourceSpaceId?: SdkType9;
  sourceName?: SdkType9;
  sourceRevisionId?: SdkType9;
  sourceArtifactId?: SdkType9;
  sourceItemId?: SdkType9;
  operation: string;
  availability: SdkType749;
  createdAt: string;
};

type SdkType751 = { spaceId: string; fileId: string };

type SdkType752 = { offset?: SdkType18; limit?: SdkType18 };

type SdkType750 = SdkType751 & SdkType752;

type SdkType754 = SdkType748[];

type SdkType753 = { count: number; rows: SdkType754 };

type SdkType756 = { spaceId: string; fileId: string; refId: string };

type SdkType757 = {};

type SdkType755 = SdkType756 & SdkType757;

type SdkType758 = { removed: boolean };

type SdkType760 = { spaceId: string; name: string };

type SdkType761 = { parentId?: SdkType9; description?: SdkType9 };

type SdkType759 = SdkType760 & SdkType761;

type SdkType762 = {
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

type SdkType764 = { spaceId: string; folderId: string };

type SdkType765 = {};

type SdkType763 = SdkType764 & SdkType765;

type SdkType766 = {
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

type SdkType768 = { spaceId: string };

type SdkType769 = {
  _startIndex?: SdkType18;
  _maxResults?: SdkType18;
  name?: SdkType7;
  parentId?: SdkType9;
};

type SdkType767 = SdkType768 & SdkType769;

type SdkType772 = {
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

type SdkType771 = SdkType772[];

type SdkType770 = { count: number; rows: SdkType771 };

type SdkType774 = {
  spaceId: string;
  folderId: string;
  expectedRowVersion: number;
};

type SdkType775 = { name?: SdkType7; color?: SdkType9; description?: SdkType9 };

type SdkType773 = SdkType774 & SdkType775;

type SdkType776 = {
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

type SdkType778 = {
  spaceId: string;
  folderId: string;
  expectedRowVersion: number;
  parentId: SdkType12;
};

type SdkType779 = {};

type SdkType777 = SdkType778 & SdkType779;

type SdkType780 = {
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

type SdkType781 = {
  spaceId: string;
  folderId: string;
  name: string;
  sourceRevision: string;
  keepSource: boolean;
  idempotencyKey: string;
};

type SdkType782 = { spaceId: string; folderId: string };

type SdkType784 = {
  eligible: boolean;
  entrypoints: SdkType115;
  canDelete: boolean;
  sourceRevision: string;
  fileCount: number;
  totalBytes: number;
  reason?: undefined;
};

type SdkType786 = never[];

type SdkType785 = {
  eligible: boolean;
  entrypoints: SdkType786;
  reason: string;
  canDelete?: undefined;
  sourceRevision?: undefined;
  fileCount?: undefined;
  totalBytes?: undefined;
};

type SdkType783 = SdkType784 | SdkType785;

type SdkType788 = {
  spaceId: string;
  folderId: string;
  expectedRowVersion: number;
};

type SdkType789 = { recursive?: SdkType8 };

type SdkType787 = SdkType788 & SdkType789;

type SdkType792 =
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

type SdkType791 = {
  from: SdkType792;
  to: SdkType792;
  source: string;
  target: string;
  spaceId: string;
};

type SdkType793 = {};

type SdkType790 = SdkType791 & SdkType793;

type SdkType794 = {
  source: string;
  target: string;
  id: string;
  from: string;
  to: string;
};

type SdkType796 = { spaceId: string; id: string };

type SdkType797 = {};

type SdkType795 = SdkType796 & SdkType797;

type SdkType799 = { spaceId: string };

type SdkType800 = {};

type SdkType798 = SdkType799 & SdkType800;

type SdkType802 = SdkType794[];

type SdkType801 = { rows: SdkType802; pairs: number; terms: number };

type SdkType804 = {
  from: SdkType792;
  to: SdkType792;
  source: string;
  target: string;
  spaceId: string;
  id: string;
};

type SdkType805 = {};

type SdkType803 = SdkType804 & SdkType805;

type SdkType807 = { spaceId: string; id: string };

type SdkType808 = {};

type SdkType806 = SdkType807 & SdkType808;

type SdkType809 = { ok: boolean };

type SdkType811 = { spaceId: string; targetLang: SdkType792 };

type SdkType812 = {};

type SdkType810 = SdkType811 & SdkType812;

type SdkType813 = { sleepMS?: SdkType18 };

type SdkType816 = SdkType463[];

type SdkType818 = {
  tier: SdkType509;
  baseCredits: number;
  bonusCredits: number;
  totalCredits: number;
  bonusPercent: number;
  discountPercent: number;
  prices: SdkType510;
  validityMonths: number;
};

type SdkType817 = SdkType818[];

type SdkType819 = {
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

type SdkType815 = {
  version: string;
  plans: SdkType816;
  rechargePacks: SdkType817;
  policy: SdkType819;
};

type SdkType821 =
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

type SdkType820 = {
  clientIp: string;
  uuid: SdkType7;
  lang: SdkType821;
  region: string;
};

type SdkType822 = { sleepMS?: SdkType18 };

type SdkType824 = {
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

type SdkType823 = {
  logo: SdkType7;
  name: SdkType824;
  slogan: SdkType824;
  description: SdkType824;
  gtmId: SdkType7;
};

type SdkType826 = { key: SdkType7; accountURL: SdkType7 };

type SdkType825 = undefined | SdkType826;

type SdkType830 =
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

type SdkType831 = "payment" | "subscription";

type SdkType833 = "day" | "month" | "week" | "year";

type SdkType832 = { type: SdkType833; value: number; inThisCycle?: SdkType8 };

type SdkType829 = {
  id: SdkType830;
  type: SdkType85;
  mode: SdkType831;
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
  interval: SdkType832;
  maxUsersNum?: SdkType18;
  maxThemesNum?: SdkType18;
  maxMaterialTokenNum?: SdkType18;
  switchs: number;
};

type SdkType828 = undefined | SdkType829;

type SdkType827 = {
  credit_charge_10?: SdkType828;
  credit_charge_100?: SdkType828;
  credit_charge_1000?: SdkType828;
  credit_charge_30?: SdkType828;
  credit_charge_300?: SdkType828;
};

type SdkType834 =
  | "credit_charge_10"
  | "credit_charge_30"
  | "credit_charge_100"
  | "credit_charge_300"
  | "credit_charge_1000";

type SdkType837 = "individual" | "team";

type SdkType838 = "dedicated" | "premium" | "standard";

type SdkType836 = {
  switchs: number;
  maxMaterialTokenKNum: number;
  maxMaterialFileMB: number;
  maxUsersNum: number;
  spaceMember: SdkType837;
  maxDecksNum: number;
  maxFileMB: number;
  maxPagesPerDoc: number;
  maxGlossaryNum: number;
  maxGlossaryItemsNum: number;
  weeklyBonusCredits: number;
  supportLevel: SdkType838;
};

type SdkType835 = { Free: SdkType836; Paid: SdkType836; Team: SdkType836 };

type SdkType841 = SdkType115[];

type SdkType840 = {
  generation: SdkType841;
  media: SdkType841;
  order: SdkType841;
  page: SdkType841;
  translation: SdkType841;
};

type SdkType842 = {
  generation: SdkType115;
  media: SdkType115;
  order: SdkType115;
  page: SdkType115;
  translation: SdkType115;
};

type SdkType844 = "generation" | "media" | "order" | "page" | "translation";

type SdkType843 = SdkType844[];

type SdkType839 = {
  presetQuestions: SdkType840;
  stages: SdkType842;
  targetTypes: SdkType843;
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
  interval: SdkType832;
};

type SdkType814 = {
  billingCatalog: SdkType815;
  name: string;
  startAt: string;
  now: string;
  profile: SdkType820;
  params: SdkType822;
  domain: string;
  joinDomain: string;
  apiRoot: string;
  brand: string;
  switches: number;
  meta: SdkType823;
  defaultLanguage: SdkType116;
  currency: SdkType7;
  clerk: SdkType825;
  paymentGoods: SdkType827;
  recommendGoodsId: SdkType834;
  spaceTypeLimit: SdkType835;
  spaceLimits: SdkType835;
  feedback: SdkType839;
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

type SdkType866 = { spaceId: string; action: SdkType851; sources: SdkType852 };

type SdkType867 = {
  folderId?: SdkType7;
  name?: SdkType7;
  recursive?: SdkType8;
  quality?: SdkType857;
  targetBytes?: SdkType18;
};

type SdkType865 = SdkType866 & SdkType867;

type SdkType868 = {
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

type SdkType870 = {
  spaceId: string;
  resourceType: SdkType15;
  resourceId: string;
  idempotencyKey: string;
};

type SdkType871 = {};

type SdkType869 = SdkType870 & SdkType871;

type SdkType872 = { operationId: string };

type SdkType874 = { spaceId: string };

type SdkType875 = {
  starred?: SdkType708;
  tagId?: SdkType7;
  _startIndex?: SdkType18;
  _maxResults?: SdkType18;
};

type SdkType873 = SdkType874 & SdkType875;

type SdkType876 = { count: number; folders: SdkType770; files: SdkType702 };

type SdkType878 = {
  spaceId: string;
  targetType: SdkType15;
  targetId: string;
  starred: boolean;
};

type SdkType879 = {
  expectedRowVersion?: SdkType18;
  expectedRevisionId?: SdkType7;
};

type SdkType877 = SdkType878 & SdkType879;

type SdkType880 = { changed?: SdkType8; starred: boolean };

type SdkType882 = { spaceId: string; targetType: SdkType15; targetId: string };

type SdkType885 = string[];

type SdkType884 = undefined | SdkType885;

type SdkType889 = { name: string };

type SdkType891 =
  | undefined
  | null
  | "blue"
  | "gray"
  | "green"
  | "orange"
  | "purple"
  | "red"
  | "yellow";

type SdkType890 = { color?: SdkType891 };

type SdkType888 = SdkType889 & SdkType890;

type SdkType887 = SdkType888[];

type SdkType886 = undefined | SdkType887;

type SdkType883 = {
  expectedRowVersion?: SdkType18;
  expectedRevisionId?: SdkType7;
  addTagIds?: SdkType884;
  removeTagIds?: SdkType884;
  createTags?: SdkType886;
};

type SdkType881 = SdkType882 & SdkType883;

type SdkType892 = { changed?: SdkType8; tagIds: SdkType674 };

type SdkType895 = "duplicate" | "move" | "restore" | "trash";

type SdkType894 = {
  spaceId: string;
  operation: SdkType895;
  targetType: SdkType15;
  targetId: string;
  expectedRowVersion: number;
  planId: string;
};

type SdkType896 = {
  entryId?: SdkType7;
  parentId?: SdkType9;
  name?: SdkType7;
  confirmed?: SdkType8;
  idempotencyKey?: SdkType7;
};

type SdkType893 = SdkType894 & SdkType896;

type SdkType898 = {
  gained: number;
  lost: number;
  upgraded: number;
  downgraded: number;
};

type SdkType897 = {
  spaceId: string;
  operation: SdkType895;
  targetType: SdkType15;
  targetId: string;
  planId: string;
  rowVersion: number;
  revisionId?: SdkType7;
  name: string;
  changed: boolean;
  fileCount: number;
  folderCount: number;
  access: SdkType898;
  requiresConfirmation: boolean;
  createdId?: SdkType7;
  entryId?: SdkType7;
};

type SdkType900 = {
  spaceId: string;
  operation: SdkType895;
  targetType: SdkType15;
  targetId: string;
  expectedRowVersion: number;
};

type SdkType901 = { entryId?: SdkType7; parentId?: SdkType9; name?: SdkType7 };

type SdkType899 = SdkType900 & SdkType901;

type SdkType902 = { name: string; regionId: string };

type SdkType903 = {
  id: string;
  name: string;
  regionId: string;
  ownerId: string;
  type: SdkType85;
  status: SdkType102;
  createdAt: string;
};

type SdkType905 = "accept" | "reject";

type SdkType904 = { id: string; decision: SdkType905 };

type SdkType907 = { status: "accepted"; spaceId: string };

type SdkType908 = { status: "rejected"; spaceId: string };

type SdkType906 = SdkType907 | SdkType908;

type SdkType910 = { preferredSpaceId: SdkType12 };

type SdkType911 = {};

type SdkType909 = SdkType910 & SdkType911;

type SdkType912 = { preferredSpaceId: SdkType12 };

type SdkType913 = { [key: string]: never };

type SdkType917 = "guest" | "leader" | "manager" | "restricted" | "teammate";

type SdkType916 = {
  id: string;
  spaceId: string;
  spaceName: string;
  creatorName: string;
  role: SdkType917;
  createdAt: string;
  expiredAt: string;
};

type SdkType915 = SdkType916[];

type SdkType914 = { rows: SdkType915; count: number };

type SdkType918 = { [key: string]: never };

type SdkType921 = "activated" | "suspended" | "left" | "invited";

type SdkType920 = {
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
  role: SdkType917;
  memberStatus: SdkType921;
};

type SdkType919 = SdkType920[];

type SdkType922 = { spaceId: string; goodsId: SdkType830 };

type SdkType923 = {
  id: string;
  amount: number;
  currency: string;
  status: SdkType77;
};

type SdkType925 =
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

type SdkType926 = "PAGE" | "WAP";

type SdkType927 = 0 | 1 | 2 | 3 | 4;

type SdkType924 = {
  _debugger?: SdkType7;
  goodsId: SdkType925;
  spaceId: string;
  tradeType: SdkType926;
  qrPayMode: SdkType927;
  qrcodeWidth?: SdkType18;
  generationId?: SdkType7;
  quitUrl: string;
  appId: string;
};

type SdkType928 = {
  id: string;
  amount: number;
  form?: SdkType7;
  currency: string;
};

type SdkType930 = "JSAPI" | "NATIVE" | "APP" | "MICROPAY" | "MWEB" | "FACEPAY";

type SdkType932 = { [key: string]: any };

type SdkType931 = undefined | SdkType932;

type SdkType929 = {
  _debugger?: SdkType7;
  goodsId: SdkType925;
  spaceId: string;
  tradeType: SdkType930;
  appid: string;
  openid?: SdkType7;
  sceneInfo?: SdkType931;
  generationId?: SdkType7;
};

type SdkType935 = {
  appId: string;
  timeStamp: string;
  nonceStr: string;
  package: string;
  signType: string;
  paySign: string;
};

type SdkType934 = undefined | SdkType935;

type SdkType933 = {
  id: string;
  amount: number;
  currency: string;
  h5Url?: SdkType7;
  jsapiSign?: SdkType934;
  codeUrl?: SdkType7;
};

type SdkType936 = { id: string };

type SdkType937 = { status: boolean };

type SdkType938 = { id: string };

type SdkType939 = {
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

type SdkType940 = { id: string; invoiceObject?: SdkType7; invoiced?: SdkType8 };

type SdkType941 = { status: boolean };

type SdkType942 = { id: string; force: boolean };

type SdkType944 = { id: string; status: SdkType77 };

type SdkType943 = null | SdkType944;

type SdkType946 =
  | "TRADE_CLOSED"
  | "TRADE_FINISHED"
  | "TRADE_SUCCESS"
  | "WAIT_BUYER_PAY";

type SdkType945 = {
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
  trade_status: SdkType946;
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

type SdkType947 = null | "success";

type SdkType949 = {
  original_type: "transaction";
  algorithm: "AEAD_AES_256_GCM";
  ciphertext: string;
  nonce: string;
  associated_data: string;
};

type SdkType948 = {
  id: string;
  create_time: string;
  event_type: "TRANSACTION.SUCCESS";
  summary: string;
  resource_type: "encrypt-resource";
  resource: SdkType949;
};

type SdkType951 = {
  spaceId: string;
  resourceType: SdkType3;
  resourceId: string;
};

type SdkType952 = {};

type SdkType950 = SdkType951 & SdkType952;

type SdkType954 = {
  read: boolean;
  create: boolean;
  createSibling?: SdkType8;
  write: boolean;
  manage: boolean;
};

type SdkType953 = {
  resourceType: SdkType3;
  resourceId: string;
  role: SdkType4;
  nextChangeAt?: SdkType7;
  actions: SdkType954;
};

type SdkType956 = {};

type SdkType957 = { _startIndex?: SdkType18; _maxResults?: SdkType18 };

type SdkType955 = SdkType956 & SdkType957;

type SdkType960 = {
  id: string;
  code: string;
  name: string;
  status: string;
  capabilities: SdkType106;
};

type SdkType959 = SdkType960[];

type SdkType958 = { count: number; rows: SdkType959 };

type SdkType962 = {
  spaceId: string;
  fileId: string;
  uploadId: string;
  expectedCurrentRevisionId: SdkType12;
};

type SdkType963 = { changeSummary?: SdkType7; idempotencyKey?: SdkType7 };

type SdkType961 = SdkType962 & SdkType963;

type SdkType965 = "single" | "zipPackage";

type SdkType964 = {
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
  packaging: SdkType965;
  changeSummary?: SdkType9;
  restoredFromRevisionId?: SdkType9;
  creatorId: string;
  status: string;
  createdAt: string;
};

type SdkType967 = { spaceId: string; fileId: string; revisionId: string };

type SdkType968 = {};

type SdkType966 = SdkType967 & SdkType968;

type SdkType969 = {
  fileId: string;
  revisionId: string;
  url: string;
  bytes: number;
  mediaType: string;
  sha256: string;
};

type SdkType971 = { spaceId: string; fileId: string; revisionId: string };

type SdkType972 = {};

type SdkType970 = SdkType971 & SdkType972;

type SdkType973 = {
  inheritedEntry?: SdkType7;
  spaceId: string;
  fileId: string;
  revisionId: string;
  idempotencyKey: string;
};

type SdkType975 = { spaceId: string; fileId: string };

type SdkType976 = {
  query?: SdkType7;
  fromDate?: SdkType7;
  toDate?: SdkType7;
  _startIndex?: SdkType18;
  _maxResults?: SdkType18;
};

type SdkType974 = SdkType975 & SdkType976;

type SdkType979 = {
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
  packaging: SdkType965;
  deckPreviewStatus?: SdkType7;
  downloadable?: SdkType8;
  sizeBytes?: SdkType267;
  changeSummary?: SdkType9;
  restoredFromRevisionId?: SdkType9;
  creatorId: string;
  status: string;
  createdAt: string;
};

type SdkType978 = SdkType979[];

type SdkType977 = { count: number; rows: SdkType978 };

type SdkType981 = { spaceId: string; fileId: string; revisionId: string };

type SdkType983 =
  | undefined
  | "chart"
  | "entry"
  | "image"
  | "page"
  | "sheet"
  | "slide"
  | "table";

type SdkType982 = {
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
  type?: SdkType983;
  name?: SdkType7;
  createdAfter?: SdkType7;
  createdBefore?: SdkType7;
};

type SdkType980 = SdkType981 & SdkType982;

type SdkType985 =
  | "empty"
  | "failed"
  | "partial"
  | "processing"
  | "ready"
  | "unavailable"
  | "unsupported";

type SdkType988 =
  | "chart"
  | "entry"
  | "image"
  | "page"
  | "sheet"
  | "slide"
  | "table";

type SdkType987 = {
  kind: SdkType988;
  name: string;
  ordinal: number;
  page?: SdkType18;
  sheet?: SdkType7;
  range?: SdkType7;
  path?: SdkType7;
  directory?: SdkType8;
  bytes?: SdkType18;
};

type SdkType986 = SdkType987[];

type SdkType984 = {
  nextCursor: SdkType12;
  snapshot: string;
  fileId: string;
  revisionId: string;
  format: string;
  status: SdkType985;
  items: SdkType986;
};

type SdkType990 = { spaceId: string; fileId: string; revisionId: string };

type SdkType992 = undefined | "body" | "outline";

type SdkType991 = {
  representation?: SdkType992;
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

type SdkType989 = SdkType990 & SdkType991;

type SdkType994 = "ocr" | "outline" | "parse" | "transcript" | "worksheet";

type SdkType995 =
  | "empty"
  | "failed"
  | "not_ready"
  | "partial"
  | "processing"
  | "ready"
  | "unavailable"
  | "unsupported";

type SdkType999 = string[];

type SdkType998 = undefined | SdkType999;

type SdkType997 = {
  text: string;
  page?: SdkType18;
  ordinal?: SdkType18;
  level?: SdkType18;
  sheet?: SdkType7;
  row?: SdkType18;
  values?: SdkType998;
  start?: SdkType18;
  end?: SdkType18;
};

type SdkType996 = SdkType997[];

type SdkType1000 = { total: number; returned: number; offset: number };

type SdkType1002 = { page?: SdkType18; reason: string };

type SdkType1001 = SdkType1002[];

type SdkType993 = {
  fileId: string;
  revisionId: string;
  source: SdkType994;
  status: SdkType995;
  snapshot: string;
  items: SdkType996;
  coverage: SdkType1000;
  missing: SdkType1001;
  nextCursor: SdkType12;
};

type SdkType1004 = { spaceId: string; fileId: string; revisionId: string };

type SdkType1005 = { artifactId?: SdkType7 };

type SdkType1003 = SdkType1004 & SdkType1005;

type SdkType1007 = undefined | "browser" | "markdown";

type SdkType1009 = string[];

type SdkType1008 = undefined | SdkType1009;

type SdkType1011 = string[];

type SdkType1010 = undefined | SdkType1011;

type SdkType1006 = {
  status: string;
  reason?: SdkType7;
  processor?: SdkType1007;
  url?: SdkType7;
  defaultEntrypoint?: SdkType18;
  entrypoints?: SdkType1008;
  entryUrls?: SdkType1010;
  resourceRoot?: SdkType7;
  archiveBytes?: SdkType18;
  storageBytes?: SdkType18;
};

type SdkType1013 = {
  spaceId: string;
  fileId: string;
  revisionId: string;
  expectedCurrentRevisionId: SdkType12;
};

type SdkType1014 = {};

type SdkType1012 = SdkType1013 & SdkType1014;

type SdkType1015 = {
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

type SdkType1017 = {
  spaceId: string;
  fileId: string;
  revisionId: string;
  expectedCurrentRevisionId: SdkType12;
};

type SdkType1018 = { changeSummary?: SdkType7; idempotencyKey?: SdkType7 };

type SdkType1016 = SdkType1017 & SdkType1018;

type SdkType1019 = {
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
  packaging: SdkType965;
  changeSummary?: SdkType9;
  restoredFromRevisionId?: SdkType9;
  creatorId: string;
  status: string;
  createdAt: string;
};

type SdkType1021 = { spaceId: string; fileId: string; revisionId: string };

type SdkType1022 = {};

type SdkType1020 = SdkType1021 & SdkType1022;

type SdkType1025 = {
  id: string;
  nickname: string;
  content: string;
  resolved: boolean;
  createdAt: string;
  anchor?: SdkType105;
};

type SdkType1024 = SdkType1025[];

type SdkType1023 = { rows: SdkType1024 };

type SdkType1027 = {
  spaceId: string;
  fileId: string;
  revisionId: string;
  id: string;
};

type SdkType1028 = {};

type SdkType1026 = SdkType1027 & SdkType1028;

type SdkType1030 = {
  spaceId: string;
  fileId: string;
  revisionId: string;
  id: string;
  resolved: boolean;
};

type SdkType1031 = {};

type SdkType1029 = SdkType1030 & SdkType1031;

type SdkType1033 = { spaceId: string; query: string; idempotencyKey: string };

type SdkType1037 = { type: SdkType3 };

type SdkType1038 = { folderId?: SdkType7; fileId?: SdkType7 };

type SdkType1036 = SdkType1037 & SdkType1038;

type SdkType1035 = undefined | SdkType1036;

type SdkType1042 = { fileId: string; revisionId: string };

type SdkType1043 = {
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

type SdkType1041 = SdkType1042 & SdkType1043;

type SdkType1040 = SdkType1041[];

type SdkType1039 = undefined | SdkType1040;

type SdkType1044 = undefined | SdkType140;

type SdkType1045 = undefined | "allow_partial" | "require_ready";

type SdkType1046 = undefined | false | true | SdkType140;

type SdkType1034 = {
  scope?: SdkType1035;
  references?: SdkType1039;
  filters?: SdkType1044;
  indexPolicy?: SdkType1045;
  rewrite?: SdkType1046;
  options?: SdkType1044;
};

type SdkType1032 = SdkType1033 & SdkType1034;

type SdkType1052 = { hitId: string; unit: string; value: string };

type SdkType1051 = SdkType1052[];

type SdkType1053 = "calculation" | "fact" | "inference";

type SdkType1050 = {
  hitIds: SdkType115;
  inputs: SdkType1051;
  kind: SdkType1053;
  text: string;
};

type SdkType1049 = SdkType1050[];

type SdkType1048 = undefined | SdkType1049;

type SdkType1054 = null | "high" | "low" | "medium";

type SdkType1056 = {
  basis?: SdkType7;
  hitIds: SdkType115;
  period?: SdkType7;
  value: string;
};

type SdkType1055 = SdkType1056[];

type SdkType1058 = "complete" | "partial";

type SdkType1059 = { [key: string]: number };

type SdkType1057 = {
  completeness: SdkType1058;
  eligibleFiles: number;
  excludedByPlan?: SdkType18;
  excludedBySwitch?: SdkType18;
  excludedByUser: number;
  profiles: SdkType115;
  searchedFiles: number;
  unavailable: SdkType1059;
};

type SdkType1060 = {
  llmError?: SdkType7;
  llmMs: SdkType127;
  model: SdkType12;
  searchMs: number;
};

type SdkType1065 = { sentences: number; spanS: number };

type SdkType1064 = undefined | SdkType1065;

type SdkType1069 = "both" | "literal" | "semantic";

type SdkType1070 = "frame" | "screen" | "section" | "speech";

type SdkType1071 = SdkType1070[];

type SdkType1068 = {
  match: SdkType1069;
  score: number;
  segmentId: number;
  segmentKind: string;
  source: SdkType1070;
  sources: SdkType1071;
  tEnd: number;
  tStart: number;
  text: SdkType12;
};

type SdkType1067 = SdkType1068[];

type SdkType1066 = undefined | SdkType1067;

type SdkType1075 = "literal" | "semantic" | "term";

type SdkType1074 = {
  end: number;
  kind: SdkType1075;
  start: number;
  term: string;
};

type SdkType1073 = SdkType1074[];

type SdkType1072 = undefined | SdkType1073;

type SdkType1078 =
  | "figure"
  | "frame"
  | "page_image"
  | "prepared_image"
  | "slide_image"
  | "thumbnail";

type SdkType1077 = {
  height?: SdkType18;
  kind: SdkType1078;
  url: string;
  width?: SdkType18;
};

type SdkType1076 = null | SdkType1077;

type SdkType1080 = { kept: number; pages: number };

type SdkType1079 = undefined | null | SdkType1080;

type SdkType1081 = undefined | null | SdkType115;

type SdkType1063 = {
  allWords?: SdkType1064;
  items?: SdkType1066;
  marks?: SdkType1072;
  matchedText: SdkType12;
  preview: SdkType1076;
  previewCut?: SdkType1079;
  snippet: SdkType12;
  tableHeader?: SdkType1081;
  text?: SdkType7;
};

type SdkType1082 =
  | "audio"
  | "document"
  | "image"
  | "sheet"
  | "slides"
  | "text"
  | "video";

type SdkType1084 = null | "image" | "page";

type SdkType1085 = null | SdkType115;

type SdkType1088 = number[];

type SdkType1087 = SdkType1088[];

type SdkType1086 = null | SdkType1087;

type SdkType1090 = { kind: "shape"; name: string };

type SdkType1091 = { kind: "element"; ordinal: number; type: string };

type SdkType1092 = { col: number; kind: "cell"; row: number; table: number };

type SdkType1089 = null | SdkType1090 | SdkType1091 | SdkType1092;

type SdkType1093 = undefined | "character" | "doc1" | "doc2";

type SdkType1095 = {
  ordinal: number;
  tEnd: number;
  tStart: number;
  title: SdkType12;
};

type SdkType1094 = undefined | SdkType1095;

type SdkType1097 = { end: number; start: number };

type SdkType1096 = null | SdkType1097;

type SdkType1083 = {
  boxSpace: SdkType1084;
  headingPath: SdkType1085;
  highlightBoxes: SdkType1086;
  imagePage?: SdkType267;
  label: SdkType1089;
  level?: SdkType1093;
  locatorVersion: string;
  objectId: SdkType12;
  page: SdkType127;
  section?: SdkType1094;
  segmentId: number;
  segmentKind: string;
  span: SdkType1096;
  tEnd: SdkType127;
  tStart: SdkType127;
  textUnit: "unicode_codepoint";
};

type SdkType1101 = "fulltext" | "lexical" | "literal" | "regex" | "vector";

type SdkType1100 = SdkType1101[];

type SdkType1105 = { modality: string; z: number };

type SdkType1104 = { code: "semantic"; params: SdkType1105 };

type SdkType1107 = { modality: string; z: number };

type SdkType1106 = { code: "semantic_soft"; params: SdkType1107 };

type SdkType1109 = { matched: number; total: number };

type SdkType1108 = { code: "terms"; params: SdkType1109 };

type SdkType1111 = { [key: string]: never };

type SdkType1110 = { code: "low_confidence"; params: SdkType1111 };

type SdkType1112 = { code: "page_has_picture"; params: SdkType1111 };

type SdkType1114 = { modality: string };

type SdkType1113 = { code: "calibration_sparse"; params: SdkType1114 };

type SdkType1116 = { path: SdkType115 };

type SdkType1115 = { code: "heading"; params: SdkType1116 };

type SdkType1118 = { kind: string };

type SdkType1117 = { code: "category"; params: SdkType1118 };

type SdkType1120 = { kind: string; label: SdkType12 };

type SdkType1119 = { code: "element_type_hint"; params: SdkType1120 };

type SdkType1103 =
  | SdkType1104
  | SdkType1106
  | SdkType1108
  | SdkType1110
  | SdkType1112
  | SdkType1113
  | SdkType1115
  | SdkType1117
  | SdkType1119;

type SdkType1102 = SdkType1103[];

type SdkType1099 = {
  cosine?: SdkType267;
  coverage: SdkType127;
  hubShift?: SdkType18;
  matchedBy: SdkType1100;
  rank: number;
  rareCoverage?: SdkType18;
  reasons: SdkType1102;
  score: number;
  scoreType: string;
  weak: boolean;
  why: SdkType115;
  z: SdkType127;
};

type SdkType1098 = null | SdkType1099;

type SdkType1123 = { fileId: string; revisionId: string; title: string };

type SdkType1122 = SdkType1123[];

type SdkType1121 = undefined | SdkType1122;

type SdkType1125 = {
  evidence: SdkType1063;
  location: SdkType1083;
  ranking: SdkType1098;
};

type SdkType1124 = undefined | SdkType1125;

type SdkType1062 = {
  duplicateKey: string;
  evidence: SdkType1063;
  fileId: string;
  hitId: string;
  kind: SdkType1082;
  location: SdkType1083;
  ranking: SdkType1098;
  revisionId: string;
  sameContent?: SdkType1121;
  semanticEvidence?: SdkType1124;
  title: string;
};

type SdkType1061 = SdkType1062[];

type SdkType1129 =
  | "index_not_ready"
  | "location_not_indexed"
  | "search_disabled"
  | "vector_unavailable";

type SdkType1128 = {
  fileId: string;
  reason: SdkType1129;
  referenceIndex?: SdkType18;
  revisionId: string;
};

type SdkType1127 = SdkType1128[];

type SdkType1126 = undefined | SdkType1127;

type SdkType1130 =
  | undefined
  | "EVIDENCE_EMPTY"
  | "INSUFFICIENT_EVIDENCE"
  | "LLM_ERROR"
  | "NO_CITATION"
  | "NO_STRONG_HIT"
  | "VISUAL_VERIFICATION_REQUIRED";

type SdkType1135 = { code: "NO_MATCH_TERM"; terms: SdkType115 };

type SdkType1136 = { code: "FILTERS_EXCLUDE_ALL" };

type SdkType1137 = { code: "SCOPE_EMPTY" };

type SdkType1138 = { code: "INDEX_PARTIAL"; pendingFiles: number };

type SdkType1139 = { code: "VECTOR_NOT_USED" };

type SdkType1140 = { code: "SEMANTIC_ONLY" };

type SdkType1134 =
  | SdkType1135
  | SdkType1136
  | SdkType1137
  | SdkType1138
  | SdkType1139
  | SdkType1140;

type SdkType1133 = SdkType1134[];

type SdkType1143 =
  | "drop_filter"
  | "drop_term"
  | "replace_term"
  | "switch_mode"
  | "widen_scope";

type SdkType1144 = "search.answer" | "search.find" | "search.query";

type SdkType1145 = { [key: string]: unknown };

type SdkType1142 = {
  action: SdkType1143;
  estimatedHits?: SdkType18;
  label: string;
  method: SdkType1144;
  requestPatch: SdkType1145;
};

type SdkType1141 = SdkType1142[];

type SdkType1132 = { reasons: SdkType1133; suggestions: SdkType1141 };

type SdkType1131 = undefined | SdkType1132;

type SdkType1151 = { end: number; start: number };

type SdkType1150 = {
  field: "created_by";
  label: string;
  sourceSpan: SdkType1151;
  value: string;
};

type SdkType1152 = {
  field: "kinds";
  label: string;
  sourceSpan: SdkType1151;
  value: SdkType1082;
};

type SdkType1153 = {
  field: "negations";
  label: string;
  sourceSpan: SdkType1151;
  value: string;
};

type SdkType1155 = { createdAfter: string; createdBefore?: SdkType7 };

type SdkType1154 = {
  field: "time_range";
  label: string;
  sourceSpan: SdkType1151;
  value: SdkType1155;
};

type SdkType1149 = SdkType1150 | SdkType1152 | SdkType1153 | SdkType1154;

type SdkType1148 = SdkType1149[];

type SdkType1157 = undefined | SdkType115;

type SdkType1159 = SdkType1082[];

type SdkType1158 = undefined | SdkType1159;

type SdkType1156 = {
  color?: SdkType682;
  createdAfter?: SdkType7;
  createdBefore?: SdkType7;
  createdBy?: SdkType1157;
  excludeTerms?: SdkType1157;
  format?: SdkType7;
  kinds?: SdkType1158;
  shared?: SdkType8;
  starred?: SdkType8;
  tags?: SdkType1157;
};

type SdkType1147 = {
  chips: SdkType1148;
  confidence: number;
  filters: SdkType1156;
  negations: SdkType115;
  rewrittenQuery: string;
};

type SdkType1146 = undefined | SdkType1147;

type SdkType1162 = { hitId: string; referenceIndex: number };

type SdkType1161 = SdkType1162[];

type SdkType1160 = undefined | SdkType1161;

type SdkType1163 = "answered" | "no_answer";

type SdkType1165 =
  | "CALIBRATION_SPARSE"
  | "INDEX_PARTIAL"
  | "PROFILE_DISABLED"
  | "QUERY_BUDGET_EXCEEDED";

type SdkType1164 = SdkType1165[];

type SdkType1047 = {
  answer: SdkType12;
  chargedUnits: string;
  citations: SdkType115;
  claims?: SdkType1048;
  confidence: SdkType1054;
  conflicts: SdkType1055;
  coverage: SdkType1057;
  diagnostics: SdkType1060;
  hits: SdkType1061;
  indexPolicy?: SdkType1045;
  missing?: SdkType1126;
  reason?: SdkType1130;
  remediation?: SdkType1131;
  requestId: string;
  rewrite?: SdkType1146;
  selectionHits?: SdkType1160;
  status: SdkType1163;
  warnings: SdkType1164;
};

type SdkType1167 = { spaceId: string };

type SdkType1168 = {
  scope?: SdkType1035;
  references?: SdkType1039;
  filters?: SdkType1044;
  indexPolicy?: SdkType1045;
};

type SdkType1166 = SdkType1167 & SdkType1168;

type SdkType1170 = "allow_partial" | "require_ready";

type SdkType1169 = {
  answerEnabled: boolean;
  coverage: SdkType1057;
  estimatedUnits: "100";
  indexPolicy: SdkType1170;
  missing: SdkType1127;
  ready: boolean;
};

type SdkType1172 = { spaceId: string };

type SdkType1173 = {};

type SdkType1171 = SdkType1172 & SdkType1173;

type SdkType1175 = { min: 1; max: number };

type SdkType1178 =
  | "color"
  | "createdAfter"
  | "createdBefore"
  | "format"
  | "shared"
  | "starred"
  | "tags";

type SdkType1177 = SdkType1178[];

type SdkType1181 =
  | "audio"
  | "document"
  | "image"
  | "sheet"
  | "slides"
  | "text"
  | "video";

type SdkType1180 = SdkType1181[];

type SdkType1179 = { values: SdkType1180 };

type SdkType1182 = { maxItems: 8; maxLength: 64 };

type SdkType1176 = {
  collection: SdkType1177;
  kinds: SdkType1179;
  excludeTerms: SdkType1182;
};

type SdkType1187 = "literal" | "regex";

type SdkType1186 = SdkType1187[];

type SdkType1185 = { values: SdkType1186; default: SdkType1187 };

type SdkType1188 = { default: boolean };

type SdkType1191 = "nfkc" | "none";

type SdkType1190 = SdkType1191[];

type SdkType1189 = { values: SdkType1190; default: SdkType1191 };

type SdkType1194 = "off" | "section";

type SdkType1193 = SdkType1194[];

type SdkType1192 = { values: SdkType1193; default: SdkType1194 };

type SdkType1195 = { min: number; max: number; default: number };

type SdkType1196 = { min: number; max: number; default: number };

type SdkType1184 = {
  mode: SdkType1185;
  caseSensitive: SdkType1188;
  normalization: SdkType1189;
  allWords: SdkType1192;
  allWordsSpanS: SdkType1195;
  limit: SdkType1196;
  available: false;
  reason: "searchDisabled";
};

type SdkType1198 = { values: SdkType1186; default: SdkType1187 };

type SdkType1199 = { default: boolean };

type SdkType1200 = { values: SdkType1190; default: SdkType1191 };

type SdkType1201 = { values: SdkType1193; default: SdkType1194 };

type SdkType1202 = { min: number; max: number; default: number };

type SdkType1203 = { min: number; max: number; default: number };

type SdkType1197 = {
  mode: SdkType1198;
  caseSensitive: SdkType1199;
  normalization: SdkType1200;
  allWords: SdkType1201;
  allWordsSpanS: SdkType1202;
  limit: SdkType1203;
  available: true;
  reason?: undefined;
};

type SdkType1183 = SdkType1184 | SdkType1197;

type SdkType1207 = SdkType1170[];

type SdkType1206 = { values: SdkType1207; default: SdkType1170 };

type SdkType1209 = { min: number; max: number; default: number };

type SdkType1210 = { default: boolean };

type SdkType1211 = { default: boolean };

type SdkType1212 = { default: boolean };

type SdkType1215 = 0.5 | 1 | 2 | 10 | 100;

type SdkType1214 = { min: SdkType119; max: SdkType1215; default: number };

type SdkType1216 = { min: SdkType119; max: SdkType1215; default: number };

type SdkType1217 = { min: SdkType119; max: SdkType1215; default: number };

type SdkType1218 = { min: SdkType119; max: SdkType1215; default: number };

type SdkType1219 = { min: SdkType119; max: SdkType1215; default: number };

type SdkType1220 = { min: SdkType119; max: SdkType1215; default: number };

type SdkType1221 = { min: SdkType119; max: SdkType1215; default: number };

type SdkType1222 = { min: SdkType119; max: SdkType1215; default: number };

type SdkType1213 = {
  meaning: SdkType1214;
  words: SdkType1216;
  lookupMeaning: SdkType1217;
  lookupWords: SdkType1218;
  coverageExponent: SdkType1219;
  coverageGate: SdkType1220;
  softGate: SdkType1221;
  groupTie: SdkType1222;
};

type SdkType1224 = { default: boolean };

type SdkType1225 = { min: number; max: number; default: number };

type SdkType1226 = { min: number; max: number; default: number };

type SdkType1223 = {
  enabled: SdkType1224;
  pages: SdkType1225;
  margin: SdkType1226;
  timeoutMs: number;
  maxNewSentences: number;
};

type SdkType1229 = "off" | "on" | "only";

type SdkType1228 = SdkType1229[];

type SdkType1227 = { values: SdkType1228; default: SdkType1229 };

type SdkType1230 = { min: number; max: number; default: number };

type SdkType1233 = "byClass" | "single";

type SdkType1232 = SdkType1233[];

type SdkType1231 = { values: SdkType1232; default: SdkType1233 };

type SdkType1236 =
  | "fingerprint_mismatch"
  | "incomplete"
  | "no_profile"
  | "no_references"
  | "ready"
  | "unknown";

type SdkType1235 = { version: string; state: SdkType1236 };

type SdkType1238 = "nearest" | "off";

type SdkType1237 = SdkType1238[];

type SdkType1234 = {
  references: SdkType1235;
  values: SdkType1237;
  default: SdkType1238;
};

type SdkType1241 = "off" | "profile";

type SdkType1240 = SdkType1241[];

type SdkType1239 = {
  profileValue: number;
  values: SdkType1240;
  default: SdkType1241;
};

type SdkType1242 = { default: boolean };

type SdkType1243 = { min: number; max: number; default: number };

type SdkType1208 = {
  perFile: SdkType1209;
  prefixLast: SdkType1210;
  lexicalRescore: SdkType1211;
  elementTypeHint: SdkType1212;
  rescore: SdkType1213;
  sentenceOrder: SdkType1223;
  sectionVectors: SdkType1227;
  momentWindowS: SdkType1230;
  candidatePaths: SdkType1231;
  hubCorrection: SdkType1234;
  sigmaFloor: SdkType1239;
  literalRecall: SdkType1242;
  literalStrong: SdkType1243;
};

type SdkType1244 = { min: number; max: number; default: number };

type SdkType1245 = { default: boolean };

type SdkType1246 = "noEmbedder" | "searchDisabled";

type SdkType1205 = {
  indexPolicy: SdkType1206;
  options: SdkType1208;
  limit: SdkType1244;
  rewrite: SdkType1245;
  available: false;
  reason: SdkType1246;
};

type SdkType1248 = { values: SdkType1207; default: SdkType1170 };

type SdkType1250 = { min: number; max: number; default: number };

type SdkType1251 = { default: boolean };

type SdkType1252 = { default: boolean };

type SdkType1253 = { default: boolean };

type SdkType1255 = { min: SdkType119; max: SdkType1215; default: number };

type SdkType1256 = { min: SdkType119; max: SdkType1215; default: number };

type SdkType1257 = { min: SdkType119; max: SdkType1215; default: number };

type SdkType1258 = { min: SdkType119; max: SdkType1215; default: number };

type SdkType1259 = { min: SdkType119; max: SdkType1215; default: number };

type SdkType1260 = { min: SdkType119; max: SdkType1215; default: number };

type SdkType1261 = { min: SdkType119; max: SdkType1215; default: number };

type SdkType1262 = { min: SdkType119; max: SdkType1215; default: number };

type SdkType1254 = {
  meaning: SdkType1255;
  words: SdkType1256;
  lookupMeaning: SdkType1257;
  lookupWords: SdkType1258;
  coverageExponent: SdkType1259;
  coverageGate: SdkType1260;
  softGate: SdkType1261;
  groupTie: SdkType1262;
};

type SdkType1264 = { default: boolean };

type SdkType1265 = { min: number; max: number; default: number };

type SdkType1266 = { min: number; max: number; default: number };

type SdkType1263 = {
  enabled: SdkType1264;
  pages: SdkType1265;
  margin: SdkType1266;
  timeoutMs: number;
  maxNewSentences: number;
};

type SdkType1267 = { values: SdkType1228; default: SdkType1229 };

type SdkType1268 = { min: number; max: number; default: number };

type SdkType1269 = { values: SdkType1232; default: SdkType1233 };

type SdkType1271 = { version: string; state: SdkType1236 };

type SdkType1270 = {
  references: SdkType1271;
  values: SdkType1237;
  default: SdkType1238;
};

type SdkType1272 = {
  profileValue: number;
  values: SdkType1240;
  default: SdkType1241;
};

type SdkType1273 = { default: boolean };

type SdkType1274 = { min: number; max: number; default: number };

type SdkType1249 = {
  perFile: SdkType1250;
  prefixLast: SdkType1251;
  lexicalRescore: SdkType1252;
  elementTypeHint: SdkType1253;
  rescore: SdkType1254;
  sentenceOrder: SdkType1263;
  sectionVectors: SdkType1267;
  momentWindowS: SdkType1268;
  candidatePaths: SdkType1269;
  hubCorrection: SdkType1270;
  sigmaFloor: SdkType1272;
  literalRecall: SdkType1273;
  literalStrong: SdkType1274;
};

type SdkType1275 = { min: number; max: number; default: number };

type SdkType1276 = { default: boolean };

type SdkType1247 = {
  indexPolicy: SdkType1248;
  options: SdkType1249;
  limit: SdkType1275;
  rewrite: SdkType1276;
  available: true;
  reason?: undefined;
};

type SdkType1204 = SdkType1205 | SdkType1247;

type SdkType1279 = { values: SdkType1207; default: SdkType1170 };

type SdkType1281 = { min: number; max: number; default: number };

type SdkType1280 = { maxHits: SdkType1281 };

type SdkType1282 = { default: boolean };

type SdkType1283 = "noEmbedder" | "noModel" | "readOnlyKey" | "searchDisabled";

type SdkType1278 = {
  costUnits: "100";
  maxAttempts: number;
  indexPolicy: SdkType1279;
  options: SdkType1280;
  rewrite: SdkType1282;
  available: false;
  reason: SdkType1283;
};

type SdkType1285 = { values: SdkType1207; default: SdkType1170 };

type SdkType1287 = { min: number; max: number; default: number };

type SdkType1286 = { maxHits: SdkType1287 };

type SdkType1288 = { default: boolean };

type SdkType1284 = {
  costUnits: "100";
  maxAttempts: number;
  indexPolicy: SdkType1285;
  options: SdkType1286;
  rewrite: SdkType1288;
  available: true;
  reason?: undefined;
};

type SdkType1277 = SdkType1278 | SdkType1284;

type SdkType1291 = { min: number; max: number; default: number };

type SdkType1290 = { hits: SdkType1291; available: false; reason: SdkType1246 };

type SdkType1293 = { min: number; max: number; default: number };

type SdkType1292 = { hits: SdkType1293; available: true; reason?: undefined };

type SdkType1289 = SdkType1290 | SdkType1292;

type SdkType1295 = { min: number; max: number; default: number };

type SdkType1296 = { min: 0 };

type SdkType1294 = { window: SdkType1295; around: SdkType1296 };

type SdkType1300 = "extract" | "index";

type SdkType1299 = { kind: SdkType1300; planAllowed: boolean };

type SdkType1298 = undefined | SdkType1299;

type SdkType1297 = {
  asr?: SdkType1298;
  fullText?: SdkType1298;
  ocr?: SdkType1298;
  semanticAudio?: SdkType1298;
  semanticImage?: SdkType1298;
  semanticText?: SdkType1298;
  semanticVideo?: SdkType1298;
  text?: SdkType1298;
};

type SdkType1301 = { maxDurationS: number };

type SdkType1174 = {
  enabled: boolean;
  queryLength: SdkType1175;
  filters: SdkType1176;
  find: SdkType1183;
  query: SdkType1204;
  answer: SdkType1277;
  evidence: SdkType1289;
  segment: SdkType1294;
  switches: SdkType1297;
  media: SdkType1301;
  canManageSettings: boolean;
  canViewLargest: boolean;
  canViewDeployment: boolean;
};

type SdkType1303 = { spaceId: string };

type SdkType1304 = { folderId?: SdkType7; fileId?: SdkType7 };

type SdkType1302 = SdkType1303 & SdkType1304;

type SdkType1306 = {};

type SdkType1307 = {};

type SdkType1305 = SdkType1306 & SdkType1307;

type SdkType1311 = null | string | number;

type SdkType1312 = "default" | "env" | "unset";

type SdkType1310 = {
  name: string;
  value: SdkType1311;
  source: SdkType1312;
  redundant: boolean;
};

type SdkType1309 = SdkType1310[];

type SdkType1308 = { settings: SdkType1309; unknown: SdkType115 };

type SdkType1317 = { segmentId: string; fileId: string };

type SdkType1318 = {};

type SdkType1316 = SdkType1317 & SdkType1318;

type SdkType1315 = SdkType1316[];

type SdkType1314 = { spaceId: string; query: string; hits: SdkType1315 };

type SdkType1319 = { sessionId?: SdkType7 };

type SdkType1313 = SdkType1314 & SdkType1319;

type SdkType1321 = { pending: number; sentences: number; tookMs: number };

type SdkType1324 = null | SdkType1083;

type SdkType1326 = { end: number; score: number; start: number };

type SdkType1325 = null | SdkType1326;

type SdkType1327 = "none" | "pending" | "ready";

type SdkType1329 = {
  from: number;
  marks: SdkType1073;
  text: string;
  to: number;
};

type SdkType1328 = null | SdkType1329;

type SdkType1323 = {
  fileId: string;
  location: SdkType1324;
  segmentId: number;
  sentence: SdkType1325;
  status: SdkType1327;
  window: SdkType1328;
};

type SdkType1322 = SdkType1323[];

type SdkType1320 = { diagnostics: SdkType1321; results: SdkType1322 };

type SdkType1331 = { spaceId: string; query: string };

type SdkType1333 = undefined | "literal" | "regex";

type SdkType1334 = undefined | "nfkc" | "none";

type SdkType1335 = undefined | "off" | "section";

type SdkType1332 = {
  scope?: SdkType1035;
  mode?: SdkType1333;
  caseSensitive?: SdkType8;
  normalization?: SdkType1334;
  allWords?: SdkType1335;
  allWordsSpanS?: SdkType18;
  filters?: SdkType1044;
  limit?: SdkType18;
  cursor?: SdkType9;
};

type SdkType1330 = SdkType1331 & SdkType1332;

type SdkType1337 = {
  type: SdkType3;
  fileId?: SdkType7;
  folderId?: SdkType7;
  spaceId: string;
};

type SdkType1343 = { pooled: boolean; rows: number };

type SdkType1342 = { [key: string]: SdkType1343 };

type SdkType1341 = undefined | SdkType1342;

type SdkType1344 = undefined | "not_measured";

type SdkType1340 = {
  byModality?: SdkType1341;
  rows: number;
  sigmaFloor?: SdkType18;
  sigmaFloorReason?: SdkType1344;
  sparse: boolean;
};

type SdkType1339 = undefined | SdkType1340;

type SdkType1349 = "file" | "image" | "media";

type SdkType1348 = {
  exact: boolean;
  path: SdkType1349;
  rows: number;
  short?: SdkType708;
  taken: number;
};

type SdkType1347 = SdkType1348[];

type SdkType1346 = { exactRows: number; mode: "byClass"; paths: SdkType1347 };

type SdkType1345 = undefined | SdkType1346;

type SdkType1351 = {
  base: number;
  computed: number;
  missingVectors?: SdkType18;
  mode: "nearest";
  version: string;
};

type SdkType1353 =
  | "base_not_measured"
  | "fingerprint_mismatch"
  | "incomplete"
  | "no_references"
  | "read_failed";

type SdkType1352 = {
  mode: "off";
  reason: SdkType1353;
  requested: "nearest";
  version: string;
};

type SdkType1350 = undefined | SdkType1351 | SdkType1352;

type SdkType1357 = { df: number; term: string };

type SdkType1356 = SdkType1357[];

type SdkType1355 = {
  added: number;
  k: number;
  noVector: number;
  scanMs: number;
  taken: number;
  terms: SdkType1356;
  total: number;
  vectorsMs: number;
};

type SdkType1354 = undefined | SdkType1355;

type SdkType1359 = {
  coverageExponent: number;
  coverageGate: number;
  groupTie: number;
  lookupMeaning: number;
  lookupWords: number;
  meaning: number;
  softGate: number;
  words: number;
};

type SdkType1358 = undefined | SdkType1359;

type SdkType1361 = {
  groups: number;
  margin: number;
  ms: number;
  pages: number;
  reordered: number;
  scored: number;
  sentences: number;
  timedOut: boolean;
};

type SdkType1360 = undefined | SdkType1361;

type SdkType1338 = {
  calibMs?: SdkType18;
  calibration?: SdkType1339;
  candidatePaths?: SdkType1345;
  candidates?: SdkType18;
  embedMs?: SdkType18;
  encodeMs?: SdkType18;
  fuseMs?: SdkType18;
  hub?: SdkType1350;
  lexicalMs?: SdkType18;
  literal?: SdkType1354;
  locateMs?: SdkType18;
  pendingMs?: SdkType18;
  prefilterMs?: SdkType18;
  remediationMs?: SdkType18;
  rescore?: SdkType1358;
  scanBytes?: SdkType18;
  scanMs?: SdkType18;
  scopeMs?: SdkType18;
  sentenceOrder?: SdkType1360;
  tookMs: number;
  vectorMs?: SdkType18;
  warnings: SdkType1164;
};

type SdkType1362 = "find" | "search";

type SdkType1364 = { lexical: SdkType1057; semantic: SdkType1057 };

type SdkType1363 = undefined | SdkType1364;

type SdkType1336 = {
  scope: SdkType1337;
  coverage: SdkType1057;
  diagnostics: SdkType1338;
  executedModes: SdkType115;
  hits: SdkType1061;
  intent: SdkType1362;
  nextCursor: SdkType12;
  remediation?: SdkType1131;
  requestId: string;
  requestedMode: string;
  rewrite?: SdkType1146;
  sourceCoverage?: SdkType1363;
  status: SdkType1058;
  strongCount: SdkType127;
};

type SdkType1366 = { spaceId: string };

type SdkType1368 = undefined | "figure" | "parse" | "total" | "vector";

type SdkType1367 = { order?: SdkType1368; limit?: SdkType18 };

type SdkType1365 = SdkType1366 & SdkType1367;

type SdkType1371 = {
  fileId: string;
  name: SdkType12;
  parseBytes: number;
  vectorBytes: number;
  figureBytes: number;
  frameBytes: number;
  bytes: number;
  sharedWith: number;
};

type SdkType1370 = SdkType1371[];

type SdkType1369 = { rows: SdkType1370 };

type SdkType1373 = { spaceId: string; query: string };

type SdkType1375 = undefined | "hybrid" | "lexical" | "semantic";

type SdkType1374 = {
  scope?: SdkType1035;
  mode?: SdkType1375;
  filters?: SdkType1044;
  indexPolicy?: SdkType1045;
  options?: SdkType1044;
  limit?: SdkType18;
  cursor?: SdkType9;
  sessionId?: SdkType7;
  rewrite?: SdkType1046;
};

type SdkType1372 = SdkType1373 & SdkType1374;

type SdkType1377 = { spaceId: string; fileId: string };

type SdkType1378 = {};

type SdkType1376 = SdkType1377 & SdkType1378;

type SdkType1382 = "both" | "fallback" | "start" | "text" | "visual";

type SdkType1381 = {
  ordinal: number;
  preview: SdkType1076;
  reason: SdkType1382;
  tEnd: number;
  tStart: number;
  title: SdkType12;
};

type SdkType1380 = SdkType1381[];

type SdkType1379 = {
  extractionId: number;
  fileId: string;
  sections: SdkType1380;
  version: SdkType12;
};

type SdkType1384 = { spaceId: string; segmentId: string; fileId: string };

type SdkType1385 = {
  query?: SdkType7;
  window?: SdkType18;
  around?: SdkType18;
  literal?: SdkType8;
  caseSensitive?: SdkType8;
  normalization?: SdkType1334;
  elementTypeHint?: SdkType8;
};

type SdkType1383 = SdkType1384 & SdkType1385;

type SdkType1386 = {
  extractionId: number;
  fileId: string;
  from: number;
  location: SdkType1083;
  marks: SdkType1073;
  page: SdkType127;
  preview: SdkType1076;
  segmentId: number;
  segmentKind: string;
  text: string;
  textEnd: SdkType127;
  textStart: SdkType127;
  to: number;
  totalCp: number;
};

type SdkType1388 = { spaceId: string; fileId: string };

type SdkType1389 = {
  aroundS?: SdkType18;
  beforeS?: SdkType18;
  afterS?: SdkType18;
  cursor?: SdkType7;
};

type SdkType1387 = SdkType1388 & SdkType1389;

type SdkType1392 = {
  section: SdkType127;
  segmentId: number;
  tEnd: number;
  tStart: number;
  text: string;
};

type SdkType1391 = SdkType1392[];

type SdkType1390 = {
  after: SdkType12;
  before: SdkType12;
  extractionId: number;
  fileId: string;
  sentences: SdkType1391;
};

type SdkType1394 = { spaceId: string };

type SdkType1395 = {};

type SdkType1393 = SdkType1394 & SdkType1395;

type SdkType1397 = {
  text: number;
  image: number;
  audio: number;
  video: number;
};

type SdkType1398 = {
  blocked: number;
  building: number;
  disabled: number;
  failed: number;
  pending: number;
  ready: number;
  unavailable: number;
};

type SdkType1396 = {
  bytes: number;
  parseBytes: number;
  vectorBytes: SdkType1397;
  figureBytes: number;
  frameBytes: number;
  files: SdkType1398;
};

type SdkType1400 = { spaceId: string; fileId: string };

type SdkType1401 = {};

type SdkType1399 = SdkType1400 & SdkType1401;

type SdkType1403 =
  | "blocked"
  | "building"
  | "disabled"
  | "failed"
  | "pending"
  | "ready"
  | "unavailable";

type SdkType1404 = { image?: SdkType18; text?: SdkType18 };

type SdkType1407 =
  | "building"
  | "failed"
  | "notApplicable"
  | "off"
  | "pending"
  | "ready"
  | "unavailable";

type SdkType1408 = null | "lines" | "seconds" | "segments" | "vectors";

type SdkType1406 = {
  on: boolean;
  state: SdkType1407;
  count: SdkType127;
  unit: SdkType1408;
};

type SdkType1405 = {
  asr: SdkType1406;
  fullText: SdkType1406;
  ocr: SdkType1406;
  semanticAudio: SdkType1406;
  semanticImage: SdkType1406;
  semanticText: SdkType1406;
  semanticVideo: SdkType1406;
  text: SdkType1406;
};

type SdkType1411 = "failed" | "pending" | "ready" | "running" | "unavailable";

type SdkType1410 = {
  id: string;
  method: string;
  slaveMethods: SdkType115;
  status: SdkType1411;
  reason: SdkType12;
  segments: number;
  figures: number;
  pages: SdkType127;
  textCodePoints: SdkType127;
  producer: SdkType12;
  createdAt: string;
  extractedAt: SdkType12;
};

type SdkType1409 = null | SdkType1410;

type SdkType1413 =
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

type SdkType1412 = {
  pending: number;
  failed: number;
  attempts: number;
  lastError: SdkType1413;
  nextRetryAt: SdkType12;
};

type SdkType1415 = { method: string; reason: "noNodeServes" };

type SdkType1414 = SdkType1415[];

type SdkType1418 = { profile: string; fingerprint: string };

type SdkType1417 = undefined | SdkType1418;

type SdkType1416 = { image?: SdkType1417; text?: SdkType1417 };

type SdkType1422 = { reason: string; segments: number };

type SdkType1421 = SdkType1422[];

type SdkType1420 = undefined | SdkType1421;

type SdkType1419 = { image?: SdkType1420; text?: SdkType1420 };

type SdkType1426 = { engine: string; version: SdkType12; images: number };

type SdkType1425 = SdkType1426[];

type SdkType1428 = { reason: string; images: number };

type SdkType1427 = SdkType1428[];

type SdkType1424 = {
  engines: SdkType1425;
  refused: SdkType1427;
  truncated: number;
};

type SdkType1423 = null | SdkType1424;

type SdkType1433 = "building" | "failed" | "pending" | "ready" | "unavailable";

type SdkType1432 = {
  state: SdkType1433;
  transcribedS: number;
  windows: number;
  reason: SdkType12;
  shrinks: number;
};

type SdkType1431 = null | SdkType1432;

type SdkType1434 = { audioS: number; pictureS: number };

type SdkType1430 = {
  durationS: SdkType127;
  speech: SdkType1431;
  damaged: SdkType1434;
};

type SdkType1429 = null | SdkType1430;

type SdkType1402 = {
  fileId: string;
  name: SdkType12;
  kind: SdkType12;
  currentRevisionId: SdkType12;
  indexedRevisionId: SdkType12;
  behind: boolean;
  state: SdkType1403;
  reason: SdkType12;
  segments: number;
  vectors: SdkType1404;
  bits: SdkType1405;
  extraction: SdkType1409;
  jobs: SdkType1412;
  waiting: SdkType1414;
  fingerprints: SdkType1416;
  vectorsRefused: SdkType1419;
  ocr: SdkType1423;
  media: SdkType1429;
  updatedAt: SdkType12;
};

type SdkType1436 = { spaceId: string };

type SdkType1437 = {
  folderId?: SdkType7;
  state?: SdkType7;
  limit?: SdkType18;
  cursor?: SdkType7;
};

type SdkType1435 = SdkType1436 & SdkType1437;

type SdkType1439 = SdkType1402[];

type SdkType1438 = { rows: SdkType1439; total: number; nextCursor: SdkType12 };

type SdkType1441 = { spaceId: string; fileId: string };

type SdkType1442 = {};

type SdkType1440 = SdkType1441 & SdkType1442;

type SdkType1443 = { fileId: string; queued: boolean };

type SdkType1445 = { spaceId: string };

type SdkType1446 = { fileId?: SdkType7 };

type SdkType1444 = SdkType1445 & SdkType1446;

type SdkType1449 =
  | "asr"
  | "fullText"
  | "ocr"
  | "semanticAudio"
  | "semanticImage"
  | "semanticText"
  | "semanticVideo"
  | "text";

type SdkType1448 = SdkType1449[];

type SdkType1450 = {
  text?: SdkType8;
  ocr?: SdkType8;
  asr?: SdkType8;
  fullText?: SdkType8;
  semanticText?: SdkType8;
  semanticImage?: SdkType8;
  semanticAudio?: SdkType8;
  semanticVideo?: SdkType8;
};

type SdkType1451 = null | SdkType1450;

type SdkType1454 = "default" | "file" | "space";

type SdkType1455 =
  | undefined
  | "needsText"
  | "off"
  | "planNotAllowed"
  | "unavailable";

type SdkType1453 = {
  available: boolean;
  on: boolean;
  source: SdkType1454;
  reason?: SdkType1455;
};

type SdkType1452 = { [key: string]: SdkType1453 };

type SdkType1447 = {
  spaceId: string;
  fileId: SdkType12;
  allowed: SdkType1448;
  space: SdkType1450;
  file: SdkType1451;
  bits: SdkType1452;
  effective: SdkType1450;
};

type SdkType1457 = { spaceId: string; switches: SdkType140 };

type SdkType1458 = { fileId?: SdkType7 };

type SdkType1456 = SdkType1457 & SdkType1458;

type SdkType1459 = {
  spaceId: string;
  fileId: SdkType12;
  allowed: SdkType1448;
  space: SdkType1450;
  file: SdkType1451;
  bits: SdkType1452;
  effective: SdkType1450;
  affectedFiles: number;
};

type SdkType1461 = { spaceId: string; host: string };

type SdkType1462 = { expectedId?: SdkType7; idempotencyKey?: SdkType7 };

type SdkType1460 = SdkType1461 & SdkType1462;

type SdkType1466 = "custom" | "subdomain";

type SdkType1467 = "active" | "grace" | "pending" | "protected";

type SdkType1469 = { name: string; type: string; value: string };

type SdkType1468 = SdkType1469[];

type SdkType1465 = {
  id: string;
  host: string;
  kind: SdkType1466;
  state: SdkType1467;
  expiresAt: SdkType12;
  problem: SdkType12;
  records: SdkType1468;
};

type SdkType1464 = SdkType1465[];

type SdkType1463 = {
  root: string;
  origin: string;
  allowSubdomain: boolean;
  allowCustom: boolean;
  configured: boolean;
  customEnabled: boolean;
  gatewayConfigured: boolean;
  bindings: SdkType1464;
};

type SdkType1471 = { spaceId: string };

type SdkType1472 = {};

type SdkType1470 = SdkType1471 & SdkType1472;

type SdkType1474 = { spaceId: string; id: string };

type SdkType1475 = { idempotencyKey?: SdkType7 };

type SdkType1473 = SdkType1474 & SdkType1475;

type SdkType1478 = "share" | "temporary";

type SdkType1477 = { kind: SdkType1478; identifier: string };

type SdkType1479 = {};

type SdkType1476 = SdkType1477 & SdkType1479;

type SdkType1480 = { bindingId: string };

type SdkType1482 = { spaceId: string; prefix: string };

type SdkType1483 = { expectedId?: SdkType7; idempotencyKey?: SdkType7 };

type SdkType1481 = SdkType1482 & SdkType1483;

type SdkType1485 = { spaceId: string; id: string };

type SdkType1486 = {};

type SdkType1484 = SdkType1485 & SdkType1486;

type SdkType1488 = { spaceId: string; id: string };

type SdkType1490 =
  | undefined
  | "content_access"
  | "document_open"
  | "download"
  | "page_open"
  | "unlock";

type SdkType1489 = {
  from?: SdkType7;
  to?: SdkType7;
  viewerId?: SdkType7;
  type?: SdkType1490;
  cursor?: SdkType7;
  limit?: SdkType18;
};

type SdkType1487 = SdkType1488 & SdkType1489;

type SdkType1493 = {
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

type SdkType1492 = SdkType1493[];

type SdkType1491 = { rows: SdkType1492; nextCursor: SdkType12 };

type SdkType1495 = { spaceId: string; title: string };

type SdkType1499 = {};

type SdkType1501 = undefined | "global" | "legacy" | "payment" | "quick";

type SdkType1502 = undefined | "draft" | "live" | "offline" | "paused";

type SdkType1500 = {
  kind?: SdkType1501;
  lifecycle?: SdkType1502;
  cover?: SdkType7;
  theme?: SdkType7;
  watermark?: SdkType269;
  watermarkText?: SdkType7;
  deliveryLevel?: SdkType18;
  visitorLimit?: SdkType267;
  private?: SdkType8;
};

type SdkType1498 = SdkType1499 & SdkType1500;

type SdkType1497 = undefined | SdkType1498;

type SdkType1505 = { fileId: string; hours: number };

type SdkType1506 = {};

type SdkType1504 = SdkType1505 & SdkType1506;

type SdkType1503 = undefined | SdkType1504;

type SdkType1496 = {
  avatarFileId?: SdkType141;
  presentation?: SdkType1497;
  review?: SdkType1503;
  idempotencyKey?: SdkType7;
  description?: SdkType7;
};

type SdkType1494 = SdkType1495 & SdkType1496;

type SdkType1509 = {
  kind?: SdkType1501;
  lifecycle?: SdkType1502;
  cover?: SdkType7;
  theme?: SdkType7;
  watermark?: SdkType269;
  watermarkText?: SdkType7;
  deliveryLevel?: SdkType18;
  visitorLimit?: SdkType267;
  private?: SdkType8;
};

type SdkType1508 = undefined | SdkType1509;

type SdkType1510 = "collection" | "itemized";

type SdkType1511 = "active" | "deleted" | "disabled";

type SdkType1512 = {
  publicLevel: number;
  previewPercent?: SdkType18;
  previewPages?: SdkType18;
};

type SdkType1507 = {
  id: string;
  spaceId: string;
  slug: string;
  avatar?: SdkType9;
  avatarMode?: SdkType645;
  publicUrl: SdkType12;
  presentation?: SdkType1508;
  documentCount?: SdkType18;
  title: string;
  description: string;
  mode: SdkType1510;
  epoch: number;
  rowVersion: number;
  status: SdkType1511;
  expiresAt?: SdkType9;
  defaultPolicy: SdkType1512;
  collectionPolicy: SdkType1512;
  createdAt: string;
  updatedAt: string;
};

type SdkType1515 = "document" | "section";

type SdkType1514 = {
  spaceId: string;
  id: string;
  rowVersion: number;
  type: SdkType1515;
};

type SdkType1519 = { publicLevel: number };

type SdkType1520 = { previewPercent?: SdkType18; previewPages?: SdkType18 };

type SdkType1518 = SdkType1519 & SdkType1520;

type SdkType1517 = undefined | SdkType1518;

type SdkType1516 = {
  fileId?: SdkType7;
  title?: SdkType7;
  policy?: SdkType1517;
};

type SdkType1513 = SdkType1514 & SdkType1516;

type SdkType1523 = null | SdkType1512;

type SdkType1522 = {
  id: string;
  sharePageId: string;
  type: SdkType1515;
  fileId: SdkType12;
  title: string;
  position: number;
  policy: SdkType1523;
};

type SdkType1521 = { item: SdkType1522; rowVersion: number };

type SdkType1525 = { spaceId: string; id: string };

type SdkType1526 = { offset?: SdkType18; fileIds?: SdkType7 };

type SdkType1524 = SdkType1525 & SdkType1526;

type SdkType1530 = undefined | "download" | "locked" | "unavailable" | "unlock";

type SdkType1529 = {
  id: string;
  fileId?: SdkType7;
  title: string;
  size?: SdkType18;
  state?: SdkType1530;
};

type SdkType1528 = SdkType1529[];

type SdkType1527 = { total: number; attachments: SdkType1528 };

type SdkType1532 = { spaceId: string; id: string };

type SdkType1533 = { offset?: SdkType18; limit?: SdkType18 };

type SdkType1531 = SdkType1532 & SdkType1533;

type SdkType1536 = {
  id: string;
  action: string;
  userId: string;
  outcome: string;
  createdAt: string;
  extra: SdkType578;
};

type SdkType1535 = SdkType1536[];

type SdkType1534 = { count: number; rows: SdkType1535 };

type SdkType1538 = { spaceId: string; orderId: string; requestId: string };

type SdkType1540 = undefined | "CNY" | "USD";

type SdkType1539 = {
  amountMinor?: SdkType18;
  currency?: SdkType1540;
  reverseEntryId?: SdkType7;
};

type SdkType1537 = SdkType1538 & SdkType1539;

type SdkType1541 = {
  id: string;
  kind: string;
  amountMinor: number;
  currency: string;
};

type SdkType1544 = "collection" | "default_item" | "item" | "page";

type SdkType1545 = "form" | "password" | "payment" | "public" | "whitelist";

type SdkType1543 = {
  spaceId: string;
  id: string;
  rowVersion: number;
  scope: SdkType1544;
  enabled: boolean;
  method: SdkType1545;
};

type SdkType1551 = "eq" | "in";

type SdkType1554 = string | number | false | true;

type SdkType1553 = SdkType1554[];

type SdkType1552 = string | number | false | true | SdkType1553;

type SdkType1550 = {
  column: string;
  operator: SdkType1551;
  value: SdkType1552;
};

type SdkType1555 = {};

type SdkType1549 = SdkType1550 & SdkType1555;

type SdkType1548 = SdkType1549[];

type SdkType1547 = undefined | SdkType1548;

type SdkType1556 = undefined | "email" | "none" | "sms";

type SdkType1561 =
  | "checkbox"
  | "email"
  | "number"
  | "phone"
  | "select"
  | "text";

type SdkType1560 = {
  id: string;
  label: string;
  kind: SdkType1561;
  required: boolean;
};

type SdkType1564 = string[];

type SdkType1563 = undefined | SdkType1564;

type SdkType1562 = {
  options?: SdkType1563;
  minLength?: SdkType18;
  min?: SdkType18;
  max?: SdkType18;
  maxLength?: SdkType18;
};

type SdkType1559 = SdkType1560 & SdkType1562;

type SdkType1558 = SdkType1559[];

type SdkType1557 = undefined | SdkType1558;

type SdkType1546 = {
  itemId?: SdkType7;
  amountMinor?: SdkType18;
  currency?: SdkType1540;
  eligibility?: SdkType1547;
  whitelistId?: SdkType7;
  lookupColumn?: SdkType7;
  verification?: SdkType1556;
  consentText?: SdkType7;
  verificationField?: SdkType7;
  password?: SdkType7;
  unlockedLevel?: SdkType18;
  ttlSeconds?: SdkType267;
  fields?: SdkType1557;
};

type SdkType1542 = SdkType1543 & SdkType1546;

type SdkType1565 = { gateId: string; rowVersion: number };

type SdkType1567 = { spaceId: string; id: string };

type SdkType1568 = {};

type SdkType1566 = SdkType1567 & SdkType1568;

type SdkType1575 = string[];

type SdkType1574 = undefined | SdkType1575;

type SdkType1573 = {
  id: string;
  label: string;
  kind: SdkType1561;
  required: boolean;
  options?: SdkType1574;
  minLength?: SdkType18;
  min?: SdkType18;
  max?: SdkType18;
  maxLength?: SdkType18;
};

type SdkType1572 = SdkType1573[];

type SdkType1576 = "email" | "none" | "sms";

type SdkType1580 = SdkType1554[];

type SdkType1579 = string | number | false | true | SdkType1580;

type SdkType1578 = {
  column: string;
  operator: SdkType1551;
  value: SdkType1579;
};

type SdkType1577 = SdkType1578[];

type SdkType1571 = {
  id: string;
  scope: SdkType1544;
  itemId: SdkType12;
  method: SdkType1545;
  enabled: boolean;
  unlockedLevel: SdkType127;
  ttlSeconds: SdkType127;
  passwordConfigured: boolean;
  fields: SdkType1572;
  verification: SdkType1576;
  verificationField: SdkType12;
  consentText: SdkType12;
  whitelistId: SdkType12;
  lookupColumn: SdkType12;
  eligibility: SdkType1577;
  amountMinor: SdkType127;
  currency: SdkType12;
};

type SdkType1570 = SdkType1571[];

type SdkType1581 = SdkType1522[];

type SdkType1569 = {
  hasGates: boolean;
  gates: SdkType1570;
  page: SdkType1507;
  items: SdkType1581;
};

type SdkType1583 = { spaceId: string; currency: SdkType134 };

type SdkType1584 = {};

type SdkType1582 = SdkType1583 & SdkType1584;

type SdkType1587 = {
  id: string;
  orderId: SdkType12;
  kind: string;
  amountMinor: number;
  availableAt: string;
  createdAt: string;
};

type SdkType1586 = SdkType1587[];

type SdkType1589 = {
  id: string;
  status: string;
  amountMinor: number;
  paymentProof: SdkType12;
};

type SdkType1588 = SdkType1589[];

type SdkType1585 = {
  availableMinor: number;
  currency: string;
  ledger: SdkType1586;
  settlements: SdkType1588;
};

type SdkType1592 = "add" | "down" | "remove" | "up";

type SdkType1591 = {
  id: string;
  spaceId: string;
  rowVersion: number;
  action: SdkType1592;
};

type SdkType1595 = string[];

type SdkType1594 = undefined | SdkType1595;

type SdkType1593 = { attachmentId?: SdkType7; fileIds?: SdkType1594 };

type SdkType1590 = SdkType1591 & SdkType1593;

type SdkType1596 = { rowVersion: number };

type SdkType1598 = { spaceId: string; id: string };

type SdkType1599 = { offset?: SdkType18; limit?: SdkType18 };

type SdkType1597 = SdkType1598 & SdkType1599;

type SdkType1602 = {
  id: string;
  viewerId: string;
  scope: string;
  itemId: SdkType12;
  level: SdkType127;
  expiresAt: SdkType12;
  revokedAt: SdkType12;
  sourceOrderId: SdkType12;
};

type SdkType1601 = SdkType1602[];

type SdkType1600 = { count: number; rows: SdkType1601 };

type SdkType1604 = { spaceId: string; id: string; mode: SdkType1510 };

type SdkType1605 = {};

type SdkType1603 = SdkType1604 & SdkType1605;

type SdkType1606 = {
  rowVersion: number;
  epoch: number;
  changesMode: boolean;
  affectedGrants: number;
  affectedPaidOrders: number;
};

type SdkType1608 = { spaceId: string; name: string; csv: string };

type SdkType1609 = {};

type SdkType1607 = SdkType1608 & SdkType1609;

type SdkType1611 = string[];

type SdkType1610 = { id: string; count: number; fields: SdkType1611 };

type SdkType1613 = { spaceId: string };

type SdkType1614 = {
  includeDeleted?: SdkType8;
  offset?: SdkType18;
  limit?: SdkType18;
};

type SdkType1612 = SdkType1613 & SdkType1614;

type SdkType1616 = SdkType1507[];

type SdkType1615 = { count: number; rows: SdkType1616 };

type SdkType1619 = "copy" | "create" | "remove" | "rename";

type SdkType1618 = { spaceId: string; action: SdkType1619 };

type SdkType1622 = string[];

type SdkType1621 = undefined | SdkType1622;

type SdkType1620 = {
  whitelistId?: SdkType7;
  rowVersion?: SdkType18;
  name?: SdkType7;
  contacts?: SdkType1621;
};

type SdkType1617 = SdkType1618 & SdkType1620;

type SdkType1623 = { id: string };

type SdkType1625 = { spaceId: string; id: string; rowVersion: number };

type SdkType1627 = undefined | "collection" | "itemized";

type SdkType1628 = undefined | "active" | "disabled";

type SdkType1626 = {
  avatarFileId?: SdkType141;
  presentation?: SdkType1497;
  title?: SdkType7;
  description?: SdkType7;
  mode?: SdkType1627;
  disableGates?: SdkType8;
  confirmModeChange?: SdkType8;
  status?: SdkType1628;
  defaultPolicy?: SdkType1517;
  collectionPolicy?: SdkType1517;
  expiresAt?: SdkType9;
};

type SdkType1624 = SdkType1625 & SdkType1626;

type SdkType1630 = {
  spaceId: string;
  id: string;
  itemId: string;
  rowVersion: number;
};

type SdkType1632 = undefined | null | SdkType1518;

type SdkType1631 = { title?: SdkType7; policy?: SdkType1632 };

type SdkType1629 = SdkType1630 & SdkType1631;

type SdkType1633 = { item: SdkType1522; rowVersion: number };

type SdkType1636 = "add" | "remove" | "update";

type SdkType1635 = {
  spaceId: string;
  whitelistId: string;
  rowVersion: number;
  action: SdkType1636;
};

type SdkType1639 = { [key: string]: string };

type SdkType1638 = undefined | SdkType1639;

type SdkType1637 = { rowId?: SdkType7; data?: SdkType1638 };

type SdkType1634 = SdkType1635 & SdkType1637;

type SdkType1640 = { rowVersion: number; rowId: string };

type SdkType1642 = { spaceId: string; id: string };

type SdkType1643 = { offset?: SdkType18; limit?: SdkType18 };

type SdkType1641 = SdkType1642 & SdkType1643;

type SdkType1646 = {
  id: string;
  status: string;
  viewerId: string;
  scope: string;
  amountMinor: number;
  refundedMinor: number;
  currency: string;
};

type SdkType1645 = SdkType1646[];

type SdkType1644 = { count: number; rows: SdkType1645 };

type SdkType1648 = { spaceId: string; id: string };

type SdkType1649 = {};

type SdkType1647 = SdkType1648 & SdkType1649;

type SdkType1652 = { itemId: string; status: string; operationId: SdkType12 };

type SdkType1651 = SdkType1652[];

type SdkType1650 = { jobs: SdkType1651 };

type SdkType1655 = "anonymous" | "collection" | "item" | "page";

type SdkType1654 = { spaceId: string; id: string; state: SdkType1655 };

type SdkType1656 = { itemId?: SdkType7 };

type SdkType1653 = SdkType1654 & SdkType1656;

type SdkType1660 = number[];

type SdkType1661 = number[];

type SdkType1659 = {
  id: string;
  title: string;
  effectiveLevel: number;
  availableLevels: SdkType1660;
  deliverableLevels: SdkType1661;
  available: boolean;
};

type SdkType1658 = SdkType1659[];

type SdkType1657 = { pageAdmitted: boolean; items: SdkType1658 };

type SdkType1663 = {
  spaceId: string;
  orderId: string;
  requestId: string;
  amountMinor: number;
};

type SdkType1664 = {};

type SdkType1662 = SdkType1663 & SdkType1664;

type SdkType1665 = { id: string; status: string };

type SdkType1667 = { spaceId: string; id: string; rowVersion: number };

type SdkType1668 = {};

type SdkType1666 = SdkType1667 & SdkType1668;

type SdkType1670 = {
  spaceId: string;
  id: string;
  itemId: string;
  rowVersion: number;
};

type SdkType1671 = {};

type SdkType1669 = SdkType1670 & SdkType1671;

type SdkType1672 = { rowVersion: number };

type SdkType1674 = {
  spaceId: string;
  id: string;
  rowVersion: number;
  itemIds: SdkType1595;
};

type SdkType1675 = {};

type SdkType1673 = SdkType1674 & SdkType1675;

type SdkType1676 = { rowVersion: number };

type SdkType1678 = { spaceId: string; id: string; rowVersion: number };

type SdkType1679 = {};

type SdkType1677 = SdkType1678 & SdkType1679;

type SdkType1681 = { spaceId: string; id: string; grantId: string };

type SdkType1682 = {};

type SdkType1680 = SdkType1681 & SdkType1682;

type SdkType1683 = { revoked: boolean };

type SdkType1686 = "cancel" | "paid" | "reserve";

type SdkType1685 = { spaceId: string; action: SdkType1686; requestId: string };

type SdkType1687 = {
  currency?: SdkType1540;
  settlementId?: SdkType7;
  amountMinor?: SdkType18;
  paymentProof?: SdkType7;
};

type SdkType1684 = SdkType1685 & SdkType1687;

type SdkType1688 = { id: string; status: string; amountMinor: number };

type SdkType1690 = { spaceId: string; id: string };

type SdkType1691 = { offset?: SdkType18; limit?: SdkType18 };

type SdkType1689 = SdkType1690 & SdkType1691;

type SdkType1694 = {
  id: string;
  viewerId: string;
  gateId: string;
  payload: SdkType106;
  verifiedAt: SdkType12;
  createdAt: string;
};

type SdkType1693 = SdkType1694[];

type SdkType1692 = { count: number; rows: SdkType1693 };

type SdkType1696 = { spaceId: string; id: string };

type SdkType1697 = { from?: SdkType7; to?: SdkType7 };

type SdkType1695 = SdkType1696 & SdkType1697;

type SdkType1698 = {
  pageViewCount: number;
  uniqueViewers: number;
  sessionCount: number;
  documentOpenCount: number;
  unlockSuccessCount: number;
  downloadAuthorizedCount: number;
};

type SdkType1700 = { spaceId: string; whitelistId: string };

type SdkType1701 = { offset?: SdkType18; limit?: SdkType18 };

type SdkType1699 = SdkType1700 & SdkType1701;

type SdkType1705 = { [key: string]: string };

type SdkType1704 = { id: string; data: SdkType1705 };

type SdkType1703 = SdkType1704[];

type SdkType1702 = { rowVersion: number; count: number; rows: SdkType1703 };

type SdkType1707 = { spaceId: string };

type SdkType1708 = { includeUsage?: SdkType8 };

type SdkType1706 = SdkType1707 & SdkType1708;

type SdkType1712 = string[];

type SdkType1715 = { id: string; title: string };

type SdkType1714 = SdkType1715[];

type SdkType1713 = undefined | SdkType1714;

type SdkType1711 = {
  id: string;
  name: string;
  fields: SdkType1712;
  rowVersion?: SdkType18;
  count?: SdkType18;
  references?: SdkType1713;
};

type SdkType1710 = SdkType1711[];

type SdkType1709 = { rows: SdkType1710 };

type SdkType1717 = { slug: string };

type SdkType1718 = { offset?: SdkType18 };

type SdkType1716 = SdkType1717 & SdkType1718;

type SdkType1721 = 4 | 5;

type SdkType1720 = { slug: string; level: SdkType1721; requestId: string };

type SdkType1722 = { readingId?: SdkType7; attachmentId?: SdkType7 };

type SdkType1719 = SdkType1720 & SdkType1722;

type SdkType1723 = { ticket: string; expiresAt: string };

type SdkType1725 = { slug: string; requestId: string; level: number };

type SdkType1727 =
  | undefined
  | "converted_pdf"
  | "document_view"
  | "html_package";

type SdkType1726 = {
  readingId?: SdkType7;
  attachmentId?: SdkType7;
  format?: SdkType1727;
};

type SdkType1724 = SdkType1725 & SdkType1726;

type SdkType1731 = string[];

type SdkType1732 = string[];

type SdkType1734 = { path: string; url: string };

type SdkType1733 = SdkType1734[];

type SdkType1730 = {
  defaultEntrypoint?: SdkType18;
  entrypoints: SdkType1731;
  paths: SdkType1732;
  members: SdkType1733;
};

type SdkType1729 = undefined | SdkType1730;

type SdkType1736 = {
  artifactId: SdkType12;
  url?: SdkType7;
  page: SdkType127;
  width?: SdkType18;
  height?: SdkType18;
};

type SdkType1735 = SdkType1736[];

type SdkType1728 = {
  filename?: SdkType7;
  deck?: SdkType1729;
  deliveryId: string;
  level: number;
  expiresAt: string;
  resources: SdkType1735;
};

type SdkType1738 = { slug: string; itemId: string; requestId: string };

type SdkType1739 = { describe?: SdkType8 };

type SdkType1737 = SdkType1738 & SdkType1739;

type SdkType1741 = number[];

type SdkType1742 = undefined | "audio" | "html" | "pdf" | "text" | "video";

type SdkType1746 = "document_view" | "html_package";

type SdkType1745 = {
  format: SdkType1746;
  kind: string;
  requiredLevel: 3;
  available: boolean;
  authorized: boolean;
};

type SdkType1744 = SdkType1745[];

type SdkType1743 = undefined | SdkType1744;

type SdkType1748 = number[];

type SdkType1747 = undefined | SdkType1748;

type SdkType1740 = {
  readingId: string;
  private?: SdkType8;
  revisionId: string;
  availableLevels: SdkType1741;
  publicLevel: number;
  effectiveLevel?: SdkType18;
  format?: SdkType7;
  filename?: SdkType7;
  watermark?: SdkType7;
  sizeBytes?: SdkType18;
  viewKind?: SdkType1742;
  readingCapabilities?: SdkType1743;
  screenshotLevels?: SdkType1747;
  readingLanguage?: SdkType7;
  readingKind?: SdkType7;
  hasHtmlPackage?: SdkType8;
  title: string;
};

type SdkType1750 = { slug: string };

type SdkType1751 = { itemId?: SdkType7 };

type SdkType1749 = SdkType1750 & SdkType1751;

type SdkType1756 = SdkType231[];

type SdkType1755 = undefined | SdkType1756;

type SdkType1760 = string[];

type SdkType1759 = undefined | SdkType1760;

type SdkType1758 = {
  id: string;
  label: string;
  kind: string;
  required: boolean;
  options?: SdkType1759;
  minLength?: SdkType18;
  maxLength?: SdkType18;
  min?: SdkType18;
  max?: SdkType18;
};

type SdkType1757 = SdkType1758[];

type SdkType1754 = {
  id: string;
  scope: string;
  method: string;
  unlockedLevel?: SdkType267;
  ttlSeconds?: SdkType267;
  consentText?: SdkType9;
  providers?: SdkType1755;
  amountMinor?: SdkType18;
  currency?: SdkType7;
  fields: SdkType1757;
};

type SdkType1753 = SdkType1754[];

type SdkType1752 = { gates: SdkType1753 };

type SdkType1762 = { slug: string };

type SdkType1763 = { itemId?: SdkType7 };

type SdkType1761 = SdkType1762 & SdkType1763;

type SdkType1765 = "collection" | "independent" | "open" | "page" | "payment";

type SdkType1767 = {
  id: string;
  fileId?: SdkType7;
  type: SdkType1515;
  title: string;
  available: boolean;
  format?: SdkType7;
  pages?: SdkType18;
  previewPages?: SdkType18;
  thumbnail?: SdkType7;
};

type SdkType1766 = SdkType1767[];

type SdkType1764 = {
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
  access: SdkType1765;
  items: SdkType1766;
};

type SdkType1769 = { slug: string; requestId: string };

type SdkType1770 = { targetFileId?: SdkType7 };

type SdkType1768 = SdkType1769 & SdkType1770;

type SdkType1773 = {
  kind?: SdkType1501;
  lifecycle?: SdkType1502;
  theme?: SdkType7;
  watermark?: SdkType269;
  watermarkText?: SdkType7;
  deliveryLevel?: SdkType18;
  visitorLimit?: SdkType267;
  private?: SdkType8;
  cover?: SdkType7;
};

type SdkType1772 = undefined | SdkType1773;

type SdkType1775 = {
  id: string;
  type: string;
  title: string;
  available: boolean;
  avatar?: SdkType9;
};

type SdkType1774 = SdkType1775[];

type SdkType1771 = {
  id: string;
  presentation?: SdkType1772;
  title: string;
  publicUrl: SdkType12;
  description: string;
  mode: string;
  viewerId: string;
  avatar?: SdkType9;
  targetItemId?: SdkType7;
  pageLocked: boolean;
  items: SdkType1774;
};

type SdkType1777 = { slug: string; orderId: string };

type SdkType1778 = {};

type SdkType1776 = SdkType1777 & SdkType1778;

type SdkType1779 = {
  id: string;
  status: string;
  amountMinor: number;
  currency: string;
  refundedMinor: number;
  checkoutUrl: SdkType12;
};

type SdkType1782 = "begin" | "verify";

type SdkType1781 = { slug: string; action: SdkType1782 };

type SdkType1783 = {
  orderId?: SdkType7;
  email?: SdkType7;
  challengeId?: SdkType7;
  code?: SdkType7;
};

type SdkType1780 = SdkType1781 & SdkType1783;

type SdkType1785 = "failed" | "pending" | "success";

type SdkType1784 = {
  status: SdkType1785;
  challengeId?: SdkType7;
  grantId?: SdkType7;
};

type SdkType1788 =
  | "copyright"
  | "fraud"
  | "harmful"
  | "other"
  | "privacy"
  | "spam";

type SdkType1787 = { slug: string; requestId: string; reason: SdkType1788 };

type SdkType1789 = { itemId?: SdkType7; note?: SdkType7 };

type SdkType1786 = SdkType1787 & SdkType1789;

type SdkType1790 = { reportId: string; duplicate: boolean };

type SdkType1792 = {};

type SdkType1793 = {};

type SdkType1791 = SdkType1792 & SdkType1793;

type SdkType1794 = { viewerId: string };

type SdkType1796 = { slug: string; gateId: string; requestId: string };

type SdkType1797 = {
  _debugger?: SdkType7;
  itemId?: SdkType7;
  consent?: SdkType8;
  provider?: SdkType493;
  password?: SdkType7;
  fields?: SdkType1044;
};

type SdkType1795 = SdkType1796 & SdkType1797;

type SdkType1799 =
  | "failed"
  | "pending_payment"
  | "pending_verification"
  | "success";

type SdkType1798 = {
  status: SdkType1799;
  orderId?: SdkType7;
  checkoutUrl?: SdkType7;
  challengeId?: SdkType7;
  grantId: SdkType12;
};

type SdkType1801 = { slug: string; challengeId: string; code: string };

type SdkType1802 = {};

type SdkType1800 = SdkType1801 & SdkType1802;

type SdkType1804 = "failed" | "pending_payment" | "success";

type SdkType1803 = {
  status: SdkType1804;
  orderId?: SdkType7;
  checkoutUrl?: SdkType7;
  grantId: SdkType12;
};

type SdkType1806 = { ticket: string };

type SdkType1807 = {};

type SdkType1805 = SdkType1806 & SdkType1807;

type SdkType1808 = {
  id: string;
  regionId: string;
  level: SdkType1721;
  name: string;
  expiresAt: string;
  spaceId?: SdkType7;
  folderId?: SdkType7;
  operationId?: SdkType7;
  fileId?: SdkType7;
};

type SdkType1810 = {
  id: string;
  spaceId: string;
  name: string;
  requestId: string;
};

type SdkType1811 = { folderId?: SdkType7 };

type SdkType1809 = SdkType1810 & SdkType1811;

type SdkType1812 = {
  fileId?: SdkType7;
  operationId?: SdkType7;
  spaceId: string;
};

type SdkType1815 = "local" | "remote";

type SdkType1814 = { name: string; region: SdkType1815 };

type SdkType1816 = { root?: SdkType9 };

type SdkType1813 = SdkType1814 & SdkType1816;

type SdkType1819 =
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

type SdkType1818 = SdkType1819[];

type SdkType1817 = {
  id: string;
  region: SdkType1815;
  root: string;
  name: string;
  status: SdkType102;
  bindIps?: SdkType7;
  tag: string;
  os: string;
  bootAt: string;
  scope: SdkType1818;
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

type SdkType1822 = SdkType1819[];

type SdkType1821 = undefined | SdkType1822;

type SdkType1825 =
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

type SdkType1824 = SdkType1825[];

type SdkType1823 = undefined | SdkType1824;

type SdkType1820 = { id: string; add?: SdkType1821; remove?: SdkType1823 };

type SdkType1826 = {
  id: string;
  region: SdkType1815;
  root: string;
  name: string;
  status: SdkType102;
  bindIps?: SdkType7;
  tag: string;
  os: string;
  bootAt: string;
  scope: SdkType1818;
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

type SdkType1827 = { id: string; value: SdkType102 };

type SdkType1828 = { commitId: string };

type SdkType1829 = { id: string };

type SdkType1830 = {
  online: SdkType12;
  root: string;
  id: string;
  scope: SdkType1818;
  status: SdkType102;
  createdAt: string;
  updatedAt: string;
  name: string;
  creatorId: string;
  region: SdkType1815;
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

type SdkType1832 = { id: string };

type SdkType1833 = {};

type SdkType1831 = SdkType1832 & SdkType1833;

type SdkType1835 = "cancelled" | "done" | "paused" | "running";

type SdkType1838 = "applying" | "failed" | "ready" | "skipped" | "waiting";

type SdkType1840 = string[];

type SdkType1839 = undefined | SdkType1840;

type SdkType1837 = {
  id: string;
  version: number;
  status: SdkType1838;
  code?: SdkType7;
  previousCodes?: SdkType1839;
};

type SdkType1836 = SdkType1837[];

type SdkType1834 = { id: string; status: SdkType1835; items: SdkType1836 };

type SdkType1843 = "cancel" | "continue" | "retry";

type SdkType1842 = { id: string; requestId: string; action: SdkType1843 };

type SdkType1844 = {};

type SdkType1841 = SdkType1842 & SdkType1844;

type SdkType1846 =
  | "applying"
  | "failed"
  | "importing"
  | "local"
  | "ready"
  | "rollback";

type SdkType1847 = string[];

type SdkType1849 = { version: number; keys: SdkType1847; createdAt: string };

type SdkType1848 = SdkType1849[];

type SdkType1852 = "boolean" | "integer" | "number" | "string";

type SdkType1853 = undefined | string | number | false | true;

type SdkType1851 = {
  key: string;
  type: SdkType1852;
  group: string;
  description: string;
  required: boolean;
  sensitive: boolean;
  aliases: SdkType1847;
  enum?: SdkType1839;
  minimum?: SdkType18;
  maximum?: SdkType18;
  minLength?: SdkType18;
  maxLength?: SdkType18;
  default?: SdkType1853;
};

type SdkType1850 = SdkType1851[];

type SdkType1845 = {
  id: string;
  canWrite: boolean;
  phase: SdkType1846;
  version: number;
  allowedVersion: number;
  appliedVersion: number;
  matchesApplied?: SdkType8;
  code?: SdkType7;
  batchId?: SdkType7;
  values: SdkType1705;
  configured: SdkType1847;
  history: SdkType1848;
  fields: SdkType1850;
};

type SdkType1856 = "cancelImport" | "copy" | "enable" | "rollback" | "save";

type SdkType1859 = { id: string; version: number };

type SdkType1860 = {};

type SdkType1858 = SdkType1859 & SdkType1860;

type SdkType1857 = SdkType1858[];

type SdkType1855 = {
  action: SdkType1856;
  requestId: string;
  targets: SdkType1857;
};

type SdkType1863 = string[];

type SdkType1862 = undefined | SdkType1863;

type SdkType1864 = undefined | SdkType1858;

type SdkType1861 = {
  values?: SdkType1638;
  remove?: SdkType1862;
  source?: SdkType1864;
  keys?: SdkType1862;
  rollbackVersion?: SdkType18;
  preview?: SdkType8;
};

type SdkType1854 = SdkType1855 & SdkType1861;

type SdkType1867 = { id: string; keys: SdkType1847; warnings: SdkType1840 };

type SdkType1866 = SdkType1867[];

type SdkType1865 = { batchId?: SdkType7; items: SdkType1866 };

type SdkType1869 = { id: string; version: number; key: string };

type SdkType1870 = {};

type SdkType1868 = SdkType1869 & SdkType1870;

type SdkType1871 = { value: string };

type SdkType1874 =
  | "failed"
  | "import"
  | "pull"
  | "ready"
  | "starting"
  | "warning";

type SdkType1873 = { action: SdkType1874; bootId: string };

type SdkType1875 = {
  version?: SdkType18;
  attempt?: SdkType7;
  proof?: SdkType7;
  values?: SdkType1638;
  code?: SdkType7;
};

type SdkType1872 = SdkType1873 & SdkType1875;

type SdkType1877 = undefined | SdkType1705;

type SdkType1876 = {
  version: number;
  attempt: string;
  values?: SdkType1877;
  queueProbe?: SdkType7;
};

type SdkType1878 = { _startIndex: number; _maxResults: number };

type SdkType1881 = {
  online: SdkType12;
  root: string;
  id: string;
  scope: SdkType1818;
  status: SdkType102;
  createdAt: string;
  updatedAt: string;
  name: string;
  creatorId: string;
  region: SdkType1815;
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

type SdkType1880 = SdkType1881[];

type SdkType1879 = { rows: SdkType1880; count: number };

type SdkType1883 = { id: string };

type SdkType1885 = undefined | "local" | "remote";

type SdkType1884 = {
  root?: SdkType9;
  name?: SdkType7;
  region?: SdkType1885;
  bindIps?: SdkType7;
};

type SdkType1882 = SdkType1883 & SdkType1884;

type SdkType1886 = { id: string };

type SdkType1887 = { id: string };

type SdkType1890 = { sleepMS: number };

type SdkType1889 = {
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
  params: SdkType1890;
};

type SdkType1893 = { [key: string]: SdkType12 };

type SdkType1892 = undefined | SdkType1893;

type SdkType1891 = { readiness?: SdkType1892 };

type SdkType1888 = SdkType1889 & SdkType1891;

type SdkType1895 = string[];

type SdkType1898 = "apply" | "idle" | "import";

type SdkType1897 = { version: number; attempt: string; action: SdkType1898 };

type SdkType1896 = undefined | SdkType1897;

type SdkType1894 = {
  id: string;
  status: SdkType102;
  root: string;
  name: string;
  creatorId: string;
  region: SdkType1815;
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
  scope: SdkType1895;
  jobQueueNames: SdkType1705;
  resQueueName: "slave-res";
  env?: SdkType1896;
  embedProfiles?: SdkType1877;
  deckBucket?: SdkType7;
};

type SdkType1899 = { id: string };

type SdkType1900 = {
  id: string;
  secret: string;
  root: string;
  scope: SdkType1818;
  status: SdkType102;
  createdAt: string;
  updatedAt: string;
  name: string;
  creatorId: string;
  region: SdkType1815;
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

type SdkType1901 = { id: string };

type SdkType1903 = { spaceId: string };

type SdkType1904 = {
  userId?: SdkType7;
  email?: SdkType7;
  mobile?: SdkType7;
  role?: SdkType6;
  name?: SdkType7;
};

type SdkType1902 = SdkType1903 & SdkType1904;

type SdkType1906 = "guest" | "manager" | "restricted" | "teammate";

type SdkType1905 = {
  id: string;
  spaceId: string;
  processedBy: string;
  status: "accepted";
  role: SdkType1906;
};

type SdkType1908 = { spaceId: string; requestId: string };

type SdkType1909 = {};

type SdkType1907 = SdkType1908 & SdkType1909;

type SdkType1911 = "active" | "deleted" | "deleting" | "pending_deletion";

type SdkType1913 = {
  category: string;
  code: string;
  count: number;
  advice: string;
};

type SdkType1912 = SdkType1913[];

type SdkType1910 = {
  spaceId: string;
  state: SdkType1911;
  requestId: string;
  requestedAt: string;
  deadline: string;
  nextCheckAt: string;
  phase: string;
  errorCode: string;
  rechargeUnits: string;
  planEnd: string;
  blockers: SdkType1912;
};

type SdkType1914 = { id: string; value: SdkType102 };

type SdkType1915 = {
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

type SdkType1917 = { spaceId: string };

type SdkType1918 = {};

type SdkType1916 = SdkType1917 & SdkType1918;

type SdkType1920 = { spaceId: string };

type SdkType1921 = {};

type SdkType1919 = SdkType1920 & SdkType1921;

type SdkType1922 = { id: string };

type SdkType1925 = {
  plan: SdkType464;
  storageBytes: string;
  storageLimitBytes: string;
};

type SdkType1924 = undefined | SdkType1925;

type SdkType1927 = { amount: number; initAmount: number };

type SdkType1926 = undefined | SdkType1927;

type SdkType1928 = undefined | "individual" | "team";

type SdkType1929 = undefined | "dedicated" | "premium" | "standard";

type SdkType1923 = {
  lifecycle?: SdkType457;
  libraryAccessV2?: SdkType8;
  ownerName?: SdkType9;
  maxUsersNum?: SdkType18;
  maxUploadBytes: number;
  maxMediaUploadBytes: number;
  usage?: SdkType1924;
  memberSeatsUsed?: SdkType18;
  guestSeatsUsed?: SdkType18;
  maxGuestsNum?: SdkType18;
  allowReceiveWeeklyPackage?: SdkType8;
  role: SdkType917;
  credits?: SdkType1926;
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
  spaceMember?: SdkType1928;
  maxDecksNum?: SdkType18;
  maxFileMB?: SdkType18;
  maxPagesPerDoc?: SdkType18;
  maxGlossaryNum?: SdkType18;
  maxGlossaryItemsNum?: SdkType18;
  weeklyBonusCredits?: SdkType18;
  supportLevel?: SdkType1929;
};

type SdkType1932 = "creator"[];

type SdkType1931 = undefined | SdkType1932;

type SdkType1930 = {
  spaceId: string;
  _includes?: SdkType1931;
  _startIndex: number;
  _maxResults: number;
};

type SdkType1936 =
  | "accepted"
  | "failed"
  | "invited"
  | "inviting"
  | "rejected"
  | "revoked";

type SdkType1935 = {
  processedBy?: SdkType9;
  id: string;
  spaceId: string;
  status: SdkType1936;
  name?: SdkType9;
  role: SdkType917;
  email?: SdkType9;
  mobile?: SdkType9;
  lastSentAt?: SdkType9;
  expiredAt: string;
  creatorId: string;
  createdAt: string;
  updatedAt: string;
};

type SdkType1934 = SdkType1935[];

type SdkType1933 = { rows: SdkType1934; count: number };

type SdkType1937 = { code: string };

type SdkType1939 = {
  id: string;
  spaceId: string;
  status: SdkType921;
  name: string;
  avatar?: SdkType7;
  userId: string;
  role: SdkType917;
  limit: number;
  mcpWorkerId?: SdkType9;
  creatorId: SdkType12;
  deletedAt?: SdkType9;
  readonly createdAt: string;
  readonly updatedAt: string;
};

type SdkType1938 = { member: SdkType1939; user: SdkType114 };

type SdkType1940 = { _startIndex: number; _maxResults: number };

type SdkType1943 = {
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

type SdkType1942 = SdkType1943[];

type SdkType1941 = { rows: SdkType1942; count: number };

type SdkType1944 = {
  spaceId: string;
  _startIndex: number;
  _maxResults: number;
};

type SdkType1948 = "credit" | "spark";

type SdkType1949 =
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

type SdkType1954 = { packageId: string; amount: number };

type SdkType1953 = SdkType1954[];

type SdkType1952 = null | string | number | false | true | SdkType1953;

type SdkType1951 = { [key: string]: SdkType1952 };

type SdkType1950 = undefined | null | SdkType1951;

type SdkType1947 = {
  id: string;
  spaceId: string;
  packageId: string;
  type: SdkType1948;
  name?: SdkType9;
  action: SdkType1949;
  amount: number;
  targetType?: SdkType9;
  targetId?: SdkType9;
  extra?: SdkType1950;
  creatorId: string;
  createdAt: string;
};

type SdkType1946 = SdkType1947[];

type SdkType1945 = { rows: SdkType1946; count: number };

type SdkType1955 = {
  spaceId: string;
  _startIndex: number;
  _maxResults: number;
};

type SdkType1959 =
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

type SdkType1958 = {
  id: string;
  spaceId: string;
  type: SdkType1948;
  goodsId?: SdkType1959;
  goodsName?: SdkType9;
  orderId?: SdkType9;
  initAmount: number;
  amount: number;
  startTime: string;
  endTime: string;
  createdAt: string;
  updatedAt: string;
};

type SdkType1957 = SdkType1958[];

type SdkType1956 = { rows: SdkType1957; count: number };

type SdkType1960 = { id: string; name: string };

type SdkType1962 = { spaceId: string; requestKey: string };

type SdkType1963 = { waiveUnits?: SdkType7; waivePlanEnd?: SdkType7 };

type SdkType1961 = SdkType1962 & SdkType1963;

type SdkType1965 = {
  name: string;
  size: number;
  path: string;
  type?: SdkType7;
};

type SdkType1964 = { id: string; avatar: SdkType1965 };

type SdkType1969 = "creator" | "user";

type SdkType1968 = SdkType1969[];

type SdkType1967 = undefined | SdkType1968;

type SdkType1966 = {
  spaceId: string;
  _includes?: SdkType1967;
  _startIndex: number;
  _maxResults: number;
};

type SdkType1971 = SdkType1939[];

type SdkType1970 = { rows: SdkType1971; count: number };

type SdkType1972 = { spaceId: string; userId: string; role: SdkType1906 };

type SdkType1974 = "activated" | "suspended";

type SdkType1973 = { spaceId: string; userId: string; status: SdkType1974 };

type SdkType1975 = { spaceId: string; userId: string };

type SdkType1976 = { spaceId: string; userId: string };

type SdkType1977 = { spaceId: string; userId: string; name: string };

type SdkType1978 = { spaceId: string; userId: string; avatar: SdkType1965 };

type SdkType1979 = {
  spaceId: string;
  goodsId: SdkType925;
  successURL: string;
  cancelURL: string;
};

type SdkType1980 = {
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

type SdkType1981 = {
  id: string;
  object: string;
  api_version: string;
  created: number;
  data: object;
};

type SdkType1983 = { name: string; spaceId: string };

type SdkType1984 = { color?: SdkType891 };

type SdkType1982 = SdkType1983 & SdkType1984;

type SdkType1986 =
  | null
  | "blue"
  | "gray"
  | "green"
  | "orange"
  | "purple"
  | "red"
  | "yellow";

type SdkType1985 = {
  name: string;
  color: SdkType1986;
  id: string;
  rowVersion: number;
};

type SdkType1988 = { spaceId: string };

type SdkType1989 = {};

type SdkType1987 = SdkType1988 & SdkType1989;

type SdkType1990 = { tagIds: SdkType674; rowVersion: number };

type SdkType1992 = { spaceId: string };

type SdkType1993 = {};

type SdkType1991 = SdkType1992 & SdkType1993;

type SdkType1995 = SdkType1985[];

type SdkType1994 = { rows: SdkType1995; count: number; canManage: boolean };

type SdkType1997 = {
  name: string;
  color: SdkType1986;
  spaceId: string;
  tagId: string;
  expectedRowVersion: number;
};

type SdkType1998 = {};

type SdkType1996 = SdkType1997 & SdkType1998;

type SdkType2000 = {
  spaceId: string;
  tagId: string;
  expectedRowVersion: number;
};

type SdkType2001 = {};

type SdkType1999 = SdkType2000 & SdkType2001;

type SdkType2002 = { ok: true };

type SdkType2004 = {
  spaceId: string;
  tagIds: SdkType885;
  expectedRowVersion: number;
};

type SdkType2005 = {};

type SdkType2003 = SdkType2004 & SdkType2005;

type SdkType2008 = "create" | "disable" | "list";

type SdkType2009 = "all" | "mine";

type SdkType2007 = {
  spaceId: string;
  operation: SdkType2008;
  scope: SdkType2009;
  planId: string;
};

type SdkType2011 = undefined | 3 | 24 | 48;

type SdkType2010 = {
  fileId?: SdkType7;
  id?: SdkType7;
  label?: SdkType7;
  ttl?: SdkType2011;
  allowDownload?: SdkType8;
  allowFeedback?: SdkType8;
  confirmed?: SdkType8;
};

type SdkType2006 = SdkType2007 & SdkType2010;

type SdkType2014 = {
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

type SdkType2013 = SdkType2014[];

type SdkType2012 = {
  spaceId: string;
  fileId?: SdkType7;
  operation: SdkType2008;
  scope: SdkType2009;
  planId: string;
  changed: boolean;
  requiresConfirmation: boolean;
  rows: SdkType2013;
  deletedCount?: SdkType18;
};

type SdkType2016 = { spaceId: string; fileId: string };

type SdkType2017 = {
  idempotencyKey?: SdkType7;
  ttl?: SdkType2011;
  label?: SdkType7;
  allowDownload?: SdkType8;
  allowFeedback?: SdkType8;
};

type SdkType2015 = SdkType2016 & SdkType2017;

type SdkType2018 = {
  id: string;
  url: string;
  reused?: SdkType8;
  label: SdkType12;
  expiresAt: string;
  allowDownload: boolean;
  allowFeedback: boolean;
};

type SdkType2020 = { id: string; spaceId: string; fileId: string };

type SdkType2021 = {};

type SdkType2019 = SdkType2020 & SdkType2021;

type SdkType2022 = {
  id: string;
  url: string;
  label: SdkType12;
  expiresAt: string;
  allowDownload: boolean;
  allowFeedback: boolean;
};

type SdkType2024 = {
  planId: string;
  scope: SdkType2009;
  spaceId: string;
  fileId: string;
};

type SdkType2025 = { confirmed?: SdkType8 };

type SdkType2023 = SdkType2024 & SdkType2025;

type SdkType2026 = { deletedCount: number };

type SdkType2028 = { spaceId: string; fileId: string };

type SdkType2029 = {};

type SdkType2027 = SdkType2028 & SdkType2029;

type SdkType2032 = {
  id: string;
  url: string;
  label: SdkType12;
  expiresAt: string;
  allowDownload: boolean;
  allowFeedback: boolean;
};

type SdkType2031 = SdkType2032[];

type SdkType2030 = { rows: SdkType2031 };

type SdkType2034 = { id: string; spaceId: string; fileId: string };

type SdkType2035 = {
  idempotencyKey?: SdkType7;
  ttl?: SdkType2011;
  label?: SdkType7;
  allowDownload?: SdkType8;
  allowFeedback?: SdkType8;
};

type SdkType2033 = SdkType2034 & SdkType2035;

type SdkType2036 = {
  id: string;
  url: string;
  label: SdkType12;
  expiresAt: string;
  allowDownload: boolean;
  allowFeedback: boolean;
};

type SdkType2038 = { spaceId: string; fileId: string; id: string };

type SdkType2039 = {};

type SdkType2037 = SdkType2038 & SdkType2039;

type SdkType2040 = { deletedCount: number };

type SdkType2042 = {
  spaceId: string;
  operation: SdkType2008;
  scope: SdkType2009;
};

type SdkType2043 = {
  fileId?: SdkType7;
  id?: SdkType7;
  label?: SdkType7;
  ttl?: SdkType2011;
  allowDownload?: SdkType8;
  allowFeedback?: SdkType8;
};

type SdkType2041 = SdkType2042 & SdkType2043;

type SdkType2045 = { token: string; readingId: string };

type SdkType2046 = {};

type SdkType2044 = SdkType2045 & SdkType2046;

type SdkType2047 = { url: string; filename?: SdkType7 };

type SdkType2049 = { token: string };

type SdkType2050 = { describe?: SdkType8 };

type SdkType2048 = SdkType2049 & SdkType2050;

type SdkType2053 = {
  page: number;
  url: string;
  width?: SdkType18;
  height?: SdkType18;
};

type SdkType2052 = SdkType2053[];

type SdkType2051 = {
  readingKind?: SdkType7;
  totalPages?: SdkType18;
  previewPages?: SdkType18;
  deck?: SdkType1729;
  title: string;
  readingId: string;
  unavailable: boolean;
  allowDownload: boolean;
  allowFeedback: boolean;
  pages: SdkType2052;
};

type SdkType2055 = {
  token: string;
  readingId: string;
  nickname: string;
  content: string;
};

type SdkType2059 = { page: number };

type SdkType2060 = {};

type SdkType2058 = SdkType2059 & SdkType2060;

type SdkType2057 = undefined | SdkType2058;

type SdkType2056 = { anchor?: SdkType2057 };

type SdkType2054 = SdkType2055 & SdkType2056;

type SdkType2061 = { id: string };

type SdkType2063 = { token: string; readingId: string };

type SdkType2064 = { screenshots?: SdkType8 };

type SdkType2062 = SdkType2063 & SdkType2064;

type SdkType2066 = undefined | SdkType2052;

type SdkType2065 = {
  kind: string;
  pages?: SdkType2066;
  language?: SdkType7;
  url?: SdkType7;
  deck?: SdkType1729;
};

type SdkType2076 = 0[];

type SdkType2075 = { source: SdkType2076 };

type SdkType2077 = {};

type SdkType2074 = SdkType2075 & SdkType2077;

type SdkType2073 = { input_mode: "upload_files"; inputs: SdkType2074 };

type SdkType2078 = { params?: SdkType1044 };

type SdkType2072 = SdkType2073 & SdkType2078;

type SdkType2071 = { payload: SdkType2072; file_count: 1 };

type SdkType2079 = {};

type SdkType2070 = SdkType2071 & SdkType2079;

type SdkType2069 = SdkType2070[];

type SdkType2068 = { toolId: string; jobs: SdkType2069 };

type SdkType2080 = { spaceId?: SdkType7 };

type SdkType2067 = SdkType2068 & SdkType2080;

type SdkType2083 = string[];

type SdkType2082 = { job_ids: SdkType2083 };

type SdkType2084 = { poll_after_ms: number };

type SdkType2081 = { data: SdkType2082; meta: SdkType2084 };

type SdkType2086 = { toolId: string };

type SdkType2087 = {};

type SdkType2085 = SdkType2086 & SdkType2087;

type SdkType2090 = { version: string; units: string; credits: number };

type SdkType2091 = { method: string; version: number };

type SdkType2089 = {
  tool_id: string;
  enabled: boolean;
  params: SdkType106;
  policy: SdkType106;
  policy_defaults: SdkType106;
  price: SdkType2090;
  required_slave_capability: SdkType2091;
};

type SdkType2088 = { data: SdkType2089 };

type SdkType2094 = "upload_files" | "upload_zip" | "url";

type SdkType2096 = {};

type SdkType2099 = number[];

type SdkType2098 = undefined | SdkType2099;

type SdkType2100 = undefined | 0;

type SdkType2097 = {
  source?: SdkType2098;
  package?: SdkType2100;
  url?: SdkType7;
};

type SdkType2095 = SdkType2096 & SdkType2097;

type SdkType2093 = {
  toolId: string;
  input_mode: SdkType2094;
  inputs: SdkType2095;
};

type SdkType2101 = { params?: SdkType1044; spaceId?: SdkType7 };

type SdkType2092 = SdkType2093 & SdkType2101;

type SdkType2103 = { job_id: string; status: "queued" };

type SdkType2102 = { data: SdkType2103; meta: SdkType2084 };

type SdkType2105 = { toolId: string; jobId: string };

type SdkType2106 = {};

type SdkType2104 = SdkType2105 & SdkType2106;

type SdkType2108 = { toolId: string; jobId: string };

type SdkType2109 = { billingSpaceId?: SdkType7 };

type SdkType2107 = SdkType2108 & SdkType2109;

type SdkType2113 = "full" | "partial";

type SdkType2115 = string[];

type SdkType2114 = undefined | SdkType2115;

type SdkType2117 = {
  name: string;
  filename: string;
  content_type: string;
  size_bytes: number;
  download_url: string;
  expires_at: string;
};

type SdkType2116 = SdkType2117[];

type SdkType2112 = {
  status: SdkType2113;
  warnings?: SdkType2114;
  outputs: SdkType2116;
};

type SdkType2111 = { result: SdkType2112; delivery_remaining: number };

type SdkType2110 = { data: SdkType2111 };

type SdkType2120 = "failed" | "processing" | "queued" | "succeeded";

type SdkType2122 = { code: string };

type SdkType2121 = null | SdkType2122;

type SdkType2119 = {
  job_id: string;
  status: SdkType2120;
  progress: SdkType127;
  error: SdkType2121;
  expires_at: string;
  delivery_count: number;
  delivery_limit: 5;
  delivery_remaining: number;
};

type SdkType2118 = { data: SdkType2119; meta: SdkType2084 };

type SdkType2124 = {
  toolId: string;
  event: "unsupported_format_selected";
  extension: string;
};

type SdkType2125 = {};

type SdkType2123 = SdkType2124 & SdkType2125;

type SdkType2127 = { toolId: string; spaceId: string };

type SdkType2128 = { cursor?: SdkType7 };

type SdkType2126 = SdkType2127 & SdkType2128;

type SdkType2131 = SdkType2119[];

type SdkType2130 = { items: SdkType2131; next_cursor: SdkType12 };

type SdkType2129 = { data: SdkType2130 };

type SdkType2133 = { spaceId: string; idempotencyKey: string };

type SdkType2134 = {
  name?: SdkType7;
  bytes?: SdkType18;
  fileId?: SdkType7;
  revisionId?: SdkType7;
  sampleId?: SdkType7;
};

type SdkType2132 = SdkType2133 & SdkType2134;

type SdkType2137 = { url: string; method: string; headers: SdkType106 };

type SdkType2136 = undefined | SdkType2137;

type SdkType2135 = { id: string; upload?: SdkType2136 };

type SdkType2139 = { spaceId: string; id: string };

type SdkType2140 = {};

type SdkType2138 = SdkType2139 & SdkType2140;

type SdkType2142 = { spaceId: string; id: string };

type SdkType2143 = {};

type SdkType2141 = SdkType2142 & SdkType2143;

type SdkType2145 = "Pro" | "Standard";

type SdkType2146 = string[];

type SdkType2144 = {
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
  model: SdkType2145;
  imageTranslate: boolean;
  useGlossary: boolean;
  tokens: number;
  images: number;
  pages: number;
  translatedImages: number;
  sourceUrl?: SdkType7;
  targetUrl?: SdkType7;
  before: SdkType2146;
  after: SdkType2146;
  canFull: boolean;
  canGlossary: boolean;
  canEdit: boolean;
};

type SdkType2148 = { spaceId: string; id: string };

type SdkType2149 = {};

type SdkType2147 = SdkType2148 & SdkType2149;

type SdkType2152 = { page: number; source: string; target: string };

type SdkType2151 = SdkType2152[];

type SdkType2150 = { rows: SdkType2151; version: number };

type SdkType2155 = "source" | "target";

type SdkType2154 = { spaceId: string; id: string; kind: SdkType2155 };

type SdkType2156 = {};

type SdkType2153 = SdkType2154 & SdkType2156;

type SdkType2157 = { url?: SdkType7; name: string; processing: boolean };

type SdkType2159 = { spaceId: string; id: string };

type SdkType2160 = {};

type SdkType2158 = SdkType2159 & SdkType2160;

type SdkType2161 = { rating: string; reasons: SdkType2146; comment: string };

type SdkType2163 = { spaceId: string };

type SdkType2164 = { offset?: SdkType18 };

type SdkType2162 = SdkType2163 & SdkType2164;

type SdkType2167 = {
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
  model: SdkType2145;
  imageTranslate: boolean;
  useGlossary: boolean;
  tokens: number;
  images: number;
  pages: number;
  translatedImages: number;
};

type SdkType2166 = SdkType2167[];

type SdkType2165 = {
  rows: SdkType2166;
  count: number;
  uploadMB: number;
  pages: number;
};

type SdkType2172 = { index: number; text: string };

type SdkType2173 = {};

type SdkType2171 = SdkType2172 & SdkType2173;

type SdkType2170 = SdkType2171[];

type SdkType2169 = {
  spaceId: string;
  id: string;
  changes: SdkType2170;
  version: number;
};

type SdkType2174 = {};

type SdkType2168 = SdkType2169 & SdkType2174;

type SdkType2176 = { spaceId: string; id: string };

type SdkType2177 = {};

type SdkType2175 = SdkType2176 & SdkType2177;

type SdkType2179 = { spaceId: string; id: string };

type SdkType2180 = {};

type SdkType2178 = SdkType2179 & SdkType2180;

type SdkType2182 = { spaceId: string };

type SdkType2183 = {};

type SdkType2181 = SdkType2182 & SdkType2183;

type SdkType2186 = { id: string; name: string };

type SdkType2185 = SdkType2186[];

type SdkType2184 = { rows: SdkType2185 };

type SdkType2188 = {
  spaceId: string;
  id: string;
  kind: SdkType2155;
  name: string;
  version: number;
  idempotencyKey: string;
};

type SdkType2189 = { folderId?: SdkType7 };

type SdkType2187 = SdkType2188 & SdkType2189;

type SdkType2190 = {
  fileId?: SdkType7;
  uploadId?: SdkType7;
  processing: boolean;
};

type SdkType2192 = {
  spaceId: string;
  id: string;
  from: SdkType792;
  to: SdkType792;
  model: SdkType2145;
  imageTranslate: boolean;
  useGlossary: boolean;
  idempotencyKey: string;
};

type SdkType2193 = {};

type SdkType2191 = SdkType2192 & SdkType2193;

type SdkType2196 = "down" | "up";

type SdkType2197 = string[];

type SdkType2195 = {
  rating: SdkType2196;
  reasons: SdkType2197;
  comment: string;
  spaceId: string;
  id: string;
};

type SdkType2198 = {};

type SdkType2194 = SdkType2195 & SdkType2198;

type SdkType2200 = {
  spaceId: string;
  targetType: SdkType15;
  targetId: string;
  expectedRowVersion: number;
};

type SdkType2201 = { recursive?: SdkType8 };

type SdkType2199 = SdkType2200 & SdkType2201;

type SdkType2203 = { spaceId: string };

type SdkType2204 = { cursor?: SdkType7; limit?: SdkType18 };

type SdkType2202 = SdkType2203 & SdkType2204;

type SdkType2206 = SdkType729[];

type SdkType2205 = { items: SdkType2206; nextCursor: SdkType12 };

type SdkType2208 = {
  spaceId: string;
  entryId: string;
  expectedRowVersion: number;
};

type SdkType2209 = {};

type SdkType2207 = SdkType2208 & SdkType2209;

type SdkType2210 = { targetType: SdkType15; targetId: string };

type SdkType2212 = {
  spaceId: string;
  name: string;
  bytes: number;
  sha256: string;
  expectedCurrentRevisionId: SdkType12;
};

type SdkType2213 = {
  fileId?: SdkType7;
  mediaType?: SdkType7;
  documentMetadata?: SdkType642;
  multipart?: SdkType8;
  idempotencyKey?: SdkType7;
};

type SdkType2211 = SdkType2212 & SdkType2213;

type SdkType2216 = { url: string; method: string; headers: SdkType106 };

type SdkType2215 = undefined | SdkType2216;

type SdkType2219 = { number: number; etag: string };

type SdkType2218 = SdkType2219[];

type SdkType2217 = undefined | SdkType2218;

type SdkType2214 = {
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
  upload?: SdkType2215;
  parts?: SdkType2217;
};

type SdkType2221 = { spaceId: string; id: string };

type SdkType2226 = { number: number; etag: string };

type SdkType2227 = {};

type SdkType2225 = SdkType2226 & SdkType2227;

type SdkType2224 = SdkType2225[];

type SdkType2223 = undefined | SdkType2224;

type SdkType2222 = { parts?: SdkType2223 };

type SdkType2220 = SdkType2221 & SdkType2222;

type SdkType2229 = { spaceId: string; id: string };

type SdkType2230 = {};

type SdkType2228 = SdkType2229 & SdkType2230;

type SdkType2233 = number[];

type SdkType2232 = { spaceId: string; id: string; partNumbers: SdkType2233 };

type SdkType2234 = {};

type SdkType2231 = SdkType2232 & SdkType2234;

type SdkType2237 = {
  number: number;
  url: string;
  method: string;
  headers?: SdkType647;
};

type SdkType2236 = SdkType2237[];

type SdkType2235 = { id: string; parts: SdkType2236 };

type SdkType2239 = { spaceId: string; id: string };

type SdkType2240 = {};

type SdkType2238 = SdkType2239 & SdkType2240;

type SdkType2241 = {
  id: string;
  mobile: string;
  oldCode?: SdkType7;
  newCode: string;
};

type SdkType2242 = { id: string; value: SdkType82 };

type SdkType2243 = { id: string; value: SdkType102 };

type SdkType2244 = { id: string };

type SdkType2246 = { amount: number; initAmount: number };

type SdkType2245 = {
  credits: SdkType2246;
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

type SdkType2247 = { _startIndex: number; _maxResults: number };

type SdkType2248 = { rows: SdkType113; count: number };

type SdkType2249 = {
  _full: string;
  deviceId?: SdkType7;
  deviceType?: SdkType360;
  referrerUserId?: SdkType7;
};

type SdkType2250 = {
  id: string;
  clerkUserId?: SdkType9;
  isGuest: boolean;
  name: string;
  avatar: string;
  role: SdkType82;
  preferredSpaceId: SdkType12;
};

type SdkType2251 = { id: string; lang: SdkType116 };

type SdkType2252 = { userId: string };

type SdkType2253 = { success: boolean };

type SdkType2254 = {
  timestamp: string;
  nonce: string;
  signature: string;
  echostr?: SdkType7;
  __raw?: SdkType7;
};

type SdkType2256 = { uid: string; verifier: string };

type SdkType2257 = {};

type SdkType2255 = SdkType2256 & SdkType2257;

type SdkType2258 = { cancelled: true };

type SdkType2259 = { url: string; deviceType?: SdkType360 };

type SdkType2260 = {
  nonceStr: string;
  timestamp: number;
  signature: string;
  appId: string;
};

type SdkType2261 = { [key: string]: never };

type SdkType2262 = { official: boolean; website: boolean };

type SdkType2264 = {};

type SdkType2265 = { _?: SdkType18; deviceType?: SdkType360 };

type SdkType2263 = SdkType2264 & SdkType2265;

type SdkType2266 = {
  uid: string;
  url: string;
  verifier: string;
  expiresAt: number;
};

type SdkType2268 = {};

type SdkType2269 = { returnTo?: SdkType7 };

type SdkType2267 = SdkType2268 & SdkType2269;

type SdkType2270 = {
  state: string;
  verifier: string;
  expiresAt: number;
  appId: string;
  redirectUri: string;
};

type SdkType2272 = { state: string; verifier: string; code: string };

type SdkType2273 = {};

type SdkType2271 = SdkType2272 & SdkType2273;

type SdkType2274 = { token: string; returnTo: string };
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
  "file.discover": { params: SdkType677; result: SdkType684 };
  "file.download": { params: SdkType688; result: SdkType691 };
  "file.duplicate": { params: SdkType692; result: SdkType695 };
  "file.list": { params: SdkType696; result: SdkType702 };
  "file.modify": { params: SdkType705; result: SdkType713 };
  "file.move": { params: SdkType714; result: SdkType717 };
  "file.previews": { params: SdkType718; result: SdkType722 };
  "file.remove": { params: SdkType726; result: SdkType729 };
  "fileLink.addQuote": { params: SdkType730; result: SdkType733 };
  "fileLink.list": { params: SdkType735; result: SdkType739 };
  "fileLink.removeQuote": { params: SdkType742; result: null };
  "fileRef.add": { params: SdkType745; result: SdkType748 };
  "fileRef.list": { params: SdkType750; result: SdkType753 };
  "fileRef.remove": { params: SdkType755; result: SdkType758 };
  "folder.add": { params: SdkType759; result: SdkType762 };
  "folder.detail": { params: SdkType763; result: SdkType766 };
  "folder.list": { params: SdkType767; result: SdkType770 };
  "folder.modify": { params: SdkType773; result: SdkType776 };
  "folder.move": { params: SdkType777; result: SdkType780 };
  "folder.package": { params: SdkType781; result: any };
  "folder.packageSummary": { params: SdkType782; result: SdkType783 };
  "folder.remove": { params: SdkType787; result: SdkType729 };
  "glossary.add": { params: SdkType790; result: SdkType794 };
  "glossary.detail": { params: SdkType795; result: SdkType794 };
  "glossary.list": { params: SdkType798; result: SdkType801 };
  "glossary.modify": { params: SdkType803; result: SdkType794 };
  "glossary.remove": { params: SdkType806; result: SdkType809 };
  "glossary.removeByTargetLang": { params: SdkType810; result: SdkType809 };
  "home.index": { params: SdkType813; result: SdkType814 };
  "invite.remove": { params: SdkType847; result: void };
  "invite.resendInfo": { params: SdkType848; result: void };
  "library.archive": { params: SdkType849; result: SdkType858 };
  "library.archiveJob": { params: SdkType859; result: SdkType862 };
  "library.archivePreview": { params: SdkType865; result: SdkType868 };
  "library.compress": { params: SdkType869; result: SdkType872 };
  "library.listMarked": { params: SdkType873; result: SdkType876 };
  "library.setStar": { params: SdkType877; result: SdkType880 };
  "library.updateTags": { params: SdkType881; result: SdkType892 };
  "lifecycle.apply": { params: SdkType893; result: SdkType897 };
  "lifecycle.review": { params: SdkType899; result: SdkType897 };
  "my.addSpace": { params: SdkType902; result: SdkType903 };
  "my.respondSpaceInvite": { params: SdkType904; result: SdkType906 };
  "my.setPreferredSpace": { params: SdkType909; result: SdkType912 };
  "my.spaceInvites": { params: SdkType913; result: SdkType914 };
  "my.spaces": { params: SdkType918; result: SdkType919 };
  "order.addByAdmin": { params: SdkType922; result: SdkType923 };
  "order.addByAlipay": { params: SdkType924; result: SdkType928 };
  "order.addByWechat": { params: SdkType929; result: SdkType933 };
  "order.deliver": { params: SdkType936; result: SdkType937 };
  "order.detail": { params: SdkType938; result: SdkType939 };
  "order.setInvoice": { params: SdkType940; result: SdkType941 };
  "order.status": { params: SdkType942; result: SdkType943 };
  "payment.notifyFromAlipay": { params: SdkType945; result: SdkType947 };
  "payment.notifyFromWechat": { params: SdkType948; result: void };
  "permission.detail": { params: SdkType950; result: SdkType953 };
  "region.list": { params: SdkType955; result: SdkType958 };
  "revision.add": { params: SdkType961; result: SdkType964 };
  "revision.content": { params: SdkType966; result: SdkType969 };
  "revision.detail": { params: SdkType970; result: SdkType964 };
  "revision.enableDeckPreview": { params: SdkType973; result: any };
  "revision.list": { params: SdkType974; result: SdkType977 };
  "revision.members": { params: SdkType980; result: SdkType984 };
  "revision.parsed": { params: SdkType989; result: SdkType993 };
  "revision.presentation": { params: SdkType1003; result: SdkType1006 };
  "revision.remove": { params: SdkType1012; result: SdkType1015 };
  "revision.restore": { params: SdkType1016; result: SdkType1019 };
  "revisionFeedback.list": { params: SdkType1020; result: SdkType1023 };
  "revisionFeedback.remove": { params: SdkType1026; result: SdkType106 };
  "revisionFeedback.resolve": { params: SdkType1029; result: SdkType106 };
  "search.answer": { params: SdkType1032; result: SdkType1047 };
  "search.answerCoverage": { params: SdkType1166; result: SdkType1169 };
  "search.capabilities": { params: SdkType1171; result: SdkType1174 };
  "search.coverage": { params: SdkType1302; result: SdkType1057 };
  "search.deployment": { params: SdkType1305; result: SdkType1308 };
  "search.evidence": { params: SdkType1313; result: SdkType1320 };
  "search.find": { params: SdkType1330; result: SdkType1336 };
  "search.largest": { params: SdkType1365; result: SdkType1369 };
  "search.query": { params: SdkType1372; result: SdkType1336 };
  "search.sections": { params: SdkType1376; result: SdkType1379 };
  "search.segment": { params: SdkType1383; result: SdkType1386 };
  "search.transcript": { params: SdkType1387; result: SdkType1390 };
  "search.usage": { params: SdkType1393; result: SdkType1396 };
  "searchIndex.detail": { params: SdkType1399; result: SdkType1402 };
  "searchIndex.list": { params: SdkType1435; result: SdkType1438 };
  "searchIndex.rebuild": { params: SdkType1440; result: SdkType1443 };
  "searchSetting.detail": { params: SdkType1444; result: SdkType1447 };
  "searchSetting.modify": { params: SdkType1456; result: SdkType1459 };
  "shareDomain.custom": { params: SdkType1460; result: SdkType1463 };
  "shareDomain.detail": { params: SdkType1470; result: SdkType1463 };
  "shareDomain.remove": { params: SdkType1473; result: SdkType1463 };
  "shareDomain.resolve": { params: SdkType1476; result: SdkType1480 };
  "shareDomain.subdomain": { params: SdkType1481; result: SdkType1463 };
  "shareDomain.verify": { params: SdkType1484; result: SdkType1463 };
  "sharePage.activity": { params: SdkType1487; result: SdkType1491 };
  "sharePage.add": { params: SdkType1494; result: SdkType1507 };
  "sharePage.addItem": { params: SdkType1513; result: SdkType1521 };
  "sharePage.attachments": { params: SdkType1524; result: SdkType1527 };
  "sharePage.audit": { params: SdkType1531; result: SdkType1534 };
  "sharePage.channelCost": { params: SdkType1537; result: SdkType1541 };
  "sharePage.configureGate": { params: SdkType1542; result: SdkType1565 };
  "sharePage.detail": { params: SdkType1566; result: SdkType1569 };
  "sharePage.earnings": { params: SdkType1582; result: SdkType1585 };
  "sharePage.editAttachments": { params: SdkType1590; result: SdkType1596 };
  "sharePage.grants": { params: SdkType1597; result: SdkType1600 };
  "sharePage.impact": { params: SdkType1603; result: SdkType1606 };
  "sharePage.importWhitelist": { params: SdkType1607; result: SdkType1610 };
  "sharePage.list": { params: SdkType1612; result: SdkType1615 };
  "sharePage.manageWhitelist": { params: SdkType1617; result: SdkType1623 };
  "sharePage.modify": { params: SdkType1624; result: SdkType1507 };
  "sharePage.modifyItem": { params: SdkType1629; result: SdkType1633 };
  "sharePage.modifyWhitelist": { params: SdkType1634; result: SdkType1640 };
  "sharePage.orders": { params: SdkType1641; result: SdkType1644 };
  "sharePage.prepare": { params: SdkType1647; result: SdkType1650 };
  "sharePage.preview": { params: SdkType1653; result: SdkType1657 };
  "sharePage.refund": { params: SdkType1662; result: SdkType1665 };
  "sharePage.remove": { params: SdkType1666; result: SdkType1507 };
  "sharePage.removeItem": { params: SdkType1669; result: SdkType1672 };
  "sharePage.reorder": { params: SdkType1673; result: SdkType1676 };
  "sharePage.restore": { params: SdkType1677; result: SdkType1507 };
  "sharePage.revoke": { params: SdkType1680; result: SdkType1683 };
  "sharePage.settlement": { params: SdkType1684; result: SdkType1688 };
  "sharePage.submissions": { params: SdkType1689; result: SdkType1692 };
  "sharePage.summary": { params: SdkType1695; result: SdkType1698 };
  "sharePage.whitelistRows": { params: SdkType1699; result: SdkType1702 };
  "sharePage.whitelists": { params: SdkType1706; result: SdkType1709 };
  "sharePublic.attachments": { params: SdkType1716; result: SdkType1527 };
  "sharePublic.createTransferTicket": {
    params: SdkType1719;
    result: SdkType1723;
  };
  "sharePublic.delivery": { params: SdkType1724; result: SdkType1728 };
  "sharePublic.document": { params: SdkType1737; result: SdkType1740 };
  "sharePublic.gates": { params: SdkType1749; result: SdkType1752 };
  "sharePublic.metadata": { params: SdkType1761; result: SdkType1764 };
  "sharePublic.open": { params: SdkType1768; result: SdkType1771 };
  "sharePublic.order": { params: SdkType1776; result: SdkType1779 };
  "sharePublic.recover": { params: SdkType1780; result: SdkType1784 };
  "sharePublic.report": { params: SdkType1786; result: SdkType1790 };
  "sharePublic.session": { params: SdkType1791; result: SdkType1794 };
  "sharePublic.unlock": { params: SdkType1795; result: SdkType1798 };
  "sharePublic.verify": { params: SdkType1800; result: SdkType1803 };
  "shareTransfer.claim": { params: SdkType1805; result: SdkType1808 };
  "shareTransfer.confirm": { params: SdkType1809; result: SdkType1812 };
  "slave.add": { params: SdkType1813; result: SdkType1817 };
  "slave.changeScopes": { params: SdkType1820; result: SdkType1826 };
  "slave.changeStatus": { params: SdkType1827; result: SdkType1826 };
  "slave.deploy": { params: SdkType1828; result: void };
  "slave.detail": { params: SdkType1829; result: SdkType1830 };
  "slave.envBatch": { params: SdkType1831; result: SdkType1834 };
  "slave.envControl": { params: SdkType1841; result: SdkType1834 };
  "slave.envDetail": { params: SdkType1831; result: SdkType1845 };
  "slave.envPublish": { params: SdkType1854; result: SdkType1865 };
  "slave.envReveal": { params: SdkType1868; result: SdkType1871 };
  "slave.envSync": { params: SdkType1872; result: SdkType1876 };
  "slave.list": { params: SdkType1878; result: SdkType1879 };
  "slave.modify": { params: SdkType1882; result: SdkType1826 };
  "slave.reload": { params: SdkType1886; result: void };
  "slave.remove": { params: SdkType1887; result: void };
  "slave.report": { params: SdkType1888; result: SdkType1894 };
  "slave.resetSecret": { params: SdkType1899; result: SdkType1900 };
  "slave.stop": { params: SdkType1901; result: void };
  "space.addInvite": { params: SdkType1902; result: SdkType1905 };
  "space.cancelDeletion": { params: SdkType1907; result: SdkType1910 };
  "space.changeStatus": { params: SdkType1914; result: SdkType1915 };
  "space.deletionPreflight": { params: SdkType1916; result: SdkType1910 };
  "space.deletionStatus": { params: SdkType1919; result: SdkType1910 };
  "space.detail": { params: SdkType1922; result: SdkType1923 };
  "space.invites": { params: SdkType1930; result: SdkType1933 };
  "space.joinByInviteCode": { params: SdkType1937; result: SdkType1938 };
  "space.list": { params: SdkType1940; result: SdkType1941 };
  "space.packageLogs": { params: SdkType1944; result: SdkType1945 };
  "space.packages": { params: SdkType1955; result: SdkType1956 };
  "space.receiveWeeklyPackage": { params: SdkType491; result: SdkType456 };
  "space.rename": { params: SdkType1960; result: SdkType1915 };
  "space.requestDeletion": { params: SdkType1961; result: SdkType1910 };
  "space.setAvatar": { params: SdkType1964; result: SdkType1915 };
  "space.users": { params: SdkType1966; result: SdkType1970 };
  "spaceUser.changeRole": { params: SdkType1972; result: boolean };
  "spaceUser.changeStatus": { params: SdkType1973; result: boolean };
  "spaceUser.detail": { params: SdkType1975; result: SdkType1939 };
  "spaceUser.remove": { params: SdkType1976; result: boolean };
  "spaceUser.rename": { params: SdkType1977; result: boolean };
  "spaceUser.setAvatar": { params: SdkType1978; result: SdkType1939 };
  "stripe.addOrder": { params: SdkType1979; result: SdkType1980 };
  "stripe.callback": { params: SdkType1981; result: void };
  "tag.add": { params: SdkType1982; result: SdkType1985 };
  "tag.getFavorites": { params: SdkType1987; result: SdkType1990 };
  "tag.list": { params: SdkType1991; result: SdkType1994 };
  "tag.modify": { params: SdkType1996; result: SdkType1985 };
  "tag.remove": { params: SdkType1999; result: SdkType2002 };
  "tag.setFavorites": { params: SdkType2003; result: SdkType1990 };
  "temporaryLink.apply": { params: SdkType2006; result: SdkType2012 };
  "temporaryLink.create": { params: SdkType2015; result: SdkType2018 };
  "temporaryLink.detail": { params: SdkType2019; result: SdkType2022 };
  "temporaryLink.disable": { params: SdkType2023; result: SdkType2026 };
  "temporaryLink.list": { params: SdkType2027; result: SdkType2030 };
  "temporaryLink.modify": { params: SdkType2033; result: SdkType2036 };
  "temporaryLink.remove": { params: SdkType2037; result: SdkType2040 };
  "temporaryLink.review": { params: SdkType2041; result: SdkType2012 };
  "temporaryPublic.download": { params: SdkType2044; result: SdkType2047 };
  "temporaryPublic.open": { params: SdkType2048; result: SdkType2051 };
  "temporaryPublic.submit": { params: SdkType2054; result: SdkType2061 };
  "temporaryPublic.view": { params: SdkType2062; result: SdkType2065 };
  "tool.batch": { params: SdkType2067; result: SdkType2081 };
  "tool.capabilities": { params: SdkType2085; result: SdkType2088 };
  "tool.create": { params: SdkType2092; result: SdkType2102 };
  "tool.delete": { params: SdkType2104; result: null };
  "tool.delivery": { params: SdkType2107; result: SdkType2110 };
  "tool.detail": { params: SdkType2104; result: SdkType2118 };
  "tool.formatInterest": { params: SdkType2123; result: null };
  "tool.list": { params: SdkType2126; result: SdkType2129 };
  "translation.add": { params: SdkType2132; result: SdkType2135 };
  "translation.complete": { params: SdkType2138; result: SdkType809 };
  "translation.detail": { params: SdkType2141; result: SdkType2144 };
  "translation.diff": { params: SdkType2147; result: SdkType2150 };
  "translation.down": { params: SdkType2153; result: SdkType2157 };
  "translation.feedback": { params: SdkType2158; result: SdkType2161 };
  "translation.list": { params: SdkType2162; result: SdkType2165 };
  "translation.modifyAfter": { params: SdkType2168; result: SdkType809 };
  "translation.remove": { params: SdkType2175; result: SdkType809 };
  "translation.resnapImage": { params: SdkType2178; result: SdkType809 };
  "translation.samples": { params: SdkType2181; result: SdkType2184 };
  "translation.save": { params: SdkType2187; result: SdkType2190 };
  "translation.start": { params: SdkType2191; result: SdkType809 };
  "translation.submitFeedback": { params: SdkType2194; result: SdkType809 };
  "trash.add": { params: SdkType2199; result: SdkType729 };
  "trash.list": { params: SdkType2202; result: SdkType2205 };
  "trash.purge": { params: SdkType2207; result: SdkType338 };
  "trash.restore": { params: SdkType2207; result: SdkType2210 };
  "uploadSession.add": { params: SdkType2211; result: SdkType2214 };
  "uploadSession.complete": { params: SdkType2220; result: SdkType2214 };
  "uploadSession.detail": { params: SdkType2228; result: SdkType2214 };
  "uploadSession.parts": { params: SdkType2231; result: SdkType2235 };
  "uploadSession.remove": { params: SdkType2238; result: null };
  "user.changeMobile": { params: SdkType2241; result: SdkType114 };
  "user.changeRole": { params: SdkType2242; result: SdkType114 };
  "user.changeStatus": { params: SdkType2243; result: SdkType114 };
  "user.detail": { params: SdkType2244; result: SdkType2245 };
  "user.list": { params: SdkType2247; result: SdkType2248 };
  "user.self": { params: SdkType2249; result: SdkType2250 };
  "user.setLang": { params: SdkType2251; result: SdkType114 };
  "user.unlinkWechat": { params: SdkType2252; result: SdkType2253 };
  "wechat.callback": { params: SdkType2254; result: string };
  "wechat.cancelLogin": { params: SdkType2255; result: SdkType2258 };
  "wechat.jsapiSignature": { params: SdkType2259; result: SdkType2260 };
  "wechat.loginOptions": { params: SdkType2261; result: SdkType2262 };
  "wechat.sceneQrcode": { params: SdkType2263; result: SdkType2266 };
  "wechat.websiteLogin": { params: SdkType2267; result: SdkType2270 };
  "wechat.websiteSession": { params: SdkType2271; result: SdkType2274 };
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
        ? Wire<I>[]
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
