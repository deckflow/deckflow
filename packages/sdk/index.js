"use strict";
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/sdk.ts
var sdk_exports = {};
__export(sdk_exports, {
  createClient: () => createClient
});
module.exports = __toCommonJS(sdk_exports);

// src/service/routes-map.ts
var routesMap = {
  "billing.admin": ["/admin/billing", "post"],
  "billing.records": ["/spaces/:spaceId/billing/records", "get"],
  "billing.change": ["/spaces/:spaceId/billing/change", "post"],
  "slave.list": ["/slaves", "get"],
  "slave.detail": ["/slaves/:id", "get"],
  "slave.changeStatus": ["/slaves/:id/status", "put"],
  "slave.remove": ["/slaves/:id", "delete"],
  "slave.resetSecret": ["/slaves/:id/secret", "put"],
  "slave.changeScopes": ["/slaves/:id/scopes", "put"],
  "slave.deploy": ["/deploys", "post"],
  "slave.reload": ["/slaves/:id/reload", "post"],
  "slave.stop": ["/slaves/:id/stop", "post"],
  "wechat.jsapiSignature": ["/wechat/OfficialAccount/signature", "post"],
  "wechat.callback": ["/wechat/callback", "post"],
  "auth.addByClerk": ["/clerk/session", "post"],
  "auth.remove": ["/session", "delete"],
  "user.list": ["/users", "get"],
  "user.detail": ["/users/:id", "get"],
  "user.changeStatus": ["/users/:id/status/:value", "put"],
  "user.changeRole": ["/users/:id/role/:value", "put"],
  "user.setLang": ["/users/:id/lang/:lang", "put"],
  "demand.user": ["/demands/sessions", "post"],
  "demand.destroy": ["/demands/users/:userId/destroys", "post"],
  "demand.oldMobile": ["/demands/users/:userId/mobile/old", "post"],
  "demand.oldEmail": ["/demands/users/:userId/email/old", "post"],
  "demand.verify": ["/demands/verify", "put"],
  "my.addSpace": ["/my/spaces", "post"],
  "space.setAvatar": ["/spaces/:id/avatar", "put"],
  "space.rename": ["/spaces/:id/name", "put"],
  "space.packages": ["/spaces/:spaceId/packages", "get"],
  "space.packageLogs": ["/spaces/:spaceId/packages/logs", "get"],
  "space.list": ["/spaces", "get"],
  "space.users": ["/spaces/:spaceId/users", "get"],
  "space.invites": ["/spaces/:spaceId/invites", "get"],
  "spaceUser.setAvatar": ["/spaces/:spaceId/users/:userId/avatar", "put"],
  "spaceUser.rename": ["/spaces/:spaceId/users/:userId/name", "put"],
  "spaceUser.detail": ["/spaces/:spaceId/users/:userId", "get"],
  "invite.resendInfo": ["/spaces/invites/:code/send/info", "post"],
  "invite.remove": ["/spaces/invites/:code", "delete"],
  "admin.delCache": ["/admin/models/:model/cache/:pk", "delete"],
  "order.addByWechat": ["/payments/wechat/orders", "post"],
  "order.addByAlipay": ["/payments/alipay/orders", "post"],
  "order.addByAdmin": ["/admin/orders", "post"],
  "payment.notifyFromWechat": ["/payments/wechat/notify", "post"],
  "payment.notifyFromAlipay": ["/payments/alipay/notify", "post"],
  "order.status": ["/payments/orders/:id/status", "get"],
  "order.deliver": ["/orders/:id/deliver/goods", "put"],
  "order.detail": ["/orders/:id", "get"],
  "order.setInvoice": ["/orders/:id/invoice", "put"],
  "stripe.callback": ["/stripe/callback", "post"],
  "stripe.addOrder": ["/stripe/orders", "post"],
  "space.changeStatus": ["/spaces/:id/status", "put"],
  "captcha.add": ["/captchas", "post"],
  "admin.orders": ["/admin/orders", "get"],
  "admin.users": ["/admin/users", "get"],
  "admin.spaces": ["/admin/spaces", "get"],
  "admin.space": ["/admin/spaces/:id", "get"],
  "slave.add": ["/slaves", "post"],
  "slave.envDetail": ["/slaves/env/detail", "get"],
  "slave.envBatch": ["/slaves/env/batch", "get"],
  "slave.envControl": ["/slaves/env/control", "post"],
  "slave.envPublish": ["/slaves/env/publish", "post"],
  "slave.envReveal": ["/slaves/env/reveal", "post"],
  "slave.envSync": ["/slaves/env/sync", "post"],
  "slave.modify": ["/slaves/:id", "put"],
  "slave.report": ["/slaves/info", "put"],
  "shareTransfer.confirm": ["/share-transfers/:id/confirm", "post"],
  "shareTransfer.claim": ["/share-transfers/claim", "post"],
  "sharePublic.createTransferTicket": [
    "/public/share-pages/:slug/transfer-tickets",
    "post"
  ],
  "sharePublic.report": ["/public/share-pages/:slug/reports", "post"],
  "admin.shareReports": ["/admin/share-reports", "get"],
  "shareDomain.detail": ["/spaces/:spaceId/share-domains", "get"],
  "shareDomain.subdomain": ["/spaces/:spaceId/share-domains/subdomain", "put"],
  "shareDomain.custom": ["/spaces/:spaceId/share-domains/custom", "post"],
  "shareDomain.verify": [
    "/spaces/:spaceId/share-domains/custom/:id/verify",
    "post"
  ],
  "shareDomain.remove": ["/spaces/:spaceId/share-domains/:id", "delete"],
  "shareDomain.resolve": ["/internal/share-domains/resolve", "post"],
  "billing.checkout": ["/spaces/:spaceId/billing/checkout", "post"],
  "billing.detail": ["/spaces/:spaceId/billing", "get"],
  "home.index": ["/", "get"],
  "space.detail": ["/spaces/:id", "get"],
  "my.spaces": ["/my/spaces", "get"],
  "authoring.add": ["/spaces/:spaceId/authoring", "post"],
  "authoring.list": ["/spaces/:spaceId/authoring", "get"],
  "authoring.detail": ["/spaces/:spaceId/authoring/:id", "get"],
  "authoring.update": ["/spaces/:spaceId/authoring/:id", "put"],
  "authoring.outlineStart": ["/spaces/:spaceId/authoring/:id/outline", "post"],
  "authoring.outlineDetail": ["/spaces/:spaceId/authoring/:id/outline", "get"],
  "authoring.outlineUpdate": ["/spaces/:spaceId/authoring/:id/outline", "put"],
  "authoring.outlineCancel": [
    "/spaces/:spaceId/authoring/:id/outline/runs/:runId/cancel",
    "post"
  ],
  "glossary.removeByTargetLang": [
    "/spaces/:spaceId/glossaries/target/:targetLang",
    "delete"
  ],
  "glossary.remove": ["/spaces/:spaceId/glossaries/:id", "delete"],
  "glossary.modify": ["/spaces/:spaceId/glossaries/:id", "put"],
  "glossary.add": ["/spaces/:spaceId/glossaries", "post"],
  "glossary.detail": ["/spaces/:spaceId/glossaries/:id", "get"],
  "glossary.list": ["/spaces/:spaceId/glossaries", "get"],
  "tag.list": ["/spaces/:spaceId/tags", "get"],
  "tag.add": ["/spaces/:spaceId/tags", "post"],
  "tag.modify": ["/spaces/:spaceId/tags/:tagId", "put"],
  "tag.remove": ["/spaces/:spaceId/tags/:tagId", "delete"],
  "tag.getFavorites": ["/spaces/:spaceId/tag-favorites", "get"],
  "tag.setFavorites": ["/spaces/:spaceId/tag-favorites", "put"],
  "library.batchReview": ["/spaces/:spaceId/library/batch/review", "post"],
  "library.batchApply": ["/spaces/:spaceId/library/batch/apply", "post"],
  "library.setStar": [
    "/spaces/:spaceId/library/:targetType/:targetId/star",
    "put"
  ],
  "library.updateTags": [
    "/spaces/:spaceId/library/:targetType/:targetId/tags",
    "put"
  ],
  "library.listMarked": ["/spaces/:spaceId/library/marked", "get"],
  "translation.submitFeedback": [
    "/spaces/:spaceId/translations/:id/feedbacks",
    "post"
  ],
  "translation.feedback": [
    "/spaces/:spaceId/translations/:id/feedbacks",
    "get"
  ],
  "translation.save": ["/spaces/:spaceId/translations/:id/save", "post"],
  "translation.down": ["/spaces/:spaceId/translations/:id/download", "get"],
  "translation.resnapImage": [
    "/spaces/:spaceId/translations/:id/snap/images",
    "post"
  ],
  "translation.modifyAfter": ["/spaces/:spaceId/translations/:id/after", "put"],
  "translation.diff": ["/spaces/:spaceId/translations/:id/diff", "get"],
  "translation.remove": ["/spaces/:spaceId/translations/:id", "delete"],
  "translation.start": ["/spaces/:spaceId/translations/:id/start", "put"],
  "translation.detail": ["/spaces/:spaceId/translations/:id", "get"],
  "translation.complete": [
    "/spaces/:spaceId/translations/:id/complete",
    "post"
  ],
  "translation.add": ["/spaces/:spaceId/translations", "post"],
  "translation.samples": ["/spaces/:spaceId/translations/samples", "get"],
  "translation.list": ["/spaces/:spaceId/translations", "get"],
  "space.receiveWeeklyPackage": ["/spaces/:spaceId/packages/weekly", "put"],
  "billing.rewards": ["/billing/rewards", "get"],
  "billing.checkin": ["/billing/checkin", "post"],
  "space.cancelDeletion": ["/spaces/:spaceId/deletion/cancel", "post"],
  "space.deletionStatus": ["/spaces/:spaceId/deletion", "get"],
  "space.requestDeletion": ["/spaces/:spaceId/deletion", "post"],
  "space.deletionPreflight": ["/spaces/:spaceId/deletion/preflight", "get"],
  "spaceUser.changeRole": ["/spaces/:spaceId/users/:userId/role", "put"],
  "spaceUser.changeStatus": ["/spaces/:spaceId/users/:userId/status", "put"],
  "spaceUser.remove": ["/spaces/:spaceId/users/:userId", "delete"],
  "space.joinByInviteCode": ["/spaces/invites/:code/users", "post"],
  "my.spaceInvites": ["/my/space-invites", "get"],
  "my.respondSpaceInvite": ["/my/space-invites/:id/respond", "post"],
  "space.addInvite": ["/spaces/:spaceId/invites", "post"],
  "temporaryLink.detail": [
    "/spaces/:spaceId/files/:fileId/temporary-links/:id",
    "get"
  ],
  "temporaryLink.modify": [
    "/spaces/:spaceId/files/:fileId/temporary-links/:id",
    "put"
  ],
  "temporaryPublic.download": [
    "/public/temporary-links/:token/download",
    "post"
  ],
  "temporaryPublic.submit": ["/public/temporary-links/:token/feedback", "post"],
  "temporaryPublic.view": ["/public/temporary-links/:token/view", "post"],
  "temporaryPublic.open": ["/public/temporary-links/:token/open", "post"],
  "revisionFeedback.remove": [
    "/spaces/:spaceId/files/:fileId/revisions/:revisionId/feedback/:id",
    "delete"
  ],
  "revisionFeedback.resolve": [
    "/spaces/:spaceId/files/:fileId/revisions/:revisionId/feedback/:id",
    "put"
  ],
  "revisionFeedback.list": [
    "/spaces/:spaceId/files/:fileId/revisions/:revisionId/feedback",
    "get"
  ],
  "temporaryLink.disable": [
    "/spaces/:spaceId/files/:fileId/temporary-links/disable",
    "post"
  ],
  "temporaryLink.remove": [
    "/spaces/:spaceId/files/:fileId/temporary-links/:id",
    "delete"
  ],
  "temporaryLink.list": [
    "/spaces/:spaceId/files/:fileId/temporary-links",
    "get"
  ],
  "temporaryLink.create": [
    "/spaces/:spaceId/files/:fileId/temporary-links",
    "post"
  ],
  "trash.add": ["/spaces/:spaceId/trash", "post"],
  "trash.list": ["/spaces/:spaceId/trash", "get"],
  "trash.restore": ["/spaces/:spaceId/trash/:entryId/restore", "post"],
  "trash.purge": ["/spaces/:spaceId/trash/:entryId", "delete"],
  "tool.capabilities": ["/tools/:toolId", "get"],
  "tool.create": ["/tools/:toolId/jobs", "post"],
  "tool.batch": ["/tools/:toolId/jobs/batch", "post"],
  "tool.list": ["/tools/:toolId/jobs", "get"],
  "tool.delete": ["/tools/:toolId/jobs/:jobId", "delete"],
  "tool.detail": ["/tools/:toolId/jobs/:jobId", "get"],
  "tool.delivery": ["/tools/:toolId/jobs/:jobId/delivery", "post"],
  "tool.formatInterest": ["/tools/:toolId/format-interest", "post"],
  "folder.packageSummary": [
    "/spaces/:spaceId/folders/:folderId/package-summary",
    "get"
  ],
  "folder.package": ["/spaces/:spaceId/folders/:folderId/package", "post"],
  "library.compress": ["/spaces/:spaceId/library/compress", "post"],
  "revision.enableDeckPreview": [
    "/spaces/:spaceId/files/:fileId/revisions/:revisionId/enable-deck-preview",
    "post"
  ],
  "deckOperation.detail": [
    "/spaces/:spaceId/deck-operations/:operationId",
    "get"
  ],
  "revision.presentation": [
    "/spaces/:spaceId/files/:fileId/revisions/:revisionId/presentation",
    "get"
  ],
  "album.prepare": [
    "/spaces/:spaceId/albums/:albumId/documents/:fileId/prepare",
    "post"
  ],
  "albumPayment.checkout": ["/albums/:albumId/checkout", "post"],
  "albumPayment.order": ["/albums/:albumId/orders/:orderId", "get"],
  "albumPayment.orders": ["/spaces/:spaceId/albums/:albumId/orders", "get"],
  "albumPayment.refunds": ["/spaces/:spaceId/albums/:albumId/refunds", "get"],
  "albumPayment.refund": [
    "/spaces/:spaceId/albums/:albumId/orders/:orderId/refunds",
    "post"
  ],
  "albumPublic.detail": ["/albums/:albumId", "get"],
  "albumPublic.directory": ["/albums/:albumId/directory", "get"],
  "albumPublic.subscription": ["/albums/:albumId/subscription", "get"],
  "albumPublic.claim": ["/albums/:albumId/customer/claim", "post"],
  "albumPublic.redeem": ["/albums/:albumId/vouchers/redeem", "post"],
  "albumPublic.view": ["/albums/:albumId/documents/:fileId/view", "get"],
  "albumPublic.download": [
    "/albums/:albumId/documents/:fileId/download",
    "post"
  ],
  "album.list": ["/spaces/:spaceId/albums", "get"],
  "album.detail": ["/spaces/:spaceId/albums/:albumId", "get"],
  "album.add": ["/spaces/:spaceId/albums", "post"],
  "album.modify": ["/spaces/:spaceId/albums/:albumId", "put"],
  "album.stop": ["/spaces/:spaceId/albums/:albumId/stop", "post"],
  "album.findCustomerUser": ["/spaces/:spaceId/customer-users", "get"],
  "album.voucherCode": [
    "/spaces/:spaceId/albums/:albumId/vouchers/:voucherId/code",
    "get"
  ],
  "albumPublic.report": ["/albums/:albumId/reports", "post"],
  "admin.deletionReviews": ["/admin/deletion-reviews", "get"],
  "admin.resolveDeletionReview": ["/admin/deletion-reviews/:spaceId", "post"],
  "admin.albumReports": ["/admin/album-reports", "get"],
  "admin.restoreAlbum": ["/admin/albums/:albumId/restore", "post"],
  "albumPublic.subscribe": ["/albums/:albumId/subscribe", "post"],
  "album.events": ["/spaces/:spaceId/albums/:albumId/events", "get"],
  "album.metrics": ["/spaces/:spaceId/albums/:albumId/metrics", "get"],
  "album.pause": ["/spaces/:spaceId/albums/:albumId/pause", "post"],
  "album.resume": ["/spaces/:spaceId/albums/:albumId/resume", "post"],
  "album.remove": ["/spaces/:spaceId/albums/:albumId", "delete"],
  "album.subscriptions": [
    "/spaces/:spaceId/albums/:albumId/subscriptions",
    "get"
  ],
  "album.history": [
    "/spaces/:spaceId/albums/:albumId/subscriptions/:subscriptionId/events",
    "get"
  ],
  "album.revoke": [
    "/spaces/:spaceId/albums/:albumId/subscriptions/:subscriptionId/revoke",
    "post"
  ],
  "album.adjust": [
    "/spaces/:spaceId/albums/:albumId/subscriptions/:subscriptionId/adjust",
    "post"
  ],
  "album.batch": ["/spaces/:spaceId/albums/:albumId/voucher-batches", "post"],
  "album.vouchers": ["/spaces/:spaceId/albums/:albumId/vouchers", "get"],
  "album.revokeVoucher": [
    "/spaces/:spaceId/albums/:albumId/vouchers/:voucherId/revoke",
    "post"
  ],
  "album.levels": ["/spaces/:spaceId/customer-levels", "get"],
  "album.customers": ["/spaces/:spaceId/customers", "get"],
  "album.saveLevel": ["/spaces/:spaceId/customer-levels", "post"],
  "album.removeLevel": ["/spaces/:spaceId/customer-levels/:levelId", "delete"],
  "album.saveCustomer": ["/spaces/:spaceId/customers", "post"],
  "album.impact": ["/spaces/:spaceId/album-folder-impact/:folderId", "get"],
  "sharePage.audit": ["/spaces/:spaceId/share-pages/:id/audit", "get"],
  "sharePage.orders": ["/spaces/:spaceId/share-pages/:id/orders", "get"],
  "sharePage.modifyItem": [
    "/spaces/:spaceId/share-pages/:id/items/:itemId",
    "put"
  ],
  "sharePage.impact": ["/spaces/:spaceId/share-pages/:id/mode-impact", "get"],
  "sharePage.preview": ["/spaces/:spaceId/share-pages/:id/preview", "get"],
  "sharePage.prepare": ["/spaces/:spaceId/share-pages/:id/prepare", "post"],
  "sharePublic.order": ["/public/share-pages/:slug/orders/:orderId", "get"],
  "sharePublic.recover": ["/public/share-pages/:slug/recover", "post"],
  "sharePage.channelCost": [
    "/spaces/:spaceId/share-orders/:orderId/channel-costs",
    "post"
  ],
  "sharePage.earnings": ["/spaces/:spaceId/share-earnings", "get"],
  "sharePage.settlement": ["/spaces/:spaceId/share-settlements", "post"],
  "sharePage.refund": [
    "/spaces/:spaceId/share-orders/:orderId/refunds",
    "post"
  ],
  "sharePage.grants": ["/spaces/:spaceId/share-pages/:id/grants", "get"],
  "sharePage.revoke": [
    "/spaces/:spaceId/share-pages/:id/grants/:grantId/revoke",
    "post"
  ],
  "sharePage.importWhitelist": [
    "/spaces/:spaceId/share-whitelists/import",
    "post"
  ],
  "sharePage.manageWhitelist": [
    "/spaces/:spaceId/share-whitelists/manage",
    "post"
  ],
  "sharePage.modifyWhitelist": [
    "/spaces/:spaceId/share-whitelists/:whitelistId/rows",
    "put"
  ],
  "sharePage.whitelistRows": [
    "/spaces/:spaceId/share-whitelists/:whitelistId/rows",
    "get"
  ],
  "sharePage.submissions": [
    "/spaces/:spaceId/share-pages/:id/submissions",
    "get"
  ],
  "sharePage.whitelists": ["/spaces/:spaceId/share-whitelists", "get"],
  "sharePublic.verify": [
    "/public/share-pages/:slug/verification/:challengeId",
    "post"
  ],
  "sharePublic.unlock": ["/public/share-pages/:slug/unlock", "post"],
  "sharePublic.gates": ["/public/share-pages/:slug/gates", "get"],
  "sharePage.configureGate": ["/spaces/:spaceId/share-pages/:id/gate", "put"],
  "sharePublic.document": [
    "/public/share-pages/:slug/items/:itemId/open",
    "post"
  ],
  "sharePublic.delivery": ["/public/share-pages/:slug/deliveries", "post"],
  "sharePublic.session": ["/viewer/session", "post"],
  "sharePublic.metadata": ["/public/share-pages/:slug/metadata", "get"],
  "sharePublic.open": ["/public/share-pages/:slug/open", "post"],
  "sharePage.summary": [
    "/spaces/:spaceId/share-pages/:id/analytics/summary",
    "get"
  ],
  "sharePage.activity": [
    "/spaces/:spaceId/share-pages/:id/analytics/activity",
    "get"
  ],
  "sharePage.add": ["/spaces/:spaceId/share-pages", "post"],
  "sharePage.list": ["/spaces/:spaceId/share-pages", "get"],
  "sharePage.detail": ["/spaces/:spaceId/share-pages/:id", "get"],
  "sharePage.modify": ["/spaces/:spaceId/share-pages/:id", "put"],
  "sharePage.remove": ["/spaces/:spaceId/share-pages/:id", "delete"],
  "sharePage.restore": ["/spaces/:spaceId/share-pages/:id/restore", "post"],
  "sharePage.attachments": [
    "/spaces/:spaceId/share-pages/:id/attachments",
    "get"
  ],
  "sharePublic.attachments": ["/public/share-pages/:slug/attachments", "get"],
  "sharePage.editAttachments": [
    "/spaces/:spaceId/share-pages/:id/attachments",
    "post"
  ],
  "sharePage.addItem": ["/spaces/:spaceId/share-pages/:id/items", "post"],
  "sharePage.removeItem": [
    "/spaces/:spaceId/share-pages/:id/items/:itemId",
    "delete"
  ],
  "sharePage.reorder": [
    "/spaces/:spaceId/share-pages/:id/items/reorder",
    "post"
  ],
  "conversion.list": [
    "/spaces/:spaceId/files/:fileId/revisions/:revisionId/conversions",
    "get"
  ],
  "conversion.add": [
    "/spaces/:spaceId/files/:fileId/revisions/:revisionId/conversions",
    "post"
  ],
  "conversion.detail": [
    "/spaces/:spaceId/files/:fileId/revisions/:revisionId/conversions/:operationId",
    "get"
  ],
  "conversion.retry": [
    "/spaces/:spaceId/files/:fileId/revisions/:revisionId/conversions/:operationId/retry",
    "post"
  ],
  "conversion.content": [
    "/spaces/:spaceId/files/:fileId/revisions/:revisionId/conversions/:operationId/outputs/:artifactId/content",
    "get"
  ],
  "conversion.screenshots": [
    "/spaces/:spaceId/files/:fileId/revisions/:revisionId/conversions/:operationId/screenshots",
    "get"
  ],
  "region.list": ["/regions", "get"],
  "user.self": ["/user", "get"],
  "my.setPreferredSpace": ["/my/preferred-space", "put"],
  "apiKey.list": ["/my/api-keys", "get"],
  "apiKey.add": ["/my/api-keys", "post"],
  "apiKey.remove": ["/my/api-keys/:id", "delete"],
  "folder.list": ["/spaces/:spaceId/folders", "get"],
  "folder.add": ["/spaces/:spaceId/folders", "post"],
  "folder.detail": ["/spaces/:spaceId/folders/:folderId", "get"],
  "folder.modify": ["/spaces/:spaceId/folders/:folderId", "put"],
  "folder.move": ["/spaces/:spaceId/folders/:folderId/parent", "put"],
  "folder.remove": ["/spaces/:spaceId/folders/:folderId", "delete"],
  "file.list": ["/spaces/:spaceId/files", "get"],
  "file.add": ["/spaces/:spaceId/files", "post"],
  "file.detail": ["/spaces/:spaceId/files/:fileId", "get"],
  "file.modify": ["/spaces/:spaceId/files/:fileId", "put"],
  "file.previews": ["/spaces/:spaceId/files/:fileId/previews", "get"],
  "file.move": ["/spaces/:spaceId/files/:fileId/folder", "put"],
  "file.remove": ["/spaces/:spaceId/files/:fileId", "delete"],
  "uploadSession.add": ["/spaces/:spaceId/upload-sessions", "post"],
  "uploadSession.detail": ["/spaces/:spaceId/upload-sessions/:id", "get"],
  "uploadSession.parts": ["/spaces/:spaceId/upload-sessions/:id/parts", "post"],
  "uploadSession.complete": [
    "/spaces/:spaceId/upload-sessions/:id/complete",
    "post"
  ],
  "uploadSession.remove": ["/spaces/:spaceId/upload-sessions/:id", "delete"],
  "revision.list": ["/spaces/:spaceId/files/:fileId/revisions", "get"],
  "revision.detail": [
    "/spaces/:spaceId/files/:fileId/revisions/:revisionId",
    "get"
  ],
  "file.content": ["/spaces/:spaceId/files/:fileId/content", "get"],
  "file.download": ["/spaces/:spaceId/files/:fileId/download", "post"],
  "file.duplicate": ["/spaces/:spaceId/files/:fileId/duplicate", "post"],
  "billing.traffic": ["/spaces/:spaceId/billing/traffic", "get"],
  "revision.parsed": [
    "/spaces/:spaceId/files/:fileId/revisions/:revisionId/parsed",
    "get"
  ],
  "revision.content": [
    "/spaces/:spaceId/files/:fileId/revisions/:revisionId/content",
    "get"
  ],
  "revision.restore": [
    "/spaces/:spaceId/files/:fileId/revisions/:revisionId/restore",
    "post"
  ],
  "revision.remove": [
    "/spaces/:spaceId/files/:fileId/revisions/:revisionId",
    "delete"
  ],
  "fileRef.list": ["/spaces/:spaceId/files/:fileId/refs", "get"],
  "fileRef.add": ["/spaces/:spaceId/files/:fileId/refs", "post"],
  "fileRef.remove": ["/spaces/:spaceId/files/:fileId/refs/:refId", "delete"],
  "artifact.list": [
    "/spaces/:spaceId/files/:fileId/revisions/:revisionId/artifacts",
    "get"
  ],
  "artifact.detail": [
    "/spaces/:spaceId/files/:fileId/revisions/:revisionId/artifacts/:artifactId",
    "get"
  ],
  "artifact.items": [
    "/spaces/:spaceId/files/:fileId/revisions/:revisionId/artifacts/:artifactId/items",
    "get"
  ],
  "artifact.content": [
    "/spaces/:spaceId/files/:fileId/revisions/:revisionId/artifacts/:artifactId/content",
    "get"
  ],
  "artifact.remove": [
    "/spaces/:spaceId/files/:fileId/revisions/:revisionId/artifacts/:artifactId",
    "delete"
  ],
  "file.creationDetail": [
    "/spaces/:spaceId/file-creations/:operationId",
    "get"
  ],
  "revision.add": ["/spaces/:spaceId/files/:fileId/revisions", "post"],
  "attachment.list": ["/spaces/:spaceId/files/:fileId/attachments", "get"],
  "attachment.add": ["/spaces/:spaceId/files/:fileId/attachments", "post"],
  "attachment.remove": [
    "/spaces/:spaceId/files/:fileId/attachments/:attachmentId",
    "delete"
  ],
  "fileLink.list": ["/spaces/:spaceId/files/:fileId/links", "get"],
  "fileLink.addQuote": ["/spaces/:spaceId/files/:fileId/quotes", "post"],
  "fileLink.removeQuote": [
    "/spaces/:spaceId/files/:fileId/quotes/:linkId",
    "delete"
  ],
  "accessGrant.candidates": [
    "/spaces/:spaceId/access-grants/candidates",
    "get"
  ],
  "accessGrant.list": ["/spaces/:spaceId/access-grants", "get"],
  "accessGrant.effective": ["/spaces/:spaceId/access-grants/effective", "get"],
  "accessGrant.review": ["/spaces/:spaceId/access-grants/review", "get"],
  "accessGrant.apply": ["/spaces/:spaceId/access-grants/apply", "post"],
  "search.answerCoverage": ["/spaces/:spaceId/search/answer-coverage", "post"],
  "file.discover": ["/spaces/:spaceId/discovery", "post"],
  "revision.members": [
    "/spaces/:spaceId/files/:fileId/revisions/:revisionId/members",
    "post"
  ],
  "file.capabilities": ["/spaces/:spaceId/resource-capabilities", "get"],
  "lifecycle.review": ["/spaces/:spaceId/lifecycle/review", "post"],
  "lifecycle.apply": ["/spaces/:spaceId/lifecycle/apply", "post"],
  "library.archivePreview": [
    "/spaces/:spaceId/library/archive-preview",
    "post"
  ],
  "library.archive": ["/spaces/:spaceId/library/archive", "post"],
  "library.archiveJob": [
    "/spaces/:spaceId/library/archive-jobs/:operationId",
    "get"
  ],
  "library.archiveLookup": ["/spaces/:spaceId/library/archive-lookup", "post"],
  "temporaryLink.review": ["/spaces/:spaceId/temporary-links/review", "post"],
  "temporaryLink.apply": ["/spaces/:spaceId/temporary-links/apply", "post"],
  "accessGrant.add": ["/spaces/:spaceId/access-grants", "post"],
  "accessGrant.modify": ["/spaces/:spaceId/access-grants/:id", "put"],
  "accessGrant.remove": ["/spaces/:spaceId/access-grants/:id", "delete"],
  "permission.detail": ["/spaces/:spaceId/permissions", "get"],
  "platform.addTranslation": ["/platform/translations", "post"],
  "platform.translationDetail": ["/platform/translations/:id", "get"],
  "platform.translationModifyAfter": [
    "/platform/translations/:id/after",
    "put"
  ],
  "platform.translationDiff": ["/platform/translations/:id/diff", "get"],
  "platform.translationDownload": [
    "/platform/translations/:id/download",
    "get"
  ],
  "platform.addExtract": ["/platform/extracts", "post"],
  "platform.extractDetail": ["/platform/extracts/:id", "get"],
  "platform.addRender": ["/platform/renders", "post"],
  "platform.renderDetail": ["/platform/renders/:id", "get"],
  "deletionJob.detail": ["/spaces/:spaceId/deletion-jobs/:id", "get"],
  "auditEvent.list": ["/spaces/:spaceId/audit-events", "get"],
  "search.find": ["/spaces/:spaceId/search/find", "post"],
  "search.query": ["/spaces/:spaceId/search/query", "post"],
  "search.segment": ["/spaces/:spaceId/search/segments/:segmentId", "get"],
  "search.transcript": [
    "/spaces/:spaceId/search/files/:fileId/transcript",
    "get"
  ],
  "search.sections": ["/spaces/:spaceId/search/files/:fileId/sections", "get"],
  "search.evidence": ["/spaces/:spaceId/search/evidence", "post"],
  "search.coverage": ["/spaces/:spaceId/search/coverage", "get"],
  "search.answer": ["/spaces/:spaceId/search/answer", "post"],
  "search.usage": ["/spaces/:spaceId/search/usage", "get"],
  "search.largest": ["/spaces/:spaceId/search/largest", "get"],
  "search.deployment": ["/admin/search/deployment", "get"],
  "search.capabilities": ["/spaces/:spaceId/search/capabilities", "get"],
  "searchSetting.detail": ["/spaces/:spaceId/search/settings", "get"],
  "searchSetting.modify": ["/spaces/:spaceId/search/settings", "put"],
  "searchIndex.detail": ["/spaces/:spaceId/files/:fileId/search/index", "get"],
  "searchIndex.list": ["/spaces/:spaceId/search/index", "get"],
  "searchIndex.rebuild": [
    "/spaces/:spaceId/files/:fileId/search/index/rebuild",
    "post"
  ],
  "cliAuth.create": ["/cli/authorizations", "post"],
  "cliAuth.detail": ["/cli/authorizations/:userCode", "get"],
  "cliAuth.decision": ["/cli/authorizations/:userCode/decision", "post"],
  "cliAuth.exchange": ["/cli/authorizations/exchange", "post"],
  "cliAuth.cancel": ["/cli/authorizations/cancel", "post"],
  "user.unlinkWechat": ["/users/:userId/wechat", "delete"],
  "auth.detail": ["/session", "get"],
  "auth.addByVerifyCode": ["/session", "post"],
  "user.changeMobile": ["/users/:id/mobile/:mobile", "put"],
  "demand.newMobile": ["/demands/users/:userId/mobile/new", "post"],
  "demand.newEmail": ["/demands/users/:userId/email/new", "post"],
  "auth.addByWechat": ["/wechat/:type/session", "post"],
  "wechat.loginOptions": ["/wechat/login/options", "get"],
  "wechat.websiteLogin": ["/wechat/website/login", "post"],
  "wechat.websiteSession": ["/wechat/website/session", "post"],
  "wechat.cancelLogin": ["/wechat/login/cancel", "post"],
  "wechat.sceneQrcode": ["/wechat/login/qrcode", "get"],
  "auth.checkSceneScan": ["/wechat/login/check", "post"]
};

// src/sdk.ts
var listMethods = /* @__PURE__ */ new Set([
  "slave.list",
  "user.list",
  "space.packages",
  "space.packageLogs",
  "space.list",
  "space.users",
  "space.invites",
  "admin.orders",
  "admin.users",
  "admin.spaces"
]);
var nullMethods = /* @__PURE__ */ new Set([
  "tool.delete",
  "tool.formatInterest",
  "apiKey.remove",
  "uploadSession.remove",
  "fileLink.removeQuote",
  "accessGrant.remove",
  "platform.translationModifyAfter"
]);
async function readEventFrames(reader, signal, onChunk, onFrame) {
  const decoder = new TextDecoder();
  let buffer = "";
  let eventType = "";
  let data = [];
  let size = 0;
  while (!signal.aborted) {
    const { done, value } = await reader.read();
    if (done) break;
    onChunk();
    buffer += decoder.decode(value, { stream: true });
    let end;
    while ((end = buffer.indexOf("\n")) >= 0) {
      const line = buffer.slice(0, end).replace(/\r$/, "");
      buffer = buffer.slice(end + 1);
      if (!line) {
        if (onFrame(eventType, data)) return true;
        eventType = "";
        data = [];
        size = 0;
      } else if (line.startsWith("event:"))
        eventType = line.slice(6).trimStart();
      else if (line.startsWith("data:")) {
        size += line.length;
        if (size > 262144) throw Error("Event frame too large");
        data.push(line.slice(5).replace(/^ /, ""));
      }
    }
    if (buffer.length > 262144) throw Error("Event frame too large");
  }
  return false;
}
function createClient(baseURL, credential, request = fetch, clientUUID) {
  function appendQuery(url, input) {
    for (const [key, value] of Object.entries(input))
      if (value !== void 0 && value !== null)
        url.searchParams.set(key, String(value));
  }
  async function send(method, params, options = {}, multipart = false, toolFiles) {
    const [pattern, verb] = routesMap[method];
    const input = { ...params };
    const route = pattern.replace(/:([A-Za-z]+)/g, (_, name) => {
      if (input[name] === void 0)
        throw Error("Missing route parameter: " + name);
      const value = String(input[name]);
      delete input[name];
      return encodeURIComponent(value);
    });
    const url = new URL(baseURL.replace(/\/$/, "") + route);
    if (verb === "get") appendQuery(url, input);
    const headers = new Headers(options.headers);
    if (clientUUID) headers.set("X-Auth-UUID", clientUUID);
    if (credential) headers.set("Authorization", "Bearer " + credential);
    let body;
    if (multipart) {
      body = buildMultipartBody(input, toolFiles);
      headers.delete("Content-Type");
    } else {
      headers.set("Content-Type", "application/json");
      if (verb !== "get") body = JSON.stringify(input);
    }
    const response = await request(url, {
      method: verb.toUpperCase(),
      headers,
      body,
      signal: options.signal,
      credentials: options.credentials ?? (method.startsWith("tool.") ? "include" : void 0)
    });
    if (!response.ok) {
      const error = await response.json().catch(() => ({ message: response.statusText }));
      throw Object.assign(Error(error.message || response.statusText), error, {
        status: response.status
      });
    }
    if (response.status === 204)
      return nullMethods.has(method) ? null : void 0;
    const raw = await response.text();
    if (!raw || raw === "Ok") return void 0;
    const data = JSON.parse(raw);
    const resolveContent = (value) => {
      if (!value || typeof value !== "object") return;
      if (Array.isArray(value)) {
        value.forEach(resolveContent);
        return;
      }
      const record = value;
      for (const [name, item] of Object.entries(record)) {
        if (name === "url" && typeof item === "string" && item.startsWith("/content/"))
          record[name] = baseURL.replace(/\/$/, "") + item;
        else resolveContent(item);
      }
    };
    resolveContent(data);
    return listMethods.has(method) ? {
      rows: data,
      count: Number(
        response.headers.get("X-Content-Record-Total") || data.length
      )
    } : data;
  }
  async function subscribeEvents({
    signal,
    onEvent,
    onState,
    wechatLogin
  }) {
    let failures = 0;
    const processFrame = (eventType, data) => {
      if (eventType === "heartbeat") {
        failures = 0;
        return false;
      }
      if (eventType !== "ready" && eventType !== "invalidate" && eventType !== "resync" && eventType !== "auth-expired" && eventType !== "wechat-login")
        return false;
      const payload = JSON.parse(data.join("\n"));
      if (eventType !== "auth-expired" && payload?.version !== 1) return false;
      if (eventType === "ready") onState?.("ready");
      onEvent({ ...payload, type: eventType });
      return eventType === "auth-expired";
    };
    while (!signal.aborted) {
      const attempt = new AbortController();
      const abort = () => attempt.abort();
      signal.addEventListener("abort", abort, { once: true });
      let timer = setTimeout(abort, 45e3);
      let retryAfter = 0;
      onState?.("connecting");
      try {
        const response = await request(baseURL.replace(/\/$/, "") + "/events", {
          signal: attempt.signal,
          headers: {
            Accept: "text/event-stream",
            ...wechatLogin ? {
              "X-Wechat-Login": wechatLogin.uid,
              "X-Wechat-Verifier": wechatLogin.verifier,
              "X-Auth-UUID": clientUUID || ""
            } : { Authorization: "Bearer " + credential }
          },
          redirect: "error"
        });
        if (response.status === 401 || response.status === 403) {
          onEvent({ type: "auth-expired" });
          return;
        }
        const retry = response.headers.get("Retry-After");
        if (retry)
          retryAfter = Math.max(
            0,
            /^\d+$/.test(retry) ? Number(retry) * 1e3 : Date.parse(retry) - Date.now()
          ) || 0;
        if (!response.ok || !response.body || !response.headers.get("Content-Type")?.startsWith("text/event-stream")) {
          await response.body?.cancel();
          throw Error("Event stream unavailable");
        }
        const reader = response.body.getReader();
        try {
          const expired = await readEventFrames(
            reader,
            attempt.signal,
            () => {
              clearTimeout(timer);
              timer = setTimeout(abort, 45e3);
            },
            processFrame
          );
          if (expired) return;
        } finally {
          reader.cancel().catch(() => void 0);
          reader.releaseLock();
        }
      } catch {
      } finally {
        clearTimeout(timer);
        signal.removeEventListener("abort", abort);
        attempt.abort();
      }
      if (signal.aborted) return;
      onState?.("offline");
      const delay = Math.max(
        retryAfter,
        Math.min(
          3e4,
          1e3 * 2 ** Math.min(failures++, 5) * (1 + Math.random() / 4)
        )
      );
      await new Promise((resolve) => {
        const finish = () => {
          clearTimeout(wait);
          signal.removeEventListener("abort", finish);
          resolve();
        };
        const wait = setTimeout(finish, delay);
        signal.addEventListener("abort", finish, { once: true });
        if (signal.aborted) finish();
      });
    }
  }
  return {
    subscribeEvents,
    uploadPlatform(method, params, options) {
      return send(method, params, options, true);
    },
    uploadTool(method, params, files, options) {
      return send(method, params, options, true, files);
    },
    call(method, params, options) {
      return send(method, params, options);
    },
    uploadAvatar(method, params, options) {
      return send(method, params, options, true);
    }
  };
}
function buildMultipartBody(input, toolFiles) {
  const data = new FormData();
  if (toolFiles) {
    if (!toolFiles.length)
      throw TypeError("At least one tool file is required");
    data.append("payload", JSON.stringify(input));
    for (const upload of toolFiles) {
      if (!(upload.file instanceof Blob))
        throw TypeError("Tool file must be a Blob or File");
      const originalName = upload.file.name;
      data.append(
        "files",
        upload.file,
        upload.filename || originalName || "file"
      );
    }
  } else {
    const field = Object.hasOwn(input, "file") ? "file" : "avatar";
    const upload = input[field];
    if (!(upload instanceof Blob))
      throw TypeError(field + " must be a Blob or File");
    const name = upload.name;
    const fallback = field === "file" ? name || "file.pptx" : "avatar.png";
    data.append(
      field,
      upload,
      typeof input.filename === "string" ? input.filename : fallback
    );
    for (const [key, value] of Object.entries(input))
      if (key !== field && key !== "filename" && value !== void 0)
        data.append(key, String(value));
  }
  return data;
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  createClient
});
