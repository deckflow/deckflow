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

type SdkType843 = readonly [
  "generation",
  "translation",
  "page",
  "order",
  "media",
];

type SdkType839 = {
  presetQuestions: SdkType840;
  stages: SdkType842;
  targetTypes: SdkType843;
  actions: SdkType115;
};

type SdkType845 =
  | "freeNewbie"
  | "weekly"
  | "caseApprovePass"
  | "invite"
  | "beInvite"
  | "normal";

type SdkType844 = {
  id: SdkType845;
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
  weeklyGiftPackage: SdkType844;
  freeNewbieGiftPackage: SdkType844;
  freeMonthlyGiftPackage: SdkType844;
};

type SdkType846 = { code: string };

type SdkType847 = { code: string };

type SdkType850 = "compress" | "extract" | "zip";

type SdkType853 = { type: SdkType15; id: string };

type SdkType854 = { revisionId?: SdkType7 };

type SdkType852 = SdkType853 & SdkType854;

type SdkType851 = SdkType852[];

type SdkType849 = {
  spaceId: string;
  action: SdkType850;
  sources: SdkType851;
  idempotencyKey: string;
};

type SdkType856 = undefined | "balanced" | "detail" | "small";

type SdkType855 = {
  folderId?: SdkType7;
  name?: SdkType7;
  recursive?: SdkType8;
  quality?: SdkType856;
  targetBytes?: SdkType18;
  planId?: SdkType7;
};

type SdkType848 = SdkType849 & SdkType855;

type SdkType857 = { operationId: string };

type SdkType859 = { spaceId: string; operationId: string };

type SdkType860 = {};

type SdkType858 = SdkType859 & SdkType860;

type SdkType863 = {
  path: string;
  directory: boolean;
  bytes: number;
  fileId?: SdkType7;
  folderId?: SdkType7;
  revisionId?: SdkType7;
};

type SdkType862 = SdkType863[];

type SdkType861 = {
  action: SdkType850;
  status: string;
  operationId: string;
  errorCode?: SdkType7;
  folderId: string;
  baseDir?: SdkType7;
  entries: SdkType862;
  chargedUnits?: SdkType7;
  inputBytes?: SdkType18;
  outputBytes?: SdkType18;
  targetBytes?: SdkType18;
  quality?: SdkType7;
  targetMet?: SdkType8;
  reason?: SdkType7;
  skipped?: SdkType8;
};

type SdkType865 = {
  spaceId: string;
  creatorId: string;
  action: SdkType850;
  requestDigest: string;
};

type SdkType866 = {};

type SdkType864 = SdkType865 & SdkType866;

type SdkType868 = "submitted" | "unconfirmed";

type SdkType869 =
  | "cancelRequested"
  | "cancelled"
  | "failed"
  | "partial_failed"
  | "queued"
  | "running"
  | "succeeded"
  | "unknown";

type SdkType870 = "charged" | "not_charged" | "unknown";

type SdkType871 =
  | "check_again"
  | "done"
  | "inspect_outputs"
  | "review_failure"
  | "verify_billing";

type SdkType867 = {
  action: SdkType850;
  operationId?: SdkType7;
  submissionStatus: SdkType868;
  status: SdkType869;
  billingStatus: SdkType870;
  chargedUnits?: SdkType7;
  nextStep: SdkType871;
};

type SdkType873 = { spaceId: string; action: SdkType850; sources: SdkType851 };

type SdkType874 = {
  folderId?: SdkType7;
  name?: SdkType7;
  recursive?: SdkType8;
  quality?: SdkType856;
  targetBytes?: SdkType18;
};

type SdkType872 = SdkType873 & SdkType874;

type SdkType875 = {
  action: SdkType850;
  folderId: string;
  name?: SdkType7;
  baseDir?: SdkType7;
  inputBytes: number;
  expandedBytes?: SdkType18;
  estimatedUnits: string;
  planId: string;
  ready: boolean;
  reason?: SdkType7;
  entries: SdkType862;
};

type SdkType877 = {
  spaceId: string;
  resourceType: SdkType15;
  resourceId: string;
  idempotencyKey: string;
};

type SdkType878 = {};

type SdkType876 = SdkType877 & SdkType878;

type SdkType879 = { operationId: string };

type SdkType881 = { spaceId: string };

type SdkType882 = {
  starred?: SdkType708;
  tagId?: SdkType7;
  _startIndex?: SdkType18;
  _maxResults?: SdkType18;
};

type SdkType880 = SdkType881 & SdkType882;

type SdkType883 = { count: number; folders: SdkType770; files: SdkType702 };

type SdkType885 = {
  spaceId: string;
  targetType: SdkType15;
  targetId: string;
  starred: boolean;
};

type SdkType886 = {
  expectedRowVersion?: SdkType18;
  expectedRevisionId?: SdkType7;
};

type SdkType884 = SdkType885 & SdkType886;

type SdkType887 = { changed?: SdkType8; starred: boolean };

type SdkType889 = { spaceId: string; targetType: SdkType15; targetId: string };

type SdkType892 = string[];

type SdkType891 = undefined | SdkType892;

type SdkType896 = { name: string };

type SdkType898 =
  | undefined
  | null
  | "blue"
  | "gray"
  | "green"
  | "orange"
  | "purple"
  | "red"
  | "yellow";

type SdkType897 = { color?: SdkType898 };

type SdkType895 = SdkType896 & SdkType897;

type SdkType894 = SdkType895[];

type SdkType893 = undefined | SdkType894;

type SdkType890 = {
  expectedRowVersion?: SdkType18;
  expectedRevisionId?: SdkType7;
  addTagIds?: SdkType891;
  removeTagIds?: SdkType891;
  createTags?: SdkType893;
};

type SdkType888 = SdkType889 & SdkType890;

type SdkType899 = { changed?: SdkType8; tagIds: SdkType674 };

type SdkType902 = "duplicate" | "move" | "restore" | "trash";

type SdkType901 = {
  spaceId: string;
  operation: SdkType902;
  targetType: SdkType15;
  targetId: string;
  expectedRowVersion: number;
  planId: string;
};

type SdkType903 = {
  entryId?: SdkType7;
  parentId?: SdkType9;
  name?: SdkType7;
  confirmed?: SdkType8;
  idempotencyKey?: SdkType7;
};

type SdkType900 = SdkType901 & SdkType903;

type SdkType905 = {
  gained: number;
  lost: number;
  upgraded: number;
  downgraded: number;
};

type SdkType908 = "complete" | "restricted";

type SdkType913 = "downgraded" | "gained" | "lost" | "upgraded";

type SdkType915 =
  | "attachment"
  | "default"
  | "none"
  | "personal"
  | "protected"
  | "role";

type SdkType916 = undefined | "file" | "folder" | "space";

type SdkType914 = {
  role: SdkType4;
  source: SdkType915;
  resourceType?: SdkType916;
  resourceId?: SdkType7;
};

type SdkType912 = { change: SdkType913; before: SdkType914; after: SdkType914 };

type SdkType911 = SdkType912[];

type SdkType910 = { userId: string; userName: string; changes: SdkType911 };

type SdkType909 = SdkType910[];

type SdkType907 = {
  coverage: SdkType908;
  hiddenMembers: number;
  members: SdkType909;
};

type SdkType906 = undefined | SdkType907;

type SdkType904 = {
  spaceId: string;
  operation: SdkType902;
  targetType: SdkType15;
  targetId: string;
  planId: string;
  rowVersion: number;
  revisionId?: SdkType7;
  name: string;
  changed: boolean;
  fileCount: number;
  folderCount: number;
  access: SdkType905;
  accessDetails?: SdkType906;
  destinationParentId?: SdkType9;
  requiresConfirmation: boolean;
  createdId?: SdkType7;
  entryId?: SdkType7;
};

type SdkType918 = {
  spaceId: string;
  operation: SdkType902;
  targetType: SdkType15;
  targetId: string;
  expectedRowVersion: number;
};

type SdkType919 = { entryId?: SdkType7; parentId?: SdkType9; name?: SdkType7 };

type SdkType917 = SdkType918 & SdkType919;

type SdkType920 = { name: string; regionId: string };

type SdkType921 = {
  id: string;
  name: string;
  regionId: string;
  ownerId: string;
  type: SdkType85;
  status: SdkType102;
  createdAt: string;
};

type SdkType923 = "accept" | "reject";

type SdkType922 = { id: string; decision: SdkType923 };

type SdkType925 = { status: "accepted"; spaceId: string };

type SdkType926 = { status: "rejected"; spaceId: string };

type SdkType924 = SdkType925 | SdkType926;

type SdkType928 = { preferredSpaceId: SdkType12 };

type SdkType929 = {};

type SdkType927 = SdkType928 & SdkType929;

type SdkType930 = { preferredSpaceId: SdkType12 };

type SdkType931 = { [key: string]: never };

type SdkType935 = "guest" | "leader" | "manager" | "restricted" | "teammate";

type SdkType934 = {
  id: string;
  spaceId: string;
  spaceName: string;
  creatorName: string;
  role: SdkType935;
  createdAt: string;
  expiredAt: string;
};

type SdkType933 = SdkType934[];

type SdkType932 = { rows: SdkType933; count: number };

type SdkType936 = { [key: string]: never };

type SdkType939 = "activated" | "suspended" | "left" | "invited";

type SdkType938 = {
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
  role: SdkType935;
  memberStatus: SdkType939;
};

type SdkType937 = SdkType938[];

type SdkType940 = { spaceId: string; goodsId: SdkType830 };

type SdkType941 = {
  id: string;
  amount: number;
  currency: string;
  status: SdkType77;
};

type SdkType943 =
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

type SdkType944 = "PAGE" | "WAP";

type SdkType945 = 0 | 1 | 2 | 3 | 4;

type SdkType942 = {
  _debugger?: SdkType7;
  goodsId: SdkType943;
  spaceId: string;
  tradeType: SdkType944;
  qrPayMode: SdkType945;
  qrcodeWidth?: SdkType18;
  generationId?: SdkType7;
  quitUrl: string;
  appId: string;
};

type SdkType946 = {
  id: string;
  amount: number;
  form?: SdkType7;
  currency: string;
};

type SdkType948 = "JSAPI" | "NATIVE" | "APP" | "MICROPAY" | "MWEB" | "FACEPAY";

type SdkType950 = { [key: string]: any };

type SdkType949 = undefined | SdkType950;

type SdkType947 = {
  _debugger?: SdkType7;
  goodsId: SdkType943;
  spaceId: string;
  tradeType: SdkType948;
  appid: string;
  openid?: SdkType7;
  sceneInfo?: SdkType949;
  generationId?: SdkType7;
};

type SdkType953 = {
  appId: string;
  timeStamp: string;
  nonceStr: string;
  package: string;
  signType: string;
  paySign: string;
};

type SdkType952 = undefined | SdkType953;

type SdkType951 = {
  id: string;
  amount: number;
  currency: string;
  h5Url?: SdkType7;
  jsapiSign?: SdkType952;
  codeUrl?: SdkType7;
};

type SdkType954 = { id: string };

type SdkType955 = { status: boolean };

type SdkType956 = { id: string };

type SdkType957 = {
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

type SdkType958 = { id: string; invoiceObject?: SdkType7; invoiced?: SdkType8 };

type SdkType959 = { status: boolean };

type SdkType960 = { id: string; force: boolean };

type SdkType962 = { id: string; status: SdkType77 };

type SdkType961 = null | SdkType962;

type SdkType964 =
  | "TRADE_CLOSED"
  | "TRADE_FINISHED"
  | "TRADE_SUCCESS"
  | "WAIT_BUYER_PAY";

type SdkType963 = {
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
  trade_status: SdkType964;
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

type SdkType965 = null | "success";

type SdkType967 = {
  original_type: "transaction";
  algorithm: "AEAD_AES_256_GCM";
  ciphertext: string;
  nonce: string;
  associated_data: string;
};

type SdkType966 = {
  id: string;
  create_time: string;
  event_type: "TRANSACTION.SUCCESS";
  summary: string;
  resource_type: "encrypt-resource";
  resource: SdkType967;
};

type SdkType969 = {
  spaceId: string;
  resourceType: SdkType3;
  resourceId: string;
};

type SdkType970 = {};

type SdkType968 = SdkType969 & SdkType970;

type SdkType972 = {
  read: boolean;
  create: boolean;
  createSibling?: SdkType8;
  write: boolean;
  manage: boolean;
};

type SdkType971 = {
  resourceType: SdkType3;
  resourceId: string;
  role: SdkType4;
  nextChangeAt?: SdkType7;
  actions: SdkType972;
};

type SdkType975 = { name?: SdkType7; notifyURL?: SdkType7; output: "text" };

type SdkType976 = { fileURL: string; fileId?: undefined };

type SdkType974 = SdkType975 & SdkType976;

type SdkType978 = { fileURL?: undefined; fileId: string };

type SdkType977 = SdkType975 & SdkType978;

type SdkType973 = SdkType974 | SdkType977;

type SdkType979 = { id: string };

type SdkType983 = "jpg" | "mp4" | "png";

type SdkType982 = {
  name?: SdkType7;
  notifyURL?: SdkType7;
  fileName?: SdkType7;
  output: SdkType983;
  resolution?: SdkType18;
  type?: SdkType7;
  slides?: SdkType7;
};

type SdkType981 = SdkType982 & SdkType976;

type SdkType984 = SdkType982 & SdkType978;

type SdkType980 = SdkType981 | SdkType984;

type SdkType988 = undefined | string | false | true;

type SdkType987 = {
  name?: SdkType7;
  notifyURL?: SdkType7;
  from?: SdkType7;
  to: string;
  slides?: SdkType7;
  isTest?: SdkType988;
  byStep?: SdkType988;
};

type SdkType986 = SdkType987 & SdkType976;

type SdkType989 = SdkType987 & SdkType978;

type SdkType985 = SdkType986 | SdkType989;

type SdkType991 = { id: string };

type SdkType992 = {};

type SdkType990 = SdkType991 & SdkType992;

type SdkType994 = "Picking" | "done" | "error" | "pending";

type SdkType1002 = { text: string; fontSize: number };

type SdkType1001 = SdkType1002[];

type SdkType1000 = {
  phType?: SdkType7;
  hidden?: SdkType8;
  left: number;
  top: number;
  width: number;
  height: number;
  paragraphs: SdkType1001;
};

type SdkType999 = SdkType1000[];

type SdkType1004 = string[];

type SdkType1003 = undefined | string | SdkType1004;

type SdkType998 = { elements: SdkType999; notes?: SdkType1003 };

type SdkType997 = SdkType998[];

type SdkType996 = { width: number; height: number; slides: SdkType997 };

type SdkType995 = null | SdkType996;

type SdkType993 = {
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
  status: SdkType994;
  output: "text";
  target: SdkType995;
};

type SdkType1006 = { id: string };

type SdkType1008 = undefined | "no" | "yes";

type SdkType1007 = { internal?: SdkType1008 };

type SdkType1005 = SdkType1006 & SdkType1007;

type SdkType1010 = "doing" | "done" | "error" | "pending";

type SdkType1012 = number[];

type SdkType1011 = null | SdkType1012;

type SdkType1015 = [string, number, string];

type SdkType1014 = SdkType1015[];

type SdkType1013 = null | SdkType1014;

type SdkType1009 = {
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
  status: SdkType1010;
  mode: "normal";
  resolution: number;
  output: SdkType983;
  slides: SdkType1011;
  target: SdkType1013;
};

type SdkType1017 =
  | "Picking"
  | "done"
  | "error"
  | "modifying"
  | "pending"
  | "translated";

type SdkType1018 = null | SdkType1015;

type SdkType1016 = {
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
  status: SdkType1017;
  isTest: true;
  modifiedCount: number;
  lastUpdatedAt: SdkType12;
  lastModifiedAt: SdkType12;
  translateImageStatus: "none";
  pageNum: number;
  slides: SdkType1011;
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
  source: SdkType1018;
};

type SdkType1022 = SdkType12[];

type SdkType1021 = { pageNo: number; values: SdkType1022 };

type SdkType1020 = SdkType1021[];

type SdkType1019 = { before: SdkType1020; after: SdkType1020 };

type SdkType1023 = { downloadUrl: string };

type SdkType1029 = SdkType12[];

type SdkType1028 = { pageNo: number; values: SdkType1029 };

type SdkType1030 = {};

type SdkType1027 = SdkType1028 & SdkType1030;

type SdkType1026 = SdkType1027[];

type SdkType1025 = { id: string; values: SdkType1026 };

type SdkType1031 = {};

type SdkType1024 = SdkType1025 & SdkType1031;

type SdkType1033 = {};

type SdkType1034 = { _startIndex?: SdkType18; _maxResults?: SdkType18 };

type SdkType1032 = SdkType1033 & SdkType1034;

type SdkType1037 = {
  id: string;
  code: string;
  name: string;
  status: string;
  capabilities: SdkType106;
};

type SdkType1036 = SdkType1037[];

type SdkType1035 = { count: number; rows: SdkType1036 };

type SdkType1039 = {
  spaceId: string;
  fileId: string;
  uploadId: string;
  expectedCurrentRevisionId: SdkType12;
};

type SdkType1040 = { changeSummary?: SdkType7; idempotencyKey?: SdkType7 };

type SdkType1038 = SdkType1039 & SdkType1040;

type SdkType1042 = "single" | "zipPackage";

type SdkType1041 = {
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
  packaging: SdkType1042;
  changeSummary?: SdkType9;
  restoredFromRevisionId?: SdkType9;
  creatorId: string;
  status: string;
  createdAt: string;
};

type SdkType1044 = { spaceId: string; fileId: string; revisionId: string };

type SdkType1045 = {};

type SdkType1043 = SdkType1044 & SdkType1045;

type SdkType1046 = {
  fileId: string;
  revisionId: string;
  url: string;
  bytes: number;
  mediaType: string;
  sha256: string;
};

type SdkType1048 = { spaceId: string; fileId: string; revisionId: string };

type SdkType1049 = {};

type SdkType1047 = SdkType1048 & SdkType1049;

type SdkType1050 = {
  inheritedEntry?: SdkType7;
  spaceId: string;
  fileId: string;
  revisionId: string;
  idempotencyKey: string;
};

type SdkType1052 = { spaceId: string; fileId: string };

type SdkType1053 = {
  query?: SdkType7;
  fromDate?: SdkType7;
  toDate?: SdkType7;
  _startIndex?: SdkType18;
  _maxResults?: SdkType18;
};

type SdkType1051 = SdkType1052 & SdkType1053;

type SdkType1056 = {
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
  packaging: SdkType1042;
  deckPreviewStatus?: SdkType7;
  downloadable?: SdkType8;
  sizeBytes?: SdkType267;
  changeSummary?: SdkType9;
  restoredFromRevisionId?: SdkType9;
  creatorId: string;
  status: string;
  createdAt: string;
};

type SdkType1055 = SdkType1056[];

type SdkType1054 = { count: number; rows: SdkType1055 };

type SdkType1058 = { spaceId: string; fileId: string; revisionId: string };

type SdkType1060 =
  | undefined
  | "chart"
  | "entry"
  | "image"
  | "page"
  | "sheet"
  | "slide"
  | "table";

type SdkType1059 = {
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
  type?: SdkType1060;
  name?: SdkType7;
  createdAfter?: SdkType7;
  createdBefore?: SdkType7;
};

type SdkType1057 = SdkType1058 & SdkType1059;

type SdkType1062 = undefined | "preview";

type SdkType1063 =
  | "empty"
  | "failed"
  | "partial"
  | "processing"
  | "ready"
  | "unavailable"
  | "unsupported";

type SdkType1066 =
  | "chart"
  | "entry"
  | "image"
  | "page"
  | "sheet"
  | "slide"
  | "table";

type SdkType1065 = {
  kind: SdkType1066;
  name: string;
  ordinal: number;
  page?: SdkType18;
  sheet?: SdkType7;
  range?: SdkType7;
  path?: SdkType7;
  directory?: SdkType8;
  bytes?: SdkType18;
};

type SdkType1064 = SdkType1065[];

type SdkType1061 = {
  nextCursor: SdkType12;
  snapshot: string;
  fileId: string;
  revisionId: string;
  format: string;
  source?: SdkType1062;
  status: SdkType1063;
  items: SdkType1064;
};

type SdkType1068 = { spaceId: string; fileId: string; revisionId: string };

type SdkType1070 = undefined | "body" | "outline";

type SdkType1069 = {
  representation?: SdkType1070;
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

type SdkType1067 = SdkType1068 & SdkType1069;

type SdkType1072 = "ocr" | "outline" | "parse" | "transcript" | "worksheet";

type SdkType1073 =
  | "empty"
  | "failed"
  | "not_ready"
  | "partial"
  | "processing"
  | "ready"
  | "unavailable"
  | "unsupported";

type SdkType1077 = string[];

type SdkType1076 = undefined | SdkType1077;

type SdkType1075 = {
  text: string;
  page?: SdkType18;
  ordinal?: SdkType18;
  level?: SdkType18;
  sheet?: SdkType7;
  row?: SdkType18;
  values?: SdkType1076;
  start?: SdkType18;
  end?: SdkType18;
};

type SdkType1074 = SdkType1075[];

type SdkType1078 = { total: number; returned: number; offset: number };

type SdkType1080 = { page?: SdkType18; reason: string };

type SdkType1079 = SdkType1080[];

type SdkType1071 = {
  fileId: string;
  revisionId: string;
  source: SdkType1072;
  status: SdkType1073;
  snapshot: string;
  items: SdkType1074;
  coverage: SdkType1078;
  missing: SdkType1079;
  nextCursor: SdkType12;
};

type SdkType1082 = { spaceId: string; fileId: string; revisionId: string };

type SdkType1083 = { artifactId?: SdkType7 };

type SdkType1081 = SdkType1082 & SdkType1083;

type SdkType1085 = undefined | "browser" | "markdown";

type SdkType1087 = string[];

type SdkType1086 = undefined | SdkType1087;

type SdkType1089 = string[];

type SdkType1088 = undefined | SdkType1089;

type SdkType1084 = {
  status: string;
  reason?: SdkType7;
  processor?: SdkType1085;
  url?: SdkType7;
  defaultEntrypoint?: SdkType18;
  entrypoints?: SdkType1086;
  entryUrls?: SdkType1088;
  resourceRoot?: SdkType7;
  archiveBytes?: SdkType18;
  storageBytes?: SdkType18;
};

type SdkType1091 = {
  spaceId: string;
  fileId: string;
  revisionId: string;
  expectedCurrentRevisionId: SdkType12;
};

type SdkType1092 = {};

type SdkType1090 = SdkType1091 & SdkType1092;

type SdkType1093 = {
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

type SdkType1095 = {
  spaceId: string;
  fileId: string;
  revisionId: string;
  expectedCurrentRevisionId: SdkType12;
};

type SdkType1096 = { changeSummary?: SdkType7; idempotencyKey?: SdkType7 };

type SdkType1094 = SdkType1095 & SdkType1096;

type SdkType1097 = {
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
  packaging: SdkType1042;
  changeSummary?: SdkType9;
  restoredFromRevisionId?: SdkType9;
  creatorId: string;
  status: string;
  createdAt: string;
};

type SdkType1099 = { spaceId: string; fileId: string; revisionId: string };

type SdkType1100 = {};

type SdkType1098 = SdkType1099 & SdkType1100;

type SdkType1103 = {
  id: string;
  nickname: string;
  content: string;
  resolved: boolean;
  createdAt: string;
  anchor?: SdkType105;
};

type SdkType1102 = SdkType1103[];

type SdkType1101 = { rows: SdkType1102 };

type SdkType1105 = {
  spaceId: string;
  fileId: string;
  revisionId: string;
  id: string;
};

type SdkType1106 = {};

type SdkType1104 = SdkType1105 & SdkType1106;

type SdkType1108 = {
  spaceId: string;
  fileId: string;
  revisionId: string;
  id: string;
  resolved: boolean;
};

type SdkType1109 = {};

type SdkType1107 = SdkType1108 & SdkType1109;

type SdkType1111 = { spaceId: string; query: string; idempotencyKey: string };

type SdkType1115 = { type: SdkType3 };

type SdkType1116 = { folderId?: SdkType7; fileId?: SdkType7 };

type SdkType1114 = SdkType1115 & SdkType1116;

type SdkType1113 = undefined | SdkType1114;

type SdkType1120 = { fileId: string; revisionId: string };

type SdkType1121 = {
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

type SdkType1119 = SdkType1120 & SdkType1121;

type SdkType1118 = SdkType1119[];

type SdkType1117 = undefined | SdkType1118;

type SdkType1122 = undefined | SdkType140;

type SdkType1123 = undefined | "allow_partial" | "require_ready";

type SdkType1124 = undefined | false | true | SdkType140;

type SdkType1112 = {
  scope?: SdkType1113;
  references?: SdkType1117;
  filters?: SdkType1122;
  indexPolicy?: SdkType1123;
  rewrite?: SdkType1124;
  options?: SdkType1122;
};

type SdkType1110 = SdkType1111 & SdkType1112;

type SdkType1130 = { hitId: string; unit: string; value: string };

type SdkType1129 = SdkType1130[];

type SdkType1131 = "calculation" | "fact" | "inference";

type SdkType1128 = {
  hitIds: SdkType115;
  inputs: SdkType1129;
  kind: SdkType1131;
  text: string;
};

type SdkType1127 = SdkType1128[];

type SdkType1126 = undefined | SdkType1127;

type SdkType1132 = null | "high" | "low" | "medium";

type SdkType1134 = {
  basis?: SdkType7;
  hitIds: SdkType115;
  period?: SdkType7;
  value: string;
};

type SdkType1133 = SdkType1134[];

type SdkType1136 = "complete" | "partial";

type SdkType1137 = { [key: string]: number };

type SdkType1135 = {
  completeness: SdkType1136;
  eligibleFiles: number;
  excludedByPlan?: SdkType18;
  excludedBySwitch?: SdkType18;
  excludedByUser: number;
  profiles: SdkType115;
  searchedFiles: number;
  unavailable: SdkType1137;
};

type SdkType1138 = {
  llmError?: SdkType7;
  llmMs: SdkType127;
  model: SdkType12;
  searchMs: number;
};

type SdkType1143 = { sentences: number; spanS: number };

type SdkType1142 = undefined | SdkType1143;

type SdkType1147 = "both" | "literal" | "semantic";

type SdkType1148 = "frame" | "screen" | "section" | "speech";

type SdkType1149 = SdkType1148[];

type SdkType1146 = {
  match: SdkType1147;
  score: number;
  segmentId: number;
  segmentKind: string;
  source: SdkType1148;
  sources: SdkType1149;
  tEnd: number;
  tStart: number;
  text: SdkType12;
};

type SdkType1145 = SdkType1146[];

type SdkType1144 = undefined | SdkType1145;

type SdkType1153 = "literal" | "semantic" | "term";

type SdkType1152 = {
  end: number;
  kind: SdkType1153;
  start: number;
  term: string;
};

type SdkType1151 = SdkType1152[];

type SdkType1150 = undefined | SdkType1151;

type SdkType1156 =
  | "figure"
  | "frame"
  | "page_image"
  | "prepared_image"
  | "slide_image"
  | "thumbnail";

type SdkType1155 = {
  height?: SdkType18;
  kind: SdkType1156;
  url: string;
  width?: SdkType18;
};

type SdkType1154 = null | SdkType1155;

type SdkType1158 = { kept: number; pages: number };

type SdkType1157 = undefined | null | SdkType1158;

type SdkType1159 = undefined | null | SdkType115;

type SdkType1141 = {
  allWords?: SdkType1142;
  items?: SdkType1144;
  marks?: SdkType1150;
  matchedText: SdkType12;
  preview: SdkType1154;
  previewCut?: SdkType1157;
  snippet: SdkType12;
  tableHeader?: SdkType1159;
  text?: SdkType7;
};

type SdkType1160 =
  | "audio"
  | "document"
  | "image"
  | "sheet"
  | "slides"
  | "text"
  | "video";

type SdkType1162 = null | "image" | "page";

type SdkType1163 = null | SdkType115;

type SdkType1166 = [number, number, number, number];

type SdkType1165 = SdkType1166[];

type SdkType1164 = null | SdkType1165;

type SdkType1168 = { kind: "shape"; name: string };

type SdkType1169 = { kind: "element"; ordinal: number; type: string };

type SdkType1170 = { col: number; kind: "cell"; row: number; table: number };

type SdkType1167 = null | SdkType1168 | SdkType1169 | SdkType1170;

type SdkType1171 = undefined | "character" | "doc1" | "doc2";

type SdkType1173 = {
  ordinal: number;
  tEnd: number;
  tStart: number;
  title: SdkType12;
};

type SdkType1172 = undefined | SdkType1173;

type SdkType1175 = { end: number; start: number };

type SdkType1174 = null | SdkType1175;

type SdkType1161 = {
  boxSpace: SdkType1162;
  headingPath: SdkType1163;
  highlightBoxes: SdkType1164;
  imagePage?: SdkType267;
  label: SdkType1167;
  level?: SdkType1171;
  locatorVersion: string;
  objectId: SdkType12;
  page: SdkType127;
  section?: SdkType1172;
  segmentId: number;
  segmentKind: string;
  span: SdkType1174;
  tEnd: SdkType127;
  tStart: SdkType127;
  textUnit: "unicode_codepoint";
};

type SdkType1179 = "fulltext" | "lexical" | "literal" | "regex" | "vector";

type SdkType1178 = SdkType1179[];

type SdkType1183 = { modality: string; z: number };

type SdkType1182 = { code: "semantic"; params: SdkType1183 };

type SdkType1185 = { modality: string; z: number };

type SdkType1184 = { code: "semantic_soft"; params: SdkType1185 };

type SdkType1187 = { matched: number; total: number };

type SdkType1186 = { code: "terms"; params: SdkType1187 };

type SdkType1189 = { [key: string]: never };

type SdkType1188 = { code: "low_confidence"; params: SdkType1189 };

type SdkType1190 = { code: "page_has_picture"; params: SdkType1189 };

type SdkType1192 = { modality: string };

type SdkType1191 = { code: "calibration_sparse"; params: SdkType1192 };

type SdkType1194 = { path: SdkType115 };

type SdkType1193 = { code: "heading"; params: SdkType1194 };

type SdkType1196 = { kind: string };

type SdkType1195 = { code: "category"; params: SdkType1196 };

type SdkType1198 = { kind: string; label: SdkType12 };

type SdkType1197 = { code: "element_type_hint"; params: SdkType1198 };

type SdkType1181 =
  | SdkType1182
  | SdkType1184
  | SdkType1186
  | SdkType1188
  | SdkType1190
  | SdkType1191
  | SdkType1193
  | SdkType1195
  | SdkType1197;

type SdkType1180 = SdkType1181[];

type SdkType1177 = {
  cosine?: SdkType267;
  coverage: SdkType127;
  hubShift?: SdkType18;
  matchedBy: SdkType1178;
  rank: number;
  rareCoverage?: SdkType18;
  reasons: SdkType1180;
  score: number;
  scoreType: string;
  weak: boolean;
  why: SdkType115;
  z: SdkType127;
};

type SdkType1176 = null | SdkType1177;

type SdkType1201 = { fileId: string; revisionId: string; title: string };

type SdkType1200 = SdkType1201[];

type SdkType1199 = undefined | SdkType1200;

type SdkType1203 = {
  evidence: SdkType1141;
  location: SdkType1161;
  ranking: SdkType1176;
};

type SdkType1202 = undefined | SdkType1203;

type SdkType1140 = {
  duplicateKey: string;
  evidence: SdkType1141;
  fileId: string;
  hitId: string;
  kind: SdkType1160;
  location: SdkType1161;
  ranking: SdkType1176;
  ref?: SdkType7;
  revisionId: string;
  sameContent?: SdkType1199;
  semanticEvidence?: SdkType1202;
  title: string;
};

type SdkType1139 = SdkType1140[];

type SdkType1207 =
  | "index_not_ready"
  | "location_not_indexed"
  | "search_disabled"
  | "vector_unavailable";

type SdkType1206 = {
  fileId: string;
  reason: SdkType1207;
  referenceIndex?: SdkType18;
  revisionId: string;
};

type SdkType1205 = SdkType1206[];

type SdkType1204 = undefined | SdkType1205;

type SdkType1208 =
  | undefined
  | "EVIDENCE_EMPTY"
  | "INSUFFICIENT_EVIDENCE"
  | "LLM_ERROR"
  | "NO_CITATION"
  | "NO_STRONG_HIT"
  | "VISUAL_VERIFICATION_REQUIRED";

type SdkType1213 = { code: "NO_MATCH_TERM"; terms: SdkType115 };

type SdkType1214 = { code: "FILTERS_EXCLUDE_ALL" };

type SdkType1215 = { code: "SCOPE_EMPTY" };

type SdkType1216 = { code: "INDEX_PARTIAL"; pendingFiles: number };

type SdkType1217 = { code: "VECTOR_NOT_USED" };

type SdkType1218 = { code: "SEMANTIC_ONLY" };

type SdkType1212 =
  | SdkType1213
  | SdkType1214
  | SdkType1215
  | SdkType1216
  | SdkType1217
  | SdkType1218;

type SdkType1211 = SdkType1212[];

type SdkType1221 =
  | "drop_filter"
  | "drop_term"
  | "replace_term"
  | "switch_mode"
  | "widen_scope";

type SdkType1222 = "search.answer" | "search.find" | "search.query";

type SdkType1223 = { [key: string]: unknown };

type SdkType1220 = {
  action: SdkType1221;
  estimatedHits?: SdkType18;
  label: string;
  method: SdkType1222;
  requestPatch: SdkType1223;
};

type SdkType1219 = SdkType1220[];

type SdkType1210 = { reasons: SdkType1211; suggestions: SdkType1219 };

type SdkType1209 = undefined | SdkType1210;

type SdkType1229 = { end: number; start: number };

type SdkType1228 = {
  field: "created_by";
  label: string;
  sourceSpan: SdkType1229;
  value: string;
};

type SdkType1230 = {
  field: "kinds";
  label: string;
  sourceSpan: SdkType1229;
  value: SdkType1160;
};

type SdkType1231 = {
  field: "negations";
  label: string;
  sourceSpan: SdkType1229;
  value: string;
};

type SdkType1233 = { createdAfter: string; createdBefore?: SdkType7 };

type SdkType1232 = {
  field: "time_range";
  label: string;
  sourceSpan: SdkType1229;
  value: SdkType1233;
};

type SdkType1227 = SdkType1228 | SdkType1230 | SdkType1231 | SdkType1232;

type SdkType1226 = SdkType1227[];

type SdkType1235 = undefined | SdkType115;

type SdkType1237 = SdkType1160[];

type SdkType1236 = undefined | SdkType1237;

type SdkType1234 = {
  color?: SdkType682;
  createdAfter?: SdkType7;
  createdBefore?: SdkType7;
  createdBy?: SdkType1235;
  excludeTerms?: SdkType1235;
  format?: SdkType7;
  kinds?: SdkType1236;
  shared?: SdkType8;
  starred?: SdkType8;
  tags?: SdkType1235;
};

type SdkType1225 = {
  chips: SdkType1226;
  confidence: number;
  filters: SdkType1234;
  negations: SdkType115;
  rewrittenQuery: string;
};

type SdkType1224 = undefined | SdkType1225;

type SdkType1240 = { hitId: string; referenceIndex: number };

type SdkType1239 = SdkType1240[];

type SdkType1238 = undefined | SdkType1239;

type SdkType1241 = "answered" | "no_answer";

type SdkType1243 =
  | "CALIBRATION_SPARSE"
  | "INDEX_PARTIAL"
  | "PROFILE_DISABLED"
  | "QUERY_BUDGET_EXCEEDED";

type SdkType1242 = SdkType1243[];

type SdkType1125 = {
  answer: SdkType12;
  chargedUnits: string;
  citations: SdkType115;
  claims?: SdkType1126;
  confidence: SdkType1132;
  conflicts: SdkType1133;
  coverage: SdkType1135;
  diagnostics: SdkType1138;
  hits: SdkType1139;
  indexPolicy?: SdkType1123;
  missing?: SdkType1204;
  reason?: SdkType1208;
  remediation?: SdkType1209;
  requestId: string;
  rewrite?: SdkType1224;
  selectionHits?: SdkType1238;
  status: SdkType1241;
  warnings: SdkType1242;
};

type SdkType1245 = { spaceId: string };

type SdkType1246 = {
  scope?: SdkType1113;
  references?: SdkType1117;
  filters?: SdkType1122;
  indexPolicy?: SdkType1123;
};

type SdkType1244 = SdkType1245 & SdkType1246;

type SdkType1248 = "allow_partial" | "require_ready";

type SdkType1247 = {
  answerEnabled: boolean;
  coverage: SdkType1135;
  estimatedUnits: "100";
  indexPolicy: SdkType1248;
  missing: SdkType1205;
  ready: boolean;
};

type SdkType1250 = { spaceId: string };

type SdkType1251 = {};

type SdkType1249 = SdkType1250 & SdkType1251;

type SdkType1253 = { min: 1; max: number };

type SdkType1256 =
  | "color"
  | "createdAfter"
  | "createdBefore"
  | "format"
  | "shared"
  | "starred"
  | "tags";

type SdkType1255 = SdkType1256[];

type SdkType1259 =
  | "audio"
  | "document"
  | "image"
  | "sheet"
  | "slides"
  | "text"
  | "video";

type SdkType1258 = SdkType1259[];

type SdkType1257 = { values: SdkType1258 };

type SdkType1260 = { maxItems: 8; maxLength: 64 };

type SdkType1254 = {
  collection: SdkType1255;
  kinds: SdkType1257;
  excludeTerms: SdkType1260;
};

type SdkType1265 = "literal" | "regex";

type SdkType1264 = SdkType1265[];

type SdkType1263 = { values: SdkType1264; default: SdkType1265 };

type SdkType1266 = { default: boolean };

type SdkType1269 = "nfkc" | "none";

type SdkType1268 = SdkType1269[];

type SdkType1267 = { values: SdkType1268; default: SdkType1269 };

type SdkType1272 = "off" | "section";

type SdkType1271 = SdkType1272[];

type SdkType1270 = { values: SdkType1271; default: SdkType1272 };

type SdkType1273 = { min: number; max: number; default: number };

type SdkType1274 = { min: number; max: number; default: number };

type SdkType1262 = {
  mode: SdkType1263;
  caseSensitive: SdkType1266;
  normalization: SdkType1267;
  allWords: SdkType1270;
  allWordsSpanS: SdkType1273;
  limit: SdkType1274;
  available: false;
  reason: "searchDisabled";
};

type SdkType1276 = { values: SdkType1264; default: SdkType1265 };

type SdkType1277 = { default: boolean };

type SdkType1278 = { values: SdkType1268; default: SdkType1269 };

type SdkType1279 = { values: SdkType1271; default: SdkType1272 };

type SdkType1280 = { min: number; max: number; default: number };

type SdkType1281 = { min: number; max: number; default: number };

type SdkType1275 = {
  mode: SdkType1276;
  caseSensitive: SdkType1277;
  normalization: SdkType1278;
  allWords: SdkType1279;
  allWordsSpanS: SdkType1280;
  limit: SdkType1281;
  available: true;
  reason?: undefined;
};

type SdkType1261 = SdkType1262 | SdkType1275;

type SdkType1285 = SdkType1248[];

type SdkType1284 = { values: SdkType1285; default: SdkType1248 };

type SdkType1287 = { min: number; max: number; default: number };

type SdkType1288 = { default: boolean };

type SdkType1289 = { default: boolean };

type SdkType1290 = { default: boolean };

type SdkType1293 = 0.5 | 1 | 2 | 10 | 100;

type SdkType1292 = { min: SdkType119; max: SdkType1293; default: number };

type SdkType1294 = { min: SdkType119; max: SdkType1293; default: number };

type SdkType1295 = { min: SdkType119; max: SdkType1293; default: number };

type SdkType1296 = { min: SdkType119; max: SdkType1293; default: number };

type SdkType1297 = { min: SdkType119; max: SdkType1293; default: number };

type SdkType1298 = { min: SdkType119; max: SdkType1293; default: number };

type SdkType1299 = { min: SdkType119; max: SdkType1293; default: number };

type SdkType1300 = { min: SdkType119; max: SdkType1293; default: number };

type SdkType1291 = {
  meaning: SdkType1292;
  words: SdkType1294;
  lookupMeaning: SdkType1295;
  lookupWords: SdkType1296;
  coverageExponent: SdkType1297;
  coverageGate: SdkType1298;
  softGate: SdkType1299;
  groupTie: SdkType1300;
};

type SdkType1302 = { default: boolean };

type SdkType1303 = { min: number; max: number; default: number };

type SdkType1304 = { min: number; max: number; default: number };

type SdkType1301 = {
  enabled: SdkType1302;
  pages: SdkType1303;
  margin: SdkType1304;
  timeoutMs: number;
  maxNewSentences: number;
};

type SdkType1307 = "off" | "on" | "only";

type SdkType1306 = SdkType1307[];

type SdkType1305 = { values: SdkType1306; default: SdkType1307 };

type SdkType1308 = { min: number; max: number; default: number };

type SdkType1311 = "byClass" | "single";

type SdkType1310 = SdkType1311[];

type SdkType1309 = { values: SdkType1310; default: SdkType1311 };

type SdkType1314 =
  | "fingerprint_mismatch"
  | "incomplete"
  | "no_profile"
  | "no_references"
  | "ready"
  | "unknown";

type SdkType1313 = { version: string; state: SdkType1314 };

type SdkType1316 = "nearest" | "off";

type SdkType1315 = SdkType1316[];

type SdkType1312 = {
  references: SdkType1313;
  values: SdkType1315;
  default: SdkType1316;
};

type SdkType1319 = "off" | "profile";

type SdkType1318 = SdkType1319[];

type SdkType1317 = {
  profileValue: number;
  values: SdkType1318;
  default: SdkType1319;
};

type SdkType1320 = { default: boolean };

type SdkType1321 = { min: number; max: number; default: number };

type SdkType1286 = {
  perFile: SdkType1287;
  prefixLast: SdkType1288;
  lexicalRescore: SdkType1289;
  elementTypeHint: SdkType1290;
  rescore: SdkType1291;
  sentenceOrder: SdkType1301;
  sectionVectors: SdkType1305;
  momentWindowS: SdkType1308;
  candidatePaths: SdkType1309;
  hubCorrection: SdkType1312;
  sigmaFloor: SdkType1317;
  literalRecall: SdkType1320;
  literalStrong: SdkType1321;
};

type SdkType1322 = { min: number; max: number; default: number };

type SdkType1323 = { default: boolean };

type SdkType1324 = "noEmbedder" | "searchDisabled";

type SdkType1283 = {
  indexPolicy: SdkType1284;
  options: SdkType1286;
  limit: SdkType1322;
  rewrite: SdkType1323;
  available: false;
  reason: SdkType1324;
};

type SdkType1326 = { values: SdkType1285; default: SdkType1248 };

type SdkType1328 = { min: number; max: number; default: number };

type SdkType1329 = { default: boolean };

type SdkType1330 = { default: boolean };

type SdkType1331 = { default: boolean };

type SdkType1333 = { min: SdkType119; max: SdkType1293; default: number };

type SdkType1334 = { min: SdkType119; max: SdkType1293; default: number };

type SdkType1335 = { min: SdkType119; max: SdkType1293; default: number };

type SdkType1336 = { min: SdkType119; max: SdkType1293; default: number };

type SdkType1337 = { min: SdkType119; max: SdkType1293; default: number };

type SdkType1338 = { min: SdkType119; max: SdkType1293; default: number };

type SdkType1339 = { min: SdkType119; max: SdkType1293; default: number };

type SdkType1340 = { min: SdkType119; max: SdkType1293; default: number };

type SdkType1332 = {
  meaning: SdkType1333;
  words: SdkType1334;
  lookupMeaning: SdkType1335;
  lookupWords: SdkType1336;
  coverageExponent: SdkType1337;
  coverageGate: SdkType1338;
  softGate: SdkType1339;
  groupTie: SdkType1340;
};

type SdkType1342 = { default: boolean };

type SdkType1343 = { min: number; max: number; default: number };

type SdkType1344 = { min: number; max: number; default: number };

type SdkType1341 = {
  enabled: SdkType1342;
  pages: SdkType1343;
  margin: SdkType1344;
  timeoutMs: number;
  maxNewSentences: number;
};

type SdkType1345 = { values: SdkType1306; default: SdkType1307 };

type SdkType1346 = { min: number; max: number; default: number };

type SdkType1347 = { values: SdkType1310; default: SdkType1311 };

type SdkType1349 = { version: string; state: SdkType1314 };

type SdkType1348 = {
  references: SdkType1349;
  values: SdkType1315;
  default: SdkType1316;
};

type SdkType1350 = {
  profileValue: number;
  values: SdkType1318;
  default: SdkType1319;
};

type SdkType1351 = { default: boolean };

type SdkType1352 = { min: number; max: number; default: number };

type SdkType1327 = {
  perFile: SdkType1328;
  prefixLast: SdkType1329;
  lexicalRescore: SdkType1330;
  elementTypeHint: SdkType1331;
  rescore: SdkType1332;
  sentenceOrder: SdkType1341;
  sectionVectors: SdkType1345;
  momentWindowS: SdkType1346;
  candidatePaths: SdkType1347;
  hubCorrection: SdkType1348;
  sigmaFloor: SdkType1350;
  literalRecall: SdkType1351;
  literalStrong: SdkType1352;
};

type SdkType1353 = { min: number; max: number; default: number };

type SdkType1354 = { default: boolean };

type SdkType1325 = {
  indexPolicy: SdkType1326;
  options: SdkType1327;
  limit: SdkType1353;
  rewrite: SdkType1354;
  available: true;
  reason?: undefined;
};

type SdkType1282 = SdkType1283 | SdkType1325;

type SdkType1357 = { values: SdkType1285; default: SdkType1248 };

type SdkType1359 = { min: number; max: number; default: number };

type SdkType1358 = { maxHits: SdkType1359 };

type SdkType1360 = { default: boolean };

type SdkType1361 = "noEmbedder" | "noModel" | "readOnlyKey" | "searchDisabled";

type SdkType1356 = {
  costUnits: "100";
  maxAttempts: number;
  indexPolicy: SdkType1357;
  options: SdkType1358;
  rewrite: SdkType1360;
  available: false;
  reason: SdkType1361;
};

type SdkType1363 = { values: SdkType1285; default: SdkType1248 };

type SdkType1365 = { min: number; max: number; default: number };

type SdkType1364 = { maxHits: SdkType1365 };

type SdkType1366 = { default: boolean };

type SdkType1362 = {
  costUnits: "100";
  maxAttempts: number;
  indexPolicy: SdkType1363;
  options: SdkType1364;
  rewrite: SdkType1366;
  available: true;
  reason?: undefined;
};

type SdkType1355 = SdkType1356 | SdkType1362;

type SdkType1369 = { min: number; max: number; default: number };

type SdkType1368 = { hits: SdkType1369; available: false; reason: SdkType1324 };

type SdkType1371 = { min: number; max: number; default: number };

type SdkType1370 = { hits: SdkType1371; available: true; reason?: undefined };

type SdkType1367 = SdkType1368 | SdkType1370;

type SdkType1373 = { min: number; max: number; default: number };

type SdkType1374 = { min: 0 };

type SdkType1372 = { window: SdkType1373; around: SdkType1374 };

type SdkType1378 = "extract" | "index";

type SdkType1377 = { kind: SdkType1378; planAllowed: boolean };

type SdkType1376 = undefined | SdkType1377;

type SdkType1375 = {
  asr?: SdkType1376;
  fullText?: SdkType1376;
  ocr?: SdkType1376;
  semanticAudio?: SdkType1376;
  semanticImage?: SdkType1376;
  semanticText?: SdkType1376;
  semanticVideo?: SdkType1376;
  text?: SdkType1376;
};

type SdkType1379 = { maxDurationS: number };

type SdkType1252 = {
  enabled: boolean;
  queryLength: SdkType1253;
  filters: SdkType1254;
  find: SdkType1261;
  query: SdkType1282;
  answer: SdkType1355;
  evidence: SdkType1367;
  segment: SdkType1372;
  switches: SdkType1375;
  media: SdkType1379;
  canManageSettings: boolean;
  canViewLargest: boolean;
  canViewDeployment: boolean;
};

type SdkType1381 = { spaceId: string };

type SdkType1382 = { folderId?: SdkType7; fileId?: SdkType7 };

type SdkType1380 = SdkType1381 & SdkType1382;

type SdkType1384 = {};

type SdkType1385 = {};

type SdkType1383 = SdkType1384 & SdkType1385;

type SdkType1389 = null | string | number;

type SdkType1390 = "default" | "env" | "unset";

type SdkType1388 = {
  name: string;
  value: SdkType1389;
  source: SdkType1390;
  redundant: boolean;
};

type SdkType1387 = SdkType1388[];

type SdkType1386 = { settings: SdkType1387; unknown: SdkType115 };

type SdkType1395 = { segmentId: string; fileId: string };

type SdkType1396 = {};

type SdkType1394 = SdkType1395 & SdkType1396;

type SdkType1393 = SdkType1394[];

type SdkType1392 = { spaceId: string; query: string; hits: SdkType1393 };

type SdkType1397 = { sessionId?: SdkType7 };

type SdkType1391 = SdkType1392 & SdkType1397;

type SdkType1399 = { pending: number; sentences: number; tookMs: number };

type SdkType1402 = null | SdkType1161;

type SdkType1404 = { end: number; score: number; start: number };

type SdkType1403 = null | SdkType1404;

type SdkType1405 = "none" | "pending" | "ready";

type SdkType1407 = {
  from: number;
  marks: SdkType1151;
  text: string;
  to: number;
};

type SdkType1406 = null | SdkType1407;

type SdkType1401 = {
  fileId: string;
  location: SdkType1402;
  segmentId: number;
  sentence: SdkType1403;
  status: SdkType1405;
  window: SdkType1406;
};

type SdkType1400 = SdkType1401[];

type SdkType1398 = { diagnostics: SdkType1399; results: SdkType1400 };

type SdkType1409 = { spaceId: string; query: string };

type SdkType1411 = undefined | "literal" | "regex";

type SdkType1412 = undefined | "nfkc" | "none";

type SdkType1413 = undefined | "off" | "section";

type SdkType1410 = {
  scope?: SdkType1113;
  mode?: SdkType1411;
  caseSensitive?: SdkType8;
  normalization?: SdkType1412;
  allWords?: SdkType1413;
  allWordsSpanS?: SdkType18;
  filters?: SdkType1122;
  limit?: SdkType18;
  cursor?: SdkType9;
};

type SdkType1408 = SdkType1409 & SdkType1410;

type SdkType1415 = {
  type: SdkType3;
  fileId?: SdkType7;
  folderId?: SdkType7;
  spaceId: string;
};

type SdkType1421 = { pooled: boolean; rows: number };

type SdkType1420 = { [key: string]: SdkType1421 };

type SdkType1419 = undefined | SdkType1420;

type SdkType1422 = undefined | "not_measured";

type SdkType1418 = {
  byModality?: SdkType1419;
  rows: number;
  sigmaFloor?: SdkType18;
  sigmaFloorReason?: SdkType1422;
  sparse: boolean;
};

type SdkType1417 = undefined | SdkType1418;

type SdkType1427 = "file" | "image" | "media";

type SdkType1426 = {
  exact: boolean;
  path: SdkType1427;
  rows: number;
  short?: SdkType708;
  taken: number;
};

type SdkType1425 = SdkType1426[];

type SdkType1424 = { exactRows: number; mode: "byClass"; paths: SdkType1425 };

type SdkType1423 = undefined | SdkType1424;

type SdkType1429 = {
  base: number;
  computed: number;
  missingVectors?: SdkType18;
  mode: "nearest";
  version: string;
};

type SdkType1431 =
  | "base_not_measured"
  | "fingerprint_mismatch"
  | "incomplete"
  | "no_references"
  | "read_failed";

type SdkType1430 = {
  mode: "off";
  reason: SdkType1431;
  requested: "nearest";
  version: string;
};

type SdkType1428 = undefined | SdkType1429 | SdkType1430;

type SdkType1435 = { df: number; term: string };

type SdkType1434 = SdkType1435[];

type SdkType1433 = {
  added: number;
  k: number;
  noVector: number;
  scanMs: number;
  taken: number;
  terms: SdkType1434;
  total: number;
  vectorsMs: number;
};

type SdkType1432 = undefined | SdkType1433;

type SdkType1437 = {
  coverageExponent: number;
  coverageGate: number;
  groupTie: number;
  lookupMeaning: number;
  lookupWords: number;
  meaning: number;
  softGate: number;
  words: number;
};

type SdkType1436 = undefined | SdkType1437;

type SdkType1439 = {
  groups: number;
  margin: number;
  ms: number;
  pages: number;
  reordered: number;
  scored: number;
  sentences: number;
  timedOut: boolean;
};

type SdkType1438 = undefined | SdkType1439;

type SdkType1416 = {
  calibMs?: SdkType18;
  calibration?: SdkType1417;
  candidatePaths?: SdkType1423;
  candidates?: SdkType18;
  embedMs?: SdkType18;
  encodeMs?: SdkType18;
  fuseMs?: SdkType18;
  hub?: SdkType1428;
  lexicalMs?: SdkType18;
  literal?: SdkType1432;
  locateMs?: SdkType18;
  pendingMs?: SdkType18;
  prefilterMs?: SdkType18;
  remediationMs?: SdkType18;
  rescore?: SdkType1436;
  scanBytes?: SdkType18;
  scanMs?: SdkType18;
  scopeMs?: SdkType18;
  sentenceOrder?: SdkType1438;
  tookMs: number;
  vectorMs?: SdkType18;
  warnings: SdkType1242;
};

type SdkType1440 = "find" | "search";

type SdkType1442 = { lexical: SdkType1135; semantic: SdkType1135 };

type SdkType1441 = undefined | SdkType1442;

type SdkType1414 = {
  scope: SdkType1415;
  coverage: SdkType1135;
  diagnostics: SdkType1416;
  executedModes: SdkType115;
  hits: SdkType1139;
  intent: SdkType1440;
  nextCursor: SdkType12;
  remediation?: SdkType1209;
  requestId: string;
  requestedMode: string;
  rewrite?: SdkType1224;
  sourceCoverage?: SdkType1441;
  status: SdkType1136;
  strongCount: SdkType127;
};

type SdkType1444 = { spaceId: string };

type SdkType1446 = undefined | "figure" | "parse" | "total" | "vector";

type SdkType1445 = { order?: SdkType1446; limit?: SdkType18 };

type SdkType1443 = SdkType1444 & SdkType1445;

type SdkType1449 = {
  fileId: string;
  name: SdkType12;
  parseBytes: number;
  vectorBytes: number;
  figureBytes: number;
  frameBytes: number;
  bytes: number;
  sharedWith: number;
};

type SdkType1448 = SdkType1449[];

type SdkType1447 = { rows: SdkType1448 };

type SdkType1451 = { spaceId: string; query: string };

type SdkType1453 = undefined | "hybrid" | "lexical" | "semantic";

type SdkType1452 = {
  scope?: SdkType1113;
  mode?: SdkType1453;
  filters?: SdkType1122;
  indexPolicy?: SdkType1123;
  options?: SdkType1122;
  limit?: SdkType18;
  cursor?: SdkType9;
  sessionId?: SdkType7;
  rewrite?: SdkType1124;
};

type SdkType1450 = SdkType1451 & SdkType1452;

type SdkType1455 = { spaceId: string; fileId: string };

type SdkType1456 = {};

type SdkType1454 = SdkType1455 & SdkType1456;

type SdkType1460 = "both" | "fallback" | "start" | "text" | "visual";

type SdkType1459 = {
  ordinal: number;
  preview: SdkType1154;
  reason: SdkType1460;
  tEnd: number;
  tStart: number;
  title: SdkType12;
};

type SdkType1458 = SdkType1459[];

type SdkType1457 = {
  extractionId: number;
  fileId: string;
  sections: SdkType1458;
  version: SdkType12;
};

type SdkType1462 = { spaceId: string; segmentId: string; fileId: string };

type SdkType1463 = {
  query?: SdkType7;
  window?: SdkType18;
  around?: SdkType18;
  literal?: SdkType8;
  caseSensitive?: SdkType8;
  normalization?: SdkType1412;
  elementTypeHint?: SdkType8;
};

type SdkType1461 = SdkType1462 & SdkType1463;

type SdkType1464 = {
  extractionId: number;
  fileId: string;
  from: number;
  location: SdkType1161;
  marks: SdkType1151;
  page: SdkType127;
  preview: SdkType1154;
  segmentId: number;
  segmentKind: string;
  text: string;
  textEnd: SdkType127;
  textStart: SdkType127;
  to: number;
  totalCp: number;
};

type SdkType1466 = { spaceId: string; fileId: string };

type SdkType1467 = {
  aroundS?: SdkType18;
  beforeS?: SdkType18;
  afterS?: SdkType18;
  cursor?: SdkType7;
};

type SdkType1465 = SdkType1466 & SdkType1467;

type SdkType1470 = {
  section: SdkType127;
  segmentId: number;
  tEnd: number;
  tStart: number;
  text: string;
};

type SdkType1469 = SdkType1470[];

type SdkType1468 = {
  after: SdkType12;
  before: SdkType12;
  extractionId: number;
  fileId: string;
  sentences: SdkType1469;
};

type SdkType1472 = { spaceId: string };

type SdkType1473 = {};

type SdkType1471 = SdkType1472 & SdkType1473;

type SdkType1475 = {
  text: number;
  image: number;
  audio: number;
  video: number;
};

type SdkType1476 = {
  blocked: number;
  building: number;
  disabled: number;
  failed: number;
  pending: number;
  ready: number;
  unavailable: number;
};

type SdkType1474 = {
  bytes: number;
  parseBytes: number;
  vectorBytes: SdkType1475;
  figureBytes: number;
  frameBytes: number;
  files: SdkType1476;
};

type SdkType1478 = { spaceId: string; fileId: string };

type SdkType1479 = {};

type SdkType1477 = SdkType1478 & SdkType1479;

type SdkType1481 =
  | "blocked"
  | "building"
  | "disabled"
  | "failed"
  | "pending"
  | "ready"
  | "unavailable";

type SdkType1482 = { image?: SdkType18; text?: SdkType18 };

type SdkType1485 =
  | "building"
  | "failed"
  | "notApplicable"
  | "off"
  | "pending"
  | "ready"
  | "unavailable";

type SdkType1486 = null | "lines" | "seconds" | "segments" | "vectors";

type SdkType1484 = {
  on: boolean;
  state: SdkType1485;
  count: SdkType127;
  unit: SdkType1486;
};

type SdkType1483 = {
  asr: SdkType1484;
  fullText: SdkType1484;
  ocr: SdkType1484;
  semanticAudio: SdkType1484;
  semanticImage: SdkType1484;
  semanticText: SdkType1484;
  semanticVideo: SdkType1484;
  text: SdkType1484;
};

type SdkType1489 = "failed" | "pending" | "ready" | "running" | "unavailable";

type SdkType1488 = {
  id: string;
  method: string;
  slaveMethods: SdkType115;
  status: SdkType1489;
  reason: SdkType12;
  segments: number;
  figures: number;
  pages: SdkType127;
  textCodePoints: SdkType127;
  producer: SdkType12;
  createdAt: string;
  extractedAt: SdkType12;
};

type SdkType1487 = null | SdkType1488;

type SdkType1491 =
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

type SdkType1490 = {
  pending: number;
  failed: number;
  attempts: number;
  lastError: SdkType1491;
  nextRetryAt: SdkType12;
};

type SdkType1493 = { method: string; reason: "noNodeServes" };

type SdkType1492 = SdkType1493[];

type SdkType1496 = { profile: string; fingerprint: string };

type SdkType1495 = undefined | SdkType1496;

type SdkType1494 = { image?: SdkType1495; text?: SdkType1495 };

type SdkType1500 = { reason: string; segments: number };

type SdkType1499 = SdkType1500[];

type SdkType1498 = undefined | SdkType1499;

type SdkType1497 = { image?: SdkType1498; text?: SdkType1498 };

type SdkType1504 = { engine: string; version: SdkType12; images: number };

type SdkType1503 = SdkType1504[];

type SdkType1506 = { reason: string; images: number };

type SdkType1505 = SdkType1506[];

type SdkType1502 = {
  engines: SdkType1503;
  refused: SdkType1505;
  truncated: number;
};

type SdkType1501 = null | SdkType1502;

type SdkType1511 = "building" | "failed" | "pending" | "ready" | "unavailable";

type SdkType1510 = {
  state: SdkType1511;
  transcribedS: number;
  windows: number;
  reason: SdkType12;
  shrinks: number;
};

type SdkType1509 = null | SdkType1510;

type SdkType1512 = { audioS: number; pictureS: number };

type SdkType1508 = {
  durationS: SdkType127;
  speech: SdkType1509;
  damaged: SdkType1512;
};

type SdkType1507 = null | SdkType1508;

type SdkType1480 = {
  fileId: string;
  name: SdkType12;
  kind: SdkType12;
  currentRevisionId: SdkType12;
  indexedRevisionId: SdkType12;
  behind: boolean;
  state: SdkType1481;
  reason: SdkType12;
  segments: number;
  vectors: SdkType1482;
  bits: SdkType1483;
  extraction: SdkType1487;
  jobs: SdkType1490;
  waiting: SdkType1492;
  fingerprints: SdkType1494;
  vectorsRefused: SdkType1497;
  ocr: SdkType1501;
  media: SdkType1507;
  updatedAt: SdkType12;
};

type SdkType1514 = { spaceId: string };

type SdkType1515 = {
  folderId?: SdkType7;
  state?: SdkType7;
  limit?: SdkType18;
  cursor?: SdkType7;
};

type SdkType1513 = SdkType1514 & SdkType1515;

type SdkType1517 = SdkType1480[];

type SdkType1516 = { rows: SdkType1517; total: number; nextCursor: SdkType12 };

type SdkType1519 = { spaceId: string; fileId: string };

type SdkType1520 = {};

type SdkType1518 = SdkType1519 & SdkType1520;

type SdkType1521 = { fileId: string; queued: boolean };

type SdkType1523 = { spaceId: string };

type SdkType1524 = { fileId?: SdkType7 };

type SdkType1522 = SdkType1523 & SdkType1524;

type SdkType1527 =
  | "asr"
  | "fullText"
  | "ocr"
  | "semanticAudio"
  | "semanticImage"
  | "semanticText"
  | "semanticVideo"
  | "text";

type SdkType1526 = SdkType1527[];

type SdkType1528 = {
  text?: SdkType8;
  ocr?: SdkType8;
  asr?: SdkType8;
  fullText?: SdkType8;
  semanticText?: SdkType8;
  semanticImage?: SdkType8;
  semanticAudio?: SdkType8;
  semanticVideo?: SdkType8;
};

type SdkType1529 = null | SdkType1528;

type SdkType1532 = "default" | "file" | "space";

type SdkType1533 =
  | undefined
  | "needsText"
  | "off"
  | "planNotAllowed"
  | "unavailable";

type SdkType1531 = {
  available: boolean;
  on: boolean;
  source: SdkType1532;
  reason?: SdkType1533;
};

type SdkType1530 = { [key: string]: SdkType1531 };

type SdkType1525 = {
  spaceId: string;
  fileId: SdkType12;
  allowed: SdkType1526;
  space: SdkType1528;
  file: SdkType1529;
  bits: SdkType1530;
  effective: SdkType1528;
};

type SdkType1535 = { spaceId: string; switches: SdkType140 };

type SdkType1536 = { fileId?: SdkType7 };

type SdkType1534 = SdkType1535 & SdkType1536;

type SdkType1537 = {
  spaceId: string;
  fileId: SdkType12;
  allowed: SdkType1526;
  space: SdkType1528;
  file: SdkType1529;
  bits: SdkType1530;
  effective: SdkType1528;
  affectedFiles: number;
};

type SdkType1539 = { spaceId: string; host: string };

type SdkType1540 = { expectedId?: SdkType7; idempotencyKey?: SdkType7 };

type SdkType1538 = SdkType1539 & SdkType1540;

type SdkType1544 = "custom" | "subdomain";

type SdkType1545 = "active" | "grace" | "pending" | "protected";

type SdkType1547 = { name: string; type: string; value: string };

type SdkType1546 = SdkType1547[];

type SdkType1543 = {
  id: string;
  host: string;
  kind: SdkType1544;
  state: SdkType1545;
  expiresAt: SdkType12;
  problem: SdkType12;
  records: SdkType1546;
};

type SdkType1542 = SdkType1543[];

type SdkType1541 = {
  root: string;
  origin: string;
  allowSubdomain: boolean;
  allowCustom: boolean;
  configured: boolean;
  customEnabled: boolean;
  gatewayConfigured: boolean;
  bindings: SdkType1542;
};

type SdkType1549 = { spaceId: string };

type SdkType1550 = {};

type SdkType1548 = SdkType1549 & SdkType1550;

type SdkType1552 = { spaceId: string; id: string };

type SdkType1553 = { idempotencyKey?: SdkType7 };

type SdkType1551 = SdkType1552 & SdkType1553;

type SdkType1556 = "share" | "temporary";

type SdkType1555 = { kind: SdkType1556; identifier: string };

type SdkType1557 = {};

type SdkType1554 = SdkType1555 & SdkType1557;

type SdkType1558 = { bindingId: string };

type SdkType1560 = { spaceId: string; prefix: string };

type SdkType1561 = { expectedId?: SdkType7; idempotencyKey?: SdkType7 };

type SdkType1559 = SdkType1560 & SdkType1561;

type SdkType1563 = { spaceId: string; id: string };

type SdkType1564 = {};

type SdkType1562 = SdkType1563 & SdkType1564;

type SdkType1566 = { spaceId: string; id: string };

type SdkType1568 =
  | undefined
  | "content_access"
  | "document_open"
  | "download"
  | "page_open"
  | "unlock";

type SdkType1567 = {
  from?: SdkType7;
  to?: SdkType7;
  viewerId?: SdkType7;
  type?: SdkType1568;
  cursor?: SdkType7;
  limit?: SdkType18;
};

type SdkType1565 = SdkType1566 & SdkType1567;

type SdkType1571 = {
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

type SdkType1570 = SdkType1571[];

type SdkType1569 = { rows: SdkType1570; nextCursor: SdkType12 };

type SdkType1573 = { spaceId: string; title: string };

type SdkType1577 = {};

type SdkType1579 = undefined | "global" | "legacy" | "payment" | "quick";

type SdkType1580 = undefined | "draft" | "live" | "offline" | "paused";

type SdkType1578 = {
  kind?: SdkType1579;
  lifecycle?: SdkType1580;
  cover?: SdkType7;
  theme?: SdkType7;
  watermark?: SdkType269;
  watermarkText?: SdkType7;
  deliveryLevel?: SdkType18;
  visitorLimit?: SdkType267;
  private?: SdkType8;
};

type SdkType1576 = SdkType1577 & SdkType1578;

type SdkType1575 = undefined | SdkType1576;

type SdkType1583 = { fileId: string; hours: number };

type SdkType1584 = {};

type SdkType1582 = SdkType1583 & SdkType1584;

type SdkType1581 = undefined | SdkType1582;

type SdkType1574 = {
  avatarFileId?: SdkType141;
  presentation?: SdkType1575;
  review?: SdkType1581;
  idempotencyKey?: SdkType7;
  description?: SdkType7;
};

type SdkType1572 = SdkType1573 & SdkType1574;

type SdkType1587 = {
  kind?: SdkType1579;
  lifecycle?: SdkType1580;
  cover?: SdkType7;
  theme?: SdkType7;
  watermark?: SdkType269;
  watermarkText?: SdkType7;
  deliveryLevel?: SdkType18;
  visitorLimit?: SdkType267;
  private?: SdkType8;
};

type SdkType1586 = undefined | SdkType1587;

type SdkType1588 = "collection" | "itemized";

type SdkType1589 = "active" | "deleted" | "disabled";

type SdkType1590 = {
  publicLevel: number;
  previewPercent?: SdkType18;
  previewPages?: SdkType18;
};

type SdkType1585 = {
  id: string;
  spaceId: string;
  slug: string;
  avatar?: SdkType9;
  avatarMode?: SdkType645;
  publicUrl: SdkType12;
  presentation?: SdkType1586;
  documentCount?: SdkType18;
  title: string;
  description: string;
  mode: SdkType1588;
  epoch: number;
  rowVersion: number;
  status: SdkType1589;
  expiresAt?: SdkType9;
  defaultPolicy: SdkType1590;
  collectionPolicy: SdkType1590;
  createdAt: string;
  updatedAt: string;
};

type SdkType1593 = "document" | "section";

type SdkType1592 = {
  spaceId: string;
  id: string;
  rowVersion: number;
  type: SdkType1593;
};

type SdkType1597 = { publicLevel: number };

type SdkType1598 = { previewPercent?: SdkType18; previewPages?: SdkType18 };

type SdkType1596 = SdkType1597 & SdkType1598;

type SdkType1595 = undefined | SdkType1596;

type SdkType1594 = {
  fileId?: SdkType7;
  title?: SdkType7;
  policy?: SdkType1595;
};

type SdkType1591 = SdkType1592 & SdkType1594;

type SdkType1601 = null | SdkType1590;

type SdkType1600 = {
  id: string;
  sharePageId: string;
  type: SdkType1593;
  fileId: SdkType12;
  title: string;
  position: number;
  policy: SdkType1601;
};

type SdkType1599 = { item: SdkType1600; rowVersion: number };

type SdkType1603 = { spaceId: string; id: string };

type SdkType1604 = { offset?: SdkType18; fileIds?: SdkType7 };

type SdkType1602 = SdkType1603 & SdkType1604;

type SdkType1608 = undefined | "download" | "locked" | "unavailable" | "unlock";

type SdkType1607 = {
  id: string;
  fileId?: SdkType7;
  title: string;
  size?: SdkType18;
  state?: SdkType1608;
};

type SdkType1606 = SdkType1607[];

type SdkType1605 = { total: number; attachments: SdkType1606 };

type SdkType1610 = { spaceId: string; id: string };

type SdkType1611 = { offset?: SdkType18; limit?: SdkType18 };

type SdkType1609 = SdkType1610 & SdkType1611;

type SdkType1614 = {
  id: string;
  action: string;
  userId: string;
  outcome: string;
  createdAt: string;
  extra: SdkType578;
};

type SdkType1613 = SdkType1614[];

type SdkType1612 = { count: number; rows: SdkType1613 };

type SdkType1616 = { spaceId: string; orderId: string; requestId: string };

type SdkType1618 = undefined | "CNY" | "USD";

type SdkType1617 = {
  amountMinor?: SdkType18;
  currency?: SdkType1618;
  reverseEntryId?: SdkType7;
};

type SdkType1615 = SdkType1616 & SdkType1617;

type SdkType1619 = {
  id: string;
  kind: string;
  amountMinor: number;
  currency: string;
};

type SdkType1622 = "collection" | "default_item" | "item" | "page";

type SdkType1623 = "form" | "password" | "payment" | "public" | "whitelist";

type SdkType1621 = {
  spaceId: string;
  id: string;
  rowVersion: number;
  scope: SdkType1622;
  enabled: boolean;
  method: SdkType1623;
};

type SdkType1629 = "eq" | "in";

type SdkType1632 = string | number | false | true;

type SdkType1631 = SdkType1632[];

type SdkType1630 = string | number | false | true | SdkType1631;

type SdkType1628 = {
  column: string;
  operator: SdkType1629;
  value: SdkType1630;
};

type SdkType1633 = {};

type SdkType1627 = SdkType1628 & SdkType1633;

type SdkType1626 = SdkType1627[];

type SdkType1625 = undefined | SdkType1626;

type SdkType1634 = undefined | "email" | "none" | "sms";

type SdkType1639 =
  | "checkbox"
  | "email"
  | "number"
  | "phone"
  | "select"
  | "text";

type SdkType1638 = {
  id: string;
  label: string;
  kind: SdkType1639;
  required: boolean;
};

type SdkType1642 = string[];

type SdkType1641 = undefined | SdkType1642;

type SdkType1640 = {
  options?: SdkType1641;
  minLength?: SdkType18;
  min?: SdkType18;
  max?: SdkType18;
  maxLength?: SdkType18;
};

type SdkType1637 = SdkType1638 & SdkType1640;

type SdkType1636 = SdkType1637[];

type SdkType1635 = undefined | SdkType1636;

type SdkType1624 = {
  itemId?: SdkType7;
  amountMinor?: SdkType18;
  currency?: SdkType1618;
  eligibility?: SdkType1625;
  whitelistId?: SdkType7;
  lookupColumn?: SdkType7;
  verification?: SdkType1634;
  consentText?: SdkType7;
  verificationField?: SdkType7;
  password?: SdkType7;
  unlockedLevel?: SdkType18;
  ttlSeconds?: SdkType267;
  fields?: SdkType1635;
};

type SdkType1620 = SdkType1621 & SdkType1624;

type SdkType1643 = { gateId: string; rowVersion: number };

type SdkType1645 = { spaceId: string; id: string };

type SdkType1646 = {};

type SdkType1644 = SdkType1645 & SdkType1646;

type SdkType1653 = string[];

type SdkType1652 = undefined | SdkType1653;

type SdkType1651 = {
  id: string;
  label: string;
  kind: SdkType1639;
  required: boolean;
  options?: SdkType1652;
  minLength?: SdkType18;
  min?: SdkType18;
  max?: SdkType18;
  maxLength?: SdkType18;
};

type SdkType1650 = SdkType1651[];

type SdkType1654 = "email" | "none" | "sms";

type SdkType1658 = SdkType1632[];

type SdkType1657 = string | number | false | true | SdkType1658;

type SdkType1656 = {
  column: string;
  operator: SdkType1629;
  value: SdkType1657;
};

type SdkType1655 = SdkType1656[];

type SdkType1649 = {
  id: string;
  scope: SdkType1622;
  itemId: SdkType12;
  method: SdkType1623;
  enabled: boolean;
  unlockedLevel: SdkType127;
  ttlSeconds: SdkType127;
  passwordConfigured: boolean;
  fields: SdkType1650;
  verification: SdkType1654;
  verificationField: SdkType12;
  consentText: SdkType12;
  whitelistId: SdkType12;
  lookupColumn: SdkType12;
  eligibility: SdkType1655;
  amountMinor: SdkType127;
  currency: SdkType12;
};

type SdkType1648 = SdkType1649[];

type SdkType1659 = SdkType1600[];

type SdkType1647 = {
  hasGates: boolean;
  gates: SdkType1648;
  page: SdkType1585;
  items: SdkType1659;
};

type SdkType1661 = { spaceId: string; currency: SdkType134 };

type SdkType1662 = {};

type SdkType1660 = SdkType1661 & SdkType1662;

type SdkType1665 = {
  id: string;
  orderId: SdkType12;
  kind: string;
  amountMinor: number;
  availableAt: string;
  createdAt: string;
};

type SdkType1664 = SdkType1665[];

type SdkType1667 = {
  id: string;
  status: string;
  amountMinor: number;
  paymentProof: SdkType12;
};

type SdkType1666 = SdkType1667[];

type SdkType1663 = {
  availableMinor: number;
  currency: string;
  ledger: SdkType1664;
  settlements: SdkType1666;
};

type SdkType1670 = "add" | "down" | "remove" | "up";

type SdkType1669 = {
  id: string;
  spaceId: string;
  rowVersion: number;
  action: SdkType1670;
};

type SdkType1673 = string[];

type SdkType1672 = undefined | SdkType1673;

type SdkType1671 = { attachmentId?: SdkType7; fileIds?: SdkType1672 };

type SdkType1668 = SdkType1669 & SdkType1671;

type SdkType1674 = { rowVersion: number };

type SdkType1676 = { spaceId: string; id: string };

type SdkType1677 = { offset?: SdkType18; limit?: SdkType18 };

type SdkType1675 = SdkType1676 & SdkType1677;

type SdkType1680 = {
  id: string;
  viewerId: string;
  scope: string;
  itemId: SdkType12;
  level: SdkType127;
  expiresAt: SdkType12;
  revokedAt: SdkType12;
  sourceOrderId: SdkType12;
};

type SdkType1679 = SdkType1680[];

type SdkType1678 = { count: number; rows: SdkType1679 };

type SdkType1682 = { spaceId: string; id: string; mode: SdkType1588 };

type SdkType1683 = {};

type SdkType1681 = SdkType1682 & SdkType1683;

type SdkType1684 = {
  rowVersion: number;
  epoch: number;
  changesMode: boolean;
  affectedGrants: number;
  affectedPaidOrders: number;
};

type SdkType1686 = { spaceId: string; name: string; csv: string };

type SdkType1687 = {};

type SdkType1685 = SdkType1686 & SdkType1687;

type SdkType1689 = string[];

type SdkType1688 = { id: string; count: number; fields: SdkType1689 };

type SdkType1691 = { spaceId: string };

type SdkType1692 = {
  includeDeleted?: SdkType8;
  offset?: SdkType18;
  limit?: SdkType18;
};

type SdkType1690 = SdkType1691 & SdkType1692;

type SdkType1694 = SdkType1585[];

type SdkType1693 = { count: number; rows: SdkType1694 };

type SdkType1697 = "copy" | "create" | "remove" | "rename";

type SdkType1696 = { spaceId: string; action: SdkType1697 };

type SdkType1700 = string[];

type SdkType1699 = undefined | SdkType1700;

type SdkType1698 = {
  whitelistId?: SdkType7;
  rowVersion?: SdkType18;
  name?: SdkType7;
  contacts?: SdkType1699;
};

type SdkType1695 = SdkType1696 & SdkType1698;

type SdkType1701 = { id: string };

type SdkType1703 = { spaceId: string; id: string; rowVersion: number };

type SdkType1705 = undefined | "collection" | "itemized";

type SdkType1706 = undefined | "active" | "disabled";

type SdkType1704 = {
  avatarFileId?: SdkType141;
  presentation?: SdkType1575;
  title?: SdkType7;
  description?: SdkType7;
  mode?: SdkType1705;
  disableGates?: SdkType8;
  confirmModeChange?: SdkType8;
  status?: SdkType1706;
  defaultPolicy?: SdkType1595;
  collectionPolicy?: SdkType1595;
  expiresAt?: SdkType9;
};

type SdkType1702 = SdkType1703 & SdkType1704;

type SdkType1708 = {
  spaceId: string;
  id: string;
  itemId: string;
  rowVersion: number;
};

type SdkType1710 = undefined | null | SdkType1596;

type SdkType1709 = { title?: SdkType7; policy?: SdkType1710 };

type SdkType1707 = SdkType1708 & SdkType1709;

type SdkType1711 = { item: SdkType1600; rowVersion: number };

type SdkType1714 = "add" | "remove" | "update";

type SdkType1713 = {
  spaceId: string;
  whitelistId: string;
  rowVersion: number;
  action: SdkType1714;
};

type SdkType1717 = { [key: string]: string };

type SdkType1716 = undefined | SdkType1717;

type SdkType1715 = { rowId?: SdkType7; data?: SdkType1716 };

type SdkType1712 = SdkType1713 & SdkType1715;

type SdkType1718 = { rowVersion: number; rowId: string };

type SdkType1720 = { spaceId: string; id: string };

type SdkType1721 = { offset?: SdkType18; limit?: SdkType18 };

type SdkType1719 = SdkType1720 & SdkType1721;

type SdkType1724 = {
  id: string;
  status: string;
  viewerId: string;
  scope: string;
  amountMinor: number;
  refundedMinor: number;
  currency: string;
};

type SdkType1723 = SdkType1724[];

type SdkType1722 = { count: number; rows: SdkType1723 };

type SdkType1726 = { spaceId: string; id: string };

type SdkType1727 = {};

type SdkType1725 = SdkType1726 & SdkType1727;

type SdkType1730 = { itemId: string; status: string; operationId: SdkType12 };

type SdkType1729 = SdkType1730[];

type SdkType1728 = { jobs: SdkType1729 };

type SdkType1733 = "anonymous" | "collection" | "item" | "page";

type SdkType1732 = { spaceId: string; id: string; state: SdkType1733 };

type SdkType1734 = { itemId?: SdkType7 };

type SdkType1731 = SdkType1732 & SdkType1734;

type SdkType1738 = number[];

type SdkType1739 = number[];

type SdkType1737 = {
  id: string;
  title: string;
  effectiveLevel: number;
  availableLevels: SdkType1738;
  deliverableLevels: SdkType1739;
  available: boolean;
};

type SdkType1736 = SdkType1737[];

type SdkType1735 = { pageAdmitted: boolean; items: SdkType1736 };

type SdkType1741 = {
  spaceId: string;
  orderId: string;
  requestId: string;
  amountMinor: number;
};

type SdkType1742 = {};

type SdkType1740 = SdkType1741 & SdkType1742;

type SdkType1743 = { id: string; status: string };

type SdkType1745 = { spaceId: string; id: string; rowVersion: number };

type SdkType1746 = {};

type SdkType1744 = SdkType1745 & SdkType1746;

type SdkType1748 = {
  spaceId: string;
  id: string;
  itemId: string;
  rowVersion: number;
};

type SdkType1749 = {};

type SdkType1747 = SdkType1748 & SdkType1749;

type SdkType1750 = { rowVersion: number };

type SdkType1752 = {
  spaceId: string;
  id: string;
  rowVersion: number;
  itemIds: SdkType1673;
};

type SdkType1753 = {};

type SdkType1751 = SdkType1752 & SdkType1753;

type SdkType1754 = { rowVersion: number };

type SdkType1756 = { spaceId: string; id: string; rowVersion: number };

type SdkType1757 = {};

type SdkType1755 = SdkType1756 & SdkType1757;

type SdkType1759 = { spaceId: string; id: string; grantId: string };

type SdkType1760 = {};

type SdkType1758 = SdkType1759 & SdkType1760;

type SdkType1761 = { revoked: boolean };

type SdkType1764 = "cancel" | "paid" | "reserve";

type SdkType1763 = { spaceId: string; action: SdkType1764; requestId: string };

type SdkType1765 = {
  currency?: SdkType1618;
  settlementId?: SdkType7;
  amountMinor?: SdkType18;
  paymentProof?: SdkType7;
};

type SdkType1762 = SdkType1763 & SdkType1765;

type SdkType1766 = { id: string; status: string; amountMinor: number };

type SdkType1768 = { spaceId: string; id: string };

type SdkType1769 = { offset?: SdkType18; limit?: SdkType18 };

type SdkType1767 = SdkType1768 & SdkType1769;

type SdkType1772 = {
  id: string;
  viewerId: string;
  gateId: string;
  payload: SdkType106;
  verifiedAt: SdkType12;
  createdAt: string;
};

type SdkType1771 = SdkType1772[];

type SdkType1770 = { count: number; rows: SdkType1771 };

type SdkType1774 = { spaceId: string; id: string };

type SdkType1775 = { from?: SdkType7; to?: SdkType7 };

type SdkType1773 = SdkType1774 & SdkType1775;

type SdkType1776 = {
  pageViewCount: number;
  uniqueViewers: number;
  sessionCount: number;
  documentOpenCount: number;
  unlockSuccessCount: number;
  downloadAuthorizedCount: number;
};

type SdkType1778 = { spaceId: string; whitelistId: string };

type SdkType1779 = { offset?: SdkType18; limit?: SdkType18 };

type SdkType1777 = SdkType1778 & SdkType1779;

type SdkType1783 = { [key: string]: string };

type SdkType1782 = { id: string; data: SdkType1783 };

type SdkType1781 = SdkType1782[];

type SdkType1780 = { rowVersion: number; count: number; rows: SdkType1781 };

type SdkType1785 = { spaceId: string };

type SdkType1786 = { includeUsage?: SdkType8 };

type SdkType1784 = SdkType1785 & SdkType1786;

type SdkType1790 = string[];

type SdkType1793 = { id: string; title: string };

type SdkType1792 = SdkType1793[];

type SdkType1791 = undefined | SdkType1792;

type SdkType1789 = {
  id: string;
  name: string;
  fields: SdkType1790;
  rowVersion?: SdkType18;
  count?: SdkType18;
  references?: SdkType1791;
};

type SdkType1788 = SdkType1789[];

type SdkType1787 = { rows: SdkType1788 };

type SdkType1795 = { slug: string };

type SdkType1796 = { offset?: SdkType18 };

type SdkType1794 = SdkType1795 & SdkType1796;

type SdkType1799 = 4 | 5;

type SdkType1798 = { slug: string; level: SdkType1799; requestId: string };

type SdkType1800 = { readingId?: SdkType7; attachmentId?: SdkType7 };

type SdkType1797 = SdkType1798 & SdkType1800;

type SdkType1801 = { ticket: string; expiresAt: string };

type SdkType1803 = { slug: string; requestId: string; level: number };

type SdkType1805 =
  | undefined
  | "converted_pdf"
  | "document_view"
  | "html_package";

type SdkType1804 = {
  readingId?: SdkType7;
  attachmentId?: SdkType7;
  format?: SdkType1805;
};

type SdkType1802 = SdkType1803 & SdkType1804;

type SdkType1809 = string[];

type SdkType1810 = string[];

type SdkType1812 = { path: string; url: string };

type SdkType1811 = SdkType1812[];

type SdkType1808 = {
  defaultEntrypoint?: SdkType18;
  entrypoints: SdkType1809;
  paths: SdkType1810;
  members: SdkType1811;
};

type SdkType1807 = undefined | SdkType1808;

type SdkType1814 = {
  artifactId: SdkType12;
  url?: SdkType7;
  page: SdkType127;
  width?: SdkType18;
  height?: SdkType18;
};

type SdkType1813 = SdkType1814[];

type SdkType1806 = {
  filename?: SdkType7;
  deck?: SdkType1807;
  deliveryId: string;
  level: number;
  expiresAt: string;
  resources: SdkType1813;
};

type SdkType1816 = { slug: string; itemId: string; requestId: string };

type SdkType1817 = { describe?: SdkType8 };

type SdkType1815 = SdkType1816 & SdkType1817;

type SdkType1819 = number[];

type SdkType1820 = undefined | "audio" | "html" | "pdf" | "text" | "video";

type SdkType1824 = "document_view" | "html_package";

type SdkType1823 = {
  format: SdkType1824;
  kind: string;
  requiredLevel: 3;
  available: boolean;
  authorized: boolean;
};

type SdkType1822 = SdkType1823[];

type SdkType1821 = undefined | SdkType1822;

type SdkType1826 = number[];

type SdkType1825 = undefined | SdkType1826;

type SdkType1818 = {
  readingId: string;
  private?: SdkType8;
  revisionId: string;
  availableLevels: SdkType1819;
  publicLevel: number;
  effectiveLevel?: SdkType18;
  format?: SdkType7;
  filename?: SdkType7;
  watermark?: SdkType7;
  sizeBytes?: SdkType18;
  viewKind?: SdkType1820;
  readingCapabilities?: SdkType1821;
  screenshotLevels?: SdkType1825;
  readingLanguage?: SdkType7;
  readingKind?: SdkType7;
  hasHtmlPackage?: SdkType8;
  title: string;
};

type SdkType1828 = { slug: string };

type SdkType1829 = { itemId?: SdkType7 };

type SdkType1827 = SdkType1828 & SdkType1829;

type SdkType1834 = SdkType231[];

type SdkType1833 = undefined | SdkType1834;

type SdkType1838 = string[];

type SdkType1837 = undefined | SdkType1838;

type SdkType1836 = {
  id: string;
  label: string;
  kind: string;
  required: boolean;
  options?: SdkType1837;
  minLength?: SdkType18;
  maxLength?: SdkType18;
  min?: SdkType18;
  max?: SdkType18;
};

type SdkType1835 = SdkType1836[];

type SdkType1832 = {
  id: string;
  scope: string;
  method: string;
  unlockedLevel?: SdkType267;
  ttlSeconds?: SdkType267;
  consentText?: SdkType9;
  providers?: SdkType1833;
  amountMinor?: SdkType18;
  currency?: SdkType7;
  fields: SdkType1835;
};

type SdkType1831 = SdkType1832[];

type SdkType1830 = { gates: SdkType1831 };

type SdkType1840 = { slug: string };

type SdkType1841 = { itemId?: SdkType7 };

type SdkType1839 = SdkType1840 & SdkType1841;

type SdkType1843 = "collection" | "independent" | "open" | "page" | "payment";

type SdkType1845 = {
  id: string;
  fileId?: SdkType7;
  type: SdkType1593;
  title: string;
  available: boolean;
  format?: SdkType7;
  pages?: SdkType18;
  previewPages?: SdkType18;
  thumbnail?: SdkType7;
};

type SdkType1844 = SdkType1845[];

type SdkType1842 = {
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
  access: SdkType1843;
  items: SdkType1844;
};

type SdkType1847 = { slug: string; requestId: string };

type SdkType1848 = { targetFileId?: SdkType7 };

type SdkType1846 = SdkType1847 & SdkType1848;

type SdkType1851 = {
  kind?: SdkType1579;
  lifecycle?: SdkType1580;
  theme?: SdkType7;
  watermark?: SdkType269;
  watermarkText?: SdkType7;
  deliveryLevel?: SdkType18;
  visitorLimit?: SdkType267;
  private?: SdkType8;
  cover?: SdkType7;
};

type SdkType1850 = undefined | SdkType1851;

type SdkType1853 = {
  id: string;
  type: string;
  title: string;
  available: boolean;
  avatar?: SdkType9;
};

type SdkType1852 = SdkType1853[];

type SdkType1849 = {
  id: string;
  presentation?: SdkType1850;
  title: string;
  publicUrl: SdkType12;
  description: string;
  mode: string;
  viewerId: string;
  avatar?: SdkType9;
  targetItemId?: SdkType7;
  pageLocked: boolean;
  items: SdkType1852;
};

type SdkType1855 = { slug: string; orderId: string };

type SdkType1856 = {};

type SdkType1854 = SdkType1855 & SdkType1856;

type SdkType1857 = {
  id: string;
  status: string;
  amountMinor: number;
  currency: string;
  refundedMinor: number;
  checkoutUrl: SdkType12;
};

type SdkType1860 = "begin" | "verify";

type SdkType1859 = { slug: string; action: SdkType1860 };

type SdkType1861 = {
  orderId?: SdkType7;
  email?: SdkType7;
  challengeId?: SdkType7;
  code?: SdkType7;
};

type SdkType1858 = SdkType1859 & SdkType1861;

type SdkType1863 = "failed" | "pending" | "success";

type SdkType1862 = {
  status: SdkType1863;
  challengeId?: SdkType7;
  grantId?: SdkType7;
};

type SdkType1866 =
  | "copyright"
  | "fraud"
  | "harmful"
  | "other"
  | "privacy"
  | "spam";

type SdkType1865 = { slug: string; requestId: string; reason: SdkType1866 };

type SdkType1867 = { itemId?: SdkType7; note?: SdkType7 };

type SdkType1864 = SdkType1865 & SdkType1867;

type SdkType1868 = { reportId: string; duplicate: boolean };

type SdkType1870 = {};

type SdkType1871 = {};

type SdkType1869 = SdkType1870 & SdkType1871;

type SdkType1872 = { viewerId: string };

type SdkType1874 = { slug: string; gateId: string; requestId: string };

type SdkType1875 = {
  _debugger?: SdkType7;
  itemId?: SdkType7;
  consent?: SdkType8;
  provider?: SdkType493;
  password?: SdkType7;
  fields?: SdkType1122;
};

type SdkType1873 = SdkType1874 & SdkType1875;

type SdkType1877 =
  | "failed"
  | "pending_payment"
  | "pending_verification"
  | "success";

type SdkType1876 = {
  status: SdkType1877;
  orderId?: SdkType7;
  checkoutUrl?: SdkType7;
  challengeId?: SdkType7;
  grantId: SdkType12;
};

type SdkType1879 = { slug: string; challengeId: string; code: string };

type SdkType1880 = {};

type SdkType1878 = SdkType1879 & SdkType1880;

type SdkType1882 = "failed" | "pending_payment" | "success";

type SdkType1881 = {
  status: SdkType1882;
  orderId?: SdkType7;
  checkoutUrl?: SdkType7;
  grantId: SdkType12;
};

type SdkType1884 = { ticket: string };

type SdkType1885 = {};

type SdkType1883 = SdkType1884 & SdkType1885;

type SdkType1886 = {
  id: string;
  regionId: string;
  level: SdkType1799;
  name: string;
  expiresAt: string;
  spaceId?: SdkType7;
  folderId?: SdkType7;
  operationId?: SdkType7;
  fileId?: SdkType7;
};

type SdkType1888 = {
  id: string;
  spaceId: string;
  name: string;
  requestId: string;
};

type SdkType1889 = { folderId?: SdkType7 };

type SdkType1887 = SdkType1888 & SdkType1889;

type SdkType1890 = {
  fileId?: SdkType7;
  operationId?: SdkType7;
  spaceId: string;
};

type SdkType1893 = "local" | "remote";

type SdkType1892 = { name: string; region: SdkType1893 };

type SdkType1894 = { root?: SdkType9 };

type SdkType1891 = SdkType1892 & SdkType1894;

type SdkType1897 =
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

type SdkType1896 = SdkType1897[];

type SdkType1895 = {
  id: string;
  region: SdkType1893;
  root: string;
  name: string;
  status: SdkType102;
  bindIps?: SdkType7;
  tag: string;
  os: string;
  bootAt: string;
  scope: SdkType1896;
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

type SdkType1900 = SdkType1897[];

type SdkType1899 = undefined | SdkType1900;

type SdkType1903 =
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

type SdkType1902 = SdkType1903[];

type SdkType1901 = undefined | SdkType1902;

type SdkType1898 = { id: string; add?: SdkType1899; remove?: SdkType1901 };

type SdkType1904 = {
  id: string;
  region: SdkType1893;
  root: string;
  name: string;
  status: SdkType102;
  bindIps?: SdkType7;
  tag: string;
  os: string;
  bootAt: string;
  scope: SdkType1896;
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

type SdkType1905 = { id: string; value: SdkType102 };

type SdkType1906 = { commitId: string };

type SdkType1907 = { id: string };

type SdkType1908 = {
  online: SdkType12;
  root: string;
  id: string;
  scope: SdkType1896;
  status: SdkType102;
  createdAt: string;
  updatedAt: string;
  name: string;
  creatorId: string;
  region: SdkType1893;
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

type SdkType1910 = { id: string };

type SdkType1911 = {};

type SdkType1909 = SdkType1910 & SdkType1911;

type SdkType1913 = "cancelled" | "done" | "paused" | "running";

type SdkType1916 = "applying" | "failed" | "ready" | "skipped" | "waiting";

type SdkType1918 = string[];

type SdkType1917 = undefined | SdkType1918;

type SdkType1915 = {
  id: string;
  version: number;
  status: SdkType1916;
  code?: SdkType7;
  previousCodes?: SdkType1917;
};

type SdkType1914 = SdkType1915[];

type SdkType1912 = { id: string; status: SdkType1913; items: SdkType1914 };

type SdkType1921 = "cancel" | "continue" | "retry";

type SdkType1920 = { id: string; requestId: string; action: SdkType1921 };

type SdkType1922 = {};

type SdkType1919 = SdkType1920 & SdkType1922;

type SdkType1924 =
  | "applying"
  | "failed"
  | "importing"
  | "local"
  | "ready"
  | "rollback";

type SdkType1925 = string[];

type SdkType1927 = { version: number; keys: SdkType1925; createdAt: string };

type SdkType1926 = SdkType1927[];

type SdkType1930 = "boolean" | "integer" | "number" | "string";

type SdkType1931 = undefined | string | number | false | true;

type SdkType1929 = {
  key: string;
  type: SdkType1930;
  group: string;
  description: string;
  required: boolean;
  sensitive: boolean;
  aliases: SdkType1925;
  enum?: SdkType1917;
  minimum?: SdkType18;
  maximum?: SdkType18;
  minLength?: SdkType18;
  maxLength?: SdkType18;
  default?: SdkType1931;
};

type SdkType1928 = SdkType1929[];

type SdkType1923 = {
  id: string;
  canWrite: boolean;
  phase: SdkType1924;
  version: number;
  allowedVersion: number;
  appliedVersion: number;
  matchesApplied?: SdkType8;
  code?: SdkType7;
  batchId?: SdkType7;
  values: SdkType1783;
  configured: SdkType1925;
  history: SdkType1926;
  fields: SdkType1928;
};

type SdkType1934 = "cancelImport" | "copy" | "enable" | "rollback" | "save";

type SdkType1937 = { id: string; version: number };

type SdkType1938 = {};

type SdkType1936 = SdkType1937 & SdkType1938;

type SdkType1935 = SdkType1936[];

type SdkType1933 = {
  action: SdkType1934;
  requestId: string;
  targets: SdkType1935;
};

type SdkType1941 = string[];

type SdkType1940 = undefined | SdkType1941;

type SdkType1942 = undefined | SdkType1936;

type SdkType1939 = {
  values?: SdkType1716;
  remove?: SdkType1940;
  source?: SdkType1942;
  keys?: SdkType1940;
  rollbackVersion?: SdkType18;
  preview?: SdkType8;
};

type SdkType1932 = SdkType1933 & SdkType1939;

type SdkType1945 = { id: string; keys: SdkType1925; warnings: SdkType1918 };

type SdkType1944 = SdkType1945[];

type SdkType1943 = { batchId?: SdkType7; items: SdkType1944 };

type SdkType1947 = { id: string; version: number; key: string };

type SdkType1948 = {};

type SdkType1946 = SdkType1947 & SdkType1948;

type SdkType1949 = { value: string };

type SdkType1952 =
  | "failed"
  | "import"
  | "pull"
  | "ready"
  | "starting"
  | "warning";

type SdkType1951 = { action: SdkType1952; bootId: string };

type SdkType1953 = {
  version?: SdkType18;
  attempt?: SdkType7;
  proof?: SdkType7;
  values?: SdkType1716;
  code?: SdkType7;
};

type SdkType1950 = SdkType1951 & SdkType1953;

type SdkType1955 = undefined | SdkType1783;

type SdkType1954 = {
  version: number;
  attempt: string;
  values?: SdkType1955;
  queueProbe?: SdkType7;
};

type SdkType1956 = { _startIndex: number; _maxResults: number };

type SdkType1959 = {
  online: SdkType12;
  root: string;
  id: string;
  scope: SdkType1896;
  status: SdkType102;
  createdAt: string;
  updatedAt: string;
  name: string;
  creatorId: string;
  region: SdkType1893;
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

type SdkType1958 = SdkType1959[];

type SdkType1957 = { rows: SdkType1958; count: number };

type SdkType1961 = { id: string };

type SdkType1963 = undefined | "local" | "remote";

type SdkType1962 = {
  root?: SdkType9;
  name?: SdkType7;
  region?: SdkType1963;
  bindIps?: SdkType7;
};

type SdkType1960 = SdkType1961 & SdkType1962;

type SdkType1964 = { id: string };

type SdkType1965 = { id: string };

type SdkType1968 = { sleepMS: number };

type SdkType1967 = {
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
  params: SdkType1968;
};

type SdkType1971 = { [key: string]: SdkType12 };

type SdkType1970 = undefined | SdkType1971;

type SdkType1969 = { readiness?: SdkType1970 };

type SdkType1966 = SdkType1967 & SdkType1969;

type SdkType1973 = string[];

type SdkType1976 = "apply" | "idle" | "import";

type SdkType1975 = { version: number; attempt: string; action: SdkType1976 };

type SdkType1974 = undefined | SdkType1975;

type SdkType1972 = {
  id: string;
  status: SdkType102;
  root: string;
  name: string;
  creatorId: string;
  region: SdkType1893;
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
  scope: SdkType1973;
  jobQueueNames: SdkType1783;
  resQueueName: "slave-res";
  env?: SdkType1974;
  embedProfiles?: SdkType1955;
  deckBucket?: SdkType7;
};

type SdkType1977 = { id: string };

type SdkType1978 = {
  id: string;
  secret: string;
  root: string;
  scope: SdkType1896;
  status: SdkType102;
  createdAt: string;
  updatedAt: string;
  name: string;
  creatorId: string;
  region: SdkType1893;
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

type SdkType1979 = { id: string };

type SdkType1981 = { spaceId: string };

type SdkType1982 = {
  userId?: SdkType7;
  email?: SdkType7;
  mobile?: SdkType7;
  role?: SdkType6;
  name?: SdkType7;
};

type SdkType1980 = SdkType1981 & SdkType1982;

type SdkType1984 = "guest" | "manager" | "restricted" | "teammate";

type SdkType1983 = {
  id: string;
  spaceId: string;
  processedBy: string;
  status: "accepted";
  role: SdkType1984;
};

type SdkType1986 = { spaceId: string; requestId: string };

type SdkType1987 = {};

type SdkType1985 = SdkType1986 & SdkType1987;

type SdkType1989 = "active" | "deleted" | "deleting" | "pending_deletion";

type SdkType1991 = {
  category: string;
  code: string;
  count: number;
  advice: string;
};

type SdkType1990 = SdkType1991[];

type SdkType1988 = {
  spaceId: string;
  state: SdkType1989;
  requestId: string;
  requestedAt: string;
  deadline: string;
  nextCheckAt: string;
  phase: string;
  errorCode: string;
  rechargeUnits: string;
  planEnd: string;
  blockers: SdkType1990;
};

type SdkType1992 = { id: string; value: SdkType102 };

type SdkType1993 = {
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

type SdkType1995 = { spaceId: string };

type SdkType1996 = {};

type SdkType1994 = SdkType1995 & SdkType1996;

type SdkType1998 = { spaceId: string };

type SdkType1999 = {};

type SdkType1997 = SdkType1998 & SdkType1999;

type SdkType2000 = { id: string };

type SdkType2003 = {
  plan: SdkType464;
  storageBytes: string;
  storageLimitBytes: string;
};

type SdkType2002 = undefined | SdkType2003;

type SdkType2005 = { amount: number; initAmount: number };

type SdkType2004 = undefined | SdkType2005;

type SdkType2006 = undefined | "individual" | "team";

type SdkType2007 = undefined | "dedicated" | "premium" | "standard";

type SdkType2001 = {
  lifecycle?: SdkType457;
  libraryAccessV2?: SdkType8;
  namedCopyReview?: SdkType8;
  ownerName?: SdkType9;
  maxUsersNum?: SdkType18;
  maxUploadBytes: number;
  maxMediaUploadBytes: number;
  usage?: SdkType2002;
  memberSeatsUsed?: SdkType18;
  guestSeatsUsed?: SdkType18;
  maxGuestsNum?: SdkType18;
  allowReceiveWeeklyPackage?: SdkType8;
  role: SdkType935;
  credits?: SdkType2004;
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
  spaceMember?: SdkType2006;
  maxDecksNum?: SdkType18;
  maxFileMB?: SdkType18;
  maxPagesPerDoc?: SdkType18;
  maxGlossaryNum?: SdkType18;
  maxGlossaryItemsNum?: SdkType18;
  weeklyBonusCredits?: SdkType18;
  supportLevel?: SdkType2007;
};

type SdkType2010 = "creator"[];

type SdkType2009 = undefined | SdkType2010;

type SdkType2008 = {
  spaceId: string;
  _includes?: SdkType2009;
  _startIndex: number;
  _maxResults: number;
};

type SdkType2014 =
  | "accepted"
  | "failed"
  | "invited"
  | "inviting"
  | "rejected"
  | "revoked";

type SdkType2013 = {
  processedBy?: SdkType9;
  id: string;
  spaceId: string;
  status: SdkType2014;
  name?: SdkType9;
  role: SdkType935;
  email?: SdkType9;
  mobile?: SdkType9;
  lastSentAt?: SdkType9;
  expiredAt: string;
  creatorId: string;
  createdAt: string;
  updatedAt: string;
};

type SdkType2012 = SdkType2013[];

type SdkType2011 = { rows: SdkType2012; count: number };

type SdkType2015 = { code: string };

type SdkType2017 = {
  id: string;
  spaceId: string;
  status: SdkType939;
  name: string;
  avatar?: SdkType7;
  userId: string;
  role: SdkType935;
  limit: number;
  mcpWorkerId?: SdkType9;
  creatorId: SdkType12;
  deletedAt?: SdkType9;
  readonly createdAt: string;
  readonly updatedAt: string;
};

type SdkType2016 = { member: SdkType2017; user: SdkType114 };

type SdkType2018 = { _startIndex: number; _maxResults: number };

type SdkType2021 = {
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

type SdkType2020 = SdkType2021[];

type SdkType2019 = { rows: SdkType2020; count: number };

type SdkType2022 = {
  spaceId: string;
  _startIndex: number;
  _maxResults: number;
};

type SdkType2026 = "credit" | "spark";

type SdkType2027 =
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

type SdkType2032 = { packageId: string; amount: number };

type SdkType2031 = SdkType2032[];

type SdkType2030 = null | string | number | false | true | SdkType2031;

type SdkType2029 = { [key: string]: SdkType2030 };

type SdkType2028 = undefined | null | SdkType2029;

type SdkType2025 = {
  id: string;
  spaceId: string;
  packageId: string;
  type: SdkType2026;
  name?: SdkType9;
  action: SdkType2027;
  amount: number;
  targetType?: SdkType9;
  targetId?: SdkType9;
  extra?: SdkType2028;
  creatorId: string;
  createdAt: string;
};

type SdkType2024 = SdkType2025[];

type SdkType2023 = { rows: SdkType2024; count: number };

type SdkType2033 = {
  spaceId: string;
  _startIndex: number;
  _maxResults: number;
};

type SdkType2037 =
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

type SdkType2036 = {
  id: string;
  spaceId: string;
  type: SdkType2026;
  goodsId?: SdkType2037;
  goodsName?: SdkType9;
  orderId?: SdkType9;
  initAmount: number;
  amount: number;
  startTime: string;
  endTime: string;
  createdAt: string;
  updatedAt: string;
};

type SdkType2035 = SdkType2036[];

type SdkType2034 = { rows: SdkType2035; count: number };

type SdkType2038 = { id: string; name: string };

type SdkType2040 = { spaceId: string; requestKey: string };

type SdkType2041 = { waiveUnits?: SdkType7; waivePlanEnd?: SdkType7 };

type SdkType2039 = SdkType2040 & SdkType2041;

type SdkType2043 = {
  name: string;
  size: number;
  path: string;
  type?: SdkType7;
};

type SdkType2042 = { id: string; avatar: SdkType2043 };

type SdkType2047 = "creator" | "user";

type SdkType2046 = SdkType2047[];

type SdkType2045 = undefined | SdkType2046;

type SdkType2044 = {
  spaceId: string;
  _includes?: SdkType2045;
  _startIndex: number;
  _maxResults: number;
};

type SdkType2049 = SdkType2017[];

type SdkType2048 = { rows: SdkType2049; count: number };

type SdkType2050 = { spaceId: string; userId: string; role: SdkType1984 };

type SdkType2052 = "activated" | "suspended";

type SdkType2051 = { spaceId: string; userId: string; status: SdkType2052 };

type SdkType2053 = { spaceId: string; userId: string };

type SdkType2054 = { spaceId: string; userId: string };

type SdkType2055 = { spaceId: string; userId: string; name: string };

type SdkType2056 = { spaceId: string; userId: string; avatar: SdkType2043 };

type SdkType2057 = {
  spaceId: string;
  goodsId: SdkType943;
  successURL: string;
  cancelURL: string;
};

type SdkType2058 = {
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

type SdkType2059 = {
  id: string;
  object: string;
  api_version: string;
  created: number;
  data: object;
};

type SdkType2061 = { name: string; spaceId: string };

type SdkType2062 = { color?: SdkType898 };

type SdkType2060 = SdkType2061 & SdkType2062;

type SdkType2064 =
  | null
  | "blue"
  | "gray"
  | "green"
  | "orange"
  | "purple"
  | "red"
  | "yellow";

type SdkType2063 = {
  name: string;
  color: SdkType2064;
  id: string;
  rowVersion: number;
};

type SdkType2066 = { spaceId: string };

type SdkType2067 = {};

type SdkType2065 = SdkType2066 & SdkType2067;

type SdkType2068 = { tagIds: SdkType674; rowVersion: number };

type SdkType2070 = { spaceId: string };

type SdkType2071 = {};

type SdkType2069 = SdkType2070 & SdkType2071;

type SdkType2073 = SdkType2063[];

type SdkType2072 = { rows: SdkType2073; count: number; canManage: boolean };

type SdkType2075 = {
  name: string;
  color: SdkType2064;
  spaceId: string;
  tagId: string;
  expectedRowVersion: number;
};

type SdkType2076 = {};

type SdkType2074 = SdkType2075 & SdkType2076;

type SdkType2078 = {
  spaceId: string;
  tagId: string;
  expectedRowVersion: number;
};

type SdkType2079 = {};

type SdkType2077 = SdkType2078 & SdkType2079;

type SdkType2080 = { ok: true };

type SdkType2082 = {
  spaceId: string;
  tagIds: SdkType892;
  expectedRowVersion: number;
};

type SdkType2083 = {};

type SdkType2081 = SdkType2082 & SdkType2083;

type SdkType2086 = "create" | "disable" | "list";

type SdkType2087 = "all" | "mine";

type SdkType2085 = {
  spaceId: string;
  operation: SdkType2086;
  scope: SdkType2087;
  planId: string;
};

type SdkType2089 = undefined | 3 | 24 | 48;

type SdkType2088 = {
  fileId?: SdkType7;
  id?: SdkType7;
  label?: SdkType7;
  ttl?: SdkType2089;
  allowDownload?: SdkType8;
  allowFeedback?: SdkType8;
  confirmed?: SdkType8;
};

type SdkType2084 = SdkType2085 & SdkType2088;

type SdkType2092 = {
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

type SdkType2091 = SdkType2092[];

type SdkType2090 = {
  spaceId: string;
  fileId?: SdkType7;
  operation: SdkType2086;
  scope: SdkType2087;
  planId: string;
  changed: boolean;
  requiresConfirmation: boolean;
  rows: SdkType2091;
  deletedCount?: SdkType18;
};

type SdkType2094 = { spaceId: string; fileId: string };

type SdkType2095 = {
  idempotencyKey?: SdkType7;
  ttl?: SdkType2089;
  label?: SdkType7;
  allowDownload?: SdkType8;
  allowFeedback?: SdkType8;
};

type SdkType2093 = SdkType2094 & SdkType2095;

type SdkType2096 = {
  id: string;
  url: string;
  reused?: SdkType8;
  label: SdkType12;
  expiresAt: string;
  allowDownload: boolean;
  allowFeedback: boolean;
};

type SdkType2098 = { id: string; spaceId: string; fileId: string };

type SdkType2099 = {};

type SdkType2097 = SdkType2098 & SdkType2099;

type SdkType2100 = {
  id: string;
  url: string;
  label: SdkType12;
  expiresAt: string;
  allowDownload: boolean;
  allowFeedback: boolean;
};

type SdkType2102 = {
  planId: string;
  scope: SdkType2087;
  spaceId: string;
  fileId: string;
};

type SdkType2103 = { confirmed?: SdkType8 };

type SdkType2101 = SdkType2102 & SdkType2103;

type SdkType2104 = { deletedCount: number };

type SdkType2106 = { spaceId: string; fileId: string };

type SdkType2107 = {};

type SdkType2105 = SdkType2106 & SdkType2107;

type SdkType2110 = {
  id: string;
  url: string;
  label: SdkType12;
  expiresAt: string;
  allowDownload: boolean;
  allowFeedback: boolean;
};

type SdkType2109 = SdkType2110[];

type SdkType2108 = { rows: SdkType2109 };

type SdkType2112 = { id: string; spaceId: string; fileId: string };

type SdkType2113 = {
  idempotencyKey?: SdkType7;
  ttl?: SdkType2089;
  label?: SdkType7;
  allowDownload?: SdkType8;
  allowFeedback?: SdkType8;
};

type SdkType2111 = SdkType2112 & SdkType2113;

type SdkType2114 = {
  id: string;
  url: string;
  label: SdkType12;
  expiresAt: string;
  allowDownload: boolean;
  allowFeedback: boolean;
};

type SdkType2116 = { spaceId: string; fileId: string; id: string };

type SdkType2117 = {};

type SdkType2115 = SdkType2116 & SdkType2117;

type SdkType2118 = { deletedCount: number };

type SdkType2120 = {
  spaceId: string;
  operation: SdkType2086;
  scope: SdkType2087;
};

type SdkType2121 = {
  fileId?: SdkType7;
  id?: SdkType7;
  label?: SdkType7;
  ttl?: SdkType2089;
  allowDownload?: SdkType8;
  allowFeedback?: SdkType8;
};

type SdkType2119 = SdkType2120 & SdkType2121;

type SdkType2123 = { token: string; readingId: string };

type SdkType2124 = {};

type SdkType2122 = SdkType2123 & SdkType2124;

type SdkType2125 = { url: string; filename?: SdkType7 };

type SdkType2127 = { token: string };

type SdkType2128 = { describe?: SdkType8 };

type SdkType2126 = SdkType2127 & SdkType2128;

type SdkType2131 = {
  page: number;
  url: string;
  width?: SdkType18;
  height?: SdkType18;
};

type SdkType2130 = SdkType2131[];

type SdkType2129 = {
  readingKind?: SdkType7;
  totalPages?: SdkType18;
  previewPages?: SdkType18;
  deck?: SdkType1807;
  title: string;
  readingId: string;
  unavailable: boolean;
  allowDownload: boolean;
  allowFeedback: boolean;
  pages: SdkType2130;
};

type SdkType2133 = {
  token: string;
  readingId: string;
  nickname: string;
  content: string;
};

type SdkType2137 = { page: number };

type SdkType2138 = {};

type SdkType2136 = SdkType2137 & SdkType2138;

type SdkType2135 = undefined | SdkType2136;

type SdkType2134 = { anchor?: SdkType2135 };

type SdkType2132 = SdkType2133 & SdkType2134;

type SdkType2139 = { id: string };

type SdkType2141 = { token: string; readingId: string };

type SdkType2142 = { screenshots?: SdkType8 };

type SdkType2140 = SdkType2141 & SdkType2142;

type SdkType2144 = undefined | SdkType2130;

type SdkType2143 = {
  kind: string;
  pages?: SdkType2144;
  language?: SdkType7;
  url?: SdkType7;
  deck?: SdkType1807;
};

type SdkType2154 = 0[];

type SdkType2153 = { source: SdkType2154 };

type SdkType2155 = {};

type SdkType2152 = SdkType2153 & SdkType2155;

type SdkType2151 = { input_mode: "upload_files"; inputs: SdkType2152 };

type SdkType2156 = { params?: SdkType1122 };

type SdkType2150 = SdkType2151 & SdkType2156;

type SdkType2149 = { payload: SdkType2150; file_count: 1 };

type SdkType2157 = {};

type SdkType2148 = SdkType2149 & SdkType2157;

type SdkType2147 = SdkType2148[];

type SdkType2146 = { toolId: string; jobs: SdkType2147 };

type SdkType2158 = { spaceId?: SdkType7 };

type SdkType2145 = SdkType2146 & SdkType2158;

type SdkType2161 = string[];

type SdkType2160 = { job_ids: SdkType2161 };

type SdkType2162 = { poll_after_ms: number };

type SdkType2159 = { data: SdkType2160; meta: SdkType2162 };

type SdkType2164 = { toolId: string };

type SdkType2165 = {};

type SdkType2163 = SdkType2164 & SdkType2165;

type SdkType2168 = { version: string; units: string; credits: number };

type SdkType2169 = { method: string; version: number };

type SdkType2167 = {
  tool_id: string;
  enabled: boolean;
  params: SdkType106;
  policy: SdkType106;
  policy_defaults: SdkType106;
  price: SdkType2168;
  required_slave_capability: SdkType2169;
};

type SdkType2166 = { data: SdkType2167 };

type SdkType2172 = "upload_files" | "upload_zip" | "url";

type SdkType2174 = {};

type SdkType2177 = number[];

type SdkType2176 = undefined | SdkType2177;

type SdkType2178 = undefined | 0;

type SdkType2175 = {
  source?: SdkType2176;
  package?: SdkType2178;
  url?: SdkType7;
};

type SdkType2173 = SdkType2174 & SdkType2175;

type SdkType2171 = {
  toolId: string;
  input_mode: SdkType2172;
  inputs: SdkType2173;
};

type SdkType2179 = { params?: SdkType1122; spaceId?: SdkType7 };

type SdkType2170 = SdkType2171 & SdkType2179;

type SdkType2181 = { job_id: string; status: "queued" };

type SdkType2180 = { data: SdkType2181; meta: SdkType2162 };

type SdkType2183 = { toolId: string; jobId: string };

type SdkType2184 = {};

type SdkType2182 = SdkType2183 & SdkType2184;

type SdkType2186 = { toolId: string; jobId: string };

type SdkType2187 = { billingSpaceId?: SdkType7 };

type SdkType2185 = SdkType2186 & SdkType2187;

type SdkType2191 = "full" | "partial";

type SdkType2193 = string[];

type SdkType2192 = undefined | SdkType2193;

type SdkType2195 = {
  name: string;
  filename: string;
  content_type: string;
  size_bytes: number;
  download_url: string;
  expires_at: string;
};

type SdkType2194 = SdkType2195[];

type SdkType2190 = {
  status: SdkType2191;
  warnings?: SdkType2192;
  outputs: SdkType2194;
};

type SdkType2189 = { result: SdkType2190; delivery_remaining: number };

type SdkType2188 = { data: SdkType2189 };

type SdkType2198 = "failed" | "processing" | "queued" | "succeeded";

type SdkType2200 = { code: string };

type SdkType2199 = null | SdkType2200;

type SdkType2197 = {
  job_id: string;
  status: SdkType2198;
  progress: SdkType127;
  error: SdkType2199;
  expires_at: string;
  delivery_count: number;
  delivery_limit: 5;
  delivery_remaining: number;
};

type SdkType2196 = { data: SdkType2197; meta: SdkType2162 };

type SdkType2202 = {
  toolId: string;
  event: "unsupported_format_selected";
  extension: string;
};

type SdkType2203 = {};

type SdkType2201 = SdkType2202 & SdkType2203;

type SdkType2205 = { toolId: string; spaceId: string };

type SdkType2206 = { cursor?: SdkType7 };

type SdkType2204 = SdkType2205 & SdkType2206;

type SdkType2209 = SdkType2197[];

type SdkType2208 = { items: SdkType2209; next_cursor: SdkType12 };

type SdkType2207 = { data: SdkType2208 };

type SdkType2211 = { spaceId: string; idempotencyKey: string };

type SdkType2212 = {
  name?: SdkType7;
  bytes?: SdkType18;
  fileId?: SdkType7;
  revisionId?: SdkType7;
  sampleId?: SdkType7;
};

type SdkType2210 = SdkType2211 & SdkType2212;

type SdkType2215 = { url: string; method: string; headers: SdkType106 };

type SdkType2214 = undefined | SdkType2215;

type SdkType2213 = { id: string; upload?: SdkType2214 };

type SdkType2217 = { spaceId: string; id: string };

type SdkType2218 = {};

type SdkType2216 = SdkType2217 & SdkType2218;

type SdkType2220 = { spaceId: string; id: string };

type SdkType2221 = {};

type SdkType2219 = SdkType2220 & SdkType2221;

type SdkType2223 = "Pro" | "Standard";

type SdkType2224 = string[];

type SdkType2222 = {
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
  model: SdkType2223;
  imageTranslate: boolean;
  useGlossary: boolean;
  tokens: number;
  images: number;
  pages: number;
  translatedImages: number;
  sourceUrl?: SdkType7;
  targetUrl?: SdkType7;
  before: SdkType2224;
  after: SdkType2224;
  canFull: boolean;
  canGlossary: boolean;
  canEdit: boolean;
};

type SdkType2226 = { spaceId: string; id: string };

type SdkType2227 = {};

type SdkType2225 = SdkType2226 & SdkType2227;

type SdkType2230 = { page: number; source: string; target: string };

type SdkType2229 = SdkType2230[];

type SdkType2228 = { rows: SdkType2229; version: number };

type SdkType2233 = "source" | "target";

type SdkType2232 = { spaceId: string; id: string; kind: SdkType2233 };

type SdkType2234 = {};

type SdkType2231 = SdkType2232 & SdkType2234;

type SdkType2235 = { url?: SdkType7; name: string; processing: boolean };

type SdkType2237 = { spaceId: string; id: string };

type SdkType2238 = {};

type SdkType2236 = SdkType2237 & SdkType2238;

type SdkType2239 = { rating: string; reasons: SdkType2224; comment: string };

type SdkType2241 = { spaceId: string };

type SdkType2242 = { offset?: SdkType18 };

type SdkType2240 = SdkType2241 & SdkType2242;

type SdkType2245 = {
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
  model: SdkType2223;
  imageTranslate: boolean;
  useGlossary: boolean;
  tokens: number;
  images: number;
  pages: number;
  translatedImages: number;
};

type SdkType2244 = SdkType2245[];

type SdkType2243 = {
  rows: SdkType2244;
  count: number;
  uploadMB: number;
  pages: number;
};

type SdkType2250 = { index: number; text: string };

type SdkType2251 = {};

type SdkType2249 = SdkType2250 & SdkType2251;

type SdkType2248 = SdkType2249[];

type SdkType2247 = {
  spaceId: string;
  id: string;
  changes: SdkType2248;
  version: number;
};

type SdkType2252 = {};

type SdkType2246 = SdkType2247 & SdkType2252;

type SdkType2254 = { spaceId: string; id: string };

type SdkType2255 = {};

type SdkType2253 = SdkType2254 & SdkType2255;

type SdkType2257 = { spaceId: string; id: string };

type SdkType2258 = {};

type SdkType2256 = SdkType2257 & SdkType2258;

type SdkType2260 = { spaceId: string };

type SdkType2261 = {};

type SdkType2259 = SdkType2260 & SdkType2261;

type SdkType2264 = { id: string; name: string };

type SdkType2263 = SdkType2264[];

type SdkType2262 = { rows: SdkType2263 };

type SdkType2266 = {
  spaceId: string;
  id: string;
  kind: SdkType2233;
  name: string;
  version: number;
  idempotencyKey: string;
};

type SdkType2267 = { folderId?: SdkType7 };

type SdkType2265 = SdkType2266 & SdkType2267;

type SdkType2268 = {
  fileId?: SdkType7;
  uploadId?: SdkType7;
  processing: boolean;
};

type SdkType2270 = {
  spaceId: string;
  id: string;
  from: SdkType792;
  to: SdkType792;
  model: SdkType2223;
  imageTranslate: boolean;
  useGlossary: boolean;
  idempotencyKey: string;
};

type SdkType2271 = {};

type SdkType2269 = SdkType2270 & SdkType2271;

type SdkType2274 = "down" | "up";

type SdkType2275 = string[];

type SdkType2273 = {
  rating: SdkType2274;
  reasons: SdkType2275;
  comment: string;
  spaceId: string;
  id: string;
};

type SdkType2276 = {};

type SdkType2272 = SdkType2273 & SdkType2276;

type SdkType2278 = {
  spaceId: string;
  targetType: SdkType15;
  targetId: string;
  expectedRowVersion: number;
};

type SdkType2279 = { recursive?: SdkType8 };

type SdkType2277 = SdkType2278 & SdkType2279;

type SdkType2281 = { spaceId: string };

type SdkType2282 = { cursor?: SdkType7; limit?: SdkType18 };

type SdkType2280 = SdkType2281 & SdkType2282;

type SdkType2284 = SdkType729[];

type SdkType2283 = { items: SdkType2284; nextCursor: SdkType12 };

type SdkType2286 = {
  spaceId: string;
  entryId: string;
  expectedRowVersion: number;
};

type SdkType2287 = {};

type SdkType2285 = SdkType2286 & SdkType2287;

type SdkType2288 = { targetType: SdkType15; targetId: string };

type SdkType2290 = {
  spaceId: string;
  name: string;
  bytes: number;
  sha256: string;
  expectedCurrentRevisionId: SdkType12;
};

type SdkType2291 = {
  fileId?: SdkType7;
  mediaType?: SdkType7;
  documentMetadata?: SdkType642;
  multipart?: SdkType8;
  idempotencyKey?: SdkType7;
};

type SdkType2289 = SdkType2290 & SdkType2291;

type SdkType2294 = { url: string; method: string; headers: SdkType106 };

type SdkType2293 = undefined | SdkType2294;

type SdkType2297 = { number: number; etag: string };

type SdkType2296 = SdkType2297[];

type SdkType2295 = undefined | SdkType2296;

type SdkType2292 = {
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
  upload?: SdkType2293;
  parts?: SdkType2295;
};

type SdkType2299 = { spaceId: string; id: string };

type SdkType2304 = { number: number; etag: string };

type SdkType2305 = {};

type SdkType2303 = SdkType2304 & SdkType2305;

type SdkType2302 = SdkType2303[];

type SdkType2301 = undefined | SdkType2302;

type SdkType2300 = { parts?: SdkType2301 };

type SdkType2298 = SdkType2299 & SdkType2300;

type SdkType2307 = { spaceId: string; id: string };

type SdkType2308 = {};

type SdkType2306 = SdkType2307 & SdkType2308;

type SdkType2311 = number[];

type SdkType2310 = { spaceId: string; id: string; partNumbers: SdkType2311 };

type SdkType2312 = {};

type SdkType2309 = SdkType2310 & SdkType2312;

type SdkType2315 = {
  number: number;
  url: string;
  method: string;
  headers?: SdkType647;
};

type SdkType2314 = SdkType2315[];

type SdkType2313 = { id: string; parts: SdkType2314 };

type SdkType2317 = { spaceId: string; id: string };

type SdkType2318 = {};

type SdkType2316 = SdkType2317 & SdkType2318;

type SdkType2319 = {
  id: string;
  mobile: string;
  oldCode?: SdkType7;
  newCode: string;
};

type SdkType2320 = { id: string; value: SdkType82 };

type SdkType2321 = { id: string; value: SdkType102 };

type SdkType2322 = { id: string };

type SdkType2324 = { amount: number; initAmount: number };

type SdkType2323 = {
  credits: SdkType2324;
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

type SdkType2325 = { _startIndex: number; _maxResults: number };

type SdkType2326 = { rows: SdkType113; count: number };

type SdkType2327 = {
  _full: string;
  deviceId?: SdkType7;
  deviceType?: SdkType360;
  referrerUserId?: SdkType7;
};

type SdkType2328 = {
  id: string;
  clerkUserId?: SdkType9;
  isGuest: boolean;
  name: string;
  avatar: string;
  role: SdkType82;
  preferredSpaceId: SdkType12;
};

type SdkType2329 = { id: string; lang: SdkType116 };

type SdkType2330 = { userId: string };

type SdkType2331 = { success: boolean };

type SdkType2332 = {
  timestamp: string;
  nonce: string;
  signature: string;
  echostr?: SdkType7;
  __raw?: SdkType7;
};

type SdkType2334 = { uid: string; verifier: string };

type SdkType2335 = {};

type SdkType2333 = SdkType2334 & SdkType2335;

type SdkType2336 = { cancelled: true };

type SdkType2337 = { url: string; deviceType?: SdkType360 };

type SdkType2338 = {
  nonceStr: string;
  timestamp: number;
  signature: string;
  appId: string;
};

type SdkType2339 = { [key: string]: never };

type SdkType2340 = { official: boolean; website: boolean };

type SdkType2342 = {};

type SdkType2343 = { _?: SdkType18; deviceType?: SdkType360 };

type SdkType2341 = SdkType2342 & SdkType2343;

type SdkType2344 = {
  uid: string;
  url: string;
  verifier: string;
  expiresAt: number;
};

type SdkType2346 = {};

type SdkType2347 = { returnTo?: SdkType7 };

type SdkType2345 = SdkType2346 & SdkType2347;

type SdkType2348 = {
  state: string;
  verifier: string;
  expiresAt: number;
  appId: string;
  redirectUri: string;
};

type SdkType2350 = { state: string; verifier: string; code: string };

type SdkType2351 = {};

type SdkType2349 = SdkType2350 & SdkType2351;

type SdkType2352 = { token: string; returnTo: string };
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
  "invite.remove": { params: SdkType846; result: void };
  "invite.resendInfo": { params: SdkType847; result: void };
  "library.archive": { params: SdkType848; result: SdkType857 };
  "library.archiveJob": { params: SdkType858; result: SdkType861 };
  "library.archiveLookup": { params: SdkType864; result: SdkType867 };
  "library.archivePreview": { params: SdkType872; result: SdkType875 };
  "library.compress": { params: SdkType876; result: SdkType879 };
  "library.listMarked": { params: SdkType880; result: SdkType883 };
  "library.setStar": { params: SdkType884; result: SdkType887 };
  "library.updateTags": { params: SdkType888; result: SdkType899 };
  "lifecycle.apply": { params: SdkType900; result: SdkType904 };
  "lifecycle.review": { params: SdkType917; result: SdkType904 };
  "my.addSpace": { params: SdkType920; result: SdkType921 };
  "my.respondSpaceInvite": { params: SdkType922; result: SdkType924 };
  "my.setPreferredSpace": { params: SdkType927; result: SdkType930 };
  "my.spaceInvites": { params: SdkType931; result: SdkType932 };
  "my.spaces": { params: SdkType936; result: SdkType937 };
  "order.addByAdmin": { params: SdkType940; result: SdkType941 };
  "order.addByAlipay": { params: SdkType942; result: SdkType946 };
  "order.addByWechat": { params: SdkType947; result: SdkType951 };
  "order.deliver": { params: SdkType954; result: SdkType955 };
  "order.detail": { params: SdkType956; result: SdkType957 };
  "order.setInvoice": { params: SdkType958; result: SdkType959 };
  "order.status": { params: SdkType960; result: SdkType961 };
  "payment.notifyFromAlipay": { params: SdkType963; result: SdkType965 };
  "payment.notifyFromWechat": { params: SdkType966; result: void };
  "permission.detail": { params: SdkType968; result: SdkType971 };
  "platform.addExtract": { params: SdkType973; result: SdkType979 };
  "platform.addRender": { params: SdkType980; result: SdkType979 };
  "platform.addTranslation": { params: SdkType985; result: SdkType979 };
  "platform.extractDetail": { params: SdkType990; result: SdkType993 };
  "platform.renderDetail": { params: SdkType1005; result: SdkType1009 };
  "platform.translationDetail": { params: SdkType990; result: SdkType1016 };
  "platform.translationDiff": { params: SdkType990; result: SdkType1019 };
  "platform.translationDownload": { params: SdkType990; result: SdkType1023 };
  "platform.translationModifyAfter": { params: SdkType1024; result: void };
  "region.list": { params: SdkType1032; result: SdkType1035 };
  "revision.add": { params: SdkType1038; result: SdkType1041 };
  "revision.content": { params: SdkType1043; result: SdkType1046 };
  "revision.detail": { params: SdkType1047; result: SdkType1041 };
  "revision.enableDeckPreview": { params: SdkType1050; result: any };
  "revision.list": { params: SdkType1051; result: SdkType1054 };
  "revision.members": { params: SdkType1057; result: SdkType1061 };
  "revision.parsed": { params: SdkType1067; result: SdkType1071 };
  "revision.presentation": { params: SdkType1081; result: SdkType1084 };
  "revision.remove": { params: SdkType1090; result: SdkType1093 };
  "revision.restore": { params: SdkType1094; result: SdkType1097 };
  "revisionFeedback.list": { params: SdkType1098; result: SdkType1101 };
  "revisionFeedback.remove": { params: SdkType1104; result: SdkType106 };
  "revisionFeedback.resolve": { params: SdkType1107; result: SdkType106 };
  "search.answer": { params: SdkType1110; result: SdkType1125 };
  "search.answerCoverage": { params: SdkType1244; result: SdkType1247 };
  "search.capabilities": { params: SdkType1249; result: SdkType1252 };
  "search.coverage": { params: SdkType1380; result: SdkType1135 };
  "search.deployment": { params: SdkType1383; result: SdkType1386 };
  "search.evidence": { params: SdkType1391; result: SdkType1398 };
  "search.find": { params: SdkType1408; result: SdkType1414 };
  "search.largest": { params: SdkType1443; result: SdkType1447 };
  "search.query": { params: SdkType1450; result: SdkType1414 };
  "search.sections": { params: SdkType1454; result: SdkType1457 };
  "search.segment": { params: SdkType1461; result: SdkType1464 };
  "search.transcript": { params: SdkType1465; result: SdkType1468 };
  "search.usage": { params: SdkType1471; result: SdkType1474 };
  "searchIndex.detail": { params: SdkType1477; result: SdkType1480 };
  "searchIndex.list": { params: SdkType1513; result: SdkType1516 };
  "searchIndex.rebuild": { params: SdkType1518; result: SdkType1521 };
  "searchSetting.detail": { params: SdkType1522; result: SdkType1525 };
  "searchSetting.modify": { params: SdkType1534; result: SdkType1537 };
  "shareDomain.custom": { params: SdkType1538; result: SdkType1541 };
  "shareDomain.detail": { params: SdkType1548; result: SdkType1541 };
  "shareDomain.remove": { params: SdkType1551; result: SdkType1541 };
  "shareDomain.resolve": { params: SdkType1554; result: SdkType1558 };
  "shareDomain.subdomain": { params: SdkType1559; result: SdkType1541 };
  "shareDomain.verify": { params: SdkType1562; result: SdkType1541 };
  "sharePage.activity": { params: SdkType1565; result: SdkType1569 };
  "sharePage.add": { params: SdkType1572; result: SdkType1585 };
  "sharePage.addItem": { params: SdkType1591; result: SdkType1599 };
  "sharePage.attachments": { params: SdkType1602; result: SdkType1605 };
  "sharePage.audit": { params: SdkType1609; result: SdkType1612 };
  "sharePage.channelCost": { params: SdkType1615; result: SdkType1619 };
  "sharePage.configureGate": { params: SdkType1620; result: SdkType1643 };
  "sharePage.detail": { params: SdkType1644; result: SdkType1647 };
  "sharePage.earnings": { params: SdkType1660; result: SdkType1663 };
  "sharePage.editAttachments": { params: SdkType1668; result: SdkType1674 };
  "sharePage.grants": { params: SdkType1675; result: SdkType1678 };
  "sharePage.impact": { params: SdkType1681; result: SdkType1684 };
  "sharePage.importWhitelist": { params: SdkType1685; result: SdkType1688 };
  "sharePage.list": { params: SdkType1690; result: SdkType1693 };
  "sharePage.manageWhitelist": { params: SdkType1695; result: SdkType1701 };
  "sharePage.modify": { params: SdkType1702; result: SdkType1585 };
  "sharePage.modifyItem": { params: SdkType1707; result: SdkType1711 };
  "sharePage.modifyWhitelist": { params: SdkType1712; result: SdkType1718 };
  "sharePage.orders": { params: SdkType1719; result: SdkType1722 };
  "sharePage.prepare": { params: SdkType1725; result: SdkType1728 };
  "sharePage.preview": { params: SdkType1731; result: SdkType1735 };
  "sharePage.refund": { params: SdkType1740; result: SdkType1743 };
  "sharePage.remove": { params: SdkType1744; result: SdkType1585 };
  "sharePage.removeItem": { params: SdkType1747; result: SdkType1750 };
  "sharePage.reorder": { params: SdkType1751; result: SdkType1754 };
  "sharePage.restore": { params: SdkType1755; result: SdkType1585 };
  "sharePage.revoke": { params: SdkType1758; result: SdkType1761 };
  "sharePage.settlement": { params: SdkType1762; result: SdkType1766 };
  "sharePage.submissions": { params: SdkType1767; result: SdkType1770 };
  "sharePage.summary": { params: SdkType1773; result: SdkType1776 };
  "sharePage.whitelistRows": { params: SdkType1777; result: SdkType1780 };
  "sharePage.whitelists": { params: SdkType1784; result: SdkType1787 };
  "sharePublic.attachments": { params: SdkType1794; result: SdkType1605 };
  "sharePublic.createTransferTicket": {
    params: SdkType1797;
    result: SdkType1801;
  };
  "sharePublic.delivery": { params: SdkType1802; result: SdkType1806 };
  "sharePublic.document": { params: SdkType1815; result: SdkType1818 };
  "sharePublic.gates": { params: SdkType1827; result: SdkType1830 };
  "sharePublic.metadata": { params: SdkType1839; result: SdkType1842 };
  "sharePublic.open": { params: SdkType1846; result: SdkType1849 };
  "sharePublic.order": { params: SdkType1854; result: SdkType1857 };
  "sharePublic.recover": { params: SdkType1858; result: SdkType1862 };
  "sharePublic.report": { params: SdkType1864; result: SdkType1868 };
  "sharePublic.session": { params: SdkType1869; result: SdkType1872 };
  "sharePublic.unlock": { params: SdkType1873; result: SdkType1876 };
  "sharePublic.verify": { params: SdkType1878; result: SdkType1881 };
  "shareTransfer.claim": { params: SdkType1883; result: SdkType1886 };
  "shareTransfer.confirm": { params: SdkType1887; result: SdkType1890 };
  "slave.add": { params: SdkType1891; result: SdkType1895 };
  "slave.changeScopes": { params: SdkType1898; result: SdkType1904 };
  "slave.changeStatus": { params: SdkType1905; result: SdkType1904 };
  "slave.deploy": { params: SdkType1906; result: void };
  "slave.detail": { params: SdkType1907; result: SdkType1908 };
  "slave.envBatch": { params: SdkType1909; result: SdkType1912 };
  "slave.envControl": { params: SdkType1919; result: SdkType1912 };
  "slave.envDetail": { params: SdkType1909; result: SdkType1923 };
  "slave.envPublish": { params: SdkType1932; result: SdkType1943 };
  "slave.envReveal": { params: SdkType1946; result: SdkType1949 };
  "slave.envSync": { params: SdkType1950; result: SdkType1954 };
  "slave.list": { params: SdkType1956; result: SdkType1957 };
  "slave.modify": { params: SdkType1960; result: SdkType1904 };
  "slave.reload": { params: SdkType1964; result: void };
  "slave.remove": { params: SdkType1965; result: void };
  "slave.report": { params: SdkType1966; result: SdkType1972 };
  "slave.resetSecret": { params: SdkType1977; result: SdkType1978 };
  "slave.stop": { params: SdkType1979; result: void };
  "space.addInvite": { params: SdkType1980; result: SdkType1983 };
  "space.cancelDeletion": { params: SdkType1985; result: SdkType1988 };
  "space.changeStatus": { params: SdkType1992; result: SdkType1993 };
  "space.deletionPreflight": { params: SdkType1994; result: SdkType1988 };
  "space.deletionStatus": { params: SdkType1997; result: SdkType1988 };
  "space.detail": { params: SdkType2000; result: SdkType2001 };
  "space.invites": { params: SdkType2008; result: SdkType2011 };
  "space.joinByInviteCode": { params: SdkType2015; result: SdkType2016 };
  "space.list": { params: SdkType2018; result: SdkType2019 };
  "space.packageLogs": { params: SdkType2022; result: SdkType2023 };
  "space.packages": { params: SdkType2033; result: SdkType2034 };
  "space.receiveWeeklyPackage": { params: SdkType491; result: SdkType456 };
  "space.rename": { params: SdkType2038; result: SdkType1993 };
  "space.requestDeletion": { params: SdkType2039; result: SdkType1988 };
  "space.setAvatar": { params: SdkType2042; result: SdkType1993 };
  "space.users": { params: SdkType2044; result: SdkType2048 };
  "spaceUser.changeRole": { params: SdkType2050; result: boolean };
  "spaceUser.changeStatus": { params: SdkType2051; result: boolean };
  "spaceUser.detail": { params: SdkType2053; result: SdkType2017 };
  "spaceUser.remove": { params: SdkType2054; result: boolean };
  "spaceUser.rename": { params: SdkType2055; result: boolean };
  "spaceUser.setAvatar": { params: SdkType2056; result: SdkType2017 };
  "stripe.addOrder": { params: SdkType2057; result: SdkType2058 };
  "stripe.callback": { params: SdkType2059; result: void };
  "tag.add": { params: SdkType2060; result: SdkType2063 };
  "tag.getFavorites": { params: SdkType2065; result: SdkType2068 };
  "tag.list": { params: SdkType2069; result: SdkType2072 };
  "tag.modify": { params: SdkType2074; result: SdkType2063 };
  "tag.remove": { params: SdkType2077; result: SdkType2080 };
  "tag.setFavorites": { params: SdkType2081; result: SdkType2068 };
  "temporaryLink.apply": { params: SdkType2084; result: SdkType2090 };
  "temporaryLink.create": { params: SdkType2093; result: SdkType2096 };
  "temporaryLink.detail": { params: SdkType2097; result: SdkType2100 };
  "temporaryLink.disable": { params: SdkType2101; result: SdkType2104 };
  "temporaryLink.list": { params: SdkType2105; result: SdkType2108 };
  "temporaryLink.modify": { params: SdkType2111; result: SdkType2114 };
  "temporaryLink.remove": { params: SdkType2115; result: SdkType2118 };
  "temporaryLink.review": { params: SdkType2119; result: SdkType2090 };
  "temporaryPublic.download": { params: SdkType2122; result: SdkType2125 };
  "temporaryPublic.open": { params: SdkType2126; result: SdkType2129 };
  "temporaryPublic.submit": { params: SdkType2132; result: SdkType2139 };
  "temporaryPublic.view": { params: SdkType2140; result: SdkType2143 };
  "tool.batch": { params: SdkType2145; result: SdkType2159 };
  "tool.capabilities": { params: SdkType2163; result: SdkType2166 };
  "tool.create": { params: SdkType2170; result: SdkType2180 };
  "tool.delete": { params: SdkType2182; result: null };
  "tool.delivery": { params: SdkType2185; result: SdkType2188 };
  "tool.detail": { params: SdkType2182; result: SdkType2196 };
  "tool.formatInterest": { params: SdkType2201; result: null };
  "tool.list": { params: SdkType2204; result: SdkType2207 };
  "translation.add": { params: SdkType2210; result: SdkType2213 };
  "translation.complete": { params: SdkType2216; result: SdkType809 };
  "translation.detail": { params: SdkType2219; result: SdkType2222 };
  "translation.diff": { params: SdkType2225; result: SdkType2228 };
  "translation.down": { params: SdkType2231; result: SdkType2235 };
  "translation.feedback": { params: SdkType2236; result: SdkType2239 };
  "translation.list": { params: SdkType2240; result: SdkType2243 };
  "translation.modifyAfter": { params: SdkType2246; result: SdkType809 };
  "translation.remove": { params: SdkType2253; result: SdkType809 };
  "translation.resnapImage": { params: SdkType2256; result: SdkType809 };
  "translation.samples": { params: SdkType2259; result: SdkType2262 };
  "translation.save": { params: SdkType2265; result: SdkType2268 };
  "translation.start": { params: SdkType2269; result: SdkType809 };
  "translation.submitFeedback": { params: SdkType2272; result: SdkType809 };
  "trash.add": { params: SdkType2277; result: SdkType729 };
  "trash.list": { params: SdkType2280; result: SdkType2283 };
  "trash.purge": { params: SdkType2285; result: SdkType338 };
  "trash.restore": { params: SdkType2285; result: SdkType2288 };
  "uploadSession.add": { params: SdkType2289; result: SdkType2292 };
  "uploadSession.complete": { params: SdkType2298; result: SdkType2292 };
  "uploadSession.detail": { params: SdkType2306; result: SdkType2292 };
  "uploadSession.parts": { params: SdkType2309; result: SdkType2313 };
  "uploadSession.remove": { params: SdkType2316; result: null };
  "user.changeMobile": { params: SdkType2319; result: SdkType114 };
  "user.changeRole": { params: SdkType2320; result: SdkType114 };
  "user.changeStatus": { params: SdkType2321; result: SdkType114 };
  "user.detail": { params: SdkType2322; result: SdkType2323 };
  "user.list": { params: SdkType2325; result: SdkType2326 };
  "user.self": { params: SdkType2327; result: SdkType2328 };
  "user.setLang": { params: SdkType2329; result: SdkType114 };
  "user.unlinkWechat": { params: SdkType2330; result: SdkType2331 };
  "wechat.callback": { params: SdkType2332; result: string };
  "wechat.cancelLogin": { params: SdkType2333; result: SdkType2336 };
  "wechat.jsapiSignature": { params: SdkType2337; result: SdkType2338 };
  "wechat.loginOptions": { params: SdkType2339; result: SdkType2340 };
  "wechat.sceneQrcode": { params: SdkType2341; result: SdkType2344 };
  "wechat.websiteLogin": { params: SdkType2345; result: SdkType2348 };
  "wechat.websiteSession": { params: SdkType2349; result: SdkType2352 };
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
