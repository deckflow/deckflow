// Generated from the implemented Params/Result contract. Do not edit.
type SdkType3 = "file" | "folder" | "space";

type SdkType4 = "manager" | "reader" | "editor";

type SdkType2 = {
  spaceId: string;
  resourceType: SdkType3;
  resourceId: string;
  userId: string;
  role: SdkType4;
};

type SdkType6 = undefined | false | true;

type SdkType7 = undefined | null | string;

type SdkType5 = { appliesToDescendants?: SdkType6; expiredAt?: SdkType7 };

type SdkType1 = SdkType2 & SdkType5;

type SdkType8 = {
  id: string;
  spaceId: string;
  resourceType: SdkType3;
  resourceId: string;
  userId: string;
  role: SdkType4;
  appliesToDescendants: boolean;
  creatorId: string;
  rowVersion: number;
  createdAt: string;
  updatedAt: string;
  expiredAt?: SdkType7;
};

type SdkType10 = {
  spaceId: string;
  resourceType: SdkType3;
  resourceId: string;
};

type SdkType12 = undefined | number;

type SdkType11 = { _startIndex?: SdkType12; _maxResults?: SdkType12 };

type SdkType9 = SdkType10 & SdkType11;

type SdkType15 = {
  id: string;
  spaceId: string;
  resourceType: SdkType3;
  resourceId: string;
  userId: string;
  role: SdkType4;
  appliesToDescendants: boolean;
  creatorId: string;
  rowVersion: number;
  createdAt: string;
  updatedAt: string;
  expiredAt?: SdkType7;
};

type SdkType14 = SdkType15[];

type SdkType13 = { count: number; rows: SdkType14 };

type SdkType17 = {
  spaceId: string;
  id: string;
  role: SdkType4;
  expectedRowVersion: number;
};

type SdkType18 = { appliesToDescendants?: SdkType6; expiredAt?: SdkType7 };

type SdkType16 = SdkType17 & SdkType18;

type SdkType19 = {
  id: string;
  spaceId: string;
  resourceType: SdkType3;
  resourceId: string;
  userId: string;
  role: SdkType4;
  appliesToDescendants: boolean;
  creatorId: string;
  rowVersion: number;
  createdAt: string;
  updatedAt: string;
  expiredAt?: SdkType7;
};

type SdkType21 = { spaceId: string; id: string; expectedRowVersion: number };

type SdkType22 = {};

type SdkType20 = SdkType21 & SdkType22;

type SdkType24 = {};

type SdkType25 = { offset?: SdkType12; limit?: SdkType12 };

type SdkType23 = SdkType24 & SdkType25;

type SdkType29 = "pending" | "recorded" | "restored";

type SdkType30 = null | string;

type SdkType28 = {
  id: string;
  albumId: string;
  title: string;
  cycle: number;
  reason: string;
  createdAt: string;
  status: SdkType29;
  restoredAt: SdkType30;
  restoredBy: SdkType30;
};

type SdkType27 = SdkType28[];

type SdkType26 = { count: number; rows: SdkType27 };

type SdkType31 = { model: string; pk: string };

type SdkType32 = { _startIndex: number; _maxResults: number; _sort: string };

type SdkType36 =
  | "NOT_CREATED"
  | "NOT_PAID"
  | "PAID"
  | "FINISHED"
  | "CLOSED"
  | "REFUNDED";

type SdkType37 = "ALIPAY" | "WECHAT" | "OFFLINE" | "PARTNER" | "STRIPE";

type SdkType38 =
  | "subscription_month_starter_t1"
  | "subscription_month_starter_t2"
  | "subscription_month_pro_t1"
  | "subscription_month_pro_t2"
  | "subscription_month_pro_t3"
  | "subscription_year_starter_t1"
  | "subscription_year_starter_t2"
  | "subscription_year_pro_t1"
  | "subscription_year_pro_t2"
  | "subscription_year_pro_t3"
  | "credit_charge_10"
  | "credit_charge_30"
  | "credit_charge_100"
  | "credit_charge_300"
  | "credit_charge_1000"
  | "freeNewbie"
  | "weekly"
  | "caseApprovePass"
  | "invite"
  | "beInvite"
  | "normal";

type SdkType39 = "cny" | "usd";

type SdkType42 = "admin" | "member";

type SdkType41 = {
  id: string;
  role: SdkType42;
  name: string;
  avatar: string;
  isGuest: boolean;
  clerkUserId?: SdkType7;
};

type SdkType40 = undefined | SdkType41;

type SdkType45 = "Free" | "Team" | "Paid";

type SdkType44 = {
  id: string;
  type: SdkType45;
  name: string;
  avatar?: SdkType7;
  isGuest: boolean;
};

type SdkType43 = undefined | SdkType44;

type SdkType35 = {
  id: string;
  amount: number;
  status: SdkType36;
  createdAt: string;
  updatedAt: string;
  spaceId: string;
  creatorId: string;
  customerId?: SdkType7;
  days: number;
  finishedAt?: SdkType7;
  subscriptionId?: SdkType7;
  platform: SdkType37;
  goodsId: SdkType38;
  outTradeNo?: SdkType7;
  currency: SdkType39;
  credits: number;
  sparks: number;
  generationId?: SdkType7;
  closedAt?: SdkType7;
  refundedAt?: SdkType7;
  invoiceSubject?: SdkType7;
  invoiced?: SdkType6;
  creator?: SdkType40;
  space?: SdkType43;
};

type SdkType34 = SdkType35[];

type SdkType33 = { rows: SdkType34; count: number };

type SdkType47 = { albumId: string; cycle: number };

type SdkType48 = {};

type SdkType46 = SdkType47 & SdkType48;

type SdkType49 = { restored: boolean };

type SdkType50 = { id: string };

type SdkType52 = undefined | null | "translation" | "generation" | "ttask";

type SdkType53 = "enabled" | "disabled";

type SdkType55 = { code: string; expiredAt: string };

type SdkType54 = undefined | null | SdkType55;

type SdkType57 = { [key: string]: unknown };

type SdkType56 = undefined | null | SdkType57;

type SdkType51 = {
  eventSequence: number;
  id: string;
  name: string;
  isGuest: boolean;
  type: SdkType45;
  cohort?: SdkType52;
  avatar?: SdkType7;
  ownerId: string;
  customerId?: SdkType7;
  status: SdkType53;
  userNum: number;
  boughtAt?: SdkType7;
  maxUsersNum: number;
  switchs: number;
  weeklyPackageReceivedAt?: SdkType7;
  freePackageReceivedAt?: SdkType7;
  inviteCode?: SdkType54;
  normalStorageMB: number;
  archiveStorageMB: number;
  regionId: string;
  storageProfile?: SdkType7;
  extra?: SdkType56;
  rowVersion: number;
  deletedAt?: SdkType7;
  readonly createdAt: string;
  readonly updatedAt: string;
  owner?: SdkType40;
  orderNum: number;
  orderAmount: string;
};

type SdkType58 = { _startIndex: number; _maxResults: number; _sort: string };

type SdkType61 = {
  eventSequence: number;
  id: string;
  name: string;
  isGuest: boolean;
  type: SdkType45;
  cohort?: SdkType52;
  avatar?: SdkType7;
  ownerId: string;
  customerId?: SdkType7;
  status: SdkType53;
  userNum: number;
  boughtAt?: SdkType7;
  maxUsersNum: number;
  switchs: number;
  weeklyPackageReceivedAt?: SdkType7;
  freePackageReceivedAt?: SdkType7;
  inviteCode?: SdkType54;
  normalStorageMB: number;
  archiveStorageMB: number;
  regionId: string;
  storageProfile?: SdkType7;
  extra?: SdkType56;
  rowVersion: number;
  deletedAt?: SdkType7;
  readonly createdAt: string;
  readonly updatedAt: string;
  owner?: SdkType40;
};

type SdkType60 = SdkType61[];

type SdkType59 = { rows: SdkType60; count: number };

type SdkType62 = { _startIndex: number; _maxResults: number; _sort: string };

type SdkType66 = string[];

type SdkType67 = undefined | string;

type SdkType68 =
  | "en"
  | "zh"
  | "zh-TW"
  | "de"
  | "ja"
  | "ko"
  | "es"
  | "fr"
  | "it"
  | "nl"
  | "pt";

type SdkType71 = 0 | 1;

type SdkType72 =
  | "ADD_SCENE_SEARCH"
  | "，ADD_SCENE_ACCOUNT_MIGRATION"
  | "ADD_SCENE_PROFILE_CARD"
  | "ADD_SCENE_QR_CODE"
  | "ADD_SCENE_PROFILE_LINK"
  | "ADD_SCENE_PROFILE_ITEM"
  | "ADD_SCENE_PAID"
  | "ADD_SCENE_WECHAT_ADVERTISEMENT"
  | "ADD_SCENE_REPRINT"
  | "ADD_SCENE_LIVESTREAM"
  | "ADD_SCENE_CHANNELS"
  | "ADD_SCENE_OTHERS";

type SdkType73 = 0 | 2 | 1;

type SdkType70 = {
  appid?: SdkType67;
  openid: string;
  nickname: string;
  country: string;
  province: string;
  subscribe: SdkType71;
  subscribe_scene: SdkType72;
  city: string;
  sex: SdkType73;
  headimgurl?: SdkType67;
  unionid?: SdkType67;
  errcode?: SdkType12;
  errmsg?: SdkType67;
};

type SdkType69 = undefined | null | SdkType70;

type SdkType65 = {
  id: string;
  clerkUserId?: SdkType7;
  isGuest: boolean;
  spaceIds: SdkType66;
  lastBoughtAt?: SdkType7;
  expiredAt?: SdkType7;
  name: string;
  avatar: string;
  avatarURL?: SdkType7;
  renamedAt?: SdkType7;
  avatarModifiedAt?: SdkType7;
  wechatUnionId?: SdkType7;
  mobileCountryCode?: SdkType7;
  mobile?: SdkType7;
  email?: SdkType7;
  status: SdkType53;
  role: SdkType42;
  loginTimes: number;
  referrerUserId?: SdkType7;
  referrerDeviceType?: SdkType7;
  lastSignedAt?: SdkType67;
  clientIp?: SdkType7;
  country?: SdkType7;
  province?: SdkType7;
  city?: SdkType7;
  distributorId?: SdkType7;
  activeAt?: SdkType7;
  deletedAt?: SdkType7;
  deletorId?: SdkType7;
  lang: SdkType68;
  wechatAccount?: SdkType69;
  readonly createdAt: string;
  readonly updatedAt: string;
};

type SdkType64 = SdkType65[];

type SdkType63 = { rows: SdkType64; count: number };

type SdkType78 = "disabled" | "pages" | "percent";

type SdkType79 = null | number;

type SdkType80 = "disabled" | "full" | "limited";

type SdkType81 = "disabled" | "static" | "dynamic";

type SdkType82 = string[];

type SdkType86 = "CNY" | "USD";

type SdkType85 = {
  durationDays: SdkType79;
  amountMinor: number;
  currency: SdkType86;
  enabled: boolean;
};

type SdkType87 = {};

type SdkType84 = SdkType85 & SdkType87;

type SdkType83 = SdkType84[];

type SdkType77 = {
  folderId: string;
  title: string;
  description: string;
  previewMode: SdkType78;
  previewValue: SdkType79;
  downloadPolicy: SdkType80;
  watermarkMode: SdkType81;
  watermarkText: SdkType30;
  paymentEnabled: boolean;
  voucherEnabled: boolean;
  customerEnabled: boolean;
  allowedCustomerLevelIds: SdkType82;
  freeFileIds: SdkType82;
  plans: SdkType83;
};

type SdkType89 = undefined | "public" | "registered" | "subscribed";

type SdkType92 = { [key: string]: unknown };

type SdkType91 = { [key: string]: SdkType92 };

type SdkType90 = undefined | SdkType91;

type SdkType95 = { uploadId: string };

type SdkType96 = {};

type SdkType94 = SdkType95 & SdkType96;

type SdkType93 = undefined | null | string | SdkType94;

type SdkType88 = {
  directoryVisibility?: SdkType89;
  documentPolicies?: SdkType90;
  avatarFileId?: SdkType93;
  coverAssetId?: SdkType7;
  theme?: SdkType67;
  freeSubscriptionEnabled?: SdkType6;
  publicEnabled?: SdkType6;
  publicExpiresAt?: SdkType7;
  paymentAfterPublic?: SdkType6;
};

type SdkType76 = SdkType77 & SdkType88;

type SdkType75 = { config: SdkType76; spaceId: string };

type SdkType97 = {
  idempotencyKey?: SdkType67;
  offset?: SdkType12;
  limit?: SdkType12;
};

type SdkType74 = SdkType75 & SdkType97;

type SdkType99 = {
  rowVersion: number;
  reason: string;
  expiresAt: string;
  spaceId: string;
  albumId: string;
  subscriptionId: string;
};

type SdkType100 = { offset?: SdkType12; limit?: SdkType12 };

type SdkType98 = SdkType99 & SdkType100;

type SdkType102 = {
  durationDays: number;
  quantity: number;
  spaceId: string;
  albumId: string;
};

type SdkType103 = { offset?: SdkType12; limit?: SdkType12 };

type SdkType101 = SdkType102 & SdkType103;

type SdkType105 = { spaceId: string };

type SdkType106 = { offset?: SdkType12; limit?: SdkType12 };

type SdkType104 = SdkType105 & SdkType106;

type SdkType108 = { spaceId: string; albumId: string };

type SdkType109 = { offset?: SdkType12; limit?: SdkType12 };

type SdkType107 = SdkType108 & SdkType109;

type SdkType111 = { spaceId: string; albumId: string };

type SdkType112 = { offset?: SdkType12; limit?: SdkType12 };

type SdkType110 = SdkType111 & SdkType112;

type SdkType114 = { spaceId: string; query: string };

type SdkType115 = {};

type SdkType113 = SdkType114 & SdkType115;

type SdkType117 = { spaceId: string; albumId: string; subscriptionId: string };

type SdkType118 = { offset?: SdkType12; limit?: SdkType12 };

type SdkType116 = SdkType117 & SdkType118;

type SdkType120 = { spaceId: string; folderId: string };

type SdkType121 = { offset?: SdkType12; limit?: SdkType12 };

type SdkType119 = SdkType120 & SdkType121;

type SdkType123 = { spaceId: string };

type SdkType124 = { offset?: SdkType12; limit?: SdkType12 };

type SdkType122 = SdkType123 & SdkType124;

type SdkType126 = { spaceId: string };

type SdkType127 = { offset?: SdkType12; limit?: SdkType12 };

type SdkType125 = SdkType126 & SdkType127;

type SdkType129 = {
  spaceId: string;
  albumId: string;
  start: string;
  end: string;
};

type SdkType130 = { offset?: SdkType12; limit?: SdkType12 };

type SdkType128 = SdkType129 & SdkType130;

type SdkType132 = {
  config: SdkType76;
  rowVersion: number;
  spaceId: string;
  albumId: string;
};

type SdkType133 = { offset?: SdkType12; limit?: SdkType12 };

type SdkType131 = SdkType132 & SdkType133;

type SdkType135 = { spaceId: string; albumId: string };

type SdkType136 = { offset?: SdkType12; limit?: SdkType12 };

type SdkType134 = SdkType135 & SdkType136;

type SdkType138 = { spaceId: string; albumId: string; fileId: string };

type SdkType139 = {};

type SdkType137 = SdkType138 & SdkType139;

type SdkType141 = { spaceId: string; albumId: string };

type SdkType142 = { offset?: SdkType12; limit?: SdkType12 };

type SdkType140 = SdkType141 & SdkType142;

type SdkType144 = { spaceId: string; levelId: string };

type SdkType145 = { offset?: SdkType12; limit?: SdkType12 };

type SdkType143 = SdkType144 & SdkType145;

type SdkType147 = { spaceId: string; albumId: string };

type SdkType148 = { offset?: SdkType12; limit?: SdkType12 };

type SdkType146 = SdkType147 & SdkType148;

type SdkType150 = {
  rowVersion: number;
  reason: string;
  spaceId: string;
  albumId: string;
  subscriptionId: string;
};

type SdkType151 = { offset?: SdkType12; limit?: SdkType12 };

type SdkType149 = SdkType150 & SdkType151;

type SdkType153 = { spaceId: string; albumId: string; voucherId: string };

type SdkType154 = { offset?: SdkType12; limit?: SdkType12 };

type SdkType152 = SdkType153 & SdkType154;

type SdkType157 = "disabled" | "active";

type SdkType156 = {
  userId: string;
  levelId: string;
  status: SdkType157;
  expiresAt: SdkType30;
  spaceId: string;
};

type SdkType158 = {
  rowVersion?: SdkType12;
  offset?: SdkType12;
  limit?: SdkType12;
};

type SdkType155 = SdkType156 & SdkType158;

type SdkType160 = { name: string; spaceId: string };

type SdkType161 = {
  levelId?: SdkType67;
  rowVersion?: SdkType12;
  offset?: SdkType12;
  limit?: SdkType12;
};

type SdkType159 = SdkType160 & SdkType161;

type SdkType163 = { spaceId: string; albumId: string };

type SdkType164 = { offset?: SdkType12; limit?: SdkType12 };

type SdkType162 = SdkType163 & SdkType164;

type SdkType166 = { spaceId: string; albumId: string };

type SdkType167 = { userId?: SdkType67; offset?: SdkType12; limit?: SdkType12 };

type SdkType165 = SdkType166 & SdkType167;

type SdkType169 = { spaceId: string; albumId: string; voucherId: string };

type SdkType170 = {};

type SdkType168 = SdkType169 & SdkType170;

type SdkType172 = { spaceId: string; albumId: string };

type SdkType173 = { offset?: SdkType12; limit?: SdkType12 };

type SdkType171 = SdkType172 & SdkType173;

type SdkType176 = "stripe" | "alipay" | "wechat";

type SdkType175 = {
  planId: string;
  requestId: string;
  provider: SdkType176;
  albumId: string;
};

type SdkType177 = {
  offset?: SdkType12;
  limit?: SdkType12;
  _debugger?: SdkType67;
};

type SdkType174 = SdkType175 & SdkType177;

type SdkType179 = { albumId: string; orderId: string };

type SdkType180 = { offset?: SdkType12; limit?: SdkType12 };

type SdkType178 = SdkType179 & SdkType180;

type SdkType182 = { spaceId: string; albumId: string };

type SdkType183 = { offset?: SdkType12; limit?: SdkType12 };

type SdkType181 = SdkType182 & SdkType183;

type SdkType188 = { action: "none" };

type SdkType189 = {};

type SdkType187 = SdkType188 & SdkType189;

type SdkType191 = { action: "revoke" };

type SdkType192 = {};

type SdkType190 = SdkType191 & SdkType192;

type SdkType194 = { action: "adjust"; expiresAt: string };

type SdkType195 = {};

type SdkType193 = SdkType194 & SdkType195;

type SdkType186 = SdkType187 | SdkType190 | SdkType193;

type SdkType185 = {
  requestId: string;
  rowVersion: number;
  amountMinor: number;
  reason: string;
  effect: SdkType186;
  spaceId: string;
  albumId: string;
  orderId: string;
};

type SdkType196 = { offset?: SdkType12; limit?: SdkType12 };

type SdkType184 = SdkType185 & SdkType196;

type SdkType198 = { spaceId: string; albumId: string };

type SdkType199 = { offset?: SdkType12; limit?: SdkType12 };

type SdkType197 = SdkType198 & SdkType199;

type SdkType201 = { albumId: string };

type SdkType202 = {
  folderId?: SdkType67;
  code?: SdkType67;
  offset?: SdkType12;
  limit?: SdkType12;
};

type SdkType200 = SdkType201 & SdkType202;

type SdkType204 = null | "fixed" | "customer" | "free" | "permanent";

type SdkType205 =
  | "none"
  | "revoked"
  | "expired"
  | "effective"
  | "customer_ineligible";

type SdkType207 = { expiresAt: SdkType30 };

type SdkType206 = null | SdkType207;

type SdkType208 = {
  payment: boolean;
  voucher: boolean;
  customer: boolean;
  free?: SdkType6;
};

type SdkType203 = {
  type: SdkType204;
  effective: boolean;
  state: SdkType205;
  expiresAt: SdkType30;
  rowVersion: number;
  customerEligible: boolean;
  publicAccess: SdkType206;
  allowedMethods: SdkType208;
};

type SdkType210 = { albumId: string };

type SdkType211 = {
  folderId?: SdkType67;
  code?: SdkType67;
  offset?: SdkType12;
  limit?: SdkType12;
};

type SdkType209 = SdkType210 & SdkType211;

type SdkType213 = "active" | "paused" | "stopped";

type SdkType217 = SdkType176[];

type SdkType216 = undefined | SdkType217;

type SdkType215 = {
  id: string;
  durationDays: SdkType79;
  amountMinor: number;
  currency: string;
  providers?: SdkType216;
};

type SdkType214 = SdkType215[];

type SdkType218 = undefined | "disabled" | "pages" | "percent";

type SdkType219 = undefined | null | number;

type SdkType220 = undefined | "disabled" | "full" | "limited";

type SdkType221 = undefined | "disabled" | "static" | "dynamic";

type SdkType224 = { id: string; name: string };

type SdkType223 = SdkType224[];

type SdkType222 = undefined | SdkType223;

type SdkType212 = {
  id: string;
  title: string;
  description: string;
  status: SdkType213;
  entitlement: SdkType203;
  plans: SdkType214;
  avatar?: SdkType7;
  coverAssetId?: SdkType7;
  theme?: SdkType67;
  previewMode?: SdkType218;
  previewValue?: SdkType219;
  downloadPolicy?: SdkType220;
  watermarkMode?: SdkType221;
  freeDocuments?: SdkType222;
};

type SdkType226 = { albumId: string };

type SdkType227 = {
  folderId?: SdkType67;
  code?: SdkType67;
  offset?: SdkType12;
  limit?: SdkType12;
};

type SdkType225 = SdkType226 & SdkType227;

type SdkType231 = "folder" | "document";

type SdkType230 = {
  id: string;
  name: string;
  type: SdkType231;
  avatar?: SdkType7;
};

type SdkType229 = SdkType230[];

type SdkType228 = { rows: SdkType229; hasMore: boolean };

type SdkType233 = { albumId: string; fileId: string };

type SdkType234 = {
  folderId?: SdkType67;
  code?: SdkType67;
  offset?: SdkType12;
  limit?: SdkType12;
};

type SdkType232 = SdkType233 & SdkType234;

type SdkType235 = { url: string; filename: string };

type SdkType237 = { code: string; albumId: string };

type SdkType238 = {
  folderId?: SdkType67;
  offset?: SdkType12;
  limit?: SdkType12;
};

type SdkType236 = SdkType237 & SdkType238;

type SdkType241 = "other" | "copyright" | "harmful" | "spam";

type SdkType240 = { albumId: string; reason: SdkType241 };

type SdkType242 = {};

type SdkType239 = SdkType240 & SdkType242;

type SdkType243 = { duplicate: boolean; suspended: boolean };

type SdkType245 = { albumId: string };

type SdkType246 = {
  folderId?: SdkType67;
  code?: SdkType67;
  offset?: SdkType12;
  limit?: SdkType12;
};

type SdkType244 = SdkType245 & SdkType246;

type SdkType248 = { albumId: string };

type SdkType249 = {
  folderId?: SdkType67;
  code?: SdkType67;
  offset?: SdkType12;
  limit?: SdkType12;
};

type SdkType247 = SdkType248 & SdkType249;

type SdkType251 = { albumId: string; fileId: string };

type SdkType252 = {
  folderId?: SdkType67;
  code?: SdkType67;
  offset?: SdkType12;
  limit?: SdkType12;
};

type SdkType250 = SdkType251 & SdkType252;

type SdkType254 = "locked" | "full" | "partial";

type SdkType256 = { index: number; url: string };

type SdkType255 = SdkType256[];

type SdkType258 = { pages: number; kept: number };

type SdkType257 = undefined | null | SdkType258;

type SdkType253 = {
  level: SdkType254;
  pages: SdkType255;
  totalPages: number;
  canDownload: boolean;
  previewCut?: SdkType257;
  unsupported?: SdkType6;
  preparing?: SdkType6;
  renderFailed?: SdkType6;
  body?: SdkType67;
  bodyUrl?: SdkType67;
  bodyFormat?: SdkType67;
  watermarkText?: SdkType67;
};

type SdkType261 = "read" | "write";

type SdkType260 = { name: string; scope: SdkType261 };

type SdkType262 = { expiredAt?: SdkType7 };

type SdkType259 = SdkType260 & SdkType262;

type SdkType263 = {
  id: string;
  name: string;
  scope: SdkType261;
  prefix: string;
  createdAt: string;
  secret: string;
  expiredAt?: SdkType7;
  revokedAt?: SdkType7;
  lastUsedAt?: SdkType7;
};

type SdkType265 = {};

type SdkType266 = { _startIndex?: SdkType12; _maxResults?: SdkType12 };

type SdkType264 = SdkType265 & SdkType266;

type SdkType269 = {
  id: string;
  name: string;
  scope: SdkType261;
  prefix: string;
  createdAt: string;
  expiredAt?: SdkType7;
  revokedAt?: SdkType7;
  lastUsedAt?: SdkType7;
};

type SdkType268 = SdkType269[];

type SdkType267 = { count: number; rows: SdkType268 };

type SdkType271 = { id: string };

type SdkType272 = {};

type SdkType270 = SdkType271 & SdkType272;

type SdkType274 = {
  spaceId: string;
  fileId: string;
  revisionId: string;
  artifactId: string;
};

type SdkType275 = { itemId?: SdkType67; offset?: SdkType12; limit?: SdkType12 };

type SdkType273 = SdkType274 & SdkType275;

type SdkType276 = {
  url: string;
  bytes: number;
  mediaType: string;
  sha256: string;
};

type SdkType277 = {
  id: string;
  sourceRevisionId: string;
  type: string;
  status: string;
  fileId?: SdkType7;
  operationId?: SdkType67;
  storageKind?: SdkType67;
  format?: SdkType7;
  variantKey?: SdkType7;
  regenerable?: SdkType6;
  generator?: SdkType7;
  generatorVersion?: SdkType7;
};

type SdkType280 = {
  id: string;
  artifactId: string;
  ordinal: number;
  pageIndex?: SdkType219;
  assetIndex?: SdkType219;
  format?: SdkType7;
  mediaType?: SdkType7;
  locator?: SdkType56;
  data?: unknown;
  dataLocator?: SdkType7;
};

type SdkType279 = SdkType280[];

type SdkType278 = { count: number; rows: SdkType279 };

type SdkType282 = { spaceId: string; fileId: string; revisionId: string };

type SdkType283 = {
  artifactId?: SdkType67;
  itemId?: SdkType67;
  offset?: SdkType12;
  limit?: SdkType12;
};

type SdkType281 = SdkType282 & SdkType283;

type SdkType285 = SdkType277[];

type SdkType284 = { count: number; rows: SdkType285 };

type SdkType286 = {
  id: string;
  spaceId: string;
  targetType: string;
  targetId: string;
  status: string;
  phase: string;
  attempts: number;
  createdAt: string;
  updatedAt: string;
  cause?: SdkType67;
  nextRetryAt?: SdkType7;
  completedAt?: SdkType7;
  errorCode?: SdkType7;
};

type SdkType288 = { spaceId: string; fileId: string; childFileId: string };

type SdkType289 = { role?: SdkType67 };

type SdkType287 = SdkType288 & SdkType289;

type SdkType290 = {
  id: string;
  spaceId: string;
  parentFileId: string;
  childFileId: string;
  creatorId: string;
  createdAt: string;
  role?: SdkType7;
};

type SdkType292 = { spaceId: string; fileId: string };

type SdkType293 = { _startIndex?: SdkType12; _maxResults?: SdkType12 };

type SdkType291 = SdkType292 & SdkType293;

type SdkType296 = {
  id: string;
  spaceId: string;
  parentFileId: string;
  childFileId: string;
  creatorId: string;
  createdAt: string;
  role?: SdkType7;
};

type SdkType295 = SdkType296[];

type SdkType294 = { count: number; rows: SdkType295 };

type SdkType298 = { spaceId: string; fileId: string; attachmentId: string };

type SdkType299 = {};

type SdkType297 = SdkType298 & SdkType299;

type SdkType300 = { removed: boolean };

type SdkType302 = { spaceId: string };

type SdkType303 = {
  _startIndex?: SdkType12;
  _maxResults?: SdkType12;
  targetId?: SdkType67;
};

type SdkType301 = SdkType302 & SdkType303;

type SdkType306 = {
  id: string;
  spaceId: string;
  userId: string;
  action: string;
  targetType: string;
  targetId: string;
  requestId: string;
  outcome: string;
  createdAt: string;
  onBehalfOf?: SdkType7;
  operationId?: SdkType7;
  reason?: SdkType7;
  extra?: SdkType56;
};

type SdkType305 = SdkType306[];

type SdkType304 = { count: number; rows: SdkType305 };

type SdkType308 =
  | undefined
  | "Worker"
  | "Browser"
  | "WechatH5"
  | "Partner"
  | "None";

type SdkType307 = {
  deviceId?: SdkType67;
  deviceType?: SdkType308;
  referrerUserId?: SdkType67;
};

type SdkType310 =
  | undefined
  | null
  | "Worker"
  | "Browser"
  | "WechatH5"
  | "Partner"
  | "None";

type SdkType311 = undefined | null | "Generation";

type SdkType309 = {
  token: string;
  deviceId?: SdkType7;
  deviceType?: SdkType310;
  userId: string;
  preferredSpaceId?: SdkType7;
  wechatOpenId?: SdkType7;
  expiredAt: string;
  scope?: SdkType311;
  itemId?: SdkType7;
  onlineIp: string;
  partnerId?: SdkType7;
};

type SdkType312 = {
  name?: SdkType7;
  account?: SdkType7;
  code: string;
  deviceId?: SdkType67;
  deviceType?: SdkType308;
  referrerUserId?: SdkType67;
};

type SdkType313 = {
  user: SdkType65;
  partner: null;
  token: string;
  deviceId?: SdkType7;
  deviceType?: SdkType310;
  userId: string;
  wechatOpenId?: SdkType7;
  expiredAt: string;
  scope?: SdkType311;
  itemId?: SdkType7;
  onlineIp: string;
  partnerId?: SdkType7;
};

type SdkType315 = "OfficialAccount" | "MApp";

type SdkType316 = "auth" | "sub_auth";

type SdkType314 = {
  type: SdkType315;
  code: string;
  code_type: SdkType316;
  deviceId?: SdkType67;
  deviceType?: SdkType308;
  referrerUserId?: SdkType67;
  verifier?: SdkType67;
};

type SdkType318 = { uid: string; verifier: string };

type SdkType319 = { deviceType?: SdkType308 };

type SdkType317 = SdkType318 & SdkType319;

type SdkType321 = "pending" | "success" | "expired";

type SdkType320 = { status: SdkType321; code: string };

type SdkType323 = {
  user: SdkType65;
  partner: null;
  token: string;
  deviceId?: SdkType7;
  deviceType?: SdkType310;
  userId: string;
  preferredSpaceId: SdkType30;
  wechatOpenId?: SdkType7;
  expiredAt: string;
  scope?: SdkType311;
  itemId?: SdkType7;
  onlineIp: string;
  partnerId?: SdkType7;
};

type SdkType324 = {
  expiredAt: string;
  user: SdkType41;
  credentialType: "cli";
  scope: "workspace:write";
  preferredSpaceId: SdkType30;
};

type SdkType322 = SdkType65 | SdkType323 | SdkType324;

type SdkType325 = {
  spaceId: string;
  key: string;
  action: string;
  reason: string;
  units?: SdkType67;
  expiresAt?: SdkType67;
  transactionId?: SdkType67;
  reservationId?: SdkType67;
  bytes?: SdkType67;
  occurredAt?: SdkType67;
};

type SdkType328 = undefined | 2;

type SdkType330 = "Free" | "Basic" | "Pro" | "Max" | "Team" | "Founder";

type SdkType331 = "simple" | "vector";

type SdkType332 = "text" | "ocr" | "asr" | "multimodal";

type SdkType334 = { monthly: number; annual: number };

type SdkType333 = { CNY: SdkType334; USD: SdkType334 };

type SdkType329 = {
  id: SdkType330;
  isPublic: boolean;
  isSelfServe: boolean;
  isAdminAssignable: boolean;
  storageGB: number;
  egressGB: number;
  monthlyUnits: string;
  pages: number;
  uploadMB: number;
  mediaUploadBytes?: SdkType12;
  members: number;
  sharePages: SdkType79;
  albumSubscriptions: SdkType79;
  search: SdkType331;
  indexing: SdkType332;
  prices: SdkType333;
};

type SdkType337 = "prepaid" | "recurring" | "special";

type SdkType341 = undefined | "monthly" | "annual";

type SdkType342 = "CNY" | "USD";

type SdkType340 = {
  interval?: SdkType341;
  start: string;
  end: string;
  valueMinor: string;
  currency: SdkType342;
};

type SdkType339 = SdkType340[];

type SdkType338 = undefined | SdkType339;

type SdkType343 = undefined | SdkType329;

type SdkType344 = "monthly" | "annual";

type SdkType345 =
  | undefined
  | "Free"
  | "Basic"
  | "Pro"
  | "Max"
  | "Team"
  | "Founder";

type SdkType346 = undefined | "monthly" | "annual";

type SdkType336 = {
  billingMode: SdkType337;
  id: string;
  paidPeriods?: SdkType338;
  grantCycle?: SdkType67;
  catalogVersion?: SdkType67;
  planSnapshot?: SdkType343;
  priceMinor?: SdkType67;
  plan: SdkType330;
  interval: SdkType344;
  currency: SdkType86;
  start: string;
  end: string;
  cancel: boolean;
  nextPlan?: SdkType345;
  nextInterval?: SdkType346;
};

type SdkType335 = null | SdkType336;

type SdkType347 = { start: string; end: string };

type SdkType327 = {
  metering_version: SdkType328;
  metering_changed_at: SdkType67;
  egress_pending_bytes: string;
  egress_excess_bytes: string;
  billing_suspended: boolean;
  egress_frozen_units: string;
  storage_excess_bytes: string;
  storage_write_restricted: boolean;
  plan: SdkType329;
  subscription: SdkType335;
  period: SdkType347;
  available_units: string;
  frozen_units: string;
  balance_units: string;
  balance: string;
  storage_bytes: string;
  storage_debt_units: string;
  storage_grace_ends: SdkType30;
  egress_used_bytes: string;
  egress_remainder_bytes: string;
};

type SdkType348 = {
  consistent: boolean;
  wallet_units: string;
  lot_units: string;
};

type SdkType326 = SdkType327 | SdkType348;

type SdkType350 = undefined | "stripe" | "alipay" | "wechat";

type SdkType349 = {
  spaceId: string;
  key: string;
  action: string;
  plan?: SdkType345;
  provider?: SdkType350;
  interval?: SdkType346;
};

type SdkType353 = "monthly" | "annual";

type SdkType354 = "stripe" | "alipay" | "wechat";

type SdkType352 = {
  expires_at: string;
  plan: SdkType330;
  interval: SdkType353;
  provider: SdkType354;
  currency: SdkType342;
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
  fromPlan: SdkType330;
  fromStart: string;
  fromEnd: string;
};

type SdkType351 = SdkType327 | SdkType352;

type SdkType355 = { spaceId: string };

type SdkType357 = undefined | "stripe" | "alipay" | "wechat";

type SdkType358 = undefined | "mobile" | "desktop";

type SdkType356 = {
  spaceId: string;
  key: string;
  kind: string;
  _debugger?: SdkType67;
  provider?: SdkType357;
  plan?: SdkType345;
  interval?: SdkType346;
  client?: SdkType358;
  orderId?: SdkType67;
  quoteId?: SdkType67;
  rechargeCredits?: SdkType12;
};

type SdkType360 = {
  id: string;
  status: "paid";
  amount_minor: string;
  currency: string;
  payment_qr_url?: undefined;
  payment_frame_url?: undefined;
  payment_url?: undefined;
};

type SdkType361 = {
  id: string;
  status: "expired";
  amount_minor: string;
  currency: string;
  payment_qr_url?: undefined;
  payment_frame_url?: undefined;
  payment_url?: undefined;
};

type SdkType362 = {
  id: string;
  payment_qr_url: string;
  amount_minor: string;
  currency: string;
  status?: undefined;
  payment_frame_url?: undefined;
  payment_url?: undefined;
};

type SdkType363 = {
  id: string;
  payment_frame_url: string;
  payment_url: string;
  amount_minor: string;
  currency: string;
  status?: undefined;
  payment_qr_url?: undefined;
};

type SdkType364 = {
  id: string;
  payment_url: SdkType30;
  amount_minor: string;
  currency: string;
  status?: undefined;
  payment_qr_url?: undefined;
  payment_frame_url?: undefined;
};

type SdkType359 =
  | SdkType360
  | SdkType361
  | SdkType362
  | SdkType363
  | SdkType364;

type SdkType365 = { spaceId: string };

type SdkType368 = SdkType176[];

type SdkType367 = {
  currency: SdkType86;
  providers: SdkType368;
  recharge: boolean;
};

type SdkType370 = {
  id: string;
  source: string;
  granted: string;
  remaining: string;
  expires: string;
  starts?: SdkType67;
  created: string;
};

type SdkType369 = SdkType370[];

type SdkType366 = {
  payment: SdkType367;
  lots: SdkType369;
  metering_version: SdkType328;
  metering_changed_at: SdkType67;
  egress_pending_bytes: string;
  egress_excess_bytes: string;
  billing_suspended: boolean;
  egress_frozen_units: string;
  storage_excess_bytes: string;
  storage_write_restricted: boolean;
  plan: SdkType329;
  subscription: SdkType335;
  period: SdkType347;
  available_units: string;
  frozen_units: string;
  balance_units: string;
  balance: string;
  storage_bytes: string;
  storage_debt_units: string;
  storage_grace_ends: SdkType30;
  egress_used_bytes: string;
  egress_remainder_bytes: string;
};

type SdkType371 = {
  spaceId: string;
  orderId?: SdkType67;
  offset?: SdkType12;
  limit?: SdkType12;
};

type SdkType377 = {
  bytes?: SdkType67;
  period?: SdkType67;
  start?: SdkType67;
  end?: SdkType67;
  reason?: SdkType67;
};

type SdkType376 = undefined | SdkType377;

type SdkType375 = {
  units: SdkType67;
  sourceRef: SdkType67;
  status: SdkType67;
  amount_minor: SdkType67;
  currency: SdkType67;
  metadata: SdkType376;
};

type SdkType374 = {
  id: string;
  kind: string;
  createdAt: string;
  payload: SdkType375;
};

type SdkType373 = SdkType374[];

type SdkType372 = { count: number; rows: SdkType373 };

type SdkType378 = { spaceId: string };

type SdkType379 = {
  verified: boolean;
  workspaceId: SdkType30;
  claimed: boolean;
  next_claim_at: string;
  reward_units: "1000";
};

type SdkType381 = { spaceId: string };

type SdkType383 = undefined | "share" | "album" | "workspace";

type SdkType384 = undefined | "read" | "download";

type SdkType382 = {
  fileId?: SdkType67;
  from?: SdkType67;
  to?: SdkType67;
  source?: SdkType383;
  action?: SdkType384;
  added?: SdkType6;
  offset?: SdkType12;
  limit?: SdkType12;
};

type SdkType380 = SdkType381 & SdkType382;

type SdkType387 = {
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

type SdkType386 = SdkType387[];

type SdkType385 = {
  rows: SdkType386;
  hasMore: boolean;
  count: number;
  totalAddedBytes: string;
};

type SdkType388 = { sceneId: string; verifyParam: string };

type SdkType389 = { code: string };

type SdkType391 = { deviceCode: string };

type SdkType392 = {};

type SdkType390 = SdkType391 & SdkType392;

type SdkType394 =
  | "pending"
  | "expired"
  | "cancelled"
  | "approved"
  | "denied"
  | "redeemed";

type SdkType393 = { status: SdkType394 };

type SdkType396 = { clientName: string };

type SdkType398 = undefined | "token" | "apikey";

type SdkType397 = {
  redirectUri?: SdkType67;
  state?: SdkType67;
  mode?: SdkType398;
};

type SdkType395 = SdkType396 & SdkType397;

type SdkType399 = {
  deviceCode: string;
  userCode: string;
  verificationPath: string;
  expiresIn: number;
  interval: number;
};

type SdkType402 = "deny" | "approve";

type SdkType401 = { userCode: string; decision: SdkType402 };

type SdkType404 = undefined | "read" | "write";

type SdkType403 = {
  mode?: SdkType398;
  preferredSpaceId?: SdkType7;
  name?: SdkType67;
  scope?: SdkType404;
  expiredAt?: SdkType7;
};

type SdkType400 = SdkType401 & SdkType403;

type SdkType405 = { status: SdkType394; callbackUrl?: SdkType67 };

type SdkType407 = { userCode: string };

type SdkType408 = {};

type SdkType406 = SdkType407 & SdkType408;

type SdkType409 = {
  userCode: string;
  status: SdkType394;
  mode: SdkType30;
  clientName: string;
  expiredAt: string;
  sessionExpiredAt: string;
};

type SdkType411 = { deviceCode: string };

type SdkType412 = {};

type SdkType410 = SdkType411 & SdkType412;

type SdkType415 = "pending" | "expired" | "cancelled" | "denied";

type SdkType414 = { status: SdkType415 };

type SdkType416 = {
  status: "redeemed";
  mode: "token";
  credential: string;
  expiredAt: string;
  userId: string;
};

type SdkType417 = {
  status: "redeemed";
  mode: "apikey";
  credential: string;
  expiredAt: SdkType30;
  userId: string;
  keyId: string;
  scope: SdkType261;
};

type SdkType413 = SdkType414 | SdkType416 | SdkType417;

type SdkType420 = "pdf" | "htmlPackage" | "screenshots";

type SdkType419 = {
  target: SdkType420;
  spaceId: string;
  fileId: string;
  revisionId: string;
};

type SdkType424 = {};

type SdkType426 = undefined | 1280;

type SdkType425 = { resolution?: SdkType426 };

type SdkType423 = SdkType424 & SdkType425;

type SdkType422 = undefined | SdkType423;

type SdkType421 = { options?: SdkType422 };

type SdkType418 = SdkType419 & SdkType421;

type SdkType429 = undefined | 1280 | 720 | 1920 | 2560;

type SdkType428 = { resolution?: SdkType429 };

type SdkType430 =
  | "failed"
  | "succeeded"
  | "running"
  | "queued"
  | "cancelRequested"
  | "cancelled";

type SdkType431 = "unknown" | "remote" | "completed" | "dispatch" | "import";

type SdkType434 = null | SdkType57;

type SdkType435 = null | "single" | "zipPackage";

type SdkType433 = {
  artifactId: string;
  role: string;
  ordinal: number;
  locator: SdkType434;
  format: SdkType30;
  packaging: SdkType435;
  mediaType: string;
  itemId?: SdkType67;
};

type SdkType432 = SdkType433[];

type SdkType437 = { pages: number; kept: number };

type SdkType436 = undefined | null | SdkType437;

type SdkType427 = {
  operationId: string;
  revisionId: string;
  target: SdkType420;
  options: SdkType428;
  status: SdkType430;
  phase: SdkType431;
  retryCount: number;
  attemptCount: number;
  retryable: boolean;
  errorCode: SdkType30;
  outputs: SdkType432;
  truncated?: SdkType436;
};

type SdkType439 = {
  artifactId: string;
  operationId: string;
  spaceId: string;
  fileId: string;
  revisionId: string;
};

type SdkType440 = { itemId?: SdkType67; deliveryStatus?: SdkType6 };

type SdkType438 = SdkType439 & SdkType440;

type SdkType444 = undefined | "BILLING_SUSPENDED" | "EGRESS_CREDIT_EXHAUSTED";

type SdkType443 = { deliverable: boolean; code?: SdkType444 };

type SdkType442 = undefined | SdkType443;

type SdkType441 = {
  operationId: string;
  revisionId: string;
  artifactId: string;
  url: string;
  bytes: number;
  sha256: string;
  mediaType: string;
  deliveryStatus?: SdkType442;
};

type SdkType446 = {
  operationId: string;
  spaceId: string;
  fileId: string;
  revisionId: string;
};

type SdkType447 = {};

type SdkType445 = SdkType446 & SdkType447;

type SdkType449 = { spaceId: string; fileId: string; revisionId: string };

type SdkType450 = { previewResolution?: SdkType426 };

type SdkType448 = SdkType449 & SdkType450;

type SdkType452 = SdkType427[];

type SdkType456 = {
  artifactId: string;
  ordinal: number;
  url: string;
  bytes: number;
  sha256: string;
  mediaType: string;
  itemId?: SdkType67;
  deliveryStatus?: SdkType442;
};

type SdkType455 = SdkType456[];

type SdkType454 = {
  operationId: string;
  revisionId: string;
  pages: SdkType455;
};

type SdkType453 = undefined | SdkType454;

type SdkType451 = { items: SdkType452; preview?: SdkType453 };

type SdkType458 = {
  operationId: string;
  spaceId: string;
  fileId: string;
  revisionId: string;
};

type SdkType459 = { deliveryStatus?: SdkType6 };

type SdkType457 = SdkType458 & SdkType459;

type SdkType460 = { spaceId: string; operationId: string };

type SdkType461 = {
  errorCode?: SdkType67;
  sourceDeletionStatus?: SdkType67;
  fileId?: SdkType67;
  warning?: SdkType67;
  status: SdkType430;
};

type SdkType463 = { spaceId: string; id: string };

type SdkType464 = {};

type SdkType462 = SdkType463 & SdkType464;

type SdkType465 = { userId: string };

type SdkType467 =
  | "user"
  | "destroy"
  | "newMobile"
  | "oldMobile"
  | "newEmail"
  | "oldEmail"
  | "viewLink"
  | "transferTeam";

type SdkType466 = { type: SdkType467; expiredAt: string };

type SdkType468 = { email: string; userId: string };

type SdkType469 = { type: string };

type SdkType470 = { mobile: string; userId: string };

type SdkType471 = { type: string };

type SdkType472 = { userId: string };

type SdkType473 = { type: string };

type SdkType474 = { userId: string };

type SdkType475 = { type: string };

type SdkType476 = {
  mobile?: SdkType67;
  email?: SdkType67;
  deviceType?: SdkType308;
};

type SdkType477 = { type: string };

type SdkType479 = "oldMobile" | "oldEmail";

type SdkType478 = {
  mobile?: SdkType67;
  email?: SdkType67;
  code: string;
  type: SdkType479;
};

type SdkType480 = { type: string };

type SdkType485 = { type: "upload"; uploadId: string };

type SdkType486 = {};

type SdkType484 = SdkType485 & SdkType486;

type SdkType488 = { type: "revision"; sourceFileId: string };

type SdkType489 = { sourceRevisionId?: SdkType67 };

type SdkType487 = SdkType488 & SdkType489;

type SdkType491 = {
  type: "artifact";
  sourceFileId: string;
  sourceArtifactId: string;
};

type SdkType492 = { sourceRevisionId?: SdkType67; itemId?: SdkType67 };

type SdkType490 = SdkType491 & SdkType492;

type SdkType483 = SdkType484 | SdkType487 | SdkType490;

type SdkType482 = { source: SdkType483; spaceId: string; name: string };

type SdkType497 = { sourceFileId: string };

type SdkType499 =
  | undefined
  | "copy"
  | "import"
  | "extract"
  | "convert"
  | "compose"
  | "other"
  | "edit";

type SdkType498 = {
  sourceRevisionId?: SdkType67;
  sourceArtifactId?: SdkType67;
  itemId?: SdkType67;
  operation?: SdkType499;
};

type SdkType496 = SdkType497 & SdkType498;

type SdkType495 = SdkType496[];

type SdkType494 = undefined | SdkType495;

type SdkType500 = undefined | null | SdkType92;

type SdkType493 = {
  avatarFileId?: SdkType93;
  refs?: SdkType494;
  format?: SdkType67;
  folderId?: SdkType7;
  description?: SdkType7;
  idempotencyKey?: SdkType67;
  extra?: SdkType500;
};

type SdkType481 = SdkType482 & SdkType493;

type SdkType503 =
  | "active"
  | "pending"
  | "deleting"
  | "deleted"
  | "archiving"
  | "archived";

type SdkType504 = undefined | SdkType57;

type SdkType505 = undefined | "auto" | "manual";

type SdkType502 = {
  id: string;
  spaceId: string;
  name: string;
  status: SdkType503;
  creatorId: string;
  rowVersion: number;
  createdAt: string;
  updatedAt: string;
  defaultEntrypoint?: SdkType12;
  folderId?: SdkType7;
  description?: SdkType7;
  format?: SdkType7;
  currentRevisionId?: SdkType7;
  activatedAt?: SdkType7;
  source?: SdkType504;
  extra?: SdkType56;
  avatar?: SdkType7;
  avatarMode?: SdkType505;
};

type SdkType506 = { operationId: string; status: string };

type SdkType501 = SdkType502 | SdkType506;

type SdkType508 = { spaceId: string; fileId: string };

type SdkType509 = {};

type SdkType507 = SdkType508 & SdkType509;

type SdkType510 = {
  fileId: string;
  revisionId: string;
  url: string;
  bytes: number;
  mediaType: string;
  sha256: string;
};

type SdkType512 = { spaceId: string; operationId: string };

type SdkType513 = {};

type SdkType511 = SdkType512 & SdkType513;

type SdkType515 = undefined | SdkType502;

type SdkType514 = {
  operationId: string;
  status: string;
  errorCode: SdkType30;
  file?: SdkType515;
};

type SdkType517 = { spaceId: string; fileId: string };

type SdkType518 = {};

type SdkType516 = SdkType517 & SdkType518;

type SdkType520 = null | "video" | "audio";

type SdkType519 = {
  status: SdkType503;
  mediaKind: SdkType520;
  creatorId: string;
  rowVersion: number;
  createdAt: string;
  updatedAt: string;
  id: string;
  spaceId: string;
  name: string;
  defaultEntrypoint?: SdkType12;
  description?: SdkType7;
  format?: SdkType7;
  currentRevisionId?: SdkType7;
  activatedAt?: SdkType7;
  source?: SdkType504;
  extra?: SdkType56;
  avatar?: SdkType7;
  avatarMode?: SdkType505;
  folderId?: SdkType7;
  bytes?: SdkType219;
  canEnableDeckPreview?: SdkType6;
  canDisableDeckPreview?: SdkType6;
  deckPreviewStatus?: SdkType67;
};

type SdkType522 = { spaceId: string; fileId: string; requestId: string };

type SdkType523 = { revisionId?: SdkType67; artifactId?: SdkType67 };

type SdkType521 = SdkType522 & SdkType523;

type SdkType524 = {
  downloadId: string;
  revisionId: string;
  url: string;
  expiresAt: string;
  filename?: SdkType67;
};

type SdkType526 = { spaceId: string };

type SdkType528 = undefined | "folder" | "space";

type SdkType529 = undefined | "createdAt" | "updatedAt" | "name";

type SdkType530 = undefined | "asc" | "desc";

type SdkType527 = {
  _startIndex?: SdkType12;
  _maxResults?: SdkType12;
  folderId?: SdkType7;
  scope?: SdkType528;
  name?: SdkType67;
  format?: SdkType67;
  sortBy?: SdkType529;
  sortDirection?: SdkType530;
  updatedAfter?: SdkType67;
  updatedBefore?: SdkType67;
  createdAfter?: SdkType67;
  createdBefore?: SdkType67;
};

type SdkType525 = SdkType526 & SdkType527;

type SdkType533 = {
  status: SdkType503;
  mediaKind: SdkType520;
  creatorId: string;
  rowVersion: number;
  createdAt: string;
  updatedAt: string;
  id: string;
  spaceId: string;
  name: string;
  defaultEntrypoint?: SdkType12;
  description?: SdkType7;
  bytes?: SdkType219;
  format?: SdkType7;
  canDisableDeckPreview?: SdkType6;
  canEnableDeckPreview?: SdkType6;
  deckPreviewStatus?: SdkType67;
  currentRevisionId?: SdkType7;
  activatedAt?: SdkType7;
  source?: SdkType504;
  extra?: SdkType56;
  avatar?: SdkType7;
  avatarMode?: SdkType505;
  folderId?: SdkType7;
};

type SdkType532 = SdkType533[];

type SdkType531 = { count: number; rows: SdkType532 };

type SdkType535 = {
  spaceId: string;
  fileId: string;
  expectedRowVersion: number;
};

type SdkType537 = undefined | true;

type SdkType536 = {
  zipPreviewDisabled?: SdkType537;
  avatarFileId?: SdkType93;
  name?: SdkType67;
  defaultEntrypoint?: SdkType12;
  description?: SdkType7;
  extra?: SdkType500;
};

type SdkType534 = SdkType535 & SdkType536;

type SdkType538 = {
  status: SdkType503;
  creatorId: string;
  rowVersion: number;
  createdAt: string;
  updatedAt: string;
  id: string;
  spaceId: string;
  name: string;
  defaultEntrypoint?: SdkType12;
  description?: SdkType7;
  format?: SdkType7;
  currentRevisionId?: SdkType7;
  activatedAt?: SdkType7;
  source?: SdkType504;
  extra?: SdkType56;
  avatar?: SdkType7;
  avatarMode?: SdkType505;
  folderId?: SdkType7;
};

type SdkType540 = {
  spaceId: string;
  fileId: string;
  expectedRowVersion: number;
  folderId: SdkType30;
};

type SdkType541 = {};

type SdkType539 = SdkType540 & SdkType541;

type SdkType542 = {
  id: string;
  spaceId: string;
  name: string;
  status: SdkType503;
  creatorId: string;
  rowVersion: number;
  createdAt: string;
  updatedAt: string;
  defaultEntrypoint?: SdkType12;
  folderId?: SdkType7;
  description?: SdkType7;
  format?: SdkType7;
  currentRevisionId?: SdkType7;
  activatedAt?: SdkType7;
  source?: SdkType504;
  extra?: SdkType56;
  avatar?: SdkType7;
  avatarMode?: SdkType505;
};

type SdkType544 = {
  spaceId: string;
  fileId: string;
  expectedRowVersion: number;
};

type SdkType545 = {};

type SdkType543 = SdkType544 & SdkType545;

type SdkType547 = "file" | "folder";

type SdkType546 = {
  id: string;
  spaceId: string;
  targetType: SdkType547;
  targetId: string;
  name: string;
  originalParentId: SdkType30;
  originalPath: string;
  trashedAt: string;
  rowVersion: number;
};

type SdkType549 = { spaceId: string; fileId: string; sourceFileId: string };

type SdkType550 = {
  sourceRevisionId?: SdkType67;
  targetRevisionId?: SdkType67;
  locator?: SdkType500;
};

type SdkType548 = SdkType549 & SdkType550;

type SdkType552 = "fork" | "quote";

type SdkType551 = {
  id: string;
  spaceId: string;
  type: SdkType552;
  sourceFileId: string;
  sourceStatus: string;
  targetFileId: string;
  creatorId: string;
  createdAt: string;
  sourceRevisionId?: SdkType7;
  targetRevisionId?: SdkType7;
  locator?: SdkType56;
};

type SdkType554 = { spaceId: string; fileId: string };

type SdkType555 = { _startIndex?: SdkType12; _maxResults?: SdkType12 };

type SdkType553 = SdkType554 & SdkType555;

type SdkType558 = {
  id: string;
  spaceId: string;
  type: "quote";
  sourceFileId: string;
  sourceStatus: string;
  targetFileId: string;
  creatorId: string;
  createdAt: string;
  sourceRevisionId?: SdkType7;
  targetRevisionId?: SdkType7;
  locator?: SdkType56;
};

type SdkType557 = SdkType558[];

type SdkType556 = { count: number; rows: SdkType557 };

type SdkType560 = { spaceId: string; fileId: string; linkId: string };

type SdkType561 = {};

type SdkType559 = SdkType560 & SdkType561;

type SdkType563 = { sourceFileId: string; spaceId: string; fileId: string };

type SdkType564 = {
  sourceRevisionId?: SdkType67;
  sourceArtifactId?: SdkType67;
  itemId?: SdkType67;
  operation?: SdkType499;
};

type SdkType562 = SdkType563 & SdkType564;

type SdkType566 = "available" | "unavailable";

type SdkType565 = {
  id: string;
  fileId: string;
  operation: string;
  availability: SdkType566;
  createdAt: string;
  sourceFileId?: SdkType7;
  sourceSpaceId?: SdkType7;
  sourceName?: SdkType7;
  sourceRevisionId?: SdkType7;
  sourceArtifactId?: SdkType7;
  sourceItemId?: SdkType7;
};

type SdkType568 = { spaceId: string; fileId: string };

type SdkType569 = { offset?: SdkType12; limit?: SdkType12 };

type SdkType567 = SdkType568 & SdkType569;

type SdkType571 = SdkType565[];

type SdkType570 = { count: number; rows: SdkType571 };

type SdkType573 = { spaceId: string; fileId: string; refId: string };

type SdkType574 = {};

type SdkType572 = SdkType573 & SdkType574;

type SdkType575 = { removed: boolean };

type SdkType577 = { spaceId: string; name: string };

type SdkType578 = { parentId?: SdkType7; description?: SdkType7 };

type SdkType576 = SdkType577 & SdkType578;

type SdkType579 = {
  id: string;
  spaceId: string;
  name: string;
  status: string;
  creatorId: string;
  rowVersion: number;
  createdAt: string;
  updatedAt: string;
  color?: SdkType7;
  parentId?: SdkType7;
  description?: SdkType7;
};

type SdkType581 = { spaceId: string; folderId: string };

type SdkType582 = {};

type SdkType580 = SdkType581 & SdkType582;

type SdkType583 = {
  id: string;
  spaceId: string;
  name: string;
  status: string;
  creatorId: string;
  rowVersion: number;
  createdAt: string;
  updatedAt: string;
  color?: SdkType7;
  parentId?: SdkType7;
  description?: SdkType7;
};

type SdkType585 = { spaceId: string };

type SdkType586 = {
  _startIndex?: SdkType12;
  _maxResults?: SdkType12;
  name?: SdkType67;
  parentId?: SdkType7;
};

type SdkType584 = SdkType585 & SdkType586;

type SdkType589 = {
  id: string;
  spaceId: string;
  name: string;
  status: string;
  creatorId: string;
  rowVersion: number;
  createdAt: string;
  updatedAt: string;
  color?: SdkType7;
  parentId?: SdkType7;
  description?: SdkType7;
};

type SdkType588 = SdkType589[];

type SdkType587 = { count: number; rows: SdkType588 };

type SdkType591 = {
  spaceId: string;
  folderId: string;
  expectedRowVersion: number;
};

type SdkType592 = {
  name?: SdkType67;
  color?: SdkType7;
  description?: SdkType7;
};

type SdkType590 = SdkType591 & SdkType592;

type SdkType593 = {
  id: string;
  spaceId: string;
  name: string;
  status: string;
  creatorId: string;
  rowVersion: number;
  createdAt: string;
  updatedAt: string;
  color?: SdkType7;
  parentId?: SdkType7;
  description?: SdkType7;
};

type SdkType595 = {
  spaceId: string;
  folderId: string;
  expectedRowVersion: number;
  parentId: SdkType30;
};

type SdkType596 = {};

type SdkType594 = SdkType595 & SdkType596;

type SdkType597 = {
  id: string;
  spaceId: string;
  name: string;
  status: string;
  creatorId: string;
  rowVersion: number;
  createdAt: string;
  updatedAt: string;
  color?: SdkType7;
  parentId?: SdkType7;
  description?: SdkType7;
};

type SdkType598 = {
  spaceId: string;
  folderId: string;
  name: string;
  sourceRevision: string;
  keepSource: boolean;
  idempotencyKey: string;
};

type SdkType599 = { spaceId: string; folderId: string };

type SdkType601 = {
  eligible: boolean;
  entrypoints: SdkType66;
  canDelete: boolean;
  sourceRevision: string;
  fileCount: number;
  totalBytes: number;
  reason?: undefined;
};

type SdkType603 = never[];

type SdkType602 = {
  eligible: boolean;
  entrypoints: SdkType603;
  reason: string;
  canDelete?: undefined;
  sourceRevision?: undefined;
  fileCount?: undefined;
  totalBytes?: undefined;
};

type SdkType600 = SdkType601 | SdkType602;

type SdkType605 = {
  spaceId: string;
  folderId: string;
  expectedRowVersion: number;
};

type SdkType606 = { recursive?: SdkType6 };

type SdkType604 = SdkType605 & SdkType606;

type SdkType609 =
  | "en"
  | "zh"
  | "de"
  | "ja"
  | "ko"
  | "es"
  | "fr"
  | "it"
  | "nl"
  | "cs"
  | "da"
  | "el"
  | "fi"
  | "hu"
  | "pl"
  | "ro"
  | "ru"
  | "sv"
  | "th"
  | "tr"
  | "vi"
  | "zh-hant"
  | "ar"
  | "uk"
  | "pt-br"
  | "he";

type SdkType608 = {
  from: SdkType609;
  to: SdkType609;
  source: string;
  target: string;
  spaceId: string;
};

type SdkType610 = {};

type SdkType607 = SdkType608 & SdkType610;

type SdkType611 = {
  from: string;
  to: string;
  source: string;
  target: string;
  id: string;
};

type SdkType613 = { spaceId: string; id: string };

type SdkType614 = {};

type SdkType612 = SdkType613 & SdkType614;

type SdkType616 = { spaceId: string };

type SdkType617 = {};

type SdkType615 = SdkType616 & SdkType617;

type SdkType619 = SdkType611[];

type SdkType618 = { rows: SdkType619; pairs: number; terms: number };

type SdkType621 = {
  from: SdkType609;
  to: SdkType609;
  source: string;
  target: string;
  spaceId: string;
  id: string;
};

type SdkType622 = {};

type SdkType620 = SdkType621 & SdkType622;

type SdkType624 = { spaceId: string; id: string };

type SdkType625 = {};

type SdkType623 = SdkType624 & SdkType625;

type SdkType626 = { ok: boolean };

type SdkType628 = { spaceId: string; targetLang: SdkType609 };

type SdkType629 = {};

type SdkType627 = SdkType628 & SdkType629;

type SdkType630 = { sleepMS?: SdkType12 };

type SdkType633 = SdkType329[];

type SdkType634 = {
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

type SdkType632 = { version: string; plans: SdkType633; policy: SdkType634 };

type SdkType636 =
  | undefined
  | "en"
  | "zh"
  | "zh-TW"
  | "de"
  | "ja"
  | "ko"
  | "es"
  | "fr"
  | "it"
  | "nl"
  | "pt";

type SdkType635 = {
  clientIp: string;
  uuid: SdkType67;
  lang: SdkType636;
  region: string;
};

type SdkType637 = { sleepMS?: SdkType12 };

type SdkType639 = {
  en?: SdkType67;
  zh?: SdkType67;
  "zh-TW"?: SdkType67;
  de?: SdkType67;
  ja?: SdkType67;
  ko?: SdkType67;
  es?: SdkType67;
  fr?: SdkType67;
  it?: SdkType67;
  nl?: SdkType67;
  pt?: SdkType67;
};

type SdkType638 = {
  logo: SdkType67;
  name: SdkType639;
  slogan: SdkType639;
  description: SdkType639;
  gtmId: SdkType67;
};

type SdkType641 = { key: SdkType67; accountURL: SdkType67 };

type SdkType640 = undefined | SdkType641;

type SdkType644 =
  | "subscription_month_starter_t1"
  | "subscription_month_starter_t2"
  | "subscription_month_pro_t1"
  | "subscription_month_pro_t2"
  | "subscription_month_pro_t3"
  | "subscription_year_starter_t1"
  | "subscription_year_starter_t2"
  | "subscription_year_pro_t1"
  | "subscription_year_pro_t2"
  | "subscription_year_pro_t3"
  | "credit_charge_10"
  | "credit_charge_30"
  | "credit_charge_100"
  | "credit_charge_300"
  | "credit_charge_1000";

type SdkType645 = "subscription" | "payment";

type SdkType647 = "day" | "month" | "year" | "week";

type SdkType646 = { type: SdkType647; value: number; inThisCycle?: SdkType6 };

type SdkType643 = {
  id: SdkType644;
  type: SdkType45;
  mode: SdkType645;
  name: string;
  nameEn: string;
  nameZh?: SdkType67;
  forbidBuy?: SdkType6;
  displayAmount: number;
  amount: number;
  firstDiscountAmount?: SdkType12;
  discountRatio?: SdkType12;
  discountAmount?: SdkType12;
  currency: SdkType39;
  credits: number;
  totalCredits: number;
  interval: SdkType646;
  maxUsersNum?: SdkType12;
  maxThemesNum?: SdkType12;
  maxMaterialTokenNum?: SdkType12;
  switchs: number;
};

type SdkType642 = {
  credit_charge_10: SdkType643;
  credit_charge_30: SdkType643;
  credit_charge_100: SdkType643;
  credit_charge_300: SdkType643;
  credit_charge_1000: SdkType643;
};

type SdkType648 =
  | "credit_charge_10"
  | "credit_charge_30"
  | "credit_charge_100"
  | "credit_charge_300"
  | "credit_charge_1000";

type SdkType651 = "team" | "individual";

type SdkType652 = "standard" | "premium" | "dedicated";

type SdkType650 = {
  switchs: number;
  maxMaterialTokenKNum: number;
  maxMaterialFileMB: number;
  maxUsersNum: number;
  spaceMember: SdkType651;
  maxDecksNum: number;
  maxFileMB: number;
  maxPagesPerDoc: number;
  maxGlossaryNum: number;
  maxGlossaryItemsNum: number;
  weeklyBonusCredits: number;
  supportLevel: SdkType652;
};

type SdkType649 = { Free: SdkType650; Team: SdkType650; Paid: SdkType650 };

type SdkType655 = SdkType66[];

type SdkType654 = {
  translation: SdkType655;
  page: SdkType655;
  order: SdkType655;
  generation: SdkType655;
  media: SdkType655;
};

type SdkType656 = {
  translation: SdkType66;
  page: SdkType66;
  order: SdkType66;
  generation: SdkType66;
  media: SdkType66;
};

type SdkType658 = "translation" | "page" | "order" | "generation" | "media";

type SdkType657 = SdkType658[];

type SdkType653 = {
  presetQuestions: SdkType654;
  stages: SdkType656;
  targetTypes: SdkType657;
  actions: SdkType66;
};

type SdkType660 =
  | "freeNewbie"
  | "weekly"
  | "caseApprovePass"
  | "invite"
  | "beInvite"
  | "normal";

type SdkType659 = {
  amount: number;
  interval: SdkType646;
  name: string;
  currency: SdkType39;
  totalCredits: number;
  discountAmount?: SdkType12;
  id: SdkType660;
};

type SdkType631 = {
  billingCatalog: SdkType632;
  name: string;
  startAt: string;
  now: string;
  profile: SdkType635;
  params: SdkType637;
  domain: string;
  joinDomain: string;
  apiRoot: string;
  brand: string;
  switches: number;
  meta: SdkType638;
  defaultLanguage: SdkType68;
  currency: SdkType67;
  clerk: SdkType640;
  paymentGoods: SdkType642;
  recommendGoodsId: SdkType648;
  spaceTypeLimit: SdkType649;
  spaceLimits: SdkType649;
  feedback: SdkType653;
  weeklyGiftPackage: SdkType659;
  freeNewbieGiftPackage: SdkType659;
  freeMonthlyGiftPackage: SdkType659;
};

type SdkType661 = { code: string };

type SdkType662 = { code: string };

type SdkType663 = { name: string; regionId: string };

type SdkType664 = {
  id: string;
  name: string;
  regionId: string;
  ownerId: string;
  type: SdkType45;
  status: SdkType53;
  createdAt: string;
};

type SdkType666 = "accept" | "reject";

type SdkType665 = { id: string; decision: SdkType666 };

type SdkType668 = { status: "rejected"; spaceId: string };

type SdkType669 = { status: "accepted"; spaceId: string };

type SdkType667 = SdkType668 | SdkType669;

type SdkType671 = { preferredSpaceId: SdkType30 };

type SdkType672 = {};

type SdkType670 = SdkType671 & SdkType672;

type SdkType673 = { preferredSpaceId: SdkType30 };

type SdkType674 = { [key: string]: never };

type SdkType677 = {
  id: string;
  spaceId: string;
  spaceName: string;
  creatorName: string;
  role: string;
  createdAt: string;
  expiredAt: string;
};

type SdkType676 = SdkType677[];

type SdkType675 = { rows: SdkType676; count: number };

type SdkType678 = { [key: string]: never };

type SdkType681 = "activated" | "suspended" | "left" | "invited";

type SdkType680 = {
  planId: SdkType330;
  eventSequence: number;
  id: string;
  name: string;
  isGuest: boolean;
  type: SdkType45;
  cohort?: SdkType52;
  avatar?: SdkType7;
  ownerId: string;
  customerId?: SdkType7;
  status: SdkType53;
  userNum: number;
  boughtAt?: SdkType7;
  maxUsersNum: number;
  switchs: number;
  weeklyPackageReceivedAt?: SdkType7;
  freePackageReceivedAt?: SdkType7;
  inviteCode?: SdkType54;
  normalStorageMB: number;
  archiveStorageMB: number;
  regionId: string;
  storageProfile?: SdkType7;
  extra?: SdkType56;
  rowVersion: number;
  deletedAt?: SdkType7;
  createdAt: string;
  updatedAt: string;
  role: string;
  memberStatus: SdkType681;
};

type SdkType679 = SdkType680[];

type SdkType682 = { spaceId: string; goodsId: SdkType644 };

type SdkType683 = {
  id: string;
  amount: number;
  currency: string;
  status: SdkType36;
};

type SdkType685 =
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

type SdkType686 = "PAGE" | "WAP";

type SdkType687 = 0 | 1 | 2 | 3 | 4;

type SdkType684 = {
  _debugger?: SdkType67;
  goodsId: SdkType685;
  spaceId: string;
  tradeType: SdkType686;
  qrPayMode: SdkType687;
  qrcodeWidth?: SdkType12;
  generationId?: SdkType67;
  quitUrl: string;
  appId: string;
};

type SdkType688 = {
  id: string;
  amount: number;
  form?: SdkType67;
  currency: string;
};

type SdkType690 = "JSAPI" | "NATIVE" | "APP" | "MICROPAY" | "MWEB" | "FACEPAY";

type SdkType692 = { [key: string]: any };

type SdkType691 = undefined | SdkType692;

type SdkType689 = {
  _debugger?: SdkType67;
  goodsId: SdkType685;
  spaceId: string;
  tradeType: SdkType690;
  appid: string;
  openid?: SdkType67;
  sceneInfo?: SdkType691;
  generationId?: SdkType67;
};

type SdkType695 = {
  appId: string;
  timeStamp: string;
  nonceStr: string;
  package: string;
  signType: string;
  paySign: string;
};

type SdkType694 = undefined | SdkType695;

type SdkType693 = {
  id: string;
  amount: number;
  currency: string;
  h5Url?: SdkType67;
  jsapiSign?: SdkType694;
  codeUrl?: SdkType67;
};

type SdkType696 = { id: string };

type SdkType697 = { status: boolean };

type SdkType698 = { id: string };

type SdkType699 = {
  goods: any;
  user: SdkType65;
  id: string;
  spaceId: string;
  customerId?: SdkType7;
  subscriptionId?: SdkType7;
  goodsId: SdkType38;
  outTradeNo?: SdkType7;
  status: SdkType36;
  platform: SdkType37;
  platformData: string;
  amount: number;
  currency: SdkType39;
  credits: number;
  sparks: number;
  days: number;
  finishedAt?: SdkType7;
  closedAt?: SdkType7;
  refundedAt?: SdkType7;
  invoiceSubject?: SdkType7;
  generationId?: SdkType7;
  invoiced?: SdkType6;
  creatorId: string;
  createdAt: string;
  updatedAt: string;
};

type SdkType700 = {
  id: string;
  invoiceObject?: SdkType67;
  invoiced?: SdkType6;
};

type SdkType701 = { status: boolean };

type SdkType702 = { id: string; force: boolean };

type SdkType704 = { id: string; status: SdkType36 };

type SdkType703 = null | SdkType704;

type SdkType706 =
  | "WAIT_BUYER_PAY"
  | "TRADE_CLOSED"
  | "TRADE_SUCCESS"
  | "TRADE_FINISHED";

type SdkType705 = {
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
  trade_status: SdkType706;
  trade_no: string;
  auth_app_id: string;
  receipt_amount: string;
  point_amount: string;
  buyer_pay_amount: string;
  app_id: string;
  sign_type: string;
  seller_id: string;
  buyer_logon_id?: SdkType67;
  seller_email?: SdkType67;
  gmt_refund?: SdkType67;
  gmt_close?: SdkType67;
  refund_fee?: SdkType67;
  out_biz_no?: SdkType67;
  passback_params?: SdkType67;
  voucher_detail_list?: SdkType67;
};

type SdkType707 = null | "success";

type SdkType709 = {
  original_type: "transaction";
  algorithm: "AEAD_AES_256_GCM";
  ciphertext: string;
  nonce: string;
  associated_data: string;
};

type SdkType708 = {
  id: string;
  create_time: string;
  event_type: "TRANSACTION.SUCCESS";
  summary: string;
  resource_type: "encrypt-resource";
  resource: SdkType709;
};

type SdkType711 = {
  spaceId: string;
  resourceType: SdkType3;
  resourceId: string;
};

type SdkType712 = {};

type SdkType710 = SdkType711 & SdkType712;

type SdkType714 = {
  read: boolean;
  create: boolean;
  write: boolean;
  manage: boolean;
};

type SdkType713 = {
  resourceType: SdkType3;
  resourceId: string;
  role: SdkType4;
  actions: SdkType714;
};

type SdkType716 = {};

type SdkType717 = { _startIndex?: SdkType12; _maxResults?: SdkType12 };

type SdkType715 = SdkType716 & SdkType717;

type SdkType720 = {
  id: string;
  code: string;
  name: string;
  status: string;
  capabilities: SdkType57;
};

type SdkType719 = SdkType720[];

type SdkType718 = { count: number; rows: SdkType719 };

type SdkType722 = {
  spaceId: string;
  fileId: string;
  uploadId: string;
  expectedCurrentRevisionId: SdkType30;
};

type SdkType723 = { changeSummary?: SdkType67; idempotencyKey?: SdkType67 };

type SdkType721 = SdkType722 & SdkType723;

type SdkType725 = "single" | "zipPackage";

type SdkType724 = {
  id: string;
  spaceId: string;
  fileId: string;
  revisionNumber: number;
  name: string;
  extension: string;
  detectedMediaType: string;
  format: string;
  packaging: SdkType725;
  creatorId: string;
  status: string;
  createdAt: string;
  documentMetadata?: SdkType56;
  declaredMediaType?: SdkType7;
  deckPreviewStatus?: SdkType67;
  changeSummary?: SdkType7;
  restoredFromRevisionId?: SdkType7;
};

type SdkType727 = { spaceId: string; fileId: string; revisionId: string };

type SdkType728 = {};

type SdkType726 = SdkType727 & SdkType728;

type SdkType729 = {
  fileId: string;
  revisionId: string;
  url: string;
  bytes: number;
  mediaType: string;
  sha256: string;
};

type SdkType731 = { spaceId: string; fileId: string; revisionId: string };

type SdkType732 = {};

type SdkType730 = SdkType731 & SdkType732;

type SdkType733 = {
  inheritedEntry?: SdkType67;
  spaceId: string;
  fileId: string;
  revisionId: string;
  idempotencyKey: string;
};

type SdkType735 = { spaceId: string; fileId: string };

type SdkType736 = {
  query?: SdkType67;
  fromDate?: SdkType67;
  toDate?: SdkType67;
  _startIndex?: SdkType12;
  _maxResults?: SdkType12;
};

type SdkType734 = SdkType735 & SdkType736;

type SdkType739 = {
  id: string;
  spaceId: string;
  fileId: string;
  revisionNumber: number;
  name: string;
  extension: string;
  detectedMediaType: string;
  format: string;
  packaging: SdkType725;
  creatorId: string;
  status: string;
  createdAt: string;
  documentMetadata?: SdkType56;
  declaredMediaType?: SdkType7;
  deckPreviewStatus?: SdkType67;
  downloadable?: SdkType6;
  sizeBytes?: SdkType219;
  changeSummary?: SdkType7;
  restoredFromRevisionId?: SdkType7;
};

type SdkType738 = SdkType739[];

type SdkType737 = { count: number; rows: SdkType738 };

type SdkType741 = { spaceId: string; fileId: string; revisionId: string };

type SdkType742 = { artifactId?: SdkType67 };

type SdkType740 = SdkType741 & SdkType742;

type SdkType744 = undefined | "browser" | "markdown";

type SdkType746 = string[];

type SdkType745 = undefined | SdkType746;

type SdkType743 = {
  status: string;
  reason?: SdkType67;
  processor?: SdkType744;
  url?: SdkType67;
  defaultEntrypoint?: SdkType12;
  entrypoints?: SdkType745;
  resourceRoot?: SdkType67;
  archiveBytes?: SdkType12;
  storageBytes?: SdkType12;
};

type SdkType748 = {
  spaceId: string;
  fileId: string;
  revisionId: string;
  expectedCurrentRevisionId: SdkType30;
};

type SdkType749 = {};

type SdkType747 = SdkType748 & SdkType749;

type SdkType750 = {
  id: string;
  spaceId: string;
  targetType: string;
  targetId: string;
  status: string;
  phase: string;
  attempts: number;
  createdAt: string;
  updatedAt: string;
  cause?: SdkType67;
  nextRetryAt?: SdkType7;
  completedAt?: SdkType7;
  errorCode?: SdkType7;
};

type SdkType752 = {
  spaceId: string;
  fileId: string;
  revisionId: string;
  expectedCurrentRevisionId: SdkType30;
};

type SdkType753 = { changeSummary?: SdkType67; idempotencyKey?: SdkType67 };

type SdkType751 = SdkType752 & SdkType753;

type SdkType754 = {
  id: string;
  spaceId: string;
  fileId: string;
  revisionNumber: number;
  name: string;
  extension: string;
  detectedMediaType: string;
  format: string;
  packaging: SdkType725;
  creatorId: string;
  status: string;
  createdAt: string;
  documentMetadata?: SdkType56;
  declaredMediaType?: SdkType7;
  changeSummary?: SdkType7;
  restoredFromRevisionId?: SdkType7;
};

type SdkType756 = { spaceId: string; fileId: string; revisionId: string };

type SdkType757 = {};

type SdkType755 = SdkType756 & SdkType757;

type SdkType760 = {
  id: string;
  nickname: string;
  content: string;
  resolved: boolean;
  createdAt: string;
  anchor?: SdkType56;
};

type SdkType759 = SdkType760[];

type SdkType758 = { rows: SdkType759 };

type SdkType762 = {
  spaceId: string;
  fileId: string;
  revisionId: string;
  id: string;
};

type SdkType763 = {};

type SdkType761 = SdkType762 & SdkType763;

type SdkType765 = {
  spaceId: string;
  fileId: string;
  revisionId: string;
  id: string;
  resolved: boolean;
};

type SdkType766 = {};

type SdkType764 = SdkType765 & SdkType766;

type SdkType768 = { spaceId: string; query: string; idempotencyKey: string };

type SdkType772 = { type: SdkType3 };

type SdkType773 = { folderId?: SdkType67; fileId?: SdkType67 };

type SdkType771 = SdkType772 & SdkType773;

type SdkType770 = undefined | SdkType771;

type SdkType774 = undefined | SdkType92;

type SdkType775 = undefined | "require_ready" | "allow_partial";

type SdkType776 = undefined | false | true | SdkType92;

type SdkType769 = {
  scope?: SdkType770;
  filters?: SdkType774;
  indexPolicy?: SdkType775;
  rewrite?: SdkType776;
  options?: SdkType774;
};

type SdkType767 = SdkType768 & SdkType769;

type SdkType778 = "answered" | "no_answer";

type SdkType780 = { value: string; hitIds: SdkType66 };

type SdkType779 = SdkType780[];

type SdkType781 = null | "medium" | "high" | "low";

type SdkType784 =
  | "text"
  | "video"
  | "audio"
  | "image"
  | "document"
  | "slides"
  | "sheet";

type SdkType787 = { start: number; end: number };

type SdkType786 = null | SdkType787;

type SdkType790 = number[];

type SdkType789 = SdkType790[];

type SdkType788 = null | SdkType789;

type SdkType791 = null | "page" | "image";

type SdkType793 = { kind: "shape"; name: string };

type SdkType794 = { kind: "element"; type: string; ordinal: number };

type SdkType795 = { kind: "cell"; table: number; row: number; col: number };

type SdkType792 = null | SdkType793 | SdkType794 | SdkType795;

type SdkType796 = null | SdkType66;

type SdkType797 = undefined | "doc1" | "doc2" | "character";

type SdkType799 = {
  ordinal: number;
  tStart: number;
  tEnd: number;
  title: SdkType30;
};

type SdkType798 = undefined | SdkType799;

type SdkType785 = {
  page: SdkType79;
  segmentKind: string;
  segmentId: number;
  objectId: SdkType30;
  span: SdkType786;
  tStart: SdkType79;
  tEnd: SdkType79;
  highlightBoxes: SdkType788;
  boxSpace: SdkType791;
  label: SdkType792;
  headingPath: SdkType796;
  textUnit: "unicode_codepoint";
  locatorVersion: string;
  level?: SdkType797;
  imagePage?: SdkType219;
  section?: SdkType798;
};

type SdkType803 =
  | "page_image"
  | "slide_image"
  | "figure"
  | "frame"
  | "prepared_image"
  | "thumbnail";

type SdkType802 = {
  kind: SdkType803;
  url: string;
  width?: SdkType12;
  height?: SdkType12;
};

type SdkType801 = null | SdkType802;

type SdkType805 = { kept: number; pages: number };

type SdkType804 = undefined | null | SdkType805;

type SdkType809 = "literal" | "term" | "semantic";

type SdkType808 = {
  start: number;
  end: number;
  term: string;
  kind: SdkType809;
};

type SdkType807 = SdkType808[];

type SdkType806 = undefined | SdkType807;

type SdkType811 = { sentences: number; spanS: number };

type SdkType810 = undefined | SdkType811;

type SdkType812 = undefined | null | SdkType66;

type SdkType816 = "section" | "frame" | "speech" | "screen";

type SdkType817 = SdkType816[];

type SdkType818 = "both" | "literal" | "semantic";

type SdkType815 = {
  tStart: number;
  tEnd: number;
  source: SdkType816;
  sources: SdkType817;
  match: SdkType818;
  segmentId: number;
  segmentKind: string;
  score: number;
  text: SdkType30;
};

type SdkType814 = SdkType815[];

type SdkType813 = undefined | SdkType814;

type SdkType800 = {
  snippet: SdkType30;
  matchedText: SdkType30;
  preview: SdkType801;
  previewCut?: SdkType804;
  text?: SdkType67;
  marks?: SdkType806;
  allWords?: SdkType810;
  tableHeader?: SdkType812;
  items?: SdkType813;
};

type SdkType822 = "vector" | "literal" | "lexical" | "fulltext" | "regex";

type SdkType821 = SdkType822[];

type SdkType826 = { modality: string; z: number };

type SdkType825 = { code: "semantic"; params: SdkType826 };

type SdkType828 = { modality: string; z: number };

type SdkType827 = { code: "semantic_soft"; params: SdkType828 };

type SdkType830 = { matched: number; total: number };

type SdkType829 = { code: "terms"; params: SdkType830 };

type SdkType832 = { [key: string]: never };

type SdkType831 = { code: "low_confidence"; params: SdkType832 };

type SdkType833 = { code: "page_has_picture"; params: SdkType832 };

type SdkType835 = { modality: string };

type SdkType834 = { code: "calibration_sparse"; params: SdkType835 };

type SdkType837 = { path: SdkType66 };

type SdkType836 = { code: "heading"; params: SdkType837 };

type SdkType839 = { kind: string };

type SdkType838 = { code: "category"; params: SdkType839 };

type SdkType841 = { kind: string; label: SdkType30 };

type SdkType840 = { code: "element_type_hint"; params: SdkType841 };

type SdkType824 =
  | SdkType825
  | SdkType827
  | SdkType829
  | SdkType831
  | SdkType833
  | SdkType834
  | SdkType836
  | SdkType838
  | SdkType840;

type SdkType823 = SdkType824[];

type SdkType820 = {
  rank: number;
  score: number;
  scoreType: string;
  z: SdkType79;
  coverage: SdkType79;
  matchedBy: SdkType821;
  weak: boolean;
  why: SdkType66;
  reasons: SdkType823;
  cosine?: SdkType219;
  hubShift?: SdkType12;
  rareCoverage?: SdkType12;
};

type SdkType819 = null | SdkType820;

type SdkType844 = { fileId: string; revisionId: string; title: string };

type SdkType843 = SdkType844[];

type SdkType842 = undefined | SdkType843;

type SdkType783 = {
  hitId: string;
  fileId: string;
  revisionId: string;
  kind: SdkType784;
  title: string;
  duplicateKey: string;
  location: SdkType785;
  evidence: SdkType800;
  ranking: SdkType819;
  sameContent?: SdkType842;
};

type SdkType782 = SdkType783[];

type SdkType846 = "partial" | "complete";

type SdkType847 = { [key: string]: number };

type SdkType845 = {
  completeness: SdkType846;
  eligibleFiles: number;
  searchedFiles: number;
  unavailable: SdkType847;
  excludedByUser: number;
  profiles: SdkType66;
  excludedBySwitch?: SdkType12;
  excludedByPlan?: SdkType12;
};

type SdkType849 =
  | "QUERY_BUDGET_EXCEEDED"
  | "INDEX_PARTIAL"
  | "PROFILE_DISABLED"
  | "CALIBRATION_SPARSE";

type SdkType848 = SdkType849[];

type SdkType850 = {
  searchMs: number;
  llmMs: SdkType79;
  model: SdkType30;
  llmError?: SdkType67;
};

type SdkType851 =
  | undefined
  | "NO_STRONG_HIT"
  | "EVIDENCE_EMPTY"
  | "INSUFFICIENT_EVIDENCE"
  | "NO_CITATION"
  | "LLM_ERROR";

type SdkType856 = SdkType784[];

type SdkType855 = undefined | SdkType856;

type SdkType857 = undefined | SdkType66;

type SdkType854 = {
  kinds?: SdkType855;
  createdAfter?: SdkType67;
  createdBefore?: SdkType67;
  createdBy?: SdkType857;
  excludeTerms?: SdkType857;
};

type SdkType861 = { createdAfter: string; createdBefore?: SdkType67 };

type SdkType862 = { start: number; end: number };

type SdkType860 = {
  field: "time_range";
  value: SdkType861;
  label: string;
  sourceSpan: SdkType862;
};

type SdkType863 = {
  field: "created_by";
  value: string;
  label: string;
  sourceSpan: SdkType862;
};

type SdkType864 = {
  field: "kinds";
  value: SdkType784;
  label: string;
  sourceSpan: SdkType862;
};

type SdkType865 = {
  field: "negations";
  value: string;
  label: string;
  sourceSpan: SdkType862;
};

type SdkType859 = SdkType860 | SdkType863 | SdkType864 | SdkType865;

type SdkType858 = SdkType859[];

type SdkType853 = {
  rewrittenQuery: string;
  filters: SdkType854;
  negations: SdkType66;
  chips: SdkType858;
  confidence: number;
};

type SdkType852 = undefined | SdkType853;

type SdkType870 = { code: "NO_MATCH_TERM"; terms: SdkType66 };

type SdkType871 = { code: "FILTERS_EXCLUDE_ALL" };

type SdkType872 = { code: "SCOPE_EMPTY" };

type SdkType873 = { code: "INDEX_PARTIAL"; pendingFiles: number };

type SdkType874 = { code: "VECTOR_NOT_USED" };

type SdkType875 = { code: "SEMANTIC_ONLY" };

type SdkType869 =
  | SdkType870
  | SdkType871
  | SdkType872
  | SdkType873
  | SdkType874
  | SdkType875;

type SdkType868 = SdkType869[];

type SdkType878 =
  | "drop_filter"
  | "widen_scope"
  | "switch_mode"
  | "drop_term"
  | "replace_term";

type SdkType879 = { [key: string]: unknown };

type SdkType880 = "search.answer" | "search.find" | "search.query";

type SdkType877 = {
  action: SdkType878;
  label: string;
  requestPatch: SdkType879;
  method: SdkType880;
  estimatedHits?: SdkType12;
};

type SdkType876 = SdkType877[];

type SdkType867 = { reasons: SdkType868; suggestions: SdkType876 };

type SdkType866 = undefined | SdkType867;

type SdkType777 = {
  requestId: string;
  status: SdkType778;
  answer: SdkType30;
  citations: SdkType66;
  conflicts: SdkType779;
  confidence: SdkType781;
  hits: SdkType782;
  coverage: SdkType845;
  warnings: SdkType848;
  diagnostics: SdkType850;
  chargedUnits: string;
  reason?: SdkType851;
  rewrite?: SdkType852;
  remediation?: SdkType866;
};

type SdkType882 = { spaceId: string };

type SdkType883 = {};

type SdkType881 = SdkType882 & SdkType883;

type SdkType885 = { min: 1; max: number };

type SdkType889 =
  | "text"
  | "video"
  | "audio"
  | "image"
  | "document"
  | "slides"
  | "sheet";

type SdkType888 = SdkType889[];

type SdkType887 = { values: SdkType888 };

type SdkType890 = { maxItems: 8; maxLength: 64 };

type SdkType886 = { kinds: SdkType887; excludeTerms: SdkType890 };

type SdkType895 = "literal" | "regex";

type SdkType894 = SdkType895[];

type SdkType893 = { values: SdkType894; default: SdkType895 };

type SdkType896 = { default: boolean };

type SdkType899 = "none" | "nfkc";

type SdkType898 = SdkType899[];

type SdkType897 = { values: SdkType898; default: SdkType899 };

type SdkType902 = "off" | "section";

type SdkType901 = SdkType902[];

type SdkType900 = { values: SdkType901; default: SdkType902 };

type SdkType903 = { min: number; max: number; default: number };

type SdkType904 = { min: number; max: number; default: number };

type SdkType892 = {
  mode: SdkType893;
  caseSensitive: SdkType896;
  normalization: SdkType897;
  allWords: SdkType900;
  allWordsSpanS: SdkType903;
  limit: SdkType904;
  available: false;
  reason: "searchDisabled";
};

type SdkType906 = { values: SdkType894; default: SdkType895 };

type SdkType907 = { default: boolean };

type SdkType908 = { values: SdkType898; default: SdkType899 };

type SdkType909 = { values: SdkType901; default: SdkType902 };

type SdkType910 = { min: number; max: number; default: number };

type SdkType911 = { min: number; max: number; default: number };

type SdkType905 = {
  mode: SdkType906;
  caseSensitive: SdkType907;
  normalization: SdkType908;
  allWords: SdkType909;
  allWordsSpanS: SdkType910;
  limit: SdkType911;
  available: true;
  reason?: undefined;
};

type SdkType891 = SdkType892 | SdkType905;

type SdkType916 = "require_ready" | "allow_partial";

type SdkType915 = SdkType916[];

type SdkType914 = { values: SdkType915; default: SdkType916 };

type SdkType918 = { min: number; max: number; default: number };

type SdkType919 = { default: boolean };

type SdkType920 = { default: boolean };

type SdkType921 = { default: boolean };

type SdkType924 = 2 | 10 | 1 | 100 | 0.5;

type SdkType923 = { min: SdkType71; max: SdkType924; default: number };

type SdkType925 = { min: SdkType71; max: SdkType924; default: number };

type SdkType926 = { min: SdkType71; max: SdkType924; default: number };

type SdkType927 = { min: SdkType71; max: SdkType924; default: number };

type SdkType928 = { min: SdkType71; max: SdkType924; default: number };

type SdkType929 = { min: SdkType71; max: SdkType924; default: number };

type SdkType930 = { min: SdkType71; max: SdkType924; default: number };

type SdkType931 = { min: SdkType71; max: SdkType924; default: number };

type SdkType922 = {
  meaning: SdkType923;
  words: SdkType925;
  lookupMeaning: SdkType926;
  lookupWords: SdkType927;
  coverageExponent: SdkType928;
  coverageGate: SdkType929;
  softGate: SdkType930;
  groupTie: SdkType931;
};

type SdkType933 = { default: boolean };

type SdkType934 = { min: number; max: number; default: number };

type SdkType935 = { min: number; max: number; default: number };

type SdkType932 = {
  enabled: SdkType933;
  pages: SdkType934;
  margin: SdkType935;
  timeoutMs: number;
  maxNewSentences: number;
};

type SdkType938 = "on" | "off" | "only";

type SdkType937 = SdkType938[];

type SdkType936 = { values: SdkType937; default: SdkType938 };

type SdkType939 = { min: number; max: number; default: number };

type SdkType942 = "single" | "byClass";

type SdkType941 = SdkType942[];

type SdkType940 = { values: SdkType941; default: SdkType942 };

type SdkType945 =
  | "ready"
  | "unknown"
  | "incomplete"
  | "no_references"
  | "fingerprint_mismatch"
  | "no_profile";

type SdkType944 = { version: string; state: SdkType945 };

type SdkType947 = "off" | "nearest";

type SdkType946 = SdkType947[];

type SdkType943 = {
  references: SdkType944;
  values: SdkType946;
  default: SdkType947;
};

type SdkType950 = "off" | "profile";

type SdkType949 = SdkType950[];

type SdkType948 = {
  profileValue: number;
  values: SdkType949;
  default: SdkType950;
};

type SdkType951 = { default: boolean };

type SdkType952 = { min: number; max: number; default: number };

type SdkType917 = {
  perFile: SdkType918;
  prefixLast: SdkType919;
  lexicalRescore: SdkType920;
  elementTypeHint: SdkType921;
  rescore: SdkType922;
  sentenceOrder: SdkType932;
  sectionVectors: SdkType936;
  momentWindowS: SdkType939;
  candidatePaths: SdkType940;
  hubCorrection: SdkType943;
  sigmaFloor: SdkType948;
  literalRecall: SdkType951;
  literalStrong: SdkType952;
};

type SdkType953 = { min: number; max: number; default: number };

type SdkType954 = { default: boolean };

type SdkType955 = "searchDisabled" | "noEmbedder";

type SdkType913 = {
  indexPolicy: SdkType914;
  options: SdkType917;
  limit: SdkType953;
  rewrite: SdkType954;
  available: false;
  reason: SdkType955;
};

type SdkType957 = { values: SdkType915; default: SdkType916 };

type SdkType959 = { min: number; max: number; default: number };

type SdkType960 = { default: boolean };

type SdkType961 = { default: boolean };

type SdkType962 = { default: boolean };

type SdkType964 = { min: SdkType71; max: SdkType924; default: number };

type SdkType965 = { min: SdkType71; max: SdkType924; default: number };

type SdkType966 = { min: SdkType71; max: SdkType924; default: number };

type SdkType967 = { min: SdkType71; max: SdkType924; default: number };

type SdkType968 = { min: SdkType71; max: SdkType924; default: number };

type SdkType969 = { min: SdkType71; max: SdkType924; default: number };

type SdkType970 = { min: SdkType71; max: SdkType924; default: number };

type SdkType971 = { min: SdkType71; max: SdkType924; default: number };

type SdkType963 = {
  meaning: SdkType964;
  words: SdkType965;
  lookupMeaning: SdkType966;
  lookupWords: SdkType967;
  coverageExponent: SdkType968;
  coverageGate: SdkType969;
  softGate: SdkType970;
  groupTie: SdkType971;
};

type SdkType973 = { default: boolean };

type SdkType974 = { min: number; max: number; default: number };

type SdkType975 = { min: number; max: number; default: number };

type SdkType972 = {
  enabled: SdkType973;
  pages: SdkType974;
  margin: SdkType975;
  timeoutMs: number;
  maxNewSentences: number;
};

type SdkType976 = { values: SdkType937; default: SdkType938 };

type SdkType977 = { min: number; max: number; default: number };

type SdkType978 = { values: SdkType941; default: SdkType942 };

type SdkType980 = { version: string; state: SdkType945 };

type SdkType979 = {
  references: SdkType980;
  values: SdkType946;
  default: SdkType947;
};

type SdkType981 = {
  profileValue: number;
  values: SdkType949;
  default: SdkType950;
};

type SdkType982 = { default: boolean };

type SdkType983 = { min: number; max: number; default: number };

type SdkType958 = {
  perFile: SdkType959;
  prefixLast: SdkType960;
  lexicalRescore: SdkType961;
  elementTypeHint: SdkType962;
  rescore: SdkType963;
  sentenceOrder: SdkType972;
  sectionVectors: SdkType976;
  momentWindowS: SdkType977;
  candidatePaths: SdkType978;
  hubCorrection: SdkType979;
  sigmaFloor: SdkType981;
  literalRecall: SdkType982;
  literalStrong: SdkType983;
};

type SdkType984 = { min: number; max: number; default: number };

type SdkType985 = { default: boolean };

type SdkType956 = {
  indexPolicy: SdkType957;
  options: SdkType958;
  limit: SdkType984;
  rewrite: SdkType985;
  available: true;
  reason?: undefined;
};

type SdkType912 = SdkType913 | SdkType956;

type SdkType988 = { values: SdkType915; default: SdkType916 };

type SdkType990 = { min: number; max: number; default: number };

type SdkType989 = { maxHits: SdkType990 };

type SdkType991 = { default: boolean };

type SdkType992 = "searchDisabled" | "noEmbedder" | "readOnlyKey" | "noModel";

type SdkType987 = {
  costUnits: "100";
  maxAttempts: number;
  indexPolicy: SdkType988;
  options: SdkType989;
  rewrite: SdkType991;
  available: false;
  reason: SdkType992;
};

type SdkType994 = { values: SdkType915; default: SdkType916 };

type SdkType996 = { min: number; max: number; default: number };

type SdkType995 = { maxHits: SdkType996 };

type SdkType997 = { default: boolean };

type SdkType993 = {
  costUnits: "100";
  maxAttempts: number;
  indexPolicy: SdkType994;
  options: SdkType995;
  rewrite: SdkType997;
  available: true;
  reason?: undefined;
};

type SdkType986 = SdkType987 | SdkType993;

type SdkType1000 = { min: number; max: number; default: number };

type SdkType999 = { hits: SdkType1000; available: false; reason: SdkType955 };

type SdkType1002 = { min: number; max: number; default: number };

type SdkType1001 = { hits: SdkType1002; available: true; reason?: undefined };

type SdkType998 = SdkType999 | SdkType1001;

type SdkType1004 = { min: number; max: number; default: number };

type SdkType1005 = { min: 0 };

type SdkType1003 = { window: SdkType1004; around: SdkType1005 };

type SdkType1009 = "index" | "extract";

type SdkType1008 = { kind: SdkType1009; planAllowed: boolean };

type SdkType1007 = undefined | SdkType1008;

type SdkType1006 = {
  text?: SdkType1007;
  ocr?: SdkType1007;
  asr?: SdkType1007;
  fullText?: SdkType1007;
  semanticText?: SdkType1007;
  semanticImage?: SdkType1007;
  semanticAudio?: SdkType1007;
  semanticVideo?: SdkType1007;
};

type SdkType1010 = { maxDurationS: number };

type SdkType884 = {
  enabled: boolean;
  queryLength: SdkType885;
  filters: SdkType886;
  find: SdkType891;
  query: SdkType912;
  answer: SdkType986;
  evidence: SdkType998;
  segment: SdkType1003;
  switches: SdkType1006;
  media: SdkType1010;
  canManageSettings: boolean;
  canViewLargest: boolean;
  canViewDeployment: boolean;
};

type SdkType1012 = { spaceId: string };

type SdkType1013 = { folderId?: SdkType67; fileId?: SdkType67 };

type SdkType1011 = SdkType1012 & SdkType1013;

type SdkType1015 = {};

type SdkType1016 = {};

type SdkType1014 = SdkType1015 & SdkType1016;

type SdkType1020 = null | string | number;

type SdkType1021 = "default" | "env" | "unset";

type SdkType1019 = {
  name: string;
  value: SdkType1020;
  source: SdkType1021;
  redundant: boolean;
};

type SdkType1018 = SdkType1019[];

type SdkType1017 = { settings: SdkType1018; unknown: SdkType66 };

type SdkType1026 = { segmentId: string; fileId: string };

type SdkType1027 = {};

type SdkType1025 = SdkType1026 & SdkType1027;

type SdkType1024 = SdkType1025[];

type SdkType1023 = { spaceId: string; query: string; hits: SdkType1024 };

type SdkType1028 = { sessionId?: SdkType67 };

type SdkType1022 = SdkType1023 & SdkType1028;

type SdkType1032 = "ready" | "pending" | "none";

type SdkType1034 = { start: number; end: number; score: number };

type SdkType1033 = null | SdkType1034;

type SdkType1036 = {
  from: number;
  to: number;
  text: string;
  marks: SdkType807;
};

type SdkType1035 = null | SdkType1036;

type SdkType1037 = null | SdkType785;

type SdkType1031 = {
  segmentId: number;
  fileId: string;
  status: SdkType1032;
  sentence: SdkType1033;
  window: SdkType1035;
  location: SdkType1037;
};

type SdkType1030 = SdkType1031[];

type SdkType1038 = { sentences: number; pending: number; tookMs: number };

type SdkType1029 = { results: SdkType1030; diagnostics: SdkType1038 };

type SdkType1040 = { spaceId: string; query: string };

type SdkType1042 = undefined | "literal" | "regex";

type SdkType1043 = undefined | "none" | "nfkc";

type SdkType1044 = undefined | "off" | "section";

type SdkType1041 = {
  scope?: SdkType770;
  mode?: SdkType1042;
  caseSensitive?: SdkType6;
  normalization?: SdkType1043;
  allWords?: SdkType1044;
  allWordsSpanS?: SdkType12;
  filters?: SdkType774;
  limit?: SdkType12;
  cursor?: SdkType7;
};

type SdkType1039 = SdkType1040 & SdkType1041;

type SdkType1048 = {
  meaning: number;
  words: number;
  lookupMeaning: number;
  lookupWords: number;
  coverageExponent: number;
  coverageGate: number;
  softGate: number;
  groupTie: number;
};

type SdkType1047 = undefined | SdkType1048;

type SdkType1050 = {
  pages: number;
  margin: number;
  ms: number;
  groups: number;
  scored: number;
  reordered: number;
  sentences: number;
  timedOut: boolean;
};

type SdkType1049 = undefined | SdkType1050;

type SdkType1055 = { rows: number; pooled: boolean };

type SdkType1054 = { [key: string]: SdkType1055 };

type SdkType1053 = undefined | SdkType1054;

type SdkType1056 = undefined | "not_measured";

type SdkType1052 = {
  rows: number;
  sparse: boolean;
  byModality?: SdkType1053;
  sigmaFloor?: SdkType12;
  sigmaFloorReason?: SdkType1056;
};

type SdkType1051 = undefined | SdkType1052;

type SdkType1061 = "file" | "image" | "media";

type SdkType1060 = {
  path: SdkType1061;
  rows: number;
  exact: boolean;
  taken: number;
  short?: SdkType537;
};

type SdkType1059 = SdkType1060[];

type SdkType1058 = { mode: "byClass"; exactRows: number; paths: SdkType1059 };

type SdkType1057 = undefined | SdkType1058;

type SdkType1063 = {
  mode: "nearest";
  version: string;
  base: number;
  computed: number;
  missingVectors?: SdkType12;
};

type SdkType1065 =
  | "incomplete"
  | "no_references"
  | "fingerprint_mismatch"
  | "read_failed"
  | "base_not_measured";

type SdkType1064 = {
  mode: "off";
  requested: "nearest";
  version: string;
  reason: SdkType1065;
};

type SdkType1062 = undefined | SdkType1063 | SdkType1064;

type SdkType1069 = { term: string; df: number };

type SdkType1068 = SdkType1069[];

type SdkType1067 = {
  k: number;
  total: number;
  terms: SdkType1068;
  taken: number;
  added: number;
  noVector: number;
  scanMs: number;
  vectorsMs: number;
};

type SdkType1066 = undefined | SdkType1067;

type SdkType1046 = {
  tookMs: number;
  warnings: SdkType848;
  embedMs?: SdkType12;
  scopeMs?: SdkType12;
  encodeMs?: SdkType12;
  calibMs?: SdkType12;
  pendingMs?: SdkType12;
  lexicalMs?: SdkType12;
  vectorMs?: SdkType12;
  fuseMs?: SdkType12;
  locateMs?: SdkType12;
  prefilterMs?: SdkType12;
  scanMs?: SdkType12;
  scanBytes?: SdkType12;
  candidates?: SdkType12;
  rescore?: SdkType1047;
  sentenceOrder?: SdkType1049;
  calibration?: SdkType1051;
  candidatePaths?: SdkType1057;
  hub?: SdkType1062;
  literal?: SdkType1066;
  remediationMs?: SdkType12;
};

type SdkType1070 = "search" | "find";

type SdkType1071 = {
  spaceId: string;
  fileId?: SdkType67;
  folderId?: SdkType67;
  type: SdkType3;
};

type SdkType1045 = {
  status: SdkType846;
  requestId: string;
  rewrite?: SdkType852;
  coverage: SdkType845;
  hits: SdkType782;
  diagnostics: SdkType1046;
  intent: SdkType1070;
  remediation?: SdkType866;
  requestedMode: string;
  executedModes: SdkType66;
  strongCount: SdkType79;
  nextCursor: SdkType30;
  scope: SdkType1071;
};

type SdkType1073 = { spaceId: string };

type SdkType1075 = undefined | "vector" | "parse" | "figure" | "total";

type SdkType1074 = { order?: SdkType1075; limit?: SdkType12 };

type SdkType1072 = SdkType1073 & SdkType1074;

type SdkType1078 = {
  fileId: string;
  name: SdkType30;
  parseBytes: number;
  vectorBytes: number;
  figureBytes: number;
  frameBytes: number;
  bytes: number;
  sharedWith: number;
};

type SdkType1077 = SdkType1078[];

type SdkType1076 = { rows: SdkType1077 };

type SdkType1080 = { spaceId: string; query: string };

type SdkType1081 = {
  scope?: SdkType770;
  filters?: SdkType774;
  indexPolicy?: SdkType775;
  options?: SdkType774;
  limit?: SdkType12;
  cursor?: SdkType7;
  sessionId?: SdkType67;
  rewrite?: SdkType776;
};

type SdkType1079 = SdkType1080 & SdkType1081;

type SdkType1083 = { spaceId: string; fileId: string };

type SdkType1084 = {};

type SdkType1082 = SdkType1083 & SdkType1084;

type SdkType1088 = "both" | "start" | "text" | "visual" | "fallback";

type SdkType1087 = {
  ordinal: number;
  tStart: number;
  tEnd: number;
  title: SdkType30;
  reason: SdkType1088;
  preview: SdkType801;
};

type SdkType1086 = SdkType1087[];

type SdkType1085 = {
  fileId: string;
  extractionId: number;
  version: SdkType30;
  sections: SdkType1086;
};

type SdkType1090 = { spaceId: string; segmentId: string; fileId: string };

type SdkType1091 = {
  query?: SdkType67;
  window?: SdkType12;
  around?: SdkType12;
  literal?: SdkType6;
  caseSensitive?: SdkType6;
  normalization?: SdkType1043;
  elementTypeHint?: SdkType6;
};

type SdkType1089 = SdkType1090 & SdkType1091;

type SdkType1092 = {
  segmentId: number;
  fileId: string;
  extractionId: number;
  page: SdkType79;
  segmentKind: string;
  from: number;
  to: number;
  totalCp: number;
  text: string;
  marks: SdkType807;
  location: SdkType785;
  preview: SdkType801;
  textStart: SdkType79;
  textEnd: SdkType79;
};

type SdkType1094 = { spaceId: string; fileId: string };

type SdkType1095 = {
  aroundS?: SdkType12;
  beforeS?: SdkType12;
  afterS?: SdkType12;
  cursor?: SdkType67;
};

type SdkType1093 = SdkType1094 & SdkType1095;

type SdkType1098 = {
  segmentId: number;
  text: string;
  tStart: number;
  tEnd: number;
  section: SdkType79;
};

type SdkType1097 = SdkType1098[];

type SdkType1096 = {
  fileId: string;
  extractionId: number;
  sentences: SdkType1097;
  before: SdkType30;
  after: SdkType30;
};

type SdkType1100 = { spaceId: string };

type SdkType1101 = {};

type SdkType1099 = SdkType1100 & SdkType1101;

type SdkType1103 = {
  disabled: number;
  ready: number;
  failed: number;
  pending: number;
  unavailable: number;
  building: number;
  blocked: number;
};

type SdkType1104 = {
  text: number;
  image: number;
  audio: number;
  video: number;
};

type SdkType1102 = {
  files: SdkType1103;
  bytes: number;
  parseBytes: number;
  vectorBytes: SdkType1104;
  figureBytes: number;
  frameBytes: number;
};

type SdkType1106 = { spaceId: string; fileId: string };

type SdkType1107 = {};

type SdkType1105 = SdkType1106 & SdkType1107;

type SdkType1109 =
  | "disabled"
  | "ready"
  | "failed"
  | "pending"
  | "unavailable"
  | "building"
  | "blocked";

type SdkType1110 = { text?: SdkType12; image?: SdkType12 };

type SdkType1113 =
  | "off"
  | "ready"
  | "failed"
  | "pending"
  | "unavailable"
  | "building"
  | "notApplicable";

type SdkType1114 = null | "seconds" | "vectors" | "lines" | "segments";

type SdkType1112 = {
  on: boolean;
  state: SdkType1113;
  count: SdkType79;
  unit: SdkType1114;
};

type SdkType1111 = {
  text: SdkType1112;
  ocr: SdkType1112;
  asr: SdkType1112;
  fullText: SdkType1112;
  semanticText: SdkType1112;
  semanticImage: SdkType1112;
  semanticAudio: SdkType1112;
  semanticVideo: SdkType1112;
};

type SdkType1117 = "ready" | "failed" | "pending" | "running" | "unavailable";

type SdkType1116 = {
  id: string;
  method: string;
  slaveMethods: SdkType66;
  status: SdkType1117;
  reason: SdkType30;
  segments: number;
  figures: number;
  pages: SdkType79;
  textCodePoints: SdkType79;
  producer: SdkType30;
  createdAt: string;
  extractedAt: SdkType30;
};

type SdkType1115 = null | SdkType1116;

type SdkType1119 =
  | null
  | "timeout"
  | "failed"
  | "unsupported"
  | "noNodeServes"
  | "nodeUnreachable"
  | "nodeMisconfigured"
  | "inputError"
  | "fingerprintMismatch"
  | "nodeBusy"
  | "nodeMemory"
  | "storageAway";

type SdkType1118 = {
  pending: number;
  failed: number;
  attempts: number;
  lastError: SdkType1119;
  nextRetryAt: SdkType30;
};

type SdkType1121 = { method: string; reason: "noNodeServes" };

type SdkType1120 = SdkType1121[];

type SdkType1124 = { profile: string; fingerprint: string };

type SdkType1123 = undefined | SdkType1124;

type SdkType1122 = { text?: SdkType1123; image?: SdkType1123 };

type SdkType1128 = { reason: string; segments: number };

type SdkType1127 = SdkType1128[];

type SdkType1126 = undefined | SdkType1127;

type SdkType1125 = { text?: SdkType1126; image?: SdkType1126 };

type SdkType1132 = { engine: string; version: SdkType30; images: number };

type SdkType1131 = SdkType1132[];

type SdkType1134 = { reason: string; images: number };

type SdkType1133 = SdkType1134[];

type SdkType1130 = {
  engines: SdkType1131;
  refused: SdkType1133;
  truncated: number;
};

type SdkType1129 = null | SdkType1130;

type SdkType1139 = "ready" | "failed" | "pending" | "unavailable" | "building";

type SdkType1138 = {
  state: SdkType1139;
  transcribedS: number;
  windows: number;
  reason: SdkType30;
  shrinks: number;
};

type SdkType1137 = null | SdkType1138;

type SdkType1140 = { audioS: number; pictureS: number };

type SdkType1136 = {
  durationS: SdkType79;
  speech: SdkType1137;
  damaged: SdkType1140;
};

type SdkType1135 = null | SdkType1136;

type SdkType1108 = {
  fileId: string;
  name: SdkType30;
  kind: SdkType30;
  currentRevisionId: SdkType30;
  indexedRevisionId: SdkType30;
  behind: boolean;
  state: SdkType1109;
  reason: SdkType30;
  segments: number;
  vectors: SdkType1110;
  bits: SdkType1111;
  extraction: SdkType1115;
  jobs: SdkType1118;
  waiting: SdkType1120;
  fingerprints: SdkType1122;
  vectorsRefused: SdkType1125;
  ocr: SdkType1129;
  media: SdkType1135;
  updatedAt: SdkType30;
};

type SdkType1142 = { spaceId: string };

type SdkType1143 = {
  folderId?: SdkType67;
  state?: SdkType67;
  limit?: SdkType12;
  cursor?: SdkType67;
};

type SdkType1141 = SdkType1142 & SdkType1143;

type SdkType1145 = SdkType1108[];

type SdkType1144 = { rows: SdkType1145; total: number; nextCursor: SdkType30 };

type SdkType1147 = { spaceId: string; fileId: string };

type SdkType1148 = {};

type SdkType1146 = SdkType1147 & SdkType1148;

type SdkType1149 = { fileId: string; queued: boolean };

type SdkType1151 = { spaceId: string };

type SdkType1152 = { fileId?: SdkType67 };

type SdkType1150 = SdkType1151 & SdkType1152;

type SdkType1155 =
  | "text"
  | "ocr"
  | "asr"
  | "fullText"
  | "semanticText"
  | "semanticImage"
  | "semanticAudio"
  | "semanticVideo";

type SdkType1154 = SdkType1155[];

type SdkType1156 = {
  text?: SdkType6;
  ocr?: SdkType6;
  asr?: SdkType6;
  fullText?: SdkType6;
  semanticText?: SdkType6;
  semanticImage?: SdkType6;
  semanticAudio?: SdkType6;
  semanticVideo?: SdkType6;
};

type SdkType1157 = null | SdkType1156;

type SdkType1160 = "file" | "default" | "space";

type SdkType1161 =
  | undefined
  | "off"
  | "unavailable"
  | "planNotAllowed"
  | "needsText";

type SdkType1159 = {
  available: boolean;
  on: boolean;
  source: SdkType1160;
  reason?: SdkType1161;
};

type SdkType1158 = { [key: string]: SdkType1159 };

type SdkType1153 = {
  spaceId: string;
  fileId: SdkType30;
  allowed: SdkType1154;
  space: SdkType1156;
  file: SdkType1157;
  bits: SdkType1158;
  effective: SdkType1156;
};

type SdkType1163 = { spaceId: string; switches: SdkType92 };

type SdkType1164 = { fileId?: SdkType67 };

type SdkType1162 = SdkType1163 & SdkType1164;

type SdkType1165 = {
  affectedFiles: number;
  spaceId: string;
  fileId: SdkType30;
  allowed: SdkType1154;
  space: SdkType1156;
  file: SdkType1157;
  bits: SdkType1158;
  effective: SdkType1156;
};

type SdkType1167 = { spaceId: string; id: string };

type SdkType1169 =
  | undefined
  | "unlock"
  | "download"
  | "page_open"
  | "document_open"
  | "content_access";

type SdkType1168 = {
  viewerId?: SdkType67;
  type?: SdkType1169;
  cursor?: SdkType67;
  limit?: SdkType12;
  from?: SdkType67;
  to?: SdkType67;
};

type SdkType1166 = SdkType1167 & SdkType1168;

type SdkType1172 = {
  id: string;
  viewerId: string;
  sessionId: SdkType30;
  type: string;
  source: string;
  data: SdkType57;
  occurredAt: string;
  ip?: SdkType7;
  ua?: SdkType7;
};

type SdkType1171 = SdkType1172[];

type SdkType1170 = { rows: SdkType1171; nextCursor: SdkType30 };

type SdkType1174 = { spaceId: string; title: string };

type SdkType1178 = {};

type SdkType1180 = undefined | "payment" | "legacy" | "global" | "quick";

type SdkType1181 = undefined | "paused" | "draft" | "live" | "offline";

type SdkType1179 = {
  kind?: SdkType1180;
  lifecycle?: SdkType1181;
  cover?: SdkType67;
  theme?: SdkType67;
  watermark?: SdkType221;
  watermarkText?: SdkType67;
  deliveryLevel?: SdkType12;
  visitorLimit?: SdkType219;
  private?: SdkType6;
};

type SdkType1177 = SdkType1178 & SdkType1179;

type SdkType1176 = undefined | SdkType1177;

type SdkType1184 = { fileId: string; hours: number };

type SdkType1185 = {};

type SdkType1183 = SdkType1184 & SdkType1185;

type SdkType1182 = undefined | SdkType1183;

type SdkType1175 = {
  avatarFileId?: SdkType93;
  presentation?: SdkType1176;
  review?: SdkType1182;
  idempotencyKey?: SdkType67;
  description?: SdkType67;
};

type SdkType1173 = SdkType1174 & SdkType1175;

type SdkType1187 = "itemized" | "collection";

type SdkType1188 = "disabled" | "active" | "deleted";

type SdkType1189 = {
  publicLevel: number;
  previewPercent?: SdkType12;
  previewPages?: SdkType12;
};

type SdkType1191 = {
  kind?: SdkType1180;
  lifecycle?: SdkType1181;
  cover?: SdkType67;
  theme?: SdkType67;
  watermark?: SdkType221;
  watermarkText?: SdkType67;
  deliveryLevel?: SdkType12;
  visitorLimit?: SdkType219;
  private?: SdkType6;
};

type SdkType1190 = undefined | SdkType1191;

type SdkType1186 = {
  id: string;
  spaceId: string;
  slug: string;
  publicUrl: SdkType30;
  title: string;
  description: string;
  mode: SdkType1187;
  epoch: number;
  rowVersion: number;
  status: SdkType1188;
  defaultPolicy: SdkType1189;
  collectionPolicy: SdkType1189;
  createdAt: string;
  updatedAt: string;
  avatar?: SdkType7;
  avatarMode?: SdkType505;
  presentation?: SdkType1190;
  documentCount?: SdkType12;
  expiresAt?: SdkType7;
};

type SdkType1194 = "document" | "section";

type SdkType1193 = {
  spaceId: string;
  id: string;
  rowVersion: number;
  type: SdkType1194;
};

type SdkType1198 = { publicLevel: number };

type SdkType1199 = { previewPercent?: SdkType12; previewPages?: SdkType12 };

type SdkType1197 = SdkType1198 & SdkType1199;

type SdkType1196 = undefined | SdkType1197;

type SdkType1195 = {
  fileId?: SdkType67;
  title?: SdkType67;
  policy?: SdkType1196;
};

type SdkType1192 = SdkType1193 & SdkType1195;

type SdkType1202 = null | SdkType1189;

type SdkType1201 = {
  id: string;
  sharePageId: string;
  type: SdkType1194;
  fileId: SdkType30;
  title: string;
  position: number;
  policy: SdkType1202;
};

type SdkType1200 = { item: SdkType1201; rowVersion: number };

type SdkType1204 = { spaceId: string; id: string };

type SdkType1205 = { offset?: SdkType12; fileIds?: SdkType67 };

type SdkType1203 = SdkType1204 & SdkType1205;

type SdkType1209 = undefined | "unlock" | "download" | "locked" | "unavailable";

type SdkType1208 = {
  id: string;
  title: string;
  fileId?: SdkType67;
  size?: SdkType12;
  state?: SdkType1209;
};

type SdkType1207 = SdkType1208[];

type SdkType1206 = { total: number; attachments: SdkType1207 };

type SdkType1211 = { spaceId: string; id: string };

type SdkType1212 = { offset?: SdkType12; limit?: SdkType12 };

type SdkType1210 = SdkType1211 & SdkType1212;

type SdkType1215 = {
  id: string;
  action: string;
  userId: string;
  outcome: string;
  createdAt: string;
  extra: SdkType434;
};

type SdkType1214 = SdkType1215[];

type SdkType1213 = { count: number; rows: SdkType1214 };

type SdkType1217 = { spaceId: string; orderId: string; requestId: string };

type SdkType1219 = undefined | "CNY" | "USD";

type SdkType1218 = {
  amountMinor?: SdkType12;
  currency?: SdkType1219;
  reverseEntryId?: SdkType67;
};

type SdkType1216 = SdkType1217 & SdkType1218;

type SdkType1220 = {
  id: string;
  kind: string;
  amountMinor: number;
  currency: string;
};

type SdkType1223 = "page" | "item" | "collection" | "default_item";

type SdkType1224 = "payment" | "public" | "password" | "form" | "whitelist";

type SdkType1222 = {
  spaceId: string;
  id: string;
  rowVersion: number;
  scope: SdkType1223;
  enabled: boolean;
  method: SdkType1224;
};

type SdkType1230 = "in" | "eq";

type SdkType1233 = string | number | false | true;

type SdkType1232 = SdkType1233[];

type SdkType1231 = string | number | false | true | SdkType1232;

type SdkType1229 = {
  column: string;
  operator: SdkType1230;
  value: SdkType1231;
};

type SdkType1234 = {};

type SdkType1228 = SdkType1229 & SdkType1234;

type SdkType1227 = SdkType1228[];

type SdkType1226 = undefined | SdkType1227;

type SdkType1235 = undefined | "sms" | "none" | "email";

type SdkType1240 =
  | "number"
  | "text"
  | "email"
  | "select"
  | "phone"
  | "checkbox";

type SdkType1239 = {
  id: string;
  label: string;
  kind: SdkType1240;
  required: boolean;
};

type SdkType1243 = string[];

type SdkType1242 = undefined | SdkType1243;

type SdkType1241 = {
  options?: SdkType1242;
  minLength?: SdkType12;
  min?: SdkType12;
  max?: SdkType12;
  maxLength?: SdkType12;
};

type SdkType1238 = SdkType1239 & SdkType1241;

type SdkType1237 = SdkType1238[];

type SdkType1236 = undefined | SdkType1237;

type SdkType1225 = {
  itemId?: SdkType67;
  amountMinor?: SdkType12;
  currency?: SdkType1219;
  eligibility?: SdkType1226;
  whitelistId?: SdkType67;
  lookupColumn?: SdkType67;
  verification?: SdkType1235;
  consentText?: SdkType67;
  verificationField?: SdkType67;
  password?: SdkType67;
  unlockedLevel?: SdkType12;
  ttlSeconds?: SdkType219;
  fields?: SdkType1236;
};

type SdkType1221 = SdkType1222 & SdkType1225;

type SdkType1244 = { gateId: string; rowVersion: number };

type SdkType1246 = { spaceId: string; id: string };

type SdkType1247 = {};

type SdkType1245 = SdkType1246 & SdkType1247;

type SdkType1254 = string[];

type SdkType1253 = undefined | SdkType1254;

type SdkType1252 = {
  id: string;
  label: string;
  kind: SdkType1240;
  required: boolean;
  options?: SdkType1253;
  minLength?: SdkType12;
  min?: SdkType12;
  max?: SdkType12;
  maxLength?: SdkType12;
};

type SdkType1251 = SdkType1252[];

type SdkType1255 = "sms" | "none" | "email";

type SdkType1259 = SdkType1233[];

type SdkType1258 = string | number | false | true | SdkType1259;

type SdkType1257 = {
  column: string;
  operator: SdkType1230;
  value: SdkType1258;
};

type SdkType1256 = SdkType1257[];

type SdkType1250 = {
  id: string;
  scope: SdkType1223;
  itemId: SdkType30;
  method: SdkType1224;
  enabled: boolean;
  unlockedLevel: SdkType79;
  ttlSeconds: SdkType79;
  passwordConfigured: boolean;
  fields: SdkType1251;
  verification: SdkType1255;
  verificationField: SdkType30;
  consentText: SdkType30;
  whitelistId: SdkType30;
  lookupColumn: SdkType30;
  eligibility: SdkType1256;
  amountMinor: SdkType79;
  currency: SdkType30;
};

type SdkType1249 = SdkType1250[];

type SdkType1260 = SdkType1201[];

type SdkType1248 = {
  hasGates: boolean;
  gates: SdkType1249;
  page: SdkType1186;
  items: SdkType1260;
};

type SdkType1262 = { spaceId: string; currency: SdkType86 };

type SdkType1263 = {};

type SdkType1261 = SdkType1262 & SdkType1263;

type SdkType1266 = {
  id: string;
  orderId: SdkType30;
  kind: string;
  amountMinor: number;
  availableAt: string;
  createdAt: string;
};

type SdkType1265 = SdkType1266[];

type SdkType1268 = {
  id: string;
  status: string;
  amountMinor: number;
  paymentProof: SdkType30;
};

type SdkType1267 = SdkType1268[];

type SdkType1264 = {
  availableMinor: number;
  currency: string;
  ledger: SdkType1265;
  settlements: SdkType1267;
};

type SdkType1271 = "remove" | "up" | "down" | "add";

type SdkType1270 = {
  id: string;
  spaceId: string;
  rowVersion: number;
  action: SdkType1271;
};

type SdkType1274 = string[];

type SdkType1273 = undefined | SdkType1274;

type SdkType1272 = { attachmentId?: SdkType67; fileIds?: SdkType1273 };

type SdkType1269 = SdkType1270 & SdkType1272;

type SdkType1275 = { rowVersion: number };

type SdkType1277 = { spaceId: string; id: string };

type SdkType1278 = { offset?: SdkType12; limit?: SdkType12 };

type SdkType1276 = SdkType1277 & SdkType1278;

type SdkType1281 = {
  id: string;
  viewerId: string;
  scope: string;
  itemId: SdkType30;
  level: SdkType79;
  expiresAt: SdkType30;
  revokedAt: SdkType30;
  sourceOrderId: SdkType30;
};

type SdkType1280 = SdkType1281[];

type SdkType1279 = { count: number; rows: SdkType1280 };

type SdkType1283 = { spaceId: string; id: string; mode: SdkType1187 };

type SdkType1284 = {};

type SdkType1282 = SdkType1283 & SdkType1284;

type SdkType1285 = {
  rowVersion: number;
  epoch: number;
  changesMode: boolean;
  affectedGrants: number;
  affectedPaidOrders: number;
};

type SdkType1287 = { spaceId: string; name: string; csv: string };

type SdkType1288 = {};

type SdkType1286 = SdkType1287 & SdkType1288;

type SdkType1290 = string[];

type SdkType1289 = { id: string; count: number; fields: SdkType1290 };

type SdkType1292 = { spaceId: string };

type SdkType1293 = {
  includeDeleted?: SdkType6;
  offset?: SdkType12;
  limit?: SdkType12;
};

type SdkType1291 = SdkType1292 & SdkType1293;

type SdkType1295 = SdkType1186[];

type SdkType1294 = { count: number; rows: SdkType1295 };

type SdkType1298 = "copy" | "remove" | "create" | "rename";

type SdkType1297 = { spaceId: string; action: SdkType1298 };

type SdkType1301 = string[];

type SdkType1300 = undefined | SdkType1301;

type SdkType1299 = {
  whitelistId?: SdkType67;
  rowVersion?: SdkType12;
  name?: SdkType67;
  contacts?: SdkType1300;
};

type SdkType1296 = SdkType1297 & SdkType1299;

type SdkType1302 = { id: string };

type SdkType1304 = { spaceId: string; id: string; rowVersion: number };

type SdkType1306 = undefined | "itemized" | "collection";

type SdkType1307 = undefined | "disabled" | "active";

type SdkType1305 = {
  avatarFileId?: SdkType93;
  presentation?: SdkType1176;
  title?: SdkType67;
  description?: SdkType67;
  mode?: SdkType1306;
  disableGates?: SdkType6;
  confirmModeChange?: SdkType6;
  status?: SdkType1307;
  defaultPolicy?: SdkType1196;
  collectionPolicy?: SdkType1196;
  expiresAt?: SdkType7;
};

type SdkType1303 = SdkType1304 & SdkType1305;

type SdkType1309 = {
  spaceId: string;
  id: string;
  itemId: string;
  rowVersion: number;
};

type SdkType1311 = undefined | null | SdkType1197;

type SdkType1310 = { title?: SdkType67; policy?: SdkType1311 };

type SdkType1308 = SdkType1309 & SdkType1310;

type SdkType1312 = { item: SdkType1201; rowVersion: number };

type SdkType1315 = "remove" | "update" | "add";

type SdkType1314 = {
  spaceId: string;
  whitelistId: string;
  rowVersion: number;
  action: SdkType1315;
};

type SdkType1318 = { [key: string]: string };

type SdkType1317 = undefined | SdkType1318;

type SdkType1316 = { rowId?: SdkType67; data?: SdkType1317 };

type SdkType1313 = SdkType1314 & SdkType1316;

type SdkType1319 = { rowVersion: number; rowId: string };

type SdkType1321 = { spaceId: string; id: string };

type SdkType1322 = { offset?: SdkType12; limit?: SdkType12 };

type SdkType1320 = SdkType1321 & SdkType1322;

type SdkType1325 = {
  id: string;
  status: string;
  viewerId: string;
  scope: string;
  amountMinor: number;
  refundedMinor: number;
  currency: string;
};

type SdkType1324 = SdkType1325[];

type SdkType1323 = { count: number; rows: SdkType1324 };

type SdkType1327 = { spaceId: string; id: string };

type SdkType1328 = {};

type SdkType1326 = SdkType1327 & SdkType1328;

type SdkType1331 = { itemId: string; status: string; operationId: SdkType30 };

type SdkType1330 = SdkType1331[];

type SdkType1329 = { jobs: SdkType1330 };

type SdkType1334 = "page" | "item" | "collection" | "anonymous";

type SdkType1333 = { spaceId: string; id: string; state: SdkType1334 };

type SdkType1335 = { itemId?: SdkType67 };

type SdkType1332 = SdkType1333 & SdkType1335;

type SdkType1339 = number[];

type SdkType1340 = number[];

type SdkType1338 = {
  id: string;
  title: string;
  effectiveLevel: number;
  availableLevels: SdkType1339;
  deliverableLevels: SdkType1340;
  available: boolean;
};

type SdkType1337 = SdkType1338[];

type SdkType1336 = { pageAdmitted: boolean; items: SdkType1337 };

type SdkType1342 = {
  spaceId: string;
  orderId: string;
  requestId: string;
  amountMinor: number;
};

type SdkType1343 = {};

type SdkType1341 = SdkType1342 & SdkType1343;

type SdkType1344 = { id: string; status: string };

type SdkType1346 = { spaceId: string; id: string; rowVersion: number };

type SdkType1347 = {};

type SdkType1345 = SdkType1346 & SdkType1347;

type SdkType1349 = {
  spaceId: string;
  id: string;
  itemId: string;
  rowVersion: number;
};

type SdkType1350 = {};

type SdkType1348 = SdkType1349 & SdkType1350;

type SdkType1351 = { rowVersion: number };

type SdkType1353 = {
  spaceId: string;
  id: string;
  rowVersion: number;
  itemIds: SdkType1274;
};

type SdkType1354 = {};

type SdkType1352 = SdkType1353 & SdkType1354;

type SdkType1355 = { rowVersion: number };

type SdkType1357 = { spaceId: string; id: string; rowVersion: number };

type SdkType1358 = {};

type SdkType1356 = SdkType1357 & SdkType1358;

type SdkType1360 = { spaceId: string; id: string; grantId: string };

type SdkType1361 = {};

type SdkType1359 = SdkType1360 & SdkType1361;

type SdkType1362 = { revoked: boolean };

type SdkType1365 = "paid" | "reserve" | "cancel";

type SdkType1364 = { spaceId: string; action: SdkType1365; requestId: string };

type SdkType1366 = {
  currency?: SdkType1219;
  settlementId?: SdkType67;
  amountMinor?: SdkType12;
  paymentProof?: SdkType67;
};

type SdkType1363 = SdkType1364 & SdkType1366;

type SdkType1367 = { id: string; status: string; amountMinor: number };

type SdkType1369 = { spaceId: string; id: string };

type SdkType1370 = { offset?: SdkType12; limit?: SdkType12 };

type SdkType1368 = SdkType1369 & SdkType1370;

type SdkType1373 = {
  id: string;
  viewerId: string;
  gateId: string;
  payload: SdkType57;
  verifiedAt: SdkType30;
  createdAt: string;
};

type SdkType1372 = SdkType1373[];

type SdkType1371 = { count: number; rows: SdkType1372 };

type SdkType1375 = { spaceId: string; id: string };

type SdkType1376 = { from?: SdkType67; to?: SdkType67 };

type SdkType1374 = SdkType1375 & SdkType1376;

type SdkType1377 = {
  pageViewCount: number;
  uniqueViewers: number;
  sessionCount: number;
  documentOpenCount: number;
  unlockSuccessCount: number;
  downloadAuthorizedCount: number;
};

type SdkType1379 = { spaceId: string; whitelistId: string };

type SdkType1380 = { offset?: SdkType12; limit?: SdkType12 };

type SdkType1378 = SdkType1379 & SdkType1380;

type SdkType1384 = { [key: string]: string };

type SdkType1383 = { id: string; data: SdkType1384 };

type SdkType1382 = SdkType1383[];

type SdkType1381 = { rowVersion: number; count: number; rows: SdkType1382 };

type SdkType1386 = { spaceId: string };

type SdkType1387 = { includeUsage?: SdkType6 };

type SdkType1385 = SdkType1386 & SdkType1387;

type SdkType1391 = string[];

type SdkType1394 = { id: string; title: string };

type SdkType1393 = SdkType1394[];

type SdkType1392 = undefined | SdkType1393;

type SdkType1390 = {
  id: string;
  name: string;
  fields: SdkType1391;
  rowVersion?: SdkType12;
  count?: SdkType12;
  references?: SdkType1392;
};

type SdkType1389 = SdkType1390[];

type SdkType1388 = { rows: SdkType1389 };

type SdkType1396 = { slug: string };

type SdkType1397 = { offset?: SdkType12 };

type SdkType1395 = SdkType1396 & SdkType1397;

type SdkType1399 = { slug: string; requestId: string; level: number };

type SdkType1401 =
  | undefined
  | "converted_pdf"
  | "document_view"
  | "html_package";

type SdkType1400 = {
  readingId?: SdkType67;
  attachmentId?: SdkType67;
  format?: SdkType1401;
};

type SdkType1398 = SdkType1399 & SdkType1400;

type SdkType1404 = {
  artifactId: SdkType30;
  page: SdkType79;
  url?: SdkType67;
  width?: SdkType12;
  height?: SdkType12;
};

type SdkType1403 = SdkType1404[];

type SdkType1407 = string[];

type SdkType1408 = string[];

type SdkType1410 = { path: string; url: string };

type SdkType1409 = SdkType1410[];

type SdkType1406 = {
  entrypoints: SdkType1407;
  paths: SdkType1408;
  members: SdkType1409;
  defaultEntrypoint?: SdkType12;
};

type SdkType1405 = undefined | SdkType1406;

type SdkType1402 = {
  deliveryId: string;
  level: number;
  expiresAt: string;
  resources: SdkType1403;
  filename?: SdkType67;
  deck?: SdkType1405;
};

type SdkType1412 = { slug: string; itemId: string; requestId: string };

type SdkType1413 = { describe?: SdkType6 };

type SdkType1411 = SdkType1412 & SdkType1413;

type SdkType1415 = number[];

type SdkType1416 = undefined | "text" | "video" | "audio" | "pdf" | "html";

type SdkType1420 = "document_view" | "html_package";

type SdkType1419 = {
  format: SdkType1420;
  kind: string;
  requiredLevel: 3;
  available: boolean;
  authorized: boolean;
};

type SdkType1418 = SdkType1419[];

type SdkType1417 = undefined | SdkType1418;

type SdkType1422 = number[];

type SdkType1421 = undefined | SdkType1422;

type SdkType1414 = {
  readingId: string;
  revisionId: string;
  availableLevels: SdkType1415;
  publicLevel: number;
  title: string;
  private?: SdkType6;
  effectiveLevel?: SdkType12;
  format?: SdkType67;
  filename?: SdkType67;
  watermark?: SdkType67;
  sizeBytes?: SdkType12;
  viewKind?: SdkType1416;
  readingCapabilities?: SdkType1417;
  screenshotLevels?: SdkType1421;
  readingLanguage?: SdkType67;
  readingKind?: SdkType67;
  hasHtmlPackage?: SdkType6;
};

type SdkType1424 = { slug: string };

type SdkType1425 = { itemId?: SdkType67 };

type SdkType1423 = SdkType1424 & SdkType1425;

type SdkType1432 = string[];

type SdkType1431 = undefined | SdkType1432;

type SdkType1430 = {
  id: string;
  label: string;
  kind: string;
  required: boolean;
  options?: SdkType1431;
  minLength?: SdkType12;
  maxLength?: SdkType12;
  min?: SdkType12;
  max?: SdkType12;
};

type SdkType1429 = SdkType1430[];

type SdkType1434 = SdkType176[];

type SdkType1433 = undefined | SdkType1434;

type SdkType1428 = {
  id: string;
  scope: string;
  method: string;
  fields: SdkType1429;
  unlockedLevel?: SdkType219;
  ttlSeconds?: SdkType219;
  consentText?: SdkType7;
  providers?: SdkType1433;
  amountMinor?: SdkType12;
  currency?: SdkType67;
};

type SdkType1427 = SdkType1428[];

type SdkType1426 = { gates: SdkType1427 };

type SdkType1436 = { slug: string };

type SdkType1437 = { itemId?: SdkType67 };

type SdkType1435 = SdkType1436 & SdkType1437;

type SdkType1439 = "open" | "page" | "payment" | "collection" | "independent";

type SdkType1441 = {
  id: string;
  type: SdkType1194;
  title: string;
  available: boolean;
  fileId?: SdkType67;
  format?: SdkType67;
  pages?: SdkType12;
  previewPages?: SdkType12;
  thumbnail?: SdkType67;
};

type SdkType1440 = SdkType1441[];

type SdkType1438 = {
  title: string;
  publicUrl: SdkType30;
  description: string;
  private: boolean;
  documentCount: number;
  access: SdkType1439;
  items: SdkType1440;
  cover?: SdkType67;
  avatar?: SdkType7;
  theme?: SdkType67;
  hasAttachments?: SdkType6;
  thumbnailExpiresAt?: SdkType12;
  expiresAt?: SdkType7;
};

type SdkType1443 = { slug: string; requestId: string };

type SdkType1444 = {};

type SdkType1442 = SdkType1443 & SdkType1444;

type SdkType1447 = {
  id: string;
  type: string;
  title: string;
  available: boolean;
  avatar?: SdkType7;
};

type SdkType1446 = SdkType1447[];

type SdkType1449 = {
  cover?: SdkType67;
  kind?: SdkType1180;
  lifecycle?: SdkType1181;
  theme?: SdkType67;
  watermark?: SdkType221;
  watermarkText?: SdkType67;
  deliveryLevel?: SdkType12;
  visitorLimit?: SdkType219;
  private?: SdkType6;
};

type SdkType1448 = undefined | SdkType1449;

type SdkType1445 = {
  id: string;
  title: string;
  publicUrl: SdkType30;
  description: string;
  mode: string;
  viewerId: string;
  pageLocked: boolean;
  items: SdkType1446;
  presentation?: SdkType1448;
  avatar?: SdkType7;
};

type SdkType1451 = { slug: string; orderId: string };

type SdkType1452 = {};

type SdkType1450 = SdkType1451 & SdkType1452;

type SdkType1453 = {
  id: string;
  status: string;
  amountMinor: number;
  currency: string;
  refundedMinor: number;
  checkoutUrl: SdkType30;
};

type SdkType1456 = "begin" | "verify";

type SdkType1455 = { slug: string; action: SdkType1456 };

type SdkType1457 = {
  orderId?: SdkType67;
  email?: SdkType67;
  challengeId?: SdkType67;
  code?: SdkType67;
};

type SdkType1454 = SdkType1455 & SdkType1457;

type SdkType1459 = "failed" | "pending" | "success";

type SdkType1458 = {
  status: SdkType1459;
  challengeId?: SdkType67;
  grantId?: SdkType67;
};

type SdkType1461 = {};

type SdkType1462 = {};

type SdkType1460 = SdkType1461 & SdkType1462;

type SdkType1463 = { viewerId: string };

type SdkType1465 = { slug: string; gateId: string; requestId: string };

type SdkType1466 = {
  _debugger?: SdkType67;
  itemId?: SdkType67;
  consent?: SdkType6;
  provider?: SdkType357;
  password?: SdkType67;
  fields?: SdkType774;
};

type SdkType1464 = SdkType1465 & SdkType1466;

type SdkType1468 =
  | "failed"
  | "success"
  | "pending_verification"
  | "pending_payment";

type SdkType1467 = {
  status: SdkType1468;
  grantId: SdkType30;
  orderId?: SdkType67;
  checkoutUrl?: SdkType67;
  challengeId?: SdkType67;
};

type SdkType1470 = { slug: string; challengeId: string; code: string };

type SdkType1471 = {};

type SdkType1469 = SdkType1470 & SdkType1471;

type SdkType1473 = "failed" | "success" | "pending_payment";

type SdkType1472 = {
  status: SdkType1473;
  grantId: SdkType30;
  orderId?: SdkType67;
  checkoutUrl?: SdkType67;
};

type SdkType1475 = "local" | "remote";

type SdkType1474 = { root: string; name: string; region: SdkType1475 };

type SdkType1478 =
  | "file.add"
  | "file.remove"
  | "home.index"
  | "deck.prepareZip"
  | "pdf.pick"
  | "pdf.join"
  | "pdf.compress"
  | "pdf.ocr"
  | "image.convert"
  | "audio.convert"
  | "video.convert"
  | "tools.renderDocs"
  | "tools.splitDocs"
  | "tools.mergeDocs"
  | "tools.compressDocs"
  | "tools.extractDocs"
  | "tools.pdfOcr"
  | "tools.pdfOcrAuto"
  | "tools.convertMedia"
  | "tools.compressMedia"
  | "tools.resizeMedia"
  | "tools.officeToHtml"
  | "tools.htmlToOffice"
  | "tools.renderWeb"
  | "tools.clipWeb"
  | "tools.convertDocs"
  | "tools.ocr"
  | "tools.asr"
  | "asr.transcribe"
  | "cert.read"
  | "cert.write"
  | "convertor.video2image"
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
  | "file.clone"
  | "file.completeUpload"
  | "file.compress"
  | "file.exists"
  | "file.meta"
  | "file.pushOss"
  | "file.syncByURL"
  | "file.uploadPart"
  | "html.buildPlayer"
  | "html.getByURL"
  | "html.getPageNum"
  | "html.modify"
  | "html.parse"
  | "image.calcBgAndPicAvgColor"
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
  | "pdf.convertMD"
  | "pdf.getPageNum"
  | "pdf.getText"
  | "pdf.modify"
  | "pdf.parse"
  | "pdf.pdfParse"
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
  | "xlsx.modify"
  | "xlsx.parseTextAndImage";

type SdkType1477 = SdkType1478[];

type SdkType1476 = {
  secret: string;
  root: string;
  id: string;
  scope: SdkType1477;
  status: SdkType53;
  createdAt: string;
  updatedAt: string;
  name: string;
  creatorId: string;
  region: SdkType1475;
  bindIps?: SdkType67;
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

type SdkType1481 = SdkType1478[];

type SdkType1480 = undefined | SdkType1481;

type SdkType1479 = { id: string; add?: SdkType1480; remove?: SdkType1480 };

type SdkType1482 = {
  id: string;
  version: string;
  status: SdkType53;
  failed: number;
  tag: string;
  readonly createdAt: string;
  readonly updatedAt: string;
  scope: SdkType1477;
  name: string;
  creatorId: string;
  success: number;
  root: string;
  cpuFree: number;
  memoryFree: number;
  diskFree: number;
  startAt: string;
  now: string;
  running: number;
  region: SdkType1475;
  bindIps?: SdkType67;
  os: string;
  bootAt: string;
};

type SdkType1483 = { id: string; value: SdkType53 };

type SdkType1484 = { commitId: string };

type SdkType1485 = { id: string };

type SdkType1486 = {
  online: SdkType30;
  root: string;
  id: string;
  scope: SdkType1477;
  status: SdkType53;
  createdAt: string;
  updatedAt: string;
  name: string;
  creatorId: string;
  region: SdkType1475;
  bindIps?: SdkType67;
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

type SdkType1487 = { _startIndex: number; _maxResults: number };

type SdkType1490 = {
  online: SdkType30;
  root: string;
  id: string;
  scope: SdkType1477;
  status: SdkType53;
  createdAt: string;
  updatedAt: string;
  name: string;
  creatorId: string;
  region: SdkType1475;
  bindIps?: SdkType67;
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

type SdkType1489 = SdkType1490[];

type SdkType1488 = { rows: SdkType1489; count: number };

type SdkType1492 = undefined | "local" | "remote";

type SdkType1491 = {
  id: string;
  root?: SdkType67;
  name?: SdkType67;
  region?: SdkType1492;
  bindIps?: SdkType67;
};

type SdkType1493 = { id: string };

type SdkType1494 = { id: string };

type SdkType1497 = { sleepMS: number };

type SdkType1496 = {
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
  params: SdkType1497;
};

type SdkType1500 = { [key: string]: SdkType30 };

type SdkType1499 = undefined | SdkType1500;

type SdkType1498 = { readiness?: SdkType1499 };

type SdkType1495 = SdkType1496 & SdkType1498;

type SdkType1502 = undefined | SdkType1384;

type SdkType1503 = { [key: string]: string };

type SdkType1501 = {
  embedProfiles?: SdkType1502;
  jobQueueNames: SdkType1503;
  resQueueName: string;
  deckBucket?: SdkType67;
  root: string;
  id: string;
  scope: SdkType1477;
  status: SdkType53;
  createdAt: string;
  updatedAt: string;
  name: string;
  creatorId: string;
  region: SdkType1475;
  bindIps?: SdkType67;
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

type SdkType1504 = { id: string };

type SdkType1505 = {
  id: string;
  secret: string;
  root: string;
  scope: SdkType1477;
  status: SdkType53;
  createdAt: string;
  updatedAt: string;
  name: string;
  creatorId: string;
  region: SdkType1475;
  bindIps?: SdkType67;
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

type SdkType1506 = { id: string };

type SdkType1508 = { spaceId: string };

type SdkType1510 = undefined | "manager" | "teammate";

type SdkType1509 = {
  userId?: SdkType67;
  email?: SdkType67;
  mobile?: SdkType67;
  role?: SdkType1510;
  name?: SdkType67;
};

type SdkType1507 = SdkType1508 & SdkType1509;

type SdkType1512 = "manager" | "teammate";

type SdkType1511 = {
  id: string;
  spaceId: string;
  processedBy: string;
  status: "accepted";
  role: SdkType1512;
};

type SdkType1514 = { spaceId: string; requestId: string };

type SdkType1515 = {};

type SdkType1513 = SdkType1514 & SdkType1515;

type SdkType1517 = "active" | "deleting" | "deleted" | "pending_deletion";

type SdkType1519 = {
  category: string;
  code: string;
  count: number;
  advice: string;
};

type SdkType1518 = SdkType1519[];

type SdkType1516 = {
  spaceId: string;
  state: SdkType1517;
  requestId: string;
  requestedAt: string;
  deadline: string;
  nextCheckAt: string;
  phase: string;
  errorCode: string;
  rechargeUnits: string;
  planEnd: string;
  blockers: SdkType1518;
};

type SdkType1520 = { id: string; value: SdkType53 };

type SdkType1521 = {
  id: string;
  type: SdkType45;
  status: SdkType53;
  readonly createdAt: string;
  readonly updatedAt: string;
  name: string;
  avatar?: SdkType7;
  deletedAt?: SdkType7;
  extra?: SdkType56;
  isGuest: boolean;
  rowVersion: number;
  ownerId: string;
  regionId: string;
  switchs: number;
  userNum: number;
  maxUsersNum: number;
  eventSequence: number;
  cohort?: SdkType52;
  customerId?: SdkType7;
  boughtAt?: SdkType7;
  weeklyPackageReceivedAt?: SdkType7;
  freePackageReceivedAt?: SdkType7;
  normalStorageMB: number;
  archiveStorageMB: number;
  storageProfile?: SdkType7;
};

type SdkType1523 = { spaceId: string };

type SdkType1524 = {};

type SdkType1522 = SdkType1523 & SdkType1524;

type SdkType1526 = { spaceId: string };

type SdkType1527 = {};

type SdkType1525 = SdkType1526 & SdkType1527;

type SdkType1528 = { id: string };

type SdkType1530 = {
  plan: SdkType330;
  storageBytes: string;
  storageLimitBytes: string;
};

type SdkType1531 = "leader" | "manager" | "teammate";

type SdkType1532 = { amount: number; initAmount: number };

type SdkType1529 = {
  ownerName: SdkType30;
  maxUsersNum: number;
  maxUploadBytes: number;
  maxMediaUploadBytes: number;
  usage: SdkType1530;
  memberSeatsUsed: number;
  allowReceiveWeeklyPackage: boolean;
  role: SdkType1531;
  credits: SdkType1532;
  inviteCode: SdkType54;
  id: string;
  type: SdkType45;
  status: SdkType53;
  rowVersion: number;
  extra?: SdkType56;
  deletedAt?: SdkType7;
  createdAt: string;
  updatedAt: string;
  name: string;
  avatar?: SdkType7;
  isGuest: boolean;
  ownerId: string;
  regionId: string;
  switchs: number;
  userNum: number;
  eventSequence: number;
  cohort?: SdkType52;
  customerId?: SdkType7;
  boughtAt?: SdkType7;
  weeklyPackageReceivedAt?: SdkType7;
  freePackageReceivedAt?: SdkType7;
  normalStorageMB: number;
  archiveStorageMB: number;
  storageProfile?: SdkType7;
  maxMaterialTokenKNum: number;
  maxMaterialFileMB: number;
  spaceMember: SdkType651;
  maxDecksNum: number;
  maxFileMB: number;
  maxPagesPerDoc: number;
  maxGlossaryNum: number;
  maxGlossaryItemsNum: number;
  weeklyBonusCredits: number;
  supportLevel: SdkType652;
};

type SdkType1535 = "creator"[];

type SdkType1534 = undefined | SdkType1535;

type SdkType1533 = {
  spaceId: string;
  _includes?: SdkType1534;
  _startIndex: number;
  _maxResults: number;
};

type SdkType1539 =
  | "failed"
  | "invited"
  | "inviting"
  | "accepted"
  | "rejected"
  | "revoked";

type SdkType1538 = {
  processedBy?: SdkType7;
  id: string;
  spaceId: string;
  status: SdkType1539;
  name?: SdkType7;
  role: SdkType1531;
  email?: SdkType7;
  mobile?: SdkType7;
  lastSentAt?: SdkType7;
  expiredAt: string;
  creatorId: string;
  createdAt: string;
  updatedAt: string;
};

type SdkType1537 = SdkType1538[];

type SdkType1536 = { rows: SdkType1537; count: number };

type SdkType1540 = { code: string };

type SdkType1542 = {
  id: string;
  spaceId: string;
  status: SdkType681;
  name: string;
  avatar?: SdkType67;
  userId: string;
  role: SdkType1531;
  limit: number;
  mcpWorkerId?: SdkType7;
  creatorId: SdkType30;
  deletedAt?: SdkType7;
  readonly createdAt: string;
  readonly updatedAt: string;
};

type SdkType1541 = { member: SdkType1542; user: SdkType65 };

type SdkType1543 = { _startIndex: number; _maxResults: number };

type SdkType1545 = SdkType1521[];

type SdkType1544 = { rows: SdkType1545; count: number };

type SdkType1546 = {
  spaceId: string;
  _startIndex: number;
  _maxResults: number;
};

type SdkType1550 = "credit" | "spark";

type SdkType1551 =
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

type SdkType1556 = { packageId: string; amount: number };

type SdkType1555 = SdkType1556[];

type SdkType1554 = null | string | number | false | true | SdkType1555;

type SdkType1553 = { [key: string]: SdkType1554 };

type SdkType1552 = undefined | null | SdkType1553;

type SdkType1549 = {
  id: string;
  spaceId: string;
  packageId: string;
  type: SdkType1550;
  name?: SdkType7;
  action: SdkType1551;
  amount: number;
  targetType?: SdkType7;
  targetId?: SdkType7;
  extra?: SdkType1552;
  creatorId: string;
  createdAt: string;
};

type SdkType1548 = SdkType1549[];

type SdkType1547 = { rows: SdkType1548; count: number };

type SdkType1557 = {
  spaceId: string;
  _startIndex: number;
  _maxResults: number;
};

type SdkType1561 =
  | undefined
  | null
  | "subscription_month_starter_t1"
  | "subscription_month_starter_t2"
  | "subscription_month_pro_t1"
  | "subscription_month_pro_t2"
  | "subscription_month_pro_t3"
  | "subscription_year_starter_t1"
  | "subscription_year_starter_t2"
  | "subscription_year_pro_t1"
  | "subscription_year_pro_t2"
  | "subscription_year_pro_t3"
  | "credit_charge_10"
  | "credit_charge_30"
  | "credit_charge_100"
  | "credit_charge_300"
  | "credit_charge_1000"
  | "freeNewbie"
  | "weekly"
  | "caseApprovePass"
  | "invite"
  | "beInvite"
  | "normal";

type SdkType1560 = {
  id: string;
  spaceId: string;
  type: SdkType1550;
  goodsId?: SdkType1561;
  goodsName?: SdkType7;
  orderId?: SdkType7;
  initAmount: number;
  amount: number;
  startTime: string;
  endTime: string;
  createdAt: string;
  updatedAt: string;
};

type SdkType1559 = SdkType1560[];

type SdkType1558 = { rows: SdkType1559; count: number };

type SdkType1562 = { id: string; name: string };

type SdkType1564 = { spaceId: string; requestKey: string };

type SdkType1565 = { waiveUnits?: SdkType67; waivePlanEnd?: SdkType67 };

type SdkType1563 = SdkType1564 & SdkType1565;

type SdkType1567 = {
  name: string;
  size: number;
  path: string;
  type?: SdkType67;
};

type SdkType1566 = { id: string; avatar: SdkType1567 };

type SdkType1571 = "user" | "creator";

type SdkType1570 = SdkType1571[];

type SdkType1569 = undefined | SdkType1570;

type SdkType1568 = {
  spaceId: string;
  _includes?: SdkType1569;
  _startIndex: number;
  _maxResults: number;
};

type SdkType1573 = SdkType1542[];

type SdkType1572 = { rows: SdkType1573; count: number };

type SdkType1574 = { spaceId: string; userId: string; role: SdkType1512 };

type SdkType1576 = "activated" | "suspended";

type SdkType1575 = { spaceId: string; userId: string; status: SdkType1576 };

type SdkType1577 = { spaceId: string; userId: string };

type SdkType1578 = { spaceId: string; userId: string };

type SdkType1579 = { spaceId: string; userId: string; name: string };

type SdkType1580 = { spaceId: string; userId: string; avatar: SdkType1567 };

type SdkType1581 = {
  spaceId: string;
  goodsId: SdkType685;
  successURL: string;
  cancelURL: string;
};

type SdkType1582 = {
  paymentURL: SdkType30;
  id: string;
  spaceId: string;
  customerId?: SdkType7;
  subscriptionId?: SdkType7;
  goodsId: SdkType38;
  outTradeNo?: SdkType7;
  status: SdkType36;
  platform: SdkType37;
  platformData: string;
  amount: number;
  currency: SdkType39;
  credits: number;
  sparks: number;
  days: number;
  finishedAt?: SdkType7;
  closedAt?: SdkType7;
  refundedAt?: SdkType7;
  invoiceSubject?: SdkType7;
  generationId?: SdkType7;
  invoiced?: SdkType6;
  creatorId: string;
  createdAt: string;
  updatedAt: string;
};

type SdkType1583 = {
  id: string;
  object: string;
  api_version: string;
  created: number;
  data: Object;
};

type SdkType1585 = { spaceId: string; fileId: string };

type SdkType1587 = undefined | 3 | 24 | 48;

type SdkType1586 = {
  idempotencyKey?: SdkType67;
  ttl?: SdkType1587;
  label?: SdkType67;
  allowDownload?: SdkType6;
  allowFeedback?: SdkType6;
};

type SdkType1584 = SdkType1585 & SdkType1586;

type SdkType1588 = {
  id: string;
  url: string;
  label: SdkType30;
  expiresAt: string;
  allowDownload: boolean;
  allowFeedback: boolean;
};

type SdkType1590 = { id: string; spaceId: string; fileId: string };

type SdkType1591 = {};

type SdkType1589 = SdkType1590 & SdkType1591;

type SdkType1592 = {
  id: string;
  url: string;
  label: SdkType30;
  expiresAt: string;
  allowDownload: boolean;
  allowFeedback: boolean;
};

type SdkType1594 = { spaceId: string; fileId: string };

type SdkType1595 = {};

type SdkType1593 = SdkType1594 & SdkType1595;

type SdkType1596 = { deletedCount: number };

type SdkType1598 = { spaceId: string; fileId: string };

type SdkType1599 = {};

type SdkType1597 = SdkType1598 & SdkType1599;

type SdkType1602 = {
  id: string;
  url: string;
  label: SdkType30;
  expiresAt: string;
  allowDownload: boolean;
  allowFeedback: boolean;
};

type SdkType1601 = SdkType1602[];

type SdkType1600 = { rows: SdkType1601 };

type SdkType1604 = { id: string; spaceId: string; fileId: string };

type SdkType1605 = {
  idempotencyKey?: SdkType67;
  ttl?: SdkType1587;
  label?: SdkType67;
  allowDownload?: SdkType6;
  allowFeedback?: SdkType6;
};

type SdkType1603 = SdkType1604 & SdkType1605;

type SdkType1606 = {
  id: string;
  url: string;
  label: SdkType30;
  expiresAt: string;
  allowDownload: boolean;
  allowFeedback: boolean;
};

type SdkType1608 = { spaceId: string; fileId: string; id: string };

type SdkType1609 = {};

type SdkType1607 = SdkType1608 & SdkType1609;

type SdkType1610 = { deletedCount: number };

type SdkType1612 = { token: string; readingId: string };

type SdkType1613 = {};

type SdkType1611 = SdkType1612 & SdkType1613;

type SdkType1614 = { url: string; filename?: SdkType67 };

type SdkType1616 = { token: string };

type SdkType1617 = { describe?: SdkType6 };

type SdkType1615 = SdkType1616 & SdkType1617;

type SdkType1620 = {
  page: number;
  url: string;
  width?: SdkType12;
  height?: SdkType12;
};

type SdkType1619 = SdkType1620[];

type SdkType1618 = {
  title: string;
  readingId: string;
  unavailable: boolean;
  allowDownload: boolean;
  allowFeedback: boolean;
  pages: SdkType1619;
  readingKind?: SdkType67;
  totalPages?: SdkType12;
  previewPages?: SdkType12;
  deck?: SdkType1405;
};

type SdkType1622 = {
  token: string;
  readingId: string;
  nickname: string;
  content: string;
};

type SdkType1626 = { page: number };

type SdkType1627 = {};

type SdkType1625 = SdkType1626 & SdkType1627;

type SdkType1624 = undefined | SdkType1625;

type SdkType1623 = { anchor?: SdkType1624 };

type SdkType1621 = SdkType1622 & SdkType1623;

type SdkType1628 = { id: string };

type SdkType1630 = { token: string; readingId: string };

type SdkType1631 = { screenshots?: SdkType6 };

type SdkType1629 = SdkType1630 & SdkType1631;

type SdkType1633 = undefined | SdkType1619;

type SdkType1632 = {
  kind: string;
  pages?: SdkType1633;
  language?: SdkType67;
  url?: SdkType67;
  deck?: SdkType1405;
};

type SdkType1643 = 0[];

type SdkType1642 = { source: SdkType1643 };

type SdkType1644 = {};

type SdkType1641 = SdkType1642 & SdkType1644;

type SdkType1640 = { input_mode: "upload_files"; inputs: SdkType1641 };

type SdkType1645 = { params?: SdkType774 };

type SdkType1639 = SdkType1640 & SdkType1645;

type SdkType1638 = { payload: SdkType1639; file_count: 1 };

type SdkType1646 = {};

type SdkType1637 = SdkType1638 & SdkType1646;

type SdkType1636 = SdkType1637[];

type SdkType1635 = { jobs: SdkType1636; toolId: string };

type SdkType1647 = { spaceId?: SdkType67 };

type SdkType1634 = SdkType1635 & SdkType1647;

type SdkType1650 = string[];

type SdkType1649 = { job_ids: SdkType1650 };

type SdkType1651 = { poll_after_ms: number };

type SdkType1648 = { data: SdkType1649; meta: SdkType1651 };

type SdkType1653 = { toolId: string };

type SdkType1654 = {};

type SdkType1652 = SdkType1653 & SdkType1654;

type SdkType1657 = { version: string; units: string; credits: number };

type SdkType1658 = { method: string; version: number };

type SdkType1656 = {
  tool_id: string;
  enabled: boolean;
  params: SdkType57;
  policy: SdkType57;
  policy_defaults: SdkType57;
  price: SdkType1657;
  required_slave_capability: SdkType1658;
};

type SdkType1655 = { data: SdkType1656 };

type SdkType1661 = "url" | "upload_zip" | "upload_files";

type SdkType1663 = {};

type SdkType1666 = number[];

type SdkType1665 = undefined | SdkType1666;

type SdkType1667 = undefined | 0;

type SdkType1664 = {
  source?: SdkType1665;
  package?: SdkType1667;
  url?: SdkType67;
};

type SdkType1662 = SdkType1663 & SdkType1664;

type SdkType1660 = {
  input_mode: SdkType1661;
  inputs: SdkType1662;
  toolId: string;
};

type SdkType1668 = { params?: SdkType774; spaceId?: SdkType67 };

type SdkType1659 = SdkType1660 & SdkType1668;

type SdkType1670 = { job_id: string; status: "queued" };

type SdkType1669 = { data: SdkType1670; meta: SdkType1651 };

type SdkType1672 = { jobId: string; toolId: string };

type SdkType1673 = {};

type SdkType1671 = SdkType1672 & SdkType1673;

type SdkType1675 = { jobId: string; toolId: string };

type SdkType1676 = { billingSpaceId?: SdkType67 };

type SdkType1674 = SdkType1675 & SdkType1676;

type SdkType1680 = "full" | "partial";

type SdkType1682 = {
  name: string;
  filename: string;
  content_type: string;
  size_bytes: number;
  download_url: string;
  expires_at: string;
};

type SdkType1681 = SdkType1682[];

type SdkType1684 = string[];

type SdkType1683 = undefined | SdkType1684;

type SdkType1679 = {
  status: SdkType1680;
  outputs: SdkType1681;
  warnings?: SdkType1683;
};

type SdkType1678 = { result: SdkType1679; delivery_remaining: number };

type SdkType1677 = { data: SdkType1678 };

type SdkType1687 = "processing" | "failed" | "succeeded" | "queued";

type SdkType1689 = { code: string };

type SdkType1688 = null | SdkType1689;

type SdkType1686 = {
  job_id: string;
  status: SdkType1687;
  progress: SdkType79;
  error: SdkType1688;
  expires_at: string;
  delivery_count: number;
  delivery_limit: 5;
  delivery_remaining: number;
};

type SdkType1685 = { data: SdkType1686; meta: SdkType1651 };

type SdkType1691 = {
  event: "unsupported_format_selected";
  extension: string;
  toolId: string;
};

type SdkType1692 = {};

type SdkType1690 = SdkType1691 & SdkType1692;

type SdkType1694 = { spaceId: string; toolId: string };

type SdkType1695 = { cursor?: SdkType67 };

type SdkType1693 = SdkType1694 & SdkType1695;

type SdkType1698 = SdkType1686[];

type SdkType1697 = { items: SdkType1698; next_cursor: SdkType30 };

type SdkType1696 = { data: SdkType1697 };

type SdkType1700 = { spaceId: string; idempotencyKey: string };

type SdkType1701 = {
  name?: SdkType67;
  bytes?: SdkType12;
  fileId?: SdkType67;
  revisionId?: SdkType67;
  sampleId?: SdkType67;
};

type SdkType1699 = SdkType1700 & SdkType1701;

type SdkType1704 = { url: string; method: string; headers: SdkType57 };

type SdkType1703 = undefined | SdkType1704;

type SdkType1702 = { id: string; upload?: SdkType1703 };

type SdkType1706 = { spaceId: string; id: string };

type SdkType1707 = {};

type SdkType1705 = SdkType1706 & SdkType1707;

type SdkType1709 = { spaceId: string; id: string };

type SdkType1710 = {};

type SdkType1708 = SdkType1709 & SdkType1710;

type SdkType1712 = string[];

type SdkType1713 = "Pro" | "Standard";

type SdkType1711 = {
  before: SdkType1712;
  after: SdkType1712;
  canFull: boolean;
  canGlossary: boolean;
  canEdit: boolean;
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
  model: SdkType1713;
  imageTranslate: boolean;
  useGlossary: boolean;
  tokens: number;
  images: number;
  pages: number;
  translatedImages: number;
  sourceUrl?: SdkType67;
  targetUrl?: SdkType67;
  error?: SdkType67;
};

type SdkType1715 = { spaceId: string; id: string };

type SdkType1716 = {};

type SdkType1714 = SdkType1715 & SdkType1716;

type SdkType1719 = { page: number; source: string; target: string };

type SdkType1718 = SdkType1719[];

type SdkType1717 = { rows: SdkType1718; version: number };

type SdkType1722 = "source" | "target";

type SdkType1721 = { spaceId: string; id: string; kind: SdkType1722 };

type SdkType1723 = {};

type SdkType1720 = SdkType1721 & SdkType1723;

type SdkType1724 = { name: string; processing: boolean; url?: SdkType67 };

type SdkType1726 = { spaceId: string; id: string };

type SdkType1727 = {};

type SdkType1725 = SdkType1726 & SdkType1727;

type SdkType1728 = { rating: string; reasons: SdkType1712; comment: string };

type SdkType1730 = { spaceId: string };

type SdkType1731 = { offset?: SdkType12 };

type SdkType1729 = SdkType1730 & SdkType1731;

type SdkType1734 = {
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
  model: SdkType1713;
  imageTranslate: boolean;
  useGlossary: boolean;
  tokens: number;
  images: number;
  pages: number;
  translatedImages: number;
  error?: SdkType67;
};

type SdkType1733 = SdkType1734[];

type SdkType1732 = {
  rows: SdkType1733;
  count: number;
  uploadMB: number;
  pages: number;
};

type SdkType1739 = { index: number; text: string };

type SdkType1740 = {};

type SdkType1738 = SdkType1739 & SdkType1740;

type SdkType1737 = SdkType1738[];

type SdkType1736 = {
  spaceId: string;
  id: string;
  changes: SdkType1737;
  version: number;
};

type SdkType1741 = {};

type SdkType1735 = SdkType1736 & SdkType1741;

type SdkType1743 = { spaceId: string; id: string };

type SdkType1744 = {};

type SdkType1742 = SdkType1743 & SdkType1744;

type SdkType1746 = { spaceId: string; id: string };

type SdkType1747 = {};

type SdkType1745 = SdkType1746 & SdkType1747;

type SdkType1749 = { spaceId: string };

type SdkType1750 = {};

type SdkType1748 = SdkType1749 & SdkType1750;

type SdkType1753 = { id: string; name: string };

type SdkType1752 = SdkType1753[];

type SdkType1751 = { rows: SdkType1752 };

type SdkType1755 = {
  spaceId: string;
  id: string;
  kind: SdkType1722;
  name: string;
  version: number;
  idempotencyKey: string;
};

type SdkType1756 = { folderId?: SdkType67 };

type SdkType1754 = SdkType1755 & SdkType1756;

type SdkType1757 = {
  processing: boolean;
  fileId?: SdkType67;
  uploadId?: SdkType67;
};

type SdkType1759 = {
  spaceId: string;
  id: string;
  from: SdkType609;
  to: SdkType609;
  model: SdkType1713;
  imageTranslate: boolean;
  useGlossary: boolean;
  idempotencyKey: string;
};

type SdkType1760 = {};

type SdkType1758 = SdkType1759 & SdkType1760;

type SdkType1763 = "up" | "down";

type SdkType1764 = string[];

type SdkType1762 = {
  rating: SdkType1763;
  reasons: SdkType1764;
  comment: string;
  spaceId: string;
  id: string;
};

type SdkType1765 = {};

type SdkType1761 = SdkType1762 & SdkType1765;

type SdkType1767 = {
  spaceId: string;
  targetType: SdkType547;
  targetId: string;
  expectedRowVersion: number;
};

type SdkType1768 = { recursive?: SdkType6 };

type SdkType1766 = SdkType1767 & SdkType1768;

type SdkType1770 = { spaceId: string };

type SdkType1771 = { cursor?: SdkType67; limit?: SdkType12 };

type SdkType1769 = SdkType1770 & SdkType1771;

type SdkType1773 = SdkType546[];

type SdkType1772 = { items: SdkType1773; nextCursor: SdkType30 };

type SdkType1775 = {
  spaceId: string;
  entryId: string;
  expectedRowVersion: number;
};

type SdkType1776 = {};

type SdkType1774 = SdkType1775 & SdkType1776;

type SdkType1777 = { targetType: SdkType547; targetId: string };

type SdkType1779 = {
  spaceId: string;
  name: string;
  bytes: number;
  sha256: string;
  expectedCurrentRevisionId: SdkType30;
};

type SdkType1780 = {
  fileId?: SdkType67;
  mediaType?: SdkType67;
  documentMetadata?: SdkType500;
  multipart?: SdkType6;
  idempotencyKey?: SdkType67;
};

type SdkType1778 = SdkType1779 & SdkType1780;

type SdkType1783 = { url: string; method: string; headers: SdkType57 };

type SdkType1782 = undefined | SdkType1783;

type SdkType1786 = { number: number; etag: string };

type SdkType1785 = SdkType1786[];

type SdkType1784 = undefined | SdkType1785;

type SdkType1781 = {
  id: string;
  spaceId: string;
  targetFileId: SdkType30;
  name: string;
  bytes: number;
  status: string;
  createdAt: string;
  updatedAt: string;
  expectedCurrentRevisionId?: SdkType7;
  expectedSha256?: SdkType7;
  expiredAt?: SdkType7;
  errorCode?: SdkType7;
  committedRevisionId?: SdkType7;
  multipart?: SdkType6;
  upload?: SdkType1782;
  parts?: SdkType1784;
};

type SdkType1788 = { spaceId: string; id: string };

type SdkType1793 = { number: number; etag: string };

type SdkType1794 = {};

type SdkType1792 = SdkType1793 & SdkType1794;

type SdkType1791 = SdkType1792[];

type SdkType1790 = undefined | SdkType1791;

type SdkType1789 = { parts?: SdkType1790 };

type SdkType1787 = SdkType1788 & SdkType1789;

type SdkType1797 = { url: string; method: string; headers: SdkType57 };

type SdkType1796 = undefined | SdkType1797;

type SdkType1800 = { number: number; etag: string };

type SdkType1799 = SdkType1800[];

type SdkType1798 = undefined | SdkType1799;

type SdkType1795 = {
  id: string;
  spaceId: string;
  targetFileId: SdkType30;
  name: string;
  bytes: number;
  status: string;
  createdAt: string;
  updatedAt: string;
  expectedCurrentRevisionId?: SdkType7;
  expectedSha256?: SdkType7;
  expiredAt?: SdkType7;
  errorCode?: SdkType7;
  committedRevisionId?: SdkType7;
  multipart?: SdkType6;
  upload?: SdkType1796;
  parts?: SdkType1798;
};

type SdkType1802 = { spaceId: string; id: string };

type SdkType1803 = {};

type SdkType1801 = SdkType1802 & SdkType1803;

type SdkType1806 = { url: string; method: string; headers: SdkType57 };

type SdkType1805 = undefined | SdkType1806;

type SdkType1809 = { number: number; etag: string };

type SdkType1808 = SdkType1809[];

type SdkType1807 = undefined | SdkType1808;

type SdkType1804 = {
  id: string;
  spaceId: string;
  targetFileId: SdkType30;
  name: string;
  bytes: number;
  status: string;
  createdAt: string;
  updatedAt: string;
  expectedCurrentRevisionId?: SdkType7;
  expectedSha256?: SdkType7;
  expiredAt?: SdkType7;
  errorCode?: SdkType7;
  committedRevisionId?: SdkType7;
  multipart?: SdkType6;
  upload?: SdkType1805;
  parts?: SdkType1807;
};

type SdkType1812 = number[];

type SdkType1811 = { spaceId: string; id: string; partNumbers: SdkType1812 };

type SdkType1813 = {};

type SdkType1810 = SdkType1811 & SdkType1813;

type SdkType1816 = {
  number: number;
  url: string;
  method: string;
  headers?: SdkType504;
};

type SdkType1815 = SdkType1816[];

type SdkType1814 = { id: string; parts: SdkType1815 };

type SdkType1818 = { spaceId: string; id: string };

type SdkType1819 = {};

type SdkType1817 = SdkType1818 & SdkType1819;

type SdkType1820 = {
  id: string;
  mobile: string;
  oldCode?: SdkType67;
  newCode: string;
};

type SdkType1821 = { id: string; value: SdkType42 };

type SdkType1822 = { id: string; value: SdkType53 };

type SdkType1823 = { id: string };

type SdkType1825 = { amount: number; initAmount: number };

type SdkType1824 = {
  credits: SdkType1825;
  id: string;
  clerkUserId?: SdkType7;
  isGuest: boolean;
  spaceIds: SdkType66;
  lastBoughtAt?: SdkType7;
  expiredAt?: SdkType7;
  name: string;
  avatar: string;
  avatarURL?: SdkType7;
  renamedAt?: SdkType7;
  avatarModifiedAt?: SdkType7;
  wechatUnionId?: SdkType7;
  mobileCountryCode?: SdkType7;
  mobile?: SdkType7;
  email?: SdkType7;
  status: SdkType53;
  role: SdkType42;
  loginTimes: number;
  referrerUserId?: SdkType7;
  referrerDeviceType?: SdkType7;
  lastSignedAt?: SdkType67;
  clientIp?: SdkType7;
  country?: SdkType7;
  province?: SdkType7;
  city?: SdkType7;
  distributorId?: SdkType7;
  activeAt?: SdkType7;
  deletedAt?: SdkType7;
  deletorId?: SdkType7;
  lang: SdkType68;
  wechatAccount?: SdkType69;
  createdAt: string;
  updatedAt: string;
};

type SdkType1826 = { _startIndex: number; _maxResults: number };

type SdkType1827 = { rows: SdkType64; count: number };

type SdkType1828 = {
  _full: string;
  deviceId?: SdkType67;
  deviceType?: SdkType308;
  referrerUserId?: SdkType67;
};

type SdkType1829 = {
  id: string;
  role: SdkType42;
  name: string;
  avatar: string;
  isGuest: boolean;
  clerkUserId?: SdkType7;
  preferredSpaceId: SdkType30;
};

type SdkType1830 = { id: string; lang: SdkType68 };

type SdkType1831 = { userId: string };

type SdkType1832 = { success: boolean };

type SdkType1833 = {
  timestamp: string;
  nonce: string;
  signature: string;
  echostr?: SdkType67;
  __raw?: SdkType67;
};

type SdkType1835 = { uid: string; verifier: string };

type SdkType1836 = {};

type SdkType1834 = SdkType1835 & SdkType1836;

type SdkType1837 = { cancelled: true };

type SdkType1838 = { url: string; deviceType?: SdkType308 };

type SdkType1839 = {
  nonceStr: string;
  timestamp: number;
  signature: string;
  appId: string;
};

type SdkType1840 = { [key: string]: never };

type SdkType1841 = { official: boolean; website: boolean };

type SdkType1843 = {};

type SdkType1844 = { _?: SdkType12; deviceType?: SdkType308 };

type SdkType1842 = SdkType1843 & SdkType1844;

type SdkType1845 = {
  uid: string;
  url: string;
  verifier: string;
  expiresAt: number;
};

type SdkType1847 = {};

type SdkType1848 = { returnTo?: SdkType67 };

type SdkType1846 = SdkType1847 & SdkType1848;

type SdkType1849 = {
  state: string;
  verifier: string;
  expiresAt: number;
  appId: string;
  redirectUri: string;
};

type SdkType1851 = { state: string; verifier: string; code: string };

type SdkType1852 = {};

type SdkType1850 = SdkType1851 & SdkType1852;

type SdkType1853 = { token: string; returnTo: string };
type SdkType1855 = { spaceId: string; fileId: string; revisionId: string };

type SdkType1857 = undefined | "body" | "outline";

type SdkType1858 = undefined | number;

type SdkType1859 = undefined | string;

type SdkType1860 = undefined | false | true;

type SdkType1856 = {
  representation?: SdkType1857;
  page?: SdkType1858;
  pages?: SdkType1859;
  sheet?: SdkType1859;
  range?: SdkType1859;
  table?: SdkType1858;
  chart?: SdkType1858;
  at?: SdkType1858;
  start?: SdkType1858;
  end?: SdkType1858;
  limit?: SdkType1858;
  cursor?: SdkType1859;
  dryRun?: SdkType1860;
};

type SdkType1854 = SdkType1855 & SdkType1856;

type SdkType1862 = "ocr" | "outline" | "parse" | "transcript" | "worksheet";

type SdkType1863 =
  | "empty"
  | "failed"
  | "not_ready"
  | "partial"
  | "processing"
  | "ready"
  | "unavailable"
  | "unsupported";

type SdkType1867 = string[];

type SdkType1866 = undefined | SdkType1867;

type SdkType1865 = {
  text: string;
  page?: SdkType1858;
  ordinal?: SdkType1858;
  level?: SdkType1858;
  sheet?: SdkType1859;
  row?: SdkType1858;
  values?: SdkType1866;
  start?: SdkType1858;
  end?: SdkType1858;
};

type SdkType1864 = SdkType1865[];

type SdkType1868 = { total: number; returned: number; offset: number };

type SdkType1870 = { page?: SdkType1858; reason: string };

type SdkType1869 = SdkType1870[];

type SdkType1871 = null | string;

type SdkType1861 = {
  fileId: string;
  revisionId: string;
  source: SdkType1862;
  status: SdkType1863;
  snapshot: string;
  items: SdkType1864;
  coverage: SdkType1868;
  missing: SdkType1869;
  nextCursor: SdkType1871;
};

export type DeckbaseApi = {
  "accessGrant.add": { params: SdkType1; result: SdkType8 };
  "accessGrant.list": { params: SdkType9; result: SdkType13 };
  "accessGrant.modify": { params: SdkType16; result: SdkType19 };
  "accessGrant.remove": { params: SdkType20; result: null };
  "admin.albumReports": { params: SdkType23; result: SdkType26 };
  "admin.delCache": { params: SdkType31; result: void };
  "admin.orders": { params: SdkType32; result: SdkType33 };
  "admin.restoreAlbum": { params: SdkType46; result: SdkType49 };
  "admin.space": { params: SdkType50; result: SdkType51 };
  "admin.spaces": { params: SdkType58; result: SdkType59 };
  "admin.users": { params: SdkType62; result: SdkType63 };
  "album.add": { params: SdkType74; result: SdkType57 };
  "album.adjust": { params: SdkType98; result: SdkType57 };
  "album.batch": { params: SdkType101; result: SdkType57 };
  "album.customers": { params: SdkType104; result: SdkType57 };
  "album.detail": { params: SdkType107; result: SdkType57 };
  "album.events": { params: SdkType110; result: SdkType57 };
  "album.findCustomerUser": { params: SdkType113; result: SdkType57 };
  "album.history": { params: SdkType116; result: SdkType57 };
  "album.impact": { params: SdkType119; result: SdkType57 };
  "album.levels": { params: SdkType122; result: SdkType57 };
  "album.list": { params: SdkType125; result: SdkType57 };
  "album.metrics": { params: SdkType128; result: SdkType57 };
  "album.modify": { params: SdkType131; result: SdkType57 };
  "album.pause": { params: SdkType134; result: SdkType57 };
  "album.prepare": { params: SdkType137; result: SdkType57 };
  "album.remove": { params: SdkType140; result: SdkType57 };
  "album.removeLevel": { params: SdkType143; result: SdkType57 };
  "album.resume": { params: SdkType146; result: SdkType57 };
  "album.revoke": { params: SdkType149; result: SdkType57 };
  "album.revokeVoucher": { params: SdkType152; result: SdkType57 };
  "album.saveCustomer": { params: SdkType155; result: SdkType57 };
  "album.saveLevel": { params: SdkType159; result: SdkType57 };
  "album.stop": { params: SdkType162; result: SdkType57 };
  "album.subscriptions": { params: SdkType165; result: SdkType57 };
  "album.voucherCode": { params: SdkType168; result: SdkType57 };
  "album.vouchers": { params: SdkType171; result: SdkType57 };
  "albumPayment.checkout": { params: SdkType174; result: SdkType57 };
  "albumPayment.order": { params: SdkType178; result: SdkType57 };
  "albumPayment.orders": { params: SdkType181; result: SdkType57 };
  "albumPayment.refund": { params: SdkType184; result: SdkType57 };
  "albumPayment.refunds": { params: SdkType197; result: SdkType57 };
  "albumPublic.claim": { params: SdkType200; result: SdkType203 };
  "albumPublic.detail": { params: SdkType209; result: SdkType212 };
  "albumPublic.directory": { params: SdkType225; result: SdkType228 };
  "albumPublic.download": { params: SdkType232; result: SdkType235 };
  "albumPublic.redeem": { params: SdkType236; result: SdkType203 };
  "albumPublic.report": { params: SdkType239; result: SdkType243 };
  "albumPublic.subscribe": { params: SdkType244; result: SdkType203 };
  "albumPublic.subscription": { params: SdkType247; result: SdkType203 };
  "albumPublic.view": { params: SdkType250; result: SdkType253 };
  "apiKey.add": { params: SdkType259; result: SdkType263 };
  "apiKey.list": { params: SdkType264; result: SdkType267 };
  "apiKey.remove": { params: SdkType270; result: null };
  "artifact.content": { params: SdkType273; result: SdkType276 };
  "artifact.detail": { params: SdkType273; result: SdkType277 };
  "artifact.items": { params: SdkType273; result: SdkType278 };
  "artifact.list": { params: SdkType281; result: SdkType284 };
  "artifact.remove": { params: SdkType273; result: SdkType286 };
  "attachment.add": { params: SdkType287; result: SdkType290 };
  "attachment.list": { params: SdkType291; result: SdkType294 };
  "attachment.remove": { params: SdkType297; result: SdkType300 };
  "auditEvent.list": { params: SdkType301; result: SdkType304 };
  "auth.addByClerk": { params: SdkType307; result: SdkType309 };
  "auth.addByVerifyCode": { params: SdkType312; result: SdkType313 };
  "auth.addByWechat": { params: SdkType314; result: SdkType309 };
  "auth.checkSceneScan": { params: SdkType317; result: SdkType320 };
  "auth.detail": { params: unknown; result: SdkType322 };
  "auth.remove": { params: undefined; result: boolean };
  "billing.admin": { params: SdkType325; result: SdkType326 };
  "billing.change": { params: SdkType349; result: SdkType351 };
  "billing.checkin": { params: SdkType355; result: SdkType327 };
  "billing.checkout": { params: SdkType356; result: SdkType359 };
  "billing.detail": { params: SdkType365; result: SdkType366 };
  "billing.records": { params: SdkType371; result: SdkType372 };
  "billing.rewards": { params: SdkType378; result: SdkType379 };
  "billing.traffic": { params: SdkType380; result: SdkType385 };
  "captcha.add": { params: SdkType388; result: SdkType389 };
  "cliAuth.cancel": { params: SdkType390; result: SdkType393 };
  "cliAuth.create": { params: SdkType395; result: SdkType399 };
  "cliAuth.decision": { params: SdkType400; result: SdkType405 };
  "cliAuth.detail": { params: SdkType406; result: SdkType409 };
  "cliAuth.exchange": { params: SdkType410; result: SdkType413 };
  "conversion.add": { params: SdkType418; result: SdkType427 };
  "conversion.content": { params: SdkType438; result: SdkType441 };
  "conversion.detail": { params: SdkType445; result: SdkType427 };
  "conversion.list": { params: SdkType448; result: SdkType451 };
  "conversion.retry": { params: SdkType445; result: SdkType427 };
  "conversion.screenshots": { params: SdkType457; result: SdkType454 };
  "deckOperation.detail": { params: SdkType460; result: SdkType461 };
  "deletionJob.detail": { params: SdkType462; result: SdkType286 };
  "demand.destroy": { params: SdkType465; result: SdkType466 };
  "demand.newEmail": { params: SdkType468; result: SdkType469 };
  "demand.newMobile": { params: SdkType470; result: SdkType471 };
  "demand.oldEmail": { params: SdkType472; result: SdkType473 };
  "demand.oldMobile": { params: SdkType474; result: SdkType475 };
  "demand.user": { params: SdkType476; result: SdkType477 };
  "demand.verify": { params: SdkType478; result: SdkType480 };
  "file.add": { params: SdkType481; result: SdkType501 };
  "file.content": { params: SdkType507; result: SdkType510 };
  "file.creationDetail": { params: SdkType511; result: SdkType514 };
  "file.detail": { params: SdkType516; result: SdkType519 };
  "file.download": { params: SdkType521; result: SdkType524 };
  "file.list": { params: SdkType525; result: SdkType531 };
  "file.modify": { params: SdkType534; result: SdkType538 };
  "file.move": { params: SdkType539; result: SdkType542 };
  "file.remove": { params: SdkType543; result: SdkType546 };
  "fileLink.addQuote": { params: SdkType548; result: SdkType551 };
  "fileLink.list": { params: SdkType553; result: SdkType556 };
  "fileLink.removeQuote": { params: SdkType559; result: null };
  "fileRef.add": { params: SdkType562; result: SdkType565 };
  "fileRef.list": { params: SdkType567; result: SdkType570 };
  "fileRef.remove": { params: SdkType572; result: SdkType575 };
  "folder.add": { params: SdkType576; result: SdkType579 };
  "folder.detail": { params: SdkType580; result: SdkType583 };
  "folder.list": { params: SdkType584; result: SdkType587 };
  "folder.modify": { params: SdkType590; result: SdkType593 };
  "folder.move": { params: SdkType594; result: SdkType597 };
  "folder.package": { params: SdkType598; result: any };
  "folder.packageSummary": { params: SdkType599; result: SdkType600 };
  "folder.remove": { params: SdkType604; result: SdkType546 };
  "glossary.add": { params: SdkType607; result: SdkType611 };
  "glossary.detail": { params: SdkType612; result: SdkType611 };
  "glossary.list": { params: SdkType615; result: SdkType618 };
  "glossary.modify": { params: SdkType620; result: SdkType611 };
  "glossary.remove": { params: SdkType623; result: SdkType626 };
  "glossary.removeByTargetLang": { params: SdkType627; result: SdkType626 };
  "home.index": { params: SdkType630; result: SdkType631 };
  "invite.remove": { params: SdkType661; result: void };
  "invite.resendInfo": { params: SdkType662; result: void };
  "my.addSpace": { params: SdkType663; result: SdkType664 };
  "my.respondSpaceInvite": { params: SdkType665; result: SdkType667 };
  "my.setPreferredSpace": { params: SdkType670; result: SdkType673 };
  "my.spaceInvites": { params: SdkType674; result: SdkType675 };
  "my.spaces": { params: SdkType678; result: SdkType679 };
  "order.addByAdmin": { params: SdkType682; result: SdkType683 };
  "order.addByAlipay": { params: SdkType684; result: SdkType688 };
  "order.addByWechat": { params: SdkType689; result: SdkType693 };
  "order.deliver": { params: SdkType696; result: SdkType697 };
  "order.detail": { params: SdkType698; result: SdkType699 };
  "order.setInvoice": { params: SdkType700; result: SdkType701 };
  "order.status": { params: SdkType702; result: SdkType703 };
  "payment.notifyFromAlipay": { params: SdkType705; result: SdkType707 };
  "payment.notifyFromWechat": { params: SdkType708; result: void };
  "permission.detail": { params: SdkType710; result: SdkType713 };
  "region.list": { params: SdkType715; result: SdkType718 };
  "revision.add": { params: SdkType721; result: SdkType724 };
  "revision.parsed": { params: SdkType1854; result: SdkType1861 };
  "revision.content": { params: SdkType726; result: SdkType729 };
  "revision.detail": { params: SdkType730; result: SdkType724 };
  "revision.enableDeckPreview": { params: SdkType733; result: any };
  "revision.list": { params: SdkType734; result: SdkType737 };
  "revision.presentation": { params: SdkType740; result: SdkType743 };
  "revision.remove": { params: SdkType747; result: SdkType750 };
  "revision.restore": { params: SdkType751; result: SdkType754 };
  "revisionFeedback.list": { params: SdkType755; result: SdkType758 };
  "revisionFeedback.remove": { params: SdkType761; result: SdkType57 };
  "revisionFeedback.resolve": { params: SdkType764; result: SdkType57 };
  "search.answer": { params: SdkType767; result: SdkType777 };
  "search.capabilities": { params: SdkType881; result: SdkType884 };
  "search.coverage": { params: SdkType1011; result: SdkType845 };
  "search.deployment": { params: SdkType1014; result: SdkType1017 };
  "search.evidence": { params: SdkType1022; result: SdkType1029 };
  "search.find": { params: SdkType1039; result: SdkType1045 };
  "search.largest": { params: SdkType1072; result: SdkType1076 };
  "search.query": { params: SdkType1079; result: SdkType1045 };
  "search.sections": { params: SdkType1082; result: SdkType1085 };
  "search.segment": { params: SdkType1089; result: SdkType1092 };
  "search.transcript": { params: SdkType1093; result: SdkType1096 };
  "search.usage": { params: SdkType1099; result: SdkType1102 };
  "searchIndex.detail": { params: SdkType1105; result: SdkType1108 };
  "searchIndex.list": { params: SdkType1141; result: SdkType1144 };
  "searchIndex.rebuild": { params: SdkType1146; result: SdkType1149 };
  "searchSetting.detail": { params: SdkType1150; result: SdkType1153 };
  "searchSetting.modify": { params: SdkType1162; result: SdkType1165 };
  "sharePage.activity": { params: SdkType1166; result: SdkType1170 };
  "sharePage.add": { params: SdkType1173; result: SdkType1186 };
  "sharePage.addItem": { params: SdkType1192; result: SdkType1200 };
  "sharePage.attachments": { params: SdkType1203; result: SdkType1206 };
  "sharePage.audit": { params: SdkType1210; result: SdkType1213 };
  "sharePage.channelCost": { params: SdkType1216; result: SdkType1220 };
  "sharePage.configureGate": { params: SdkType1221; result: SdkType1244 };
  "sharePage.detail": { params: SdkType1245; result: SdkType1248 };
  "sharePage.earnings": { params: SdkType1261; result: SdkType1264 };
  "sharePage.editAttachments": { params: SdkType1269; result: SdkType1275 };
  "sharePage.grants": { params: SdkType1276; result: SdkType1279 };
  "sharePage.impact": { params: SdkType1282; result: SdkType1285 };
  "sharePage.importWhitelist": { params: SdkType1286; result: SdkType1289 };
  "sharePage.list": { params: SdkType1291; result: SdkType1294 };
  "sharePage.manageWhitelist": { params: SdkType1296; result: SdkType1302 };
  "sharePage.modify": { params: SdkType1303; result: SdkType1186 };
  "sharePage.modifyItem": { params: SdkType1308; result: SdkType1312 };
  "sharePage.modifyWhitelist": { params: SdkType1313; result: SdkType1319 };
  "sharePage.orders": { params: SdkType1320; result: SdkType1323 };
  "sharePage.prepare": { params: SdkType1326; result: SdkType1329 };
  "sharePage.preview": { params: SdkType1332; result: SdkType1336 };
  "sharePage.refund": { params: SdkType1341; result: SdkType1344 };
  "sharePage.remove": { params: SdkType1345; result: SdkType1186 };
  "sharePage.removeItem": { params: SdkType1348; result: SdkType1351 };
  "sharePage.reorder": { params: SdkType1352; result: SdkType1355 };
  "sharePage.restore": { params: SdkType1356; result: SdkType1186 };
  "sharePage.revoke": { params: SdkType1359; result: SdkType1362 };
  "sharePage.settlement": { params: SdkType1363; result: SdkType1367 };
  "sharePage.submissions": { params: SdkType1368; result: SdkType1371 };
  "sharePage.summary": { params: SdkType1374; result: SdkType1377 };
  "sharePage.whitelistRows": { params: SdkType1378; result: SdkType1381 };
  "sharePage.whitelists": { params: SdkType1385; result: SdkType1388 };
  "sharePublic.attachments": { params: SdkType1395; result: SdkType1206 };
  "sharePublic.delivery": { params: SdkType1398; result: SdkType1402 };
  "sharePublic.document": { params: SdkType1411; result: SdkType1414 };
  "sharePublic.gates": { params: SdkType1423; result: SdkType1426 };
  "sharePublic.metadata": { params: SdkType1435; result: SdkType1438 };
  "sharePublic.open": { params: SdkType1442; result: SdkType1445 };
  "sharePublic.order": { params: SdkType1450; result: SdkType1453 };
  "sharePublic.recover": { params: SdkType1454; result: SdkType1458 };
  "sharePublic.session": { params: SdkType1460; result: SdkType1463 };
  "sharePublic.unlock": { params: SdkType1464; result: SdkType1467 };
  "sharePublic.verify": { params: SdkType1469; result: SdkType1472 };
  "slave.add": { params: SdkType1474; result: SdkType1476 };
  "slave.changeScopes": { params: SdkType1479; result: SdkType1482 };
  "slave.changeStatus": { params: SdkType1483; result: SdkType1482 };
  "slave.deploy": { params: SdkType1484; result: void };
  "slave.detail": { params: SdkType1485; result: SdkType1486 };
  "slave.list": { params: SdkType1487; result: SdkType1488 };
  "slave.modify": { params: SdkType1491; result: SdkType1482 };
  "slave.reload": { params: SdkType1493; result: void };
  "slave.remove": { params: SdkType1494; result: void };
  "slave.report": { params: SdkType1495; result: SdkType1501 };
  "slave.resetSecret": { params: SdkType1504; result: SdkType1505 };
  "slave.stop": { params: SdkType1506; result: void };
  "space.addInvite": { params: SdkType1507; result: SdkType1511 };
  "space.cancelDeletion": { params: SdkType1513; result: SdkType1516 };
  "space.changeStatus": { params: SdkType1520; result: SdkType1521 };
  "space.deletionPreflight": { params: SdkType1522; result: SdkType1516 };
  "space.deletionStatus": { params: SdkType1525; result: SdkType1516 };
  "space.detail": { params: SdkType1528; result: SdkType1529 };
  "space.invites": { params: SdkType1533; result: SdkType1536 };
  "space.joinByInviteCode": { params: SdkType1540; result: SdkType1541 };
  "space.list": { params: SdkType1543; result: SdkType1544 };
  "space.packageLogs": { params: SdkType1546; result: SdkType1547 };
  "space.packages": { params: SdkType1557; result: SdkType1558 };
  "space.receiveWeeklyPackage": { params: SdkType355; result: SdkType327 };
  "space.rename": { params: SdkType1562; result: SdkType1521 };
  "space.requestDeletion": { params: SdkType1563; result: SdkType1516 };
  "space.setAvatar": { params: SdkType1566; result: SdkType1521 };
  "space.users": { params: SdkType1568; result: SdkType1572 };
  "spaceUser.changeRole": { params: SdkType1574; result: boolean };
  "spaceUser.changeStatus": { params: SdkType1575; result: boolean };
  "spaceUser.detail": { params: SdkType1577; result: SdkType1542 };
  "spaceUser.remove": { params: SdkType1578; result: boolean };
  "spaceUser.rename": { params: SdkType1579; result: boolean };
  "spaceUser.setAvatar": { params: SdkType1580; result: SdkType1542 };
  "stripe.addOrder": { params: SdkType1581; result: SdkType1582 };
  "stripe.callback": { params: SdkType1583; result: void };
  "temporaryLink.create": { params: SdkType1584; result: SdkType1588 };
  "temporaryLink.detail": { params: SdkType1589; result: SdkType1592 };
  "temporaryLink.disable": { params: SdkType1593; result: SdkType1596 };
  "temporaryLink.list": { params: SdkType1597; result: SdkType1600 };
  "temporaryLink.modify": { params: SdkType1603; result: SdkType1606 };
  "temporaryLink.remove": { params: SdkType1607; result: SdkType1610 };
  "temporaryPublic.download": { params: SdkType1611; result: SdkType1614 };
  "temporaryPublic.open": { params: SdkType1615; result: SdkType1618 };
  "temporaryPublic.submit": { params: SdkType1621; result: SdkType1628 };
  "temporaryPublic.view": { params: SdkType1629; result: SdkType1632 };
  "tool.batch": { params: SdkType1634; result: SdkType1648 };
  "tool.capabilities": { params: SdkType1652; result: SdkType1655 };
  "tool.create": { params: SdkType1659; result: SdkType1669 };
  "tool.delete": { params: SdkType1671; result: null };
  "tool.delivery": { params: SdkType1674; result: SdkType1677 };
  "tool.detail": { params: SdkType1671; result: SdkType1685 };
  "tool.formatInterest": { params: SdkType1690; result: null };
  "tool.list": { params: SdkType1693; result: SdkType1696 };
  "translation.add": { params: SdkType1699; result: SdkType1702 };
  "translation.complete": { params: SdkType1705; result: SdkType626 };
  "translation.detail": { params: SdkType1708; result: SdkType1711 };
  "translation.diff": { params: SdkType1714; result: SdkType1717 };
  "translation.down": { params: SdkType1720; result: SdkType1724 };
  "translation.feedback": { params: SdkType1725; result: SdkType1728 };
  "translation.list": { params: SdkType1729; result: SdkType1732 };
  "translation.modifyAfter": { params: SdkType1735; result: SdkType626 };
  "translation.remove": { params: SdkType1742; result: SdkType626 };
  "translation.resnapImage": { params: SdkType1745; result: SdkType626 };
  "translation.samples": { params: SdkType1748; result: SdkType1751 };
  "translation.save": { params: SdkType1754; result: SdkType1757 };
  "translation.start": { params: SdkType1758; result: SdkType626 };
  "translation.submitFeedback": { params: SdkType1761; result: SdkType626 };
  "trash.add": { params: SdkType1766; result: SdkType546 };
  "trash.list": { params: SdkType1769; result: SdkType1772 };
  "trash.purge": { params: SdkType1774; result: SdkType286 };
  "trash.restore": { params: SdkType1774; result: SdkType1777 };
  "uploadSession.add": { params: SdkType1778; result: SdkType1781 };
  "uploadSession.complete": { params: SdkType1787; result: SdkType1795 };
  "uploadSession.detail": { params: SdkType1801; result: SdkType1804 };
  "uploadSession.parts": { params: SdkType1810; result: SdkType1814 };
  "uploadSession.remove": { params: SdkType1817; result: null };
  "user.changeMobile": { params: SdkType1820; result: SdkType65 };
  "user.changeRole": { params: SdkType1821; result: SdkType65 };
  "user.changeStatus": { params: SdkType1822; result: SdkType65 };
  "user.detail": { params: SdkType1823; result: SdkType1824 };
  "user.list": { params: SdkType1826; result: SdkType1827 };
  "user.self": { params: SdkType1828; result: SdkType1829 };
  "user.setLang": { params: SdkType1830; result: SdkType65 };
  "user.unlinkWechat": { params: SdkType1831; result: SdkType1832 };
  "wechat.callback": { params: SdkType1833; result: string };
  "wechat.cancelLogin": { params: SdkType1834; result: SdkType1837 };
  "wechat.jsapiSignature": { params: SdkType1838; result: SdkType1839 };
  "wechat.loginOptions": { params: SdkType1840; result: SdkType1841 };
  "wechat.sceneQrcode": { params: SdkType1842; result: SdkType1845 };
  "wechat.websiteLogin": { params: SdkType1846; result: SdkType1849 };
  "wechat.websiteSession": { params: SdkType1850; result: SdkType1853 };
};
export type Method = keyof DeckbaseApi;
export type Params<M extends Method> = DeckbaseApi[M]["params"];
export type Result<M extends Method> = DeckbaseApi[M]["result"];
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
